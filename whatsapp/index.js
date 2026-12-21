import "dotenv/config";
import crypto from "crypto";
import express from "express";
import mongoose from "mongoose";
import pino from "pino";
import QRCode from "qrcode";
import { Boom } from "@hapi/boom";
import makeWASocket, {
  DisconnectReason,
  fetchLatestBaileysVersion,
} from "@whiskeysockets/baileys";
import {
  clearMongoAuthState,
  hasSavedMongoSession,
  useMongoAuthState,
} from "./mongoAuthState.js";

const PORT = Number(process.env.PORT) || 5050;
const MONGO_URL = (process.env.MONGO_URL || "").trim();
const WA_SECRET = (process.env.WA_SERVICE_SECRET || "").trim();

const logger = pino({ level: "silent" });

// Lightweight chat/message cache in RAM (outbound + inbound logs also live in server's MongoDB)
const recentChats = new Map();
const recentMessagesByChat = new Map();
const recentIncoming = [];

let sock = null;
let status = "disconnected"; // disconnected | initializing | qr | authenticated | ready | error
let qrDataUrl = null;
let info = null;
let lastError = "";
let initializedAt = null;
let qrGeneratedAt = null;
let progress = 0;
let stage = "Disconnected";
let isBooting = false;
let manualDisconnect = false;
let reconnectTimer = null;
let reconnectAttempt = 0;
let cachedWaVersion = null;
let cachedWaVersionAt = 0;

const VERSION_CACHE_TTL_MS = 12 * 60 * 60 * 1000;

const setProgress = (nextProgress, nextStage) => {
  progress = Math.max(0, Math.min(100, Number(nextProgress) || 0));
  if (nextStage) stage = nextStage;
};

const getWaVersionFast = async () => {
  if (cachedWaVersion && Date.now() - cachedWaVersionAt < VERSION_CACHE_TTL_MS) {
    return cachedWaVersion;
  }
  try {
    const latest = await Promise.race([
      fetchLatestBaileysVersion(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("version fetch timeout")), 2500)
      ),
    ]);
    if (latest?.version) {
      cachedWaVersion = latest.version;
      cachedWaVersionAt = Date.now();
      return latest.version;
    }
  } catch {
    // Fall back to cached or built-in Baileys default for fast QR startup
  }
  return cachedWaVersion || undefined;
};

const normalizeDigits = (input = "") => {
  const digits = String(input)
    .replace(/@c\.us$|@s\.whatsapp\.net$|@g\.us$/i, "")
    .replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `91${digits}`;
  return digits;
};

const toBaileysJid = (input = "") => {
  const raw = String(input).trim();
  if (!raw) return "";
  if (raw.endsWith("@g.us")) return raw;
  if (raw.endsWith("@s.whatsapp.net")) return raw;
  const digits = normalizeDigits(raw);
  return digits ? `${digits}@s.whatsapp.net` : "";
};

const toUiChatId = (jid = "") => {
  if (!jid) return "";
  if (jid.endsWith("@g.us")) return jid;
  return jid.replace(/@s\.whatsapp\.net$/i, "@c.us");
};

const recordMessage = ({ jid, id, fromMe, author, body, timestampIso }) => {
  const uiId = toUiChatId(jid);
  if (!uiId || !body) return;
  const ts = timestampIso || new Date().toISOString();

  const existingChat = recentChats.get(uiId);
  recentChats.set(uiId, {
    id: uiId,
    name: author || existingChat?.name || uiId.replace(/@c\.us$/i, ""),
    isGroup: uiId.endsWith("@g.us"),
    unreadCount: fromMe ? 0 : (existingChat?.unreadCount || 0) + 1,
    lastMessage: String(body),
    timestamp: ts,
  });

  const list = recentMessagesByChat.get(uiId) || [];
  list.push({
    id: id || `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    fromMe: Boolean(fromMe),
    from: uiId,
    body: String(body),
    type: "chat",
    timestamp: ts,
  });
  if (list.length > 60) list.splice(0, list.length - 60);
  recentMessagesByChat.set(uiId, list);

  if (!fromMe) {
    recentIncoming.unshift({
      id: id || String(Date.now()),
      from: uiId,
      author: author || uiId.replace(/@c\.us$/i, ""),
      body: String(body),
      timestamp: ts,
    });
    if (recentIncoming.length > 30) recentIncoming.length = 30;
  }
};

const getStatusPayload = async () => {
  let saved = false;
  try {
    if (mongoose.connection.readyState === 1) {
      saved = await hasSavedMongoSession();
    }
  } catch {
    saved = false;
  }
  return {
    status,
    qrDataUrl,
    info,
    lastError,
    initializedAt,
    qrGeneratedAt,
    progress,
    stage,
    hasSavedSession: saved,
    recentIncoming: recentIncoming.slice(0, 20),
    browserDetected: true,
    provider: "baileys-render",
  };
};

const extractTextBody = (msg) => {
  const m = msg?.message;
  if (!m) return "";
  return (
    m.conversation ||
    m.extendedTextMessage?.text ||
    m.imageMessage?.caption ||
    m.videoMessage?.caption ||
    m.buttonsResponseMessage?.selectedDisplayText ||
    m.listResponseMessage?.title ||
    ""
  );
};

const scheduleReconnect = () => {
  if (manualDisconnect || reconnectTimer) return;
  const delayMs = Math.min(30000, 3000 * Math.pow(2, reconnectAttempt));
  reconnectAttempt = Math.min(reconnectAttempt + 1, 5);
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    bootSocket().catch((err) => {
      status = "error";
      lastError = err?.message || "Reconnect failed";
      isBooting = false;
    });
  }, delayMs);
};

const closeSocketSafely = async () => {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  if (sock) {
    const old = sock;
    sock = null;
    try {
      old.ev.removeAllListeners();
      old.end(undefined);
    } catch {
      // ignore close errors
    }
  }
};

const bootSocket = async () => {
  if (isBooting || status === "ready") return;
  isBooting = true;
  manualDisconnect = false;
  status = "initializing";
  qrDataUrl = null;
  qrGeneratedAt = null;
  lastError = "";
  initializedAt = new Date().toISOString();
  setProgress(15, "Preparing WhatsApp session...");

  await closeSocketSafely();
  setProgress(35, "Loading session keys & protocol...");

  // Load MongoDB auth state and cached/fast Baileys version in parallel
  const [{ state, saveCreds }, version] = await Promise.all([
    useMongoAuthState(),
    getWaVersionFast(),
  ]);

  setProgress(62, "Connecting to WhatsApp servers...");

  const nextSock = makeWASocket({
    ...(version ? { version } : {}),
    auth: state,
    logger,
    printQRInTerminal: false,
    browser: ["Portfolio Studio", "Chrome", "1.0.0"],
    syncFullHistory: false,
    markOnlineOnConnect: false,
    connectTimeoutMs: 25000,
    defaultQueryTimeoutMs: 25000,
    keepAliveIntervalMs: 25000,
  });

  sock = nextSock;

  nextSock.ev.on("creds.update", async () => {
    try {
      await saveCreds();
    } catch (err) {
      console.error("Failed saving Baileys creds:", err.message);
    }
  });

  nextSock.ev.on("connection.update", async (update) => {
    if (sock !== nextSock) return;
    const { connection, lastDisconnect, qr } = update;

    if (connection === "connecting" && status === "initializing") {
      setProgress(78, "Performing secure handshake...");
    }

    if (qr) {
      setProgress(92, "Rendering QR code...");
      try {
        qrDataUrl = await QRCode.toDataURL(qr, {
          width: 280,
          margin: 2,
          errorCorrectionLevel: "M",
        });
        status = "qr";
        qrGeneratedAt = new Date().toISOString();
        lastError = "";
        isBooting = false;
        setProgress(100, "QR code ready — scan now");
      } catch {
        lastError = "Failed to generate QR code.";
        setProgress(0, "QR rendering failed");
      }
    }

    if (connection === "open") {
      status = "ready";
      qrDataUrl = null;
      qrGeneratedAt = null;
      lastError = "";
      isBooting = false;
      reconnectAttempt = 0;
      setProgress(100, "Connected");
      const rawId = nextSock.user?.id || "";
      const phone = rawId.split(":")[0].replace(/\D/g, "");
      info = {
        pushname: nextSock.user?.name || "WhatsApp Connected",
        phone,
        platform: "baileys-render",
      };
    }

    if (connection === "close") {
      const code = new Boom(lastDisconnect?.error)?.output?.statusCode;
      const loggedOut = code === DisconnectReason.loggedOut;
      isBooting = false;
      qrDataUrl = null;
      qrGeneratedAt = null;
      info = null;

      if (loggedOut) {
        status = "disconnected";
        lastError = "WhatsApp session logged out. Click Connect to scan a new QR.";
        setProgress(0, "Session logged out");
        try {
          await clearMongoAuthState();
        } catch {
          // ignore cleanup error
        }
        return;
      }

      if (manualDisconnect) {
        status = "disconnected";
        lastError = "";
        setProgress(0, "Disconnected");
        return;
      }

      status = "initializing";
      lastError = "";
      setProgress(28, "Reconnecting to WhatsApp...");
      scheduleReconnect();
    }
  });

  nextSock.ev.on("messages.upsert", ({ messages }) => {
    if (!Array.isArray(messages)) return;
    for (const msg of messages) {
      if (!msg?.key?.remoteJid) continue;
      if (msg.key.remoteJid === "status@broadcast") continue;
      const body = extractTextBody(msg);
      if (!body) continue;
      const ts = msg.messageTimestamp
        ? new Date(Number(msg.messageTimestamp) * 1000).toISOString()
        : new Date().toISOString();
      recordMessage({
        jid: msg.key.remoteJid,
        id: msg.key.id,
        fromMe: Boolean(msg.key.fromMe),
        author: msg.key.fromMe ? "" : msg.pushName || "",
        body,
        timestampIso: ts,
      });
    }
  });
};

// Timing-safe shared secret check for protected microservice routes
const requireSecret = (req, res, next) => {
  if (!WA_SECRET) {
    return res
      .status(500)
      .json({ message: "WA_SERVICE_SECRET is not configured on whatsapp service." });
  }
  const provided = String(req.headers["x-wa-secret"] || "");
  const a = Buffer.from(provided);
  const b = Buffer.from(WA_SECRET);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  return next();
};

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));

// Public health check endpoints (for Render & uptime pingers; zero sensitive data)
app.get("/", (req, res) => {
  res.status(200).json({ ok: true, service: "portfolio-whatsapp-service", status });
});

app.get("/health", (req, res) => {
  res.status(200).json({
    ok: true,
    status,
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    memoryMb: Math.round((process.memoryUsage().rss / 1024 / 1024) * 10) / 10,
  });
});

// Protected control routes called exclusively by server/ (Vercel)
app.use(requireSecret);

app.get("/status", async (req, res) => {
  res.status(200).json(await getStatusPayload());
});

app.post("/connect", async (req, res) => {
  if (status !== "ready" && !isBooting) {
    setProgress(12, "Starting WhatsApp session...");
    bootSocket().catch((err) => {
      status = "error";
      lastError = err?.message || "Failed to initialize WhatsApp session.";
      setProgress(0, "Connection failed");
      isBooting = false;
    });
  }
  res.status(200).json(await getStatusPayload());
});

app.post("/disconnect", async (req, res) => {
  manualDisconnect = true;
  isBooting = false;
  if (sock) {
    try {
      await sock.logout();
    } catch {
      // ignore if already closed
    }
  }
  await closeSocketSafely();
  status = "disconnected";
  qrDataUrl = null;
  qrGeneratedAt = null;
  info = null;
  lastError = "";
  setProgress(0, "Disconnected");
  res.status(200).json(await getStatusPayload());
});

app.post("/reset-session", async (req, res) => {
  manualDisconnect = true;
  isBooting = false;
  await closeSocketSafely();
  await clearMongoAuthState();
  recentChats.clear();
  recentMessagesByChat.clear();
  recentIncoming.length = 0;
  status = "disconnected";
  qrDataUrl = null;
  qrGeneratedAt = null;
  info = null;
  lastError = "";
  setProgress(0, "Session reset");
  res.status(200).json(await getStatusPayload());
});

app.post("/send", async (req, res) => {
  const { to, message } = req.body || {};
  if (!sock || status !== "ready") {
    return res
      .status(400)
      .json({ message: "WhatsApp is not connected. Please connect and scan the QR code first." });
  }
  const jid = toBaileysJid(to);
  if (!jid) {
    return res
      .status(400)
      .json({ message: "Please enter a valid phone number with country code (e.g. 919876543210)." });
  }
  if (!message || !String(message).trim()) {
    return res.status(400).json({ message: "Message body is required." });
  }
  try {
    const sent = await sock.sendMessage(jid, { text: String(message) });
    const messageId = sent?.key?.id || "";
    recordMessage({
      jid,
      id: messageId,
      fromMe: true,
      author: "",
      body: String(message),
    });
    return res.status(200).json({
      chatId: toUiChatId(jid),
      messageId,
    });
  } catch (err) {
    return res
      .status(400)
      .json({ message: err?.message || "Failed to send WhatsApp message." });
  }
});

app.get("/chats", (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 30, 60);
  const chats = Array.from(recentChats.values())
    .sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0))
    .slice(0, limit);
  res.status(200).json({ result: chats });
});

app.get("/messages/:chatId", (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 30, 60);
  const decoded = decodeURIComponent(req.params.chatId || "");
  const normalized = toUiChatId(toBaileysJid(decoded)) || decoded;
  const msgs = (recentMessagesByChat.get(normalized) || []).slice(-limit);
  res.status(200).json({ result: msgs });
});

const start = async () => {
  if (!MONGO_URL) {
    console.error("MONGO_URL is required for whatsapp service.");
    process.exit(1);
  }
  await mongoose.connect(MONGO_URL);
  console.log("WhatsApp service connected to MongoDB");

  // Auto-restore saved QR session from MongoDB on every Render boot/restart
  if (await hasSavedMongoSession()) {
    console.log("Restoring saved WhatsApp session from MongoDB...");
    bootSocket().catch((err) => {
      status = "error";
      lastError = err?.message || "Failed to restore saved session.";
      isBooting = false;
    });
  }

  app.listen(PORT, () => {
    console.log(`WhatsApp microservice listening on port ${PORT}`);
  });
};

start().catch((err) => {
  console.error("Startup failed:", err);
  process.exit(1);
});
