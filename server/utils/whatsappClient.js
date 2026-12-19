const fs = require("fs");
const path = require("path");

const AUTH_DIR = path.join(__dirname, "..", ".wwebjs_auth");

const findBrowserExecutable = () => {
    const candidates = [
        process.env.CHROME_PATH,
        process.env.PUPPETEER_EXECUTABLE_PATH,
        "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
        "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
        "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
        "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
        "/usr/bin/google-chrome",
        "/usr/bin/chromium",
        "/usr/bin/chromium-browser",
    ].filter(Boolean);

    return candidates.find((p) => fs.existsSync(p)) || undefined;
};

const normalizeChatId = (input = "") => {
    const raw = String(input).trim();
    if (!raw) return "";
    if (raw.endsWith("@c.us") || raw.endsWith("@g.us")) return raw;
    const digits = raw.replace(/\D/g, "");
    if (!digits) return "";
    if (digits.length === 10) return `91${digits}@c.us`;
    return `${digits}@c.us`;
};

class WhatsAppManager {
    constructor() {
        this.client = null;
        this.status = "disconnected"; // disconnected | initializing | qr | authenticated | ready | error
        this.qrDataUrl = null;
        this.info = null;
        this.lastError = "";
        this.initializedAt = null;
        this.recentIncoming = [];
        this.isBooting = false;
    }

    getStatus() {
        return {
            status: this.status,
            qrDataUrl: this.qrDataUrl,
            info: this.info,
            lastError: this.lastError,
            initializedAt: this.initializedAt,
            hasSavedSession: fs.existsSync(AUTH_DIR),
            recentIncoming: this.recentIncoming.slice(0, 20),
            browserDetected: Boolean(findBrowserExecutable()),
        };
    }

    async initialize() {
        if (this.status === "ready" || this.status === "authenticated") {
            return this.getStatus();
        }
        if (this.isBooting) {
            return this.getStatus();
        }

        this.isBooting = true;
        this.status = "initializing";
        this.qrDataUrl = null;
        this.lastError = "";
        this.initializedAt = new Date().toISOString();

        // Start async without blocking HTTP response
        this._bootClient().catch((err) => {
            console.error("WhatsApp init error:", err);
            this.status = "error";
            this.lastError = err?.message || "Failed to initialize WhatsApp Web client.";
            this.isBooting = false;
        });

        return this.getStatus();
    }

    async _bootClient() {
        if (this.client) {
            try {
                await this.client.destroy();
            } catch {
                // ignore destroy error
            }
            this.client = null;
        }

        const { Client, LocalAuth } = require("whatsapp-web.js");
        const QRCode = require("qrcode");
        const executablePath = findBrowserExecutable();

        const puppeteerConfig = {
            headless: true,
            args: [
                "--no-sandbox",
                "--disable-setuid-sandbox",
                "--disable-dev-shm-usage",
                "--disable-accelerated-2d-canvas",
                "--no-first-run",
                "--disable-gpu",
            ],
        };
        if (executablePath) {
            puppeteerConfig.executablePath = executablePath;
        }

        const client = new Client({
            authStrategy: new LocalAuth({
                dataPath: AUTH_DIR,
            }),
            puppeteer: puppeteerConfig,
        });

        this.client = client;

        client.on("qr", async (qr) => {
            try {
                this.qrDataUrl = await QRCode.toDataURL(qr, { width: 280, margin: 2 });
                this.status = "qr";
                this.lastError = "";
            } catch (err) {
                console.error("QR generation failed:", err);
                this.lastError = "Failed to render QR code.";
            }
        });

        client.on("authenticated", () => {
            this.status = "authenticated";
            this.qrDataUrl = null;
            this.lastError = "";
        });

        client.on("auth_failure", (msg) => {
            this.status = "error";
            this.qrDataUrl = null;
            this.lastError = msg || "WhatsApp authentication failed. Reset session and rescan QR.";
            this.isBooting = false;
        });

        client.on("ready", () => {
            this.status = "ready";
            this.qrDataUrl = null;
            this.lastError = "";
            this.isBooting = false;
            const rawInfo = client.info || {};
            this.info = {
                pushname: rawInfo.pushname || "WhatsApp Connected",
                phone: rawInfo.wid?.user || "",
                platform: rawInfo.platform || "web",
            };
        });

        client.on("disconnected", (reason) => {
            this.status = "disconnected";
            this.qrDataUrl = null;
            this.info = null;
            this.lastError = reason ? `Disconnected: ${reason}` : "";
            this.isBooting = false;
            this.client = null;
        });

        client.on("message", async (msg) => {
            try {
                if (msg.fromMe) return;
                this.recentIncoming.unshift({
                    id: msg.id?._serialized || String(Date.now()),
                    from: msg.from,
                    author: msg.notifyName || msg.from?.replace(/@c\.us$/, "") || "Unknown",
                    body: msg.body || "",
                    timestamp: msg.timestamp ? new Date(msg.timestamp * 1000).toISOString() : new Date().toISOString(),
                });
                if (this.recentIncoming.length > 30) {
                    this.recentIncoming.length = 30;
                }
            } catch {
                // ignore message parse error
            }
        });

        try {
            await client.initialize();
        } catch (err) {
            this.status = "error";
            this.lastError = err?.message || "Could not start WhatsApp Web browser session.";
            this.isBooting = false;
            try {
                await client.destroy();
            } catch {
                // ignore
            }
            this.client = null;
        }
    }

    async disconnect() {
        this.isBooting = false;
        if (this.client) {
            try {
                await this.client.logout();
            } catch {
                // ignore if already logged out
            }
            try {
                await this.client.destroy();
            } catch {
                // ignore
            }
            this.client = null;
        }
        this.status = "disconnected";
        this.qrDataUrl = null;
        this.info = null;
        this.lastError = "";
        return this.getStatus();
    }

    async resetSession() {
        await this.disconnect();
        if (fs.existsSync(AUTH_DIR)) {
            try {
                fs.rmSync(AUTH_DIR, { recursive: true, force: true });
            } catch (err) {
                console.error("Failed to remove .wwebjs_auth:", err.message);
            }
        }
        return this.getStatus();
    }

    async sendMessage(to, message) {
        if (!this.client || this.status !== "ready") {
            throw new Error("WhatsApp is not connected. Please connect and scan the QR code first.");
        }
        const chatId = normalizeChatId(to);
        if (!chatId) {
            throw new Error("Please enter a valid phone number with country code (e.g. 919876543210).");
        }
        const sent = await this.client.sendMessage(chatId, String(message));
        return {
            chatId,
            messageId: sent?.id?._serialized || "",
        };
    }

    async getChats(limit = 25) {
        if (!this.client || this.status !== "ready") {
            return [];
        }
        const chats = await this.client.getChats();
        return chats.slice(0, limit).map((c) => ({
            id: c.id?._serialized || "",
            name: c.name || c.id?.user || "Unknown",
            isGroup: Boolean(c.isGroup),
            unreadCount: c.unreadCount || 0,
            lastMessage: c.lastMessage?.body || "",
            timestamp: c.timestamp ? new Date(c.timestamp * 1000).toISOString() : null,
        }));
    }

    async getChatMessages(chatId, limit = 30) {
        if (!this.client || this.status !== "ready") {
            throw new Error("WhatsApp is not connected.");
        }
        const normalized = normalizeChatId(chatId);
        const chat = await this.client.getChatById(normalized);
        const msgs = await chat.fetchMessages({ limit });
        return msgs.map((m) => ({
            id: m.id?._serialized || "",
            fromMe: Boolean(m.fromMe),
            from: m.from,
            body: m.body || "",
            type: m.type || "chat",
            timestamp: m.timestamp ? new Date(m.timestamp * 1000).toISOString() : null,
        }));
    }
}

const whatsAppManager = new WhatsAppManager();

module.exports = { whatsAppManager, normalizeChatId };
