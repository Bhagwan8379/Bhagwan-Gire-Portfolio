const expressAsyncHandler = require("express-async-handler");
const WhatsAppLog = require("../model/WhatsAppLog");
const WhatsAppTemplate = require("../model/WhatsAppTemplate");
const { whatsAppManager, normalizeChatId } = require("../utils/whatsappClient");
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
    res.status(200).json({ success: true, result: whatsAppManager.getStatus() });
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
    if (whatsAppManager.getStatus().status !== "ready") {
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

exports.getChats = expressAsyncHandler(async (req, res) => {
    if (whatsAppManager.getStatus().status !== "ready") {
        return res.status(200).json({ success: true, result: [], connected: false });
    }
    const chats = await whatsAppManager.getChats(30);
    res.status(200).json({ success: true, result: chats, connected: true });
});

exports.getChatMessages = expressAsyncHandler(async (req, res) => {
    const { chatId } = req.params;
    const messages = await whatsAppManager.getChatMessages(decodeURIComponent(chatId), 30);
    res.status(200).json({ success: true, result: messages });
});

exports.getLogs = expressAsyncHandler(async (req, res) => {
    const result = await WhatsAppLog.find().sort({ createdAt: -1 }).limit(120);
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
