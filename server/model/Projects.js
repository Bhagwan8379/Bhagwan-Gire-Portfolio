const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({
    name: { type: String, required: true },
    desc: { type: String, required: true },
    technology: { type: [String], required: true },
    hero: { type: String, required: true },
    onlineLink: { type: String, required: true },
    githubLink: { type: String, default: "" },
    category: { type: String, default: "Full-Stack" },
    status: { type: String, enum: ["Live", "In Progress", "Draft", "Archived"], default: "Live" },
    featured: { type: Boolean, default: false },
    highlights: { type: [String], default: [] },
    order: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model("Projects", projectSchema);
