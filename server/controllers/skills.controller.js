const expressAsyncHandler = require("express-async-handler");
const Skill = require("../model/Skill");
const { logActivity } = require("../utils/auditLogger");

exports.getAllSkills = expressAsyncHandler(async (req, res) => {
    const result = await Skill.find().sort({ order: 1, updatedAt: -1, createdAt: -1 });
    res.status(200).json({ message: "Skills fetched", result });
});

exports.addSkill = expressAsyncHandler(async (req, res) => {
    const { name, category = "Frontend", proficiency = 85, level = "Core Skill", note = "", featured = true, visible = true, order = 0 } = req.body;
    if (!name || !String(name).trim()) {
        return res.status(400).json({ message: "Skill name is required" });
    }
    const created = await Skill.create({
        name: String(name).trim(),
        category,
        proficiency: Math.min(100, Math.max(1, Number(proficiency) || 85)),
        level,
        note: String(note || "").trim(),
        featured: Boolean(featured),
        visible: Boolean(visible),
        order: Number(order) || 0,
    });
    await logActivity({
        action: "Skill Added",
        category: "skill",
        details: `Added skill "${created.name}" (${created.category})`,
        req,
    });
    res.status(200).json({ message: "Skill Added", result: created });
});

exports.updateSkill = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, category, proficiency, level, note, featured, visible, order } = req.body;
    const update = {};
    if (name !== undefined) update.name = String(name).trim();
    if (category !== undefined) update.category = category;
    if (proficiency !== undefined) update.proficiency = Math.min(100, Math.max(1, Number(proficiency) || 85));
    if (level !== undefined) update.level = level;
    if (note !== undefined) update.note = String(note).trim();
    if (featured !== undefined) update.featured = Boolean(featured);
    if (visible !== undefined) update.visible = Boolean(visible);
    if (order !== undefined) update.order = Number(order) || 0;

    const updated = await Skill.findByIdAndUpdate(id, update, { new: true });
    if (!updated) return res.status(404).json({ message: "Skill not found" });

    await logActivity({
        action: "Skill Updated",
        category: "skill",
        details: `Updated skill "${updated.name}"`,
        req,
    });
    res.status(200).json({ message: "Skill Updated", result: updated });
});

exports.deleteSkill = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    const deleted = await Skill.findByIdAndDelete(id);
    if (deleted) {
        await logActivity({
            action: "Skill Deleted",
            category: "skill",
            details: `Removed skill "${deleted.name}"`,
            status: "warning",
            req,
        });
    }
    res.status(200).json({ message: "Skill Deleted" });
});
