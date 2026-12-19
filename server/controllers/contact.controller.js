const expressAsyncHandler = require("express-async-handler");
const validator = require("validator");
const Contacts = require("../model/Contacts");
const EmailLog = require("../model/EmailLog");
const sendEmail = require("../utils/email");
const { checkEmpty } = require("../utils/checkEmpty");
const { logActivity } = require("../utils/auditLogger");
const { escapeHtml } = require("../middleware/security");

exports.sendMessage = expressAsyncHandler(async (req, res) => {
    const { name, email, message } = req.body;
    const { isError, error } = checkEmpty({ name, email, message });
    if (isError) {
        return res.status(400).json({ message: "All Fields Required", error });
    }
    const cleanName = String(name).trim().slice(0, 120);
    const cleanEmail = String(email).trim().slice(0, 180);
    const cleanMessage = String(message).trim().slice(0, 3000);
    if (!validator.isEmail(cleanEmail)) {
        return res.status(400).json({ message: "Enter a Valid Email" });
    }
    await Contacts.create({ name: cleanName, email: cleanEmail, message: cleanMessage, status: "unread" });

    const safeName = escapeHtml(cleanName);
    const safeEmail = escapeHtml(cleanEmail);
    const safeMsg = escapeHtml(cleanMessage);

    // Notify portfolio owner
    sendEmail({
        email: process.env.MY_EMAIL,
        subject: "New Message From Portfolio!",
        message: `
        <div style="background: linear-gradient(145deg, #0f0c20, #15102a); padding: 40px; border-radius: 24px; border: 1px solid rgba(255, 255, 255, 0.08); max-width: 640px; margin: auto; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; box-shadow: 0 15px 40px rgba(0, 0, 0, 0.5);">
            <div style="text-align: center;">
                <h1 style="color: #ffffff; font-size: 26px; font-weight: 700; margin: 0 0 10px 0;">New Message Received!</h1>
                <p style="color: #a78bfa; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; margin: 0 0 25px 0;">Portfolio Contact Form</p>
            </div>
            <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 16px; padding: 24px; margin-bottom: 30px;">
                <p style="color: #ffffff; font-size: 15px; font-weight: 600; margin: 0 0 8px;">From: ${safeName}</p>
                <p style="color: #a78bfa; font-size: 14px; margin: 0 0 16px;">Email: <a href="mailto:${safeEmail}" style="color: #a78bfa;">${safeEmail}</a></p>
                <div style="background: rgba(139, 92, 246, 0.04); border-left: 3px solid #8b5cf6; padding: 16px 20px; color: rgba(255, 255, 255, 0.9); font-size: 14px; line-height: 1.6;">
                    "${safeMsg}"
                </div>
            </div>
        </div>`
    });

    // Send confirmation to sender
    sendEmail({
        email: cleanEmail,
        subject: "Thank You for Visiting My Portfolio!",
        message: `
              <div style="background: linear-gradient(145deg, #f3e7e9, #e3eeff); padding: 40px; border-radius: 20px; border: 1px solid #ddd; max-width: 640px; margin: auto; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
                <div style="text-align: center;">
                  <h1 style="color: #d4af37; font-size: 32px; font-weight: bold; margin: 20px 0;">✨ Thank You for Visiting! ✨</h1>
                  <p style="font-size: 16px; color: #444; line-height: 1.6;">I truly appreciate your time and interest in exploring my portfolio. I will get back to you shortly.</p>
                  <hr style="margin: 28px auto; width: 80%; border: none; border-top: 1px solid #ddd;"/>
                  <p style="font-size: 15px; color: #555; line-height: 1.8;">
                    <strong style="color: #d4af37; font-size: 16px;">Bhagwan Gire</strong><br/>
                    <span>Full-Stack Developer | Mobile App Developer</span><br/>
                    📧 <a href="mailto:bhagwangire05@gmail.com" style="color: #c49b0b; text-decoration: none;">bhagwangire05@gmail.com</a>
                  </p>
                </div>
              </div>`
    });

    res.status(200).json({ message: "Message Send Success" });
});

exports.deleteMessage = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    const deleted = await Contacts.findByIdAndDelete(id);
    if (deleted) {
        await logActivity({
            action: "Contact Message Deleted",
            category: "contact",
            details: `Deleted inquiry from ${deleted.name} (${deleted.email})`,
            status: "warning",
            req,
        });
    }
    res.status(200).json({ message: "Message Delete Success" });
});

exports.bulkDeleteMessages = expressAsyncHandler(async (req, res) => {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ message: "No message IDs provided" });
    }
    const result = await Contacts.deleteMany({ _id: { $in: ids } });
    await logActivity({
        action: "Contacts Bulk Deleted",
        category: "contact",
        details: `Deleted ${result.deletedCount} contact inquiries`,
        status: "warning",
        req,
    });
    res.status(200).json({ message: "Bulk Delete Success", deletedCount: result.deletedCount });
});

exports.updateMessageStatus = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status, starred, notes } = req.body;
    const contact = await Contacts.findById(id);
    if (!contact) {
        return res.status(404).json({ message: "Contact message not found" });
    }

    if (status !== undefined) contact.status = status;
    if (starred !== undefined) contact.starred = Boolean(starred);
    if (notes !== undefined) contact.notes = String(notes);

    await contact.save();
    res.status(200).json({ message: "Message Updated", result: contact });
});

exports.markAllRead = expressAsyncHandler(async (req, res) => {
    await Contacts.updateMany({ status: "unread" }, { $set: { status: "read" } });
    res.status(200).json({ message: "All messages marked as read" });
});

exports.replyToMessage = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    const { subject, body } = req.body;
    if (!body || !String(body).trim()) {
        return res.status(400).json({ message: "Reply message body is required" });
    }

    const contact = await Contacts.findById(id);
    if (!contact) {
        return res.status(404).json({ message: "Contact message not found" });
    }

    const finalSubject = (subject && subject.trim()) || `Re: Portfolio Inquiry from ${contact.name}`;
    const htmlMessage = `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 28px; background: #fafafa; color: #17181c; border-radius: 16px; border: 1px solid #e5e7eb;">
            <p style="font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #ff4d00; font-weight: 700; margin: 0 0 8px;">Bhagwan Gire · Portfolio</p>
            <h2 style="margin: 0 0 16px; font-size: 20px;">Hi ${escapeHtml(contact.name)},</h2>
            <div style="font-size: 15px; line-height: 1.7; color: #374151; white-space: pre-wrap;">${escapeHtml(String(body).trim())}</div>
            <hr style="margin: 24px 0; border: none; border-top: 1px solid #e5e7eb;" />
            <p style="font-size: 13px; color: #6b7280; margin: 0;">
                Best regards,<br/>
                <strong style="color: #111827;">Bhagwan Gire</strong> · Full-Stack & Mobile Developer
            </p>
        </div>
    `;

    const sent = await sendEmail({
        email: contact.email,
        subject: finalSubject,
        message: htmlMessage,
    });

    await EmailLog.create({
        to: contact.email,
        subject: finalSubject,
        body: String(body).trim(),
        templateName: "Inbox Reply",
        status: sent ? "sent" : "failed",
        error: sent ? "" : "SMTP send failed (check FROM_EMAIL / EMAIL_PASS)",
        relatedContactId: contact._id,
    });

    if (!sent) {
        return res.status(500).json({ message: "Failed to send email reply. Check email configuration." });
    }

    contact.status = "replied";
    contact.repliedAt = new Date();
    contact.replies.push({ subject: finalSubject, body: String(body).trim(), sentAt: new Date() });
    await contact.save();

    await logActivity({
        action: "Email Reply Sent",
        category: "contact",
        details: `Replied to ${contact.name} (${contact.email})`,
        req,
    });

    res.status(200).json({ message: "Reply Sent Successfully", result: contact });
});

exports.getAllMessage = expressAsyncHandler(async (req, res) => {
    const result = await Contacts.find().sort({ createdAt: -1 });
    res.status(200).json({ message: "Message Fetch Success", result });
});
