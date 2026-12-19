const expressAsyncHandler = require("express-async-handler");
const validator = require("validator");
const EmailLog = require("../model/EmailLog");
const EmailTemplate = require("../model/EmailTemplate");
const sendEmail = require("../utils/email");
const { logActivity } = require("../utils/auditLogger");

const wrapInStudioTemplate = (subject, bodyText, isRawHtml) => {
    if (isRawHtml) return bodyText;
    return `
    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 620px; margin: 0 auto; padding: 32px; background: #fafafa; color: #17181c; border-radius: 18px; border: 1px solid #e5e7eb;">
        <p style="font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #ff4d00; font-weight: 700; margin: 0 0 8px;">Bhagwan Gire · Portfolio Studio</p>
        <h2 style="margin: 0 0 18px; font-size: 22px; color: #111827;">${subject}</h2>
        <div style="font-size: 15px; line-height: 1.75; color: #374151; white-space: pre-wrap;">${bodyText}</div>
        <hr style="margin: 28px 0 20px; border: none; border-top: 1px solid #e5e7eb;" />
        <p style="font-size: 13px; color: #6b7280; margin: 0;">
            <strong style="color: #111827;">Bhagwan Gire</strong> · Full-Stack &amp; Mobile Developer<br/>
            Chhatrapati Sambhajinagar, India · <a href="mailto:bhagwangire05@gmail.com" style="color: #ff4d00; text-decoration: none;">bhagwangire05@gmail.com</a>
        </p>
    </div>`;
};

exports.sendStudioEmail = expressAsyncHandler(async (req, res) => {
    const { to, subject, body, templateName = "Custom", isHtml = false } = req.body;
    if (!to || !subject || !body) {
        return res.status(400).json({ message: "Recipient, subject, and message body are required." });
    }

    const recipients = String(to)
        .split(",")
        .map((e) => e.trim())
        .filter((e) => validator.isEmail(e));

    if (recipients.length === 0) {
        return res.status(400).json({ message: "Please provide at least one valid email address." });
    }

    const htmlBody = wrapInStudioTemplate(String(subject).trim(), String(body), Boolean(isHtml));
    const results = [];

    for (const recipient of recipients) {
        const sent = await sendEmail({
            email: recipient,
            subject: String(subject).trim(),
            message: htmlBody,
        });

        const log = await EmailLog.create({
            to: recipient,
            subject: String(subject).trim(),
            body: String(body),
            templateName,
            status: sent ? "sent" : "failed",
            error: sent ? "" : "SMTP transport failed",
        });
        results.push(log);
    }

    const anyFailed = results.some((r) => r.status === "failed");
    await logActivity({
        action: "Email Dispatched",
        category: "email",
        details: `Sent "${subject}" to ${recipients.join(", ")}`,
        status: anyFailed ? "warning" : "success",
        req,
    });

    if (anyFailed && results.every((r) => r.status === "failed")) {
        return res.status(500).json({ message: "Email delivery failed. Verify SMTP credentials in server .env.", result: results });
    }

    res.status(200).json({ message: `Email sent to ${recipients.length} recipient(s)!`, result: results });
});

exports.getEmailLogs = expressAsyncHandler(async (req, res) => {
    const result = await EmailLog.find().sort({ createdAt: -1 }).limit(100);
    res.status(200).json({ message: "Email logs fetched", result });
});

exports.deleteEmailLog = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    await EmailLog.findByIdAndDelete(id);
    res.status(200).json({ message: "Log deleted" });
});

exports.getTemplates = expressAsyncHandler(async (req, res) => {
    const result = await EmailTemplate.find().sort({ createdAt: -1 });
    res.status(200).json({ message: "Templates fetched", result });
});

exports.addTemplate = expressAsyncHandler(async (req, res) => {
    const { name, subject, category = "General", body } = req.body;
    if (!name || !subject || !body) {
        return res.status(400).json({ message: "Name, subject, and body are required" });
    }
    const created = await EmailTemplate.create({
        name: String(name).trim(),
        subject: String(subject).trim(),
        category,
        body: String(body),
    });
    res.status(200).json({ message: "Template saved", result: created });
});

exports.updateTemplate = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, subject, category, body } = req.body;
    const updated = await EmailTemplate.findByIdAndUpdate(
        id,
        { name, subject, category, body },
        { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Template not found" });
    res.status(200).json({ message: "Template updated", result: updated });
});

exports.deleteTemplate = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    await EmailTemplate.findByIdAndDelete(id);
    res.status(200).json({ message: "Template deleted" });
});

exports.getConfigStatus = expressAsyncHandler(async (req, res) => {
    res.status(200).json({
        configured: Boolean(process.env.FROM_EMAIL && process.env.EMAIL_PASS),
        senderEmail: process.env.FROM_EMAIL || process.env.MY_EMAIL || "Not configured",
    });
});
