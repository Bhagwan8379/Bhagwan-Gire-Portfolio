const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    excerpt: { type: String, default: "" },
    content: { type: String, required: true },
    coverImage: { type: String, default: "" },
    category: { type: String, default: "Engineering" },
    tags: { type: [String], default: [] },
    status: { type: String, enum: ["Published", "Draft"], default: "Draft" },
    featured: { type: Boolean, default: false },
    readTime: { type: Number, default: 3 },
    views: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model("Blog", blogSchema);
