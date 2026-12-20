const fs = require("fs");
const expressAsyncHandler = require("express-async-handler");
const { checkEmpty } = require("../utils/checkEmpty");
const cloudinary = require("../utils/cloudinary.config");
const Projects = require("../model/Projects");
const { upload } = require("../utils/upload");
const { logActivity } = require("../utils/auditLogger");

const safeUnlink = (p) => {
    if (p && fs.existsSync(p)) {
        try { fs.unlinkSync(p); } catch { /* ignore cleanup error */ }
    }
};

const parseTechList = (technology) => {
    if (Array.isArray(technology)) {
        return technology.map((t) => String(t).trim()).filter(Boolean);
    }
    return String(technology || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
};

const parseHighlights = (highlights) => {
    if (Array.isArray(highlights)) {
        return highlights.map((h) => String(h).trim()).filter(Boolean);
    }
    if (!highlights) return [];
    try {
        const parsed = JSON.parse(highlights);
        if (Array.isArray(parsed)) return parsed.map((h) => String(h).trim()).filter(Boolean);
    } catch {
        // fallback to newline / comma separation
    }
    return String(highlights)
        .split(/\r?\n/)
        .map((h) => h.trim())
        .filter(Boolean);
};

exports.addProjects = expressAsyncHandler(async (req, res) => {
    upload(req, res, async (err) => {
        try {
            if (err) {
                return res.status(400).json({ message: "Multer Error", error: err.message || err });
            }
            const {
                technology,
                desc,
                name,
                onlineLink,
                githubLink = "",
                category = "Full-Stack",
                status = "Live",
                featured = false,
                highlights = [],
                order = 0,
                hero: bodyHero,
            } = req.body;

            const { isError, error } = checkEmpty({ name, desc, technology, onlineLink });
            if (isError) {
                return res.status(400).json({ message: "All Fields Required", error });
            }

            let hero = typeof bodyHero === "string" ? bodyHero.trim() : "";
            if (req.file) {
                const { secure_url } = await cloudinary.uploader.upload(req.file.path);
                hero = secure_url;
            }
            if (!hero) {
                return res.status(400).json({ message: "Project cover image or URL is required" });
            }

            const created = await Projects.create({
                name: name.trim(),
                desc: desc.trim(),
                technology: parseTechList(technology),
                hero,
                onlineLink: onlineLink.trim(),
                githubLink: String(githubLink || "").trim(),
                category: category || "Full-Stack",
                status: status || "Live",
                featured: featured === true || featured === "true",
                highlights: parseHighlights(highlights),
                order: Number(order) || 0,
            });

            await logActivity({
                action: "Project Added",
                category: "project",
                details: `Created project "${created.name}" (${created.category})`,
                req,
            });

            return res.status(200).json({ message: "Project Add Success", result: created });
        } catch (error) {
            console.log(error);
            return res.status(500).json({ message: "Server Error", error: error.message });
        } finally {
            safeUnlink(req.file?.path);
        }
    });
});

exports.deleteProjects = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    const deleted = await Projects.findByIdAndDelete(id);
    if (deleted) {
        await logActivity({
            action: "Project Deleted",
            category: "project",
            details: `Deleted project "${deleted.name}"`,
            status: "warning",
            req,
        });
    }
    res.status(200).json({ message: "Project Delete Success" });
});

exports.bulkDeleteProjects = expressAsyncHandler(async (req, res) => {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ message: "No project IDs provided" });
    }
    const result = await Projects.deleteMany({ _id: { $in: ids } });
    await logActivity({
        action: "Projects Bulk Deleted",
        category: "project",
        details: `Deleted ${result.deletedCount} projects`,
        status: "warning",
        req,
    });
    res.status(200).json({ message: "Bulk Delete Success", deletedCount: result.deletedCount });
});

exports.updateProjects = expressAsyncHandler(async (req, res) => {
    upload(req, res, async (err) => {
        try {
            if (err) {
                return res.status(400).json({ message: "Multer Error", error: err.message || err });
            }
            const { id } = req.params;
            const {
                technology,
                desc,
                name,
                onlineLink,
                hero,
                githubLink,
                category,
                status,
                featured,
                highlights,
                order,
            } = req.body;

            const { isError, error } = checkEmpty({ name, desc, technology, onlineLink });
            if (isError) {
                return res.status(400).json({ message: "All Fields Required", error });
            }

            const updateData = {
                name: name.trim(),
                desc: desc.trim(),
                technology: parseTechList(technology),
                onlineLink: onlineLink.trim(),
            };

            if (githubLink !== undefined) updateData.githubLink = String(githubLink).trim();
            if (category !== undefined) updateData.category = category;
            if (status !== undefined) updateData.status = status;
            if (featured !== undefined) updateData.featured = featured === true || featured === "true";
            if (highlights !== undefined) updateData.highlights = parseHighlights(highlights);
            if (order !== undefined) updateData.order = Number(order) || 0;

            if (req.file) {
                const { secure_url } = await cloudinary.uploader.upload(req.file.path);
                updateData.hero = secure_url;
            } else if (hero) {
                updateData.hero = hero;
            }

            const updated = await Projects.findByIdAndUpdate(id, updateData, { new: true });
            await logActivity({
                action: "Project Updated",
                category: "project",
                details: `Updated project "${updated?.name || id}"`,
                req,
            });
            return res.status(200).json({ message: "Project Update Success", result: updated });
        } catch (error) {
            console.log(error);
            return res.status(500).json({ message: "Server Error", error: error.message });
        } finally {
            safeUnlink(req.file?.path);
        }
    });
});

exports.toggleFeatured = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    const project = await Projects.findById(id);
    if (!project) {
        return res.status(404).json({ message: "Project not found" });
    }
    project.featured = !project.featured;
    await project.save();
    await logActivity({
        action: project.featured ? "Project Featured" : "Project Unfeatured",
        category: "project",
        details: `${project.name} featured=${project.featured}`,
        req,
    });
    res.status(200).json({ message: "Project Updated", result: project });
});

exports.GetAllProjects = expressAsyncHandler(async (req, res) => {
    const result = await Projects.find().sort({ featured: -1, order: 1, updatedAt: -1, createdAt: -1 });
    res.status(200).json({ message: "Project Fetch Success", result });
});
