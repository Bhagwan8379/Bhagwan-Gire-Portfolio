const mongoose = require("mongoose");

const whatsAppTemplateSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    category: { type: String, default: "General" },
    body: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model("WhatsAppTemplate", whatsAppTemplateSchema);
