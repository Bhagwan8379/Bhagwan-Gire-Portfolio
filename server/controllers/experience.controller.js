const expressAsyncHandler = require("express-async-handler");
const Experience = require("../model/Experience");
const { logActivity } = require("../utils/auditLogger");

const parseArr = (val) => {
    if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
    return String(val || "")
        .split(/[\n,]/)
        .map((v) => v.trim())
        .filter(Boolean);
};

exports.getAllExperience = expressAsyncHandler(async (req, res) => {
    const result = await Experience.find().sort({ order: 1, updatedAt: -1, createdAt: -1 });
    res.status(200).json({ message: "Experience fetched", result });
});

exports.addExperience = expressAsyncHandler(async (req, res) => {
    const { role, company, location = "", type = "Full-Time", startDate, endDate = "Present", current = false, description = "", highlights = [], technologies = [], visible = true, order = 0 } = req.body;
    if (!role || !company || !startDate) {
        return res.status(400).json({ message: "Role, company, and start date are required" });
    }
    const created = await Experience.create({
        role: String(role).trim(),
        company: String(company).trim(),
        location: String(location || "").trim(),
        type,
        startDate: String(startDate).trim(),
        endDate: current ? "Present" : String(endDate || "Present").trim(),
        current: Boolean(current),
        description: String(description || "").trim(),
        highlights: parseArr(highlights),
        technologies: parseArr(technologies),
        visible: Boolean(visible),
        order: Number(order) || 0,
    });
    await logActivity({
        action: "Experience Added",
        category: "experience",
        details: `Added "${created.role}" at ${created.company}`,
        req,
    });
    res.status(200).json({ message: "Experience Added", result: created });
});

exports.updateExperience = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    const { role, company, location, type, startDate, endDate, current, description, highlights, technologies, visible, order } = req.body;
    const update = {};
    if (role !== undefined) update.role = String(role).trim();
    if (company !== undefined) update.company = String(company).trim();
    if (location !== undefined) update.location = String(location).trim();
    if (type !== undefined) update.type = type;
    if (startDate !== undefined) update.startDate = String(startDate).trim();
    if (current !== undefined) update.current = Boolean(current);
    if (endDate !== undefined || current !== undefined) {
        update.endDate = update.current ? "Present" : String(endDate || "Present").trim();
    }
    if (description !== undefined) update.description = String(description).trim();
    if (highlights !== undefined) update.highlights = parseArr(highlights);
    if (technologies !== undefined) update.technologies = parseArr(technologies);
    if (visible !== undefined) update.visible = Boolean(visible);
    if (order !== undefined) update.order = Number(order) || 0;

    const updated = await Experience.findByIdAndUpdate(id, update, { new: true });
    if (!updated) return res.status(404).json({ message: "Experience not found" });

    await logActivity({
        action: "Experience Updated",
        category: "experience",
        details: `Updated "${updated.role}" at ${updated.company}`,
        req,
    });
    res.status(200).json({ message: "Experience Updated", result: updated });
});

exports.deleteExperience = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    const deleted = await Experience.findByIdAndDelete(id);
    if (deleted) {
        await logActivity({
            action: "Experience Deleted",
            category: "experience",
            details: `Deleted "${deleted.role}" at ${deleted.company}`,
            status: "warning",
            req,
        });
    }
    res.status(200).json({ message: "Experience Deleted" });
});
