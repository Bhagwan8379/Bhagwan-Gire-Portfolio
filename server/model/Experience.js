const mongoose = require("mongoose");

const experienceSchema = new mongoose.Schema({
    role: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, default: "" },
    type: {
        type: String,
        enum: ["Internship", "Full-Time", "Freelance", "Contract", "Part-Time"],
        default: "Full-Time",
    },
    startDate: { type: String, required: true },
    endDate: { type: String, default: "Present" },
    current: { type: Boolean, default: false },
    description: { type: String, default: "" },
    highlights: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model("Experience", experienceSchema);
