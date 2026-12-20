const expressAsyncHandler = require("express-async-handler");
const WhatsAppLog = require("../model/WhatsAppLog");
const WhatsAppTemplate = require("../model/WhatsAppTemplate");
const { whatsAppManager, normalizeChatId, getCloudConfig } = require("../utils/whatsappClient");
const { logActivity } = require("../utils/auditLogger");

const DEFAULT_TEMPLATES = [
    {
        name: "Portfolio Intro",
        category: "General",
        body: "Hi {name}! Thanks for connecting with me. I'm Bhagwan Gire, a Full-Stack & Mobile Developer (React, React Native, Node.js, MongoDB). You can view my portfolio here: https://bhagwan-gire-portfolio.vercel.app",
    },
    {
        name: "Interview Follow-Up",
        category: "Career",
        body: "Hi {name}, thank you for taking the time to connect regarding the developer opportunity. I'd be happy to share more details or schedule our next call whenever convenient for you!",
    },
    {
        name: "Freelance Proposal Follow-Up",
        category: "Freelance",
        body: "Hello {name}! Checking in regarding your web/mobile project requirements. Let me know a good time for a quick 15-min call to finalize scope and timeline.",
    },
    {
        name: "Quick Thank You",
        category: "Follow-Up",
        body: "Hi {name}, thank you for reaching out via my portfolio! I received your message and will get back to you shortly.",
    },
];

exports.getStatus = expressAsyncHandler(async (req, res) => {
    res.status(200).json({ success: true, result: await whatsAppManager.getStatusAsync() });
});

exports.connect = expressAsyncHandler(async (req, res) => {
    const status = await whatsAppManager.initialize();
    await logActivity({
        action: "WhatsApp Session Init",
        category: "whatsapp",
        details: `Initiated WhatsApp Web connection (status: ${status.status})`,
        req,
    });
    res.status(200).json({ success: true, message: "Initializing WhatsApp Web...", result: status });
});

exports.disconnect = expressAsyncHandler(async (req, res) => {
    const status = await whatsAppManager.disconnect();
    await logActivity({
        action: "WhatsApp Disconnected",
        category: "whatsapp",
        details: "WhatsApp Web session disconnected by admin",
        status: "warning",
        req,
    });
    res.status(200).json({ success: true, message: "WhatsApp disconnected", result: status });
});

exports.resetSession = expressAsyncHandler(async (req, res) => {
    const status = await whatsAppManager.resetSession();
    await logActivity({
        action: "WhatsApp Session Reset",
        category: "whatsapp",
        details: "Cleared saved WhatsApp LocalAuth credentials",
        status: "warning",
        req,
    });
    res.status(200).json({ success: true, message: "Saved WhatsApp session cleared. Click Connect to scan a new QR.", result: status });
});

exports.sendMessage = expressAsyncHandler(async (req, res) => {
    const { phone, message, name = "", templateName = "Custom" } = req.body;
    if (!phone || !message || !String(message).trim()) {
        return res.status(400).json({ message: "Phone number and message are required." });
    }

    const personalized = String(message).replace(/\{name\}/gi, String(name || "there").trim());
    const targetDisplay = String(phone).trim();

    try {
        const sent = await whatsAppManager.sendMessage(targetDisplay, personalized);
        const log = await WhatsAppLog.create({
            to: sent.chatId,
            recipientName: String(name || "").trim(),
            message: personalized,
            templateName,
            status: "sent",
            messageId: sent.messageId,
        });
        await logActivity({
            action: "WhatsApp Message Sent",
            category: "whatsapp",
            details: `Sent message to ${name ? `${name} (${sent.chatId})` : sent.chatId}`,
            req,
        });
        return res.status(200).json({ success: true, message: "WhatsApp message sent!", result: log });
    } catch (err) {
        const log = await WhatsAppLog.create({
            to: normalizeChatId(targetDisplay) || targetDisplay,
            recipientName: String(name || "").trim(),
            message: personalized,
            templateName,
            status: "failed",
            error: err.message || "Send failed",
        });
        return res.status(400).json({ message: err.message || "Failed to send WhatsApp message.", result: log });
    }
});

exports.sendBulkMessages = expressAsyncHandler(async (req, res) => {
    const { recipients = [], message, templateName = "Bulk Broadcast" } = req.body;
    if (!Array.isArray(recipients) || recipients.length === 0) {
        return res.status(400).json({ message: "Provide at least one recipient." });
    }
    if (!message || !String(message).trim()) {
        return res.status(400).json({ message: "Message body is required." });
    }
    if ((await whatsAppManager.getStatusAsync()).status !== "ready") {
        return res.status(400).json({ message: "WhatsApp is not connected. Please scan the QR code first." });
    }

    const results = [];
    let sentCount = 0;
    let failedCount = 0;

    for (let i = 0; i < recipients.length; i++) {
        const rec = recipients[i];
        const phone = typeof rec === "string" ? rec.trim() : String(rec?.phone || "").trim();
        const name = typeof rec === "object" ? String(rec?.name || "").trim() : "";
        if (!phone) continue;

        const personalized = String(message).replace(/\{name\}/gi, name || "there");
        try {
            const sent = await whatsAppManager.sendMessage(phone, personalized);
            const log = await WhatsAppLog.create({
                to: sent.chatId,
                recipientName: name,
                message: personalized,
                templateName,
                status: "sent",
                messageId: sent.messageId,
            });
            results.push(log);
            sentCount += 1;
        } catch (err) {
            const log = await WhatsAppLog.create({
                to: normalizeChatId(phone) || phone,
                recipientName: name,
                message: personalized,
                templateName,
                status: "failed",
                error: err.message || "Send failed",
            });
            results.push(log);
            failedCount += 1;
        }

        if (i < recipients.length - 1) {
            await new Promise((r) => setTimeout(r, 700));
        }
    }

    await logActivity({
        action: "WhatsApp Bulk Broadcast",
        category: "whatsapp",
        details: `Sent: ${sentCount}, Failed: ${failedCount}`,
        status: failedCount > 0 ? "warning" : "success",
        req,
    });

    res.status(200).json({
        success: true,
        message: `Broadcast complete — Sent: ${sentCount}, Failed: ${failedCount}`,
        sentCount,
        failedCount,
        results,
    });
});

exports.verifyWebhook = (req, res) => {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];
    const { verifyToken } = getCloudConfig();

    if (mode === "subscribe" && verifyToken && token === verifyToken) {
        return res.status(200).send(String(challenge || ""));
    }
    return res.status(403).json({ message: "Webhook verification failed" });
};

exports.receiveWebhook = expressAsyncHandler(async (req, res) => {
    // Always acknowledge Meta promptly with 200 to avoid retry storms
    res.status(200).json({ received: true });

    try {
        const entries = Array.isArray(req.body?.entry) ? req.body.entry : [];
        for (const entry of entries) {
            const changes = Array.isArray(entry?.changes) ? entry.changes : [];
            for (const change of changes) {
                const value = change?.value || {};
                const contacts = Array.isArray(value.contacts) ? value.contacts : [];
                const contactNameMap = new Map();
                contacts.forEach((c) => {
                    if (c?.wa_id) {
                        contactNameMap.set(String(c.wa_id), c.profile?.name || String(c.wa_id));
                    }
                });

                const messages = Array.isArray(value.messages) ? value.messages : [];
                for (const msg of messages) {
                    const fromDigits = String(msg?.from || "").replace(/\D/g, "");
                    if (!fromDigits) continue;
                    const body =
                        msg?.text?.body ||
                        msg?.button?.text ||
                        msg?.interactive?.button_reply?.title ||
                        `[${msg?.type || "message"}]`;
                    const senderName = contactNameMap.get(fromDigits) || fromDigits;
                    const chatId = `${fromDigits}@c.us`;
                    const msgId = msg?.id || "";

                    // Avoid duplicate storage if Meta retries delivery
                    if (msgId) {
                        const exists = await WhatsAppLog.exists({ messageId: msgId, direction: "in" });
                        if (exists) continue;
                    }

                    await WhatsAppLog.create({
                        to: chatId,
                        recipientName: senderName,
                        message: String(body),
                        templateName: "Incoming",
                        status: "sent",
                        messageId: msgId,
                        direction: "in",
                    });

                    whatsAppManager.recentIncoming.unshift({
                        id: msgId || String(Date.now()),
                        from: chatId,
                        author: senderName,
                        body: String(body),
                        timestamp: msg?.timestamp
                            ? new Date(Number(msg.timestamp) * 1000).toISOString()
                            : new Date().toISOString(),
                    });
                    if (whatsAppManager.recentIncoming.length > 30) {
                        whatsAppManager.recentIncoming.length = 30;
                    }
                }
            }
        }
    } catch (err) {
        console.error("WhatsApp webhook processing error:", err.message);
    }
});

exports.getChats = expressAsyncHandler(async (req, res) => {
    if (whatsAppManager.isCloudMode()) {
        const docs = await WhatsAppLog.find().sort({ createdAt: -1 }).limit(300).lean();
        const chatMap = new Map();
        for (const doc of docs) {
            const key = normalizeChatId(doc.to) || doc.to;
            if (!key) continue;
            if (!chatMap.has(key)) {
                chatMap.set(key, {
                    id: key,
                    name: doc.recipientName || key.replace(/@c\.us$/i, ""),
                    isGroup: key.endsWith("@g.us"),
                    unreadCount: 0,
                    lastMessage: doc.message || "",
                    timestamp: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
                });
            }
        }
        return res.status(200).json({
            success: true,
            result: Array.from(chatMap.values()).slice(0, 30),
            connected: true,
        });
    }
    if (whatsAppManager.isRemoteMode()) {
        const st = await whatsAppManager.getStatusAsync();
        if (st.status !== "ready") {
            return res.status(200).json({ success: true, result: [], connected: false });
        }
        const chats = await whatsAppManager.getChats(30);
        return res.status(200).json({ success: true, result: chats, connected: true });
    }
    if (whatsAppManager.getStatus().status !== "ready") {
        return res.status(200).json({ success: true, result: [], connected: false });
    }
    const chats = await whatsAppManager.getChats(30);
    res.status(200).json({ success: true, result: chats, connected: true });
});

exports.getChatMessages = expressAsyncHandler(async (req, res) => {
    const { chatId } = req.params;
    const decoded = decodeURIComponent(chatId);
    if (whatsAppManager.isCloudMode()) {
        const normalized = normalizeChatId(decoded) || decoded;
        const docs = await WhatsAppLog.find({ to: normalized })
            .sort({ createdAt: 1 })
            .limit(60)
            .lean();
        const messages = docs.map((doc) => ({
            id: doc.messageId || String(doc._id),
            fromMe: doc.direction !== "in",
            from: doc.to,
            body: doc.message || "",
            type: "chat",
            timestamp: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
        }));
        return res.status(200).json({ success: true, result: messages });
    }
    const messages = await whatsAppManager.getChatMessages(decoded, 30);
    res.status(200).json({ success: true, result: messages });
});

exports.getLogs = expressAsyncHandler(async (req, res) => {
    const result = await WhatsAppLog.find({ direction: { $ne: "in" } }).sort({ createdAt: -1 }).limit(120);
    res.status(200).json({ success: true, result });
});

exports.deleteLog = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    await WhatsAppLog.findByIdAndDelete(id);
    res.status(200).json({ success: true, message: "WhatsApp log deleted" });
});

exports.getTemplates = expressAsyncHandler(async (req, res) => {
    if ((await WhatsAppTemplate.countDocuments()) === 0) {
        await WhatsAppTemplate.insertMany(DEFAULT_TEMPLATES);
    }
    const result = await WhatsAppTemplate.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, result });
});

exports.addTemplate = expressAsyncHandler(async (req, res) => {
    const { name, category = "General", body } = req.body;
    if (!name || !body) {
        return res.status(400).json({ message: "Template name and message body are required." });
    }
    const created = await WhatsAppTemplate.create({
        name: String(name).trim(),
        category: String(category || "General").trim(),
        body: String(body),
    });
    res.status(200).json({ success: true, message: "Template saved", result: created });
});

exports.deleteTemplate = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    await WhatsAppTemplate.findByIdAndDelete(id);
    res.status(200).json({ success: true, message: "Template deleted" });
});
