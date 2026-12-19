const mongoose = require("mongoose");

const educationSchema = new mongoose.Schema({
    degree: { type: String, required: true },
    stream: { type: String, required: true },
    institute: { type: String, required: true },
    year: { type: String, required: true },
    college: { type: String, default: "" },
    grade: { type: String, default: "" },
    location: { type: String, default: "" },
    description: { type: String, default: "" },
    status: { type: String, enum: ["Completed", "Pursuing"], default: "Completed" },
}, { timestamps: true });

module.exports = mongoose.model("Education", educationSchema);
