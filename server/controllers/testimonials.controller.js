const expressAsyncHandler = require("express-async-handler");
const Testimonial = require("../model/Testimonial");
const { logActivity } = require("../utils/auditLogger");

exports.getAllTestimonials = expressAsyncHandler(async (req, res) => {
    const result = await Testimonial.find().sort({ featured: -1, updatedAt: -1, createdAt: -1 });
    res.status(200).json({ message: "Testimonials fetched", result });
});

exports.addTestimonial = expressAsyncHandler(async (req, res) => {
    const { name, role, company = "", quote, rating = 5, avatar = "", projectRef = "", featured = true, visible = true } = req.body;
    if (!name || !role || !quote) {
        return res.status(400).json({ message: "Name, role, and quote are required" });
    }
    const created = await Testimonial.create({
        name: String(name).trim(),
        role: String(role).trim(),
        company: String(company || "").trim(),
        quote: String(quote).trim(),
        rating: Math.min(5, Math.max(1, Number(rating) || 5)),
        avatar: String(avatar || "").trim(),
        projectRef: String(projectRef || "").trim(),
        featured: Boolean(featured),
        visible: Boolean(visible),
    });
    await logActivity({
        action: "Testimonial Added",
        category: "testimonial",
        details: `Added review from ${created.name}`,
        req,
    });
    res.status(200).json({ message: "Testimonial Added", result: created });
});

exports.updateTestimonial = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, role, company, quote, rating, avatar, projectRef, featured, visible } = req.body;
    const update = {};
    if (name !== undefined) update.name = String(name).trim();
    if (role !== undefined) update.role = String(role).trim();
    if (company !== undefined) update.company = String(company).trim();
    if (quote !== undefined) update.quote = String(quote).trim();
    if (rating !== undefined) update.rating = Math.min(5, Math.max(1, Number(rating) || 5));
    if (avatar !== undefined) update.avatar = String(avatar).trim();
    if (projectRef !== undefined) update.projectRef = String(projectRef).trim();
    if (featured !== undefined) update.featured = Boolean(featured);
    if (visible !== undefined) update.visible = Boolean(visible);

    const updated = await Testimonial.findByIdAndUpdate(id, update, { new: true });
    if (!updated) return res.status(404).json({ message: "Testimonial not found" });

    await logActivity({
        action: "Testimonial Updated",
        category: "testimonial",
        details: `Updated review from ${updated.name}`,
        req,
    });
    res.status(200).json({ message: "Testimonial Updated", result: updated });
});

exports.deleteTestimonial = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    const deleted = await Testimonial.findByIdAndDelete(id);
    if (deleted) {
        await logActivity({
            action: "Testimonial Deleted",
            category: "testimonial",
            details: `Removed review from ${deleted.name}`,
            status: "warning",
            req,
        });
    }
    res.status(200).json({ message: "Testimonial Deleted" });
});
