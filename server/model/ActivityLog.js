const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema({
    action: { type: String, required: true },
    category: { type: String, default: "general" },
    details: { type: String, default: "" },
    status: { type: String, enum: ["success", "warning", "error"], default: "success" },
    actor: { type: String, default: "Admin" },
    ip: { type: String, default: "" },
    userAgent: { type: String, default: "" },
}, { timestamps: true });

module.exports = mongoose.model("ActivityLog", activityLogSchema);
