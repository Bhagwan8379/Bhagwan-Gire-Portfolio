const mongoose = require("mongoose");

const whatsAppLogSchema = new mongoose.Schema({
    to: { type: String, required: true, trim: true },
    recipientName: { type: String, default: "", trim: true },
    message: { type: String, required: true },
    templateName: { type: String, default: "Custom" },
    status: { type: String, enum: ["sent", "failed"], default: "sent" },
    error: { type: String, default: "" },
    messageId: { type: String, default: "" },
    direction: { type: String, enum: ["out", "in"], default: "out" },
}, { timestamps: true });

module.exports = mongoose.model("WhatsAppLog", whatsAppLogSchema);
