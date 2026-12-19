const mongoose = require("mongoose");

const certificationSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    issuer: { type: String, required: true, trim: true },
    issueDate: { type: String, required: true, trim: true },
    expiryDate: { type: String, default: "No Expiry", trim: true },
    credentialId: { type: String, default: "", trim: true },
    credentialUrl: { type: String, default: "", trim: true },
    badgeImage: { type: String, default: "" },
    certificateFileUrl: { type: String, default: "" },
    certificateFileName: { type: String, default: "" },
    certificateFileType: { type: String, default: "" },
    certificateFileSize: { type: Number, default: 0 },
    certificatePublicId: { type: String, default: "" },
    category: {
        type: String,
        enum: ["Full-Stack", "Frontend", "Backend", "Mobile", "Cloud & DevOps", "Database", "Security", "Other"],
        default: "Full-Stack",
    },
    skills: { type: [String], default: [] },
    description: { type: String, default: "" },
    featured: { type: Boolean, default: true },
    visible: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model("Certification", certificationSchema);
