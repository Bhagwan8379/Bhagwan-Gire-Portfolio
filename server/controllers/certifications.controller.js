const fs = require("fs");
const path = require("path");
const expressAsyncHandler = require("express-async-handler");
const Certification = require("../model/Certification");
const cloudinary = require("../utils/cloudinary.config");
const { uploadCertificationFiles } = require("../utils/upload");
const { logActivity } = require("../utils/auditLogger");

const parseSkills = (skills) => {
    if (Array.isArray(skills)) return skills.map((s) => String(s).trim()).filter(Boolean);
    return String(skills || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
};

const safeUnlink = (filePath) => {
    if (filePath && fs.existsSync(filePath)) {
        try {
            fs.unlinkSync(filePath);
        } catch {
            // ignore temp cleanup errors
        }
    }
};

const inferFileType = (nameOrUrl = "", mimetype = "") => {
    const clean = String(nameOrUrl).split("?")[0].toLowerCase();
    const ext = path.extname(clean);
    if (mimetype === "application/pdf" || ext === ".pdf") return "pdf";
    if (mimetype.startsWith("image/") || [".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext)) return "image";
    if ([".doc", ".docx", ".txt", ".rtf", ".odt", ".ppt", ".pptx"].includes(ext)) return "document";
    return clean ? "document" : "";
};

const uploadCertAssetToCloudinary = async (file) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const fileType = inferFileType(file.originalname, file.mimetype || "");
    const safeBase = path
        .basename(file.originalname || "certificate", ext)
        .replace(/[^a-zA-Z0-9_-]/g, "_")
        .slice(0, 60) || "certificate";

    if (fileType === "image") {
        const uploaded = await cloudinary.uploader.upload(file.path, {
            folder: "certifications",
            resource_type: "image",
        });
        return {
            url: uploaded.secure_url,
            publicId: uploaded.public_id || "",
            fileName: file.originalname,
            fileType: "image",
            fileSize: file.size || 0,
        };
    }

    const uploaded = await cloudinary.uploader.upload(file.path, {
        folder: "certifications",
        resource_type: "raw",
        public_id: `${Date.now()}_${safeBase}${ext}`,
    });
    return {
        url: uploaded.secure_url,
        publicId: uploaded.public_id || "",
        fileName: file.originalname,
        fileType,
        fileSize: file.size || 0,
    };
};

exports.getAllCertifications = expressAsyncHandler(async (req, res) => {
    const result = await Certification.find().sort({ featured: -1, updatedAt: -1, createdAt: -1 });
    res.status(200).json({ message: "Certifications fetched", result });
});

exports.addCertification = expressAsyncHandler(async (req, res) => {
    uploadCertificationFiles(req, res, async (err) => {
        const badgeFile = req.files?.hero?.[0];
        const certFile = req.files?.certificateFile?.[0];
        try {
            if (err) {
                return res.status(400).json({ message: err.message || "Upload Error" });
            }
            const {
                title,
                issuer,
                issueDate,
                expiryDate = "No Expiry",
                credentialId = "",
                credentialUrl = "",
                badgeImage = "",
                certificateFileUrl = "",
                certificateFileName = "",
                category = "Full-Stack",
                skills = "",
                description = "",
                featured = true,
                visible = true,
            } = req.body;

            if (!title || !issuer || !issueDate) {
                return res.status(400).json({ message: "Title, issuer, and issue date are required." });
            }

            let finalBadge = String(badgeImage || "").trim();
            if (badgeFile) {
                const { secure_url } = await cloudinary.uploader.upload(badgeFile.path, {
                    folder: "certifications/badges",
                    resource_type: "image",
                });
                finalBadge = secure_url;
            }

            let finalCertUrl = String(certificateFileUrl || "").trim();
            let finalCertName = String(certificateFileName || "").trim();
            let finalCertType = finalCertUrl ? inferFileType(finalCertUrl) : "";
            let finalCertSize = 0;
            let finalCertPublicId = "";

            if (certFile) {
                const uploadedDoc = await uploadCertAssetToCloudinary(certFile);
                finalCertUrl = uploadedDoc.url;
                finalCertName = uploadedDoc.fileName;
                finalCertType = uploadedDoc.fileType;
                finalCertSize = uploadedDoc.fileSize;
                finalCertPublicId = uploadedDoc.publicId;
                // If user uploaded an image certificate and didn't provide a badge thumbnail, reuse it
                if (!finalBadge && uploadedDoc.fileType === "image") {
                    finalBadge = uploadedDoc.url;
                }
            } else if (finalCertUrl && !finalCertName) {
                finalCertName = decodeURIComponent(finalCertUrl.split("/").pop().split("?")[0] || "certificate");
            }

            const created = await Certification.create({
                title: String(title).trim(),
                issuer: String(issuer).trim(),
                issueDate: String(issueDate).trim(),
                expiryDate: String(expiryDate || "No Expiry").trim(),
                credentialId: String(credentialId || "").trim(),
                credentialUrl: String(credentialUrl || "").trim(),
                badgeImage: finalBadge,
                certificateFileUrl: finalCertUrl,
                certificateFileName: finalCertName,
                certificateFileType: finalCertType,
                certificateFileSize: finalCertSize,
                certificatePublicId: finalCertPublicId,
                category,
                skills: parseSkills(skills),
                description: String(description || "").trim(),
                featured: featured === true || featured === "true",
                visible: visible !== false && visible !== "false",
            });

            await logActivity({
                action: "Certification Added",
                category: "certification",
                details: `Added "${created.title}" from ${created.issuer}${finalCertType ? ` (${finalCertType.toUpperCase()} attached)` : ""}`,
                req,
            });

            return res.status(200).json({ message: "Certification Added", result: created });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: "Server Error", error: error.message });
        } finally {
            safeUnlink(badgeFile?.path);
            safeUnlink(certFile?.path);
        }
    });
});

exports.updateCertification = expressAsyncHandler(async (req, res) => {
    uploadCertificationFiles(req, res, async (err) => {
        const badgeFile = req.files?.hero?.[0];
        const certFile = req.files?.certificateFile?.[0];
        try {
            if (err) {
                return res.status(400).json({ message: err.message || "Upload Error" });
            }
            const { id } = req.params;
            const cert = await Certification.findById(id);
            if (!cert) {
                return res.status(404).json({ message: "Certification not found" });
            }

            const {
                title,
                issuer,
                issueDate,
                expiryDate,
                credentialId,
                credentialUrl,
                badgeImage,
                certificateFileUrl,
                certificateFileName,
                removeCertificateFile,
                category,
                skills,
                description,
                featured,
                visible,
            } = req.body;

            if (title !== undefined) cert.title = String(title).trim();
            if (issuer !== undefined) cert.issuer = String(issuer).trim();
            if (issueDate !== undefined) cert.issueDate = String(issueDate).trim();
            if (expiryDate !== undefined) cert.expiryDate = String(expiryDate || "No Expiry").trim();
            if (credentialId !== undefined) cert.credentialId = String(credentialId).trim();
            if (credentialUrl !== undefined) cert.credentialUrl = String(credentialUrl).trim();
            if (category !== undefined) cert.category = category;
            if (skills !== undefined) cert.skills = parseSkills(skills);
            if (description !== undefined) cert.description = String(description).trim();
            if (featured !== undefined) cert.featured = featured === true || featured === "true";
            if (visible !== undefined) cert.visible = visible === true || visible === "true";

            if (badgeFile) {
                const { secure_url } = await cloudinary.uploader.upload(badgeFile.path, {
                    folder: "certifications/badges",
                    resource_type: "image",
                });
                cert.badgeImage = secure_url;
            } else if (badgeImage !== undefined) {
                cert.badgeImage = String(badgeImage).trim();
            }

            if (removeCertificateFile === "true" && !certFile) {
                cert.certificateFileUrl = "";
                cert.certificateFileName = "";
                cert.certificateFileType = "";
                cert.certificateFileSize = 0;
                cert.certificatePublicId = "";
            } else if (certFile) {
                const uploadedDoc = await uploadCertAssetToCloudinary(certFile);
                cert.certificateFileUrl = uploadedDoc.url;
                cert.certificateFileName = uploadedDoc.fileName;
                cert.certificateFileType = uploadedDoc.fileType;
                cert.certificateFileSize = uploadedDoc.fileSize;
                cert.certificatePublicId = uploadedDoc.publicId;
                if (!cert.badgeImage && uploadedDoc.fileType === "image") {
                    cert.badgeImage = uploadedDoc.url;
                }
            } else if (certificateFileUrl !== undefined) {
                const trimmedUrl = String(certificateFileUrl).trim();
                if (trimmedUrl !== cert.certificateFileUrl) {
                    cert.certificateFileUrl = trimmedUrl;
                    cert.certificateFileType = trimmedUrl ? inferFileType(trimmedUrl) : "";
                    cert.certificateFileSize = 0;
                    cert.certificatePublicId = "";
                    cert.certificateFileName = trimmedUrl
                        ? String(certificateFileName || "").trim() ||
                          decodeURIComponent(trimmedUrl.split("/").pop().split("?")[0] || "certificate")
                        : "";
                }
            }

            await cert.save();
            await logActivity({
                action: "Certification Updated",
                category: "certification",
                details: `Updated "${cert.title}"`,
                req,
            });
            return res.status(200).json({ message: "Certification Updated", result: cert });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: "Server Error", error: error.message });
        } finally {
            safeUnlink(badgeFile?.path);
            safeUnlink(certFile?.path);
        }
    });
});

exports.toggleFeatured = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    const cert = await Certification.findById(id);
    if (!cert) {
        return res.status(404).json({ message: "Certification not found" });
    }
    cert.featured = !cert.featured;
    await cert.save();
    res.status(200).json({ message: "Certification Updated", result: cert });
});

exports.deleteCertification = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    const deleted = await Certification.findByIdAndDelete(id);
    if (deleted) {
        await logActivity({
            action: "Certification Deleted",
            category: "certification",
            details: `Removed "${deleted.title}"`,
            status: "warning",
            req,
        });
    }
    res.status(200).json({ message: "Certification Deleted" });
});
