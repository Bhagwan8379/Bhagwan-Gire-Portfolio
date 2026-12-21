const expressAsyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const SiteSettings = require("../model/SiteSettings");
const Projects = require("../model/Projects");
const Education = require("../model/Education");
const Contacts = require("../model/Contacts");
const Skill = require("../model/Skill");
const Experience = require("../model/Experience");
const Blog = require("../model/Blog");
const Testimonial = require("../model/Testimonial");
const Certification = require("../model/Certification");
const EmailLog = require("../model/EmailLog");
const EmailTemplate = require("../model/EmailTemplate");
const ActivityLog = require("../model/ActivityLog");
const { logActivity } = require("../utils/auditLogger");

const ensureGlobalSettings = async () => {
    let settings = await SiteSettings.findOne({ key: "global" });
    if (!settings) {
        settings = await SiteSettings.create({ key: "global" });
    }
    return settings;
};

exports.getSettings = expressAsyncHandler(async (req, res) => {
    const settings = await ensureGlobalSettings();
    res.status(200).json({ success: true, result: settings });
});

const VALID_THEMES = ["Layout1", "Layout6", "Layout7", "Layout8"];

exports.updateSettings = expressAsyncHandler(async (req, res) => {
    const settings = await ensureGlobalSettings();
    const { profile, socials, seo, features } = req.body;

    if (profile) settings.profile = { ...settings.profile.toObject(), ...profile };
    if (socials) settings.socials = { ...settings.socials.toObject(), ...socials };
    if (seo) settings.seo = { ...settings.seo.toObject(), ...seo };
    if (features) {
        const nextFeatures = { ...settings.features.toObject(), ...features };
        if (Array.isArray(features.enabledThemes)) {
            const cleaned = Array.from(
                new Set(features.enabledThemes.filter((id) => VALID_THEMES.includes(id)))
            );
            if (cleaned.length === 0) {
                return res.status(400).json({ message: "At least one theme must remain enabled." });
            }
            nextFeatures.enabledThemes = cleaned;
            if (!cleaned.includes(nextFeatures.defaultLayout)) {
                nextFeatures.defaultLayout = cleaned[0];
            }
        }
        settings.features = nextFeatures;
    }

    await settings.save();
    await logActivity({
        action: "Site Settings Updated",
        category: "settings",
        details: "Updated global portfolio settings / feature flags / SEO",
        req,
    });
    res.status(200).json({ success: true, message: "Settings saved successfully", result: settings });
});

exports.getSystemHealth = expressAsyncHandler(async (req, res) => {
    const [projects, education, contacts, unreadContacts, skills, experience, blogs, publishedBlogs, testimonials, certifications, emailsSent, auditLogs] = await Promise.all([
        Projects.countDocuments(),
        Education.countDocuments(),
        Contacts.countDocuments(),
        Contacts.countDocuments({ status: "unread" }),
        Skill.countDocuments(),
        Experience.countDocuments(),
        Blog.countDocuments(),
        Blog.countDocuments({ status: "Published" }),
        Testimonial.countDocuments(),
        Certification.countDocuments(),
        EmailLog.countDocuments({ status: "sent" }),
        ActivityLog.countDocuments(),
    ]);

    const memoryMb = Math.round((process.memoryUsage().rss / 1024 / 1024) * 10) / 10;

    res.status(200).json({
        success: true,
        result: {
            database: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
            uptimeSeconds: Math.floor(process.uptime()),
            nodeVersion: process.version,
            memoryMb,
            services: {
                cloudinary: Boolean(process.env.CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET),
                smtpEmail: Boolean(process.env.FROM_EMAIL && process.env.EMAIL_PASS),
                jwtAuth: Boolean(process.env.JWT_KEY),
            },
            counts: {
                projects,
                education,
                contacts,
                unreadContacts,
                skills,
                experience,
                blogs,
                publishedBlogs,
                testimonials,
                certifications,
                emailsSent,
                auditLogs,
            },
        },
    });
});

exports.exportBackup = expressAsyncHandler(async (req, res) => {
    const [projects, education, contacts, skills, experience, blogs, testimonials, certifications, settings, templates] = await Promise.all([
        Projects.find().lean(),
        Education.find().lean(),
        Contacts.find().lean(),
        Skill.find().lean(),
        Experience.find().lean(),
        Blog.find().lean(),
        Testimonial.find().lean(),
        Certification.find().lean(),
        SiteSettings.findOne({ key: "global" }).lean(),
        EmailTemplate.find().lean(),
    ]);

    await logActivity({
        action: "Portfolio Backup Exported",
        category: "settings",
        details: "Exported full JSON snapshot of portfolio database",
        req,
    });

    res.status(200).json({
        exportedAt: new Date().toISOString(),
        version: "2.0",
        data: {
            settings,
            projects,
            skills,
            experience,
            education,
            blogs,
            testimonials,
            certifications,
            contacts,
            emailTemplates: templates,
        },
    });
});
