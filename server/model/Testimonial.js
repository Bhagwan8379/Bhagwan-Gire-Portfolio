const mongoose = require("mongoose");

const testimonialSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    company: { type: String, default: "" },
    quote: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    avatar: { type: String, default: "" },
    projectRef: { type: String, default: "" },
    featured: { type: Boolean, default: true },
    visible: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model("Testimonial", testimonialSchema);
