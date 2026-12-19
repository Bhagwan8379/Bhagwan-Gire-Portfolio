const mongoose = require("mongoose");

const emailLogSchema = new mongoose.Schema({
    to: { type: String, required: true },
    subject: { type: String, required: true },
    body: { type: String, required: true },
    templateName: { type: String, default: "Custom" },
    status: { type: String, enum: ["sent", "failed"], default: "sent" },
    error: { type: String, default: "" },
    relatedContactId: { type: mongoose.Schema.Types.ObjectId, ref: "Contact" },
}, { timestamps: true });

module.exports = mongoose.model("EmailLog", emailLogSchema);
