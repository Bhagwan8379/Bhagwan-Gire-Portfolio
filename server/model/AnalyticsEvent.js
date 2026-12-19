const mongoose = require("mongoose");

const analyticsEventSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ["page_view", "project_click", "resume_download", "contact_submit", "theme_switch", "social_click", "blog_view"],
        default: "page_view",
    },
    path: { type: String, default: "/" },
    label: { type: String, default: "" },
    theme: { type: String, default: "Layout1" },
    device: { type: String, enum: ["desktop", "mobile", "tablet"], default: "desktop" },
    browser: { type: String, default: "Unknown" },
    referrer: { type: String, default: "Direct" },
    sessionId: { type: String, default: "" },
}, { timestamps: true });

module.exports = mongoose.model("AnalyticsEvent", analyticsEventSchema);
