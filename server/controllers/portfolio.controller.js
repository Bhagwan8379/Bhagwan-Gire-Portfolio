const expressAsyncHandler = require("express-async-handler");
const Projects = require("../model/Projects");
const Skill = require("../model/Skill");
const Experience = require("../model/Experience");
const Education = require("../model/Education");
const Certification = require("../model/Certification");
const Blog = require("../model/Blog");
const Testimonial = require("../model/Testimonial");
const SiteSettings = require("../model/SiteSettings");

let cacheEntry = null;
const CACHE_TTL_MS = 10 * 1000;

const sanitizePublicSettings = (doc) => {
    if (!doc) return null;
    const rawProfile = doc.profile || {};
    const {
        resumePublicId: _omitPublicId,
        resumeResourceType: _omitResourceType,
        ...publicProfile
    } = rawProfile;
    return {
        profile: publicProfile,
        socials: doc.socials || {},
        seo: doc.seo || {},
        features: doc.features || {},
    };
};

exports.clearPortfolioCache = () => {
    cacheEntry = null;
};

exports.getPublicPortfolio = expressAsyncHandler(async (req, res) => {
    const now = Date.now();
    res.setHeader("Cache-Control", "no-store, must-revalidate");

    if (cacheEntry && cacheEntry.expiresAt > now) {
        return res.status(200).json(cacheEntry.payload);
    }

    const [
        settingsDoc,
        projects,
        skills,
        experience,
        education,
        certifications,
        blogs,
        testimonials,
    ] = await Promise.all([
        SiteSettings.findOne({ key: "global" }).select("profile socials seo features -_id").lean(),
        Projects.find({ status: { $nin: ["Draft", "Archived"] } })
            .select("name desc technology hero onlineLink githubLink category status featured highlights order createdAt")
            .sort({ featured: -1, order: 1, updatedAt: -1, createdAt: -1 })
            .lean(),
        Skill.find({ visible: { $ne: false } })
            .select("name category proficiency level note featured order")
            .sort({ order: 1, proficiency: -1, updatedAt: -1, createdAt: -1 })
            .lean(),
        Experience.find({ visible: { $ne: false } })
            .select("role company location type startDate endDate current description highlights technologies order")
            .sort({ order: 1, updatedAt: -1, createdAt: -1 })
            .lean(),
        Education.find()
            .select("degree stream institute year college grade location description status createdAt")
            .sort({ updatedAt: -1, createdAt: -1 })
            .lean(),
        Certification.find({ visible: { $ne: false } })
            .select("title issuer issueDate expiryDate credentialId credentialUrl badgeImage certificateFileUrl certificateFileName certificateFileType certificateFileSize category skills description featured")
            .sort({ featured: -1, updatedAt: -1, createdAt: -1 })
            .lean(),
        Blog.find({ status: "Published" })
            .select("title slug excerpt content coverImage category tags featured readTime views createdAt")
            .sort({ featured: -1, updatedAt: -1, createdAt: -1 })
            .lean(),
        Testimonial.find({ visible: { $ne: false } })
            .select("name role company quote rating avatar projectRef featured")
            .sort({ featured: -1, updatedAt: -1, createdAt: -1 })
            .lean(),
    ]);

    const payload = {
        success: true,
        result: {
            settings: sanitizePublicSettings(settingsDoc),
            projects,
            skills,
            experience,
            education,
            certifications,
            blogs,
            testimonials,
        },
    };

    cacheEntry = { payload, expiresAt: now + CACHE_TTL_MS };
    return res.status(200).json(payload);
});
