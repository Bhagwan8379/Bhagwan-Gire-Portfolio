const mongoose = require("mongoose");

const siteSettingsSchema = new mongoose.Schema({
    key: { type: String, default: "global", unique: true },
    profile: {
        displayName: { type: String, default: "Bhagwan Gire" },
        roleTitle: { type: String, default: "Full-Stack & Mobile Developer" },
        tagline: { type: String, default: "Building Websites, Mobile Apps, REST APIs & Clean UIs That Feel Effortless." },
        bio: { type: String, default: "Full-Stack & Mobile Developer with 5 Months internship experience at Devata Tech Pvt. Ltd., Aurangabad and 5 freelance projects built independently." },
        city: { type: String, default: "Chhatrapati Sambhajinagar, India" },
        email: { type: String, default: "bhagwangire05@gmail.com" },
        phone: { type: String, default: "+91 8379832391" },
        availabilityStatus: { type: String, enum: ["available", "freelance", "busy"], default: "available" },
        availabilityText: { type: String, default: "Available for Work" },
        resumeUrl: { type: String, default: "" },
        resumePublicId: { type: String, default: "" },
        resumeResourceType: { type: String, default: "" },
        resumeFileName: { type: String, default: "" },
        resumeFileSize: { type: Number, default: 0 },
        resumeUpdatedAt: { type: Date, default: null },
        avatarUrl: { type: String, default: "https://res.cloudinary.com/dmolheokh/image/upload/v1744097393/Bhagwan_au3zhm.jpg" },
    },
    socials: {
        github: { type: String, default: "https://github.com/Bhagwan8379" },
        linkedin: { type: String, default: "https://www.linkedin.com/in/bhagwan-gire-84013a293/" },
        leetcode: { type: String, default: "https://leetcode.com/u/Bhagwan8379/" },
        twitter: { type: String, default: "" },
        instagram: { type: String, default: "" },
        website: { type: String, default: "https://bhagwan-gire-portfolio.vercel.app" },
    },
    seo: {
        metaTitle: { type: String, default: "Bhagwan Gire — Full-Stack & Mobile Developer" },
        metaDescription: { type: String, default: "Personal portfolio showcasing React, React Native, Node.js, Express, and MongoDB projects by Bhagwan Gire." },
        keywords: { type: String, default: "Bhagwan Gire, Full-Stack Developer, React, React Native, Node.js, Portfolio" },
        ogImage: { type: String, default: "https://res.cloudinary.com/dmolheokh/image/upload/v1744097393/Bhagwan_au3zhm.jpg" },
    },
    features: {
        showProjects: { type: Boolean, default: true },
        showSkills: { type: Boolean, default: true },
        showExperience: { type: Boolean, default: true },
        showEducation: { type: Boolean, default: true },
        showBlog: { type: Boolean, default: true },
        showTestimonials: { type: Boolean, default: true },
        enableContactForm: { type: Boolean, default: true },
        enableVoiceLogin: { type: Boolean, default: true },
        enableIntroAudio: { type: Boolean, default: true },
        maintenanceMode: { type: Boolean, default: false },
        maintenanceMessage: { type: String, default: "Portfolio is currently receiving an upgrade. Back shortly!" },
        defaultLayout: { type: String, default: "Layout1" },
        defaultDarkMode: { type: Boolean, default: true },
        enabledThemes: {
            type: [String],
            default: ["Layout1", "Layout6", "Layout7", "Layout8"],
        },
    },
}, { timestamps: true });

module.exports = mongoose.model("SiteSettings", siteSettingsSchema);
