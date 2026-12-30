const fs = require("fs");
const path = require("path");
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
const cloudinary = require("../utils/cloudinary.config");
const { uploadResumeFile } = require("../utils/upload");
const { clearPortfolioCache } = require("./portfolio.controller");
const { logActivity } = require("../utils/auditLogger");

const RESUME_MANAGED_FIELDS = [
    "resumeUrl",
    "resumePublicId",
    "resumeResourceType",
    "resumeFileName",
    "resumeFileSize",
    "resumeUpdatedAt",
];

const safeUnlink = (filePath) => {
    if (filePath && fs.existsSync(filePath)) {
        try {
            fs.unlinkSync(filePath);
        } catch {
            // ignore temp cleanup errors
        }
    }
};

const isPdfFile = (filePath) => {
    const fd = fs.openSync(filePath, "r");
    try {
        const buffer = Buffer.alloc(1024);
        const bytesRead = fs.readSync(fd, buffer, 0, 1024, 0);
        return buffer.subarray(0, bytesRead).includes(Buffer.from("%PDF-"));
    } finally {
        fs.closeSync(fd);
    }
};

const runSingleUpload = (middleware, req, res) =>
    new Promise((resolve, reject) => {
        middleware(req, res, (err) => {
            if (err) reject(err);
            else resolve();
        });
    });

const extractCloudinaryPublicId = (url = "") => {
    const clean = String(url || "").split("?")[0];
    const match = clean.match(/\/(?:raw|image|video)\/upload\/(?:v\d+\/)?(.+)$/);
    if (!match) return "";
    return decodeURIComponent(match[1]);
};

const destroyPreviousResumeAsset = async ({ publicId, resourceType, fallbackUrl, skipPublicId }) => {
    const targetId = publicId || extractCloudinaryPublicId(fallbackUrl);
    if (!targetId || targetId === skipPublicId) return false;

    const candidateTypes = Array.from(
        new Set([resourceType, "raw", "image"].filter(Boolean))
    );

    for (const rt of candidateTypes) {
        try {
            const resp = await cloudinary.uploader.destroy(targetId, {
                resource_type: rt,
                invalidate: true,
            });
            if (resp?.result === "ok") {
                return true;
            }
        } catch (err) {
            console.warn(`Cloudinary resume cleanup (${rt}) warning:`, err.message);
        }
    }
    return false;
};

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

    if (profile && typeof profile === "object") {
        const sanitizedProfile = { ...profile };
        RESUME_MANAGED_FIELDS.forEach((field) => {
            delete sanitizedProfile[field];
        });
        settings.profile = { ...settings.profile.toObject(), ...sanitizedProfile };
    }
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
    clearPortfolioCache();
    await logActivity({
        action: "Site Settings Updated",
        category: "settings",
        details: "Updated global portfolio settings / feature flags / SEO",
        req,
    });
    res.status(200).json({ success: true, message: "Settings saved successfully", result: settings });
});

exports.updateResume = expressAsyncHandler(async (req, res) => {
    try {
        try {
            await runSingleUpload(uploadResumeFile, req, res);
        } catch (uploadErr) {
            const message =
                uploadErr?.code === "LIMIT_FILE_SIZE"
                    ? "Resume PDF is too large. Maximum allowed size is 10 MB."
                    : uploadErr?.message || "Invalid resume file upload.";
            return res.status(400).json({ success: false, message });
        }

        if (!req.file) {
            return res.status(400).json({ success: false, message: "Please select a PDF resume file to upload." });
        }

        if (!isPdfFile(req.file.path)) {
            return res.status(400).json({ success: false, message: "Uploaded file is not a valid PDF document." });
        }

        if (!process.env.CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
            return res.status(500).json({ success: false, message: "Cloudinary storage is not configured on the server." });
        }

        const settings = await ensureGlobalSettings();
        const currentProfile = settings.profile?.toObject ? settings.profile.toObject() : (settings.profile || {});
        const oldPublicId = currentProfile.resumePublicId || "";
        const oldResourceType = currentProfile.resumeResourceType || "raw";
        const oldResumeUrl = currentProfile.resumeUrl || "";
        const oldFileName = currentProfile.resumeFileName || "";

        const safeBase = path
            .basename(req.file.originalname || "resume", path.extname(req.file.originalname || ".pdf"))
            .replace(/[^a-zA-Z0-9_-]/g, "_")
            .slice(0, 60) || "resume";

        const uploaded = await cloudinary.uploader.upload(req.file.path, {
            folder: "resumes",
            resource_type: "raw",
            public_id: `${Date.now()}_${safeBase}.pdf`,
        });

        // Remove previous uploaded resume from Cloudinary before saving the replacement
        const previousRemoved = await destroyPreviousResumeAsset({
            publicId: oldPublicId,
            resourceType: oldResourceType,
            fallbackUrl: oldResumeUrl,
            skipPublicId: uploaded.public_id,
        });

        settings.profile = {
            ...currentProfile,
            resumeUrl: uploaded.secure_url,
            resumePublicId: uploaded.public_id || "",
            resumeResourceType: uploaded.resource_type || "raw",
            resumeFileName: req.file.originalname || `${safeBase}.pdf`,
            resumeFileSize: req.file.size || 0,
            resumeUpdatedAt: new Date(),
        };

        await settings.save();
        clearPortfolioCache();

        await logActivity({
            action: "Resume Updated",
            category: "settings",
            details: oldFileName
                ? `Replaced "${oldFileName}" with "${settings.profile.resumeFileName}"`
                : `Uploaded "${settings.profile.resumeFileName}"`,
            req,
        });

        return res.status(200).json({
            success: true,
            message: oldResumeUrl
                ? "Previous resume removed and new resume uploaded successfully."
                : "Resume uploaded successfully.",
            previousRemoved,
            result: settings,
        });
    } finally {
        safeUnlink(req.file?.path);
    }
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
