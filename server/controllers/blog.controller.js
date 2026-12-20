const fs = require("fs");
const expressAsyncHandler = require("express-async-handler");
const Blog = require("../model/Blog");
const cloudinary = require("../utils/cloudinary.config");
const { upload } = require("../utils/upload");
const { logActivity } = require("../utils/auditLogger");

const safeUnlink = (p) => {
    if (p && fs.existsSync(p)) {
        try { fs.unlinkSync(p); } catch { /* ignore cleanup error */ }
    }
};

const makeSlug = (text) =>
    String(text || "")
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");

const calcReadTime = (content) => {
    const words = String(content || "").trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
};

const parseTags = (tags) => {
    if (Array.isArray(tags)) return tags.map((t) => String(t).trim()).filter(Boolean);
    return String(tags || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
};

exports.getAllBlogs = expressAsyncHandler(async (req, res) => {
    const result = await Blog.find().sort({ updatedAt: -1, createdAt: -1 });
    res.status(200).json({ message: "Blogs fetched", result });
});

exports.addBlog = expressAsyncHandler(async (req, res) => {
    upload(req, res, async (err) => {
        try {
            if (err) return res.status(400).json({ message: "Upload Error", error: err.message });
            const { title, slug, excerpt = "", content, coverImage = "", category = "Engineering", tags = "", status = "Draft", featured = false } = req.body;
            if (!title || !content) {
                return res.status(400).json({ message: "Title and content are required" });
            }

            let finalCover = String(coverImage || "").trim();
            if (req.file) {
                const { secure_url } = await cloudinary.uploader.upload(req.file.path);
                finalCover = secure_url;
            }

            let finalSlug = makeSlug(slug || title);
            const exists = await Blog.findOne({ slug: finalSlug });
            if (exists) {
                finalSlug = `${finalSlug}-${Date.now().toString().slice(-4)}`;
            }

            const created = await Blog.create({
                title: String(title).trim(),
                slug: finalSlug,
                excerpt: String(excerpt || content.slice(0, 160)).trim(),
                content: String(content),
                coverImage: finalCover,
                category: String(category || "Engineering").trim(),
                tags: parseTags(tags),
                status: status === "Published" ? "Published" : "Draft",
                featured: featured === true || featured === "true",
                readTime: calcReadTime(content),
            });

            await logActivity({
                action: "Blog Article Created",
                category: "blog",
                details: `Created "${created.title}" (${created.status})`,
                req,
            });
            res.status(200).json({ message: "Article Created", result: created });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Server Error", error: error.message });
        } finally {
            safeUnlink(req.file?.path);
        }
    });
});

exports.updateBlog = expressAsyncHandler(async (req, res) => {
    upload(req, res, async (err) => {
        try {
            if (err) return res.status(400).json({ message: "Upload Error", error: err.message });
            const { id } = req.params;
            const { title, slug, excerpt, content, coverImage, category, tags, status, featured } = req.body;
            const blog = await Blog.findById(id);
            if (!blog) return res.status(404).json({ message: "Blog not found" });

            if (title !== undefined) blog.title = String(title).trim();
            if (slug !== undefined && String(slug).trim()) blog.slug = makeSlug(slug);
            if (excerpt !== undefined) blog.excerpt = String(excerpt).trim();
            if (content !== undefined) {
                blog.content = String(content);
                blog.readTime = calcReadTime(content);
            }
            if (category !== undefined) blog.category = String(category).trim();
            if (tags !== undefined) blog.tags = parseTags(tags);
            if (status !== undefined) blog.status = status === "Published" ? "Published" : "Draft";
            if (featured !== undefined) blog.featured = featured === true || featured === "true";

            if (req.file) {
                const { secure_url } = await cloudinary.uploader.upload(req.file.path);
                blog.coverImage = secure_url;
            } else if (coverImage !== undefined) {
                blog.coverImage = String(coverImage).trim();
            }

            await blog.save();
            await logActivity({
                action: "Blog Article Updated",
                category: "blog",
                details: `Updated "${blog.title}" (${blog.status})`,
                req,
            });
            res.status(200).json({ message: "Article Updated", result: blog });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Server Error", error: error.message });
        } finally {
            safeUnlink(req.file?.path);
        }
    });
});

exports.toggleBlogStatus = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    const blog = await Blog.findById(id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });
    blog.status = blog.status === "Published" ? "Draft" : "Published";
    await blog.save();
    await logActivity({
        action: blog.status === "Published" ? "Blog Published" : "Blog Unpublished",
        category: "blog",
        details: `"${blog.title}" set to ${blog.status}`,
        req,
    });
    res.status(200).json({ message: "Status Updated", result: blog });
});

exports.deleteBlog = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    const deleted = await Blog.findByIdAndDelete(id);
    if (deleted) {
        await logActivity({
            action: "Blog Deleted",
            category: "blog",
            details: `Deleted "${deleted.title}"`,
            status: "warning",
            req,
        });
    }
    res.status(200).json({ message: "Article Deleted" });
});
