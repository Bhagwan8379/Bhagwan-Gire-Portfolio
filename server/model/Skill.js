const mongoose = require("mongoose");

const skillSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    category: {
        type: String,
        enum: ["Frontend", "Backend", "Mobile", "Database", "Security", "DevOps", "Tools"],
        default: "Frontend",
    },
    proficiency: { type: Number, min: 1, max: 100, default: 85 },
    level: { type: String, default: "Core Skill" },
    note: { type: String, default: "" },
    featured: { type: Boolean, default: true },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model("Skill", skillSchema);
