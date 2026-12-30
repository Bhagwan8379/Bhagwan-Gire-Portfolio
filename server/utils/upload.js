const multer = require("multer");
const os = require("os");
const path = require("path");

const Storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, os.tmpdir());
    },
    filename: (req, file, cb) => {
        const fn = Date.now() + "-" + Math.round(Math.random() * 1e6) + path.extname(file.originalname);
        cb(null, fn);
    }
});

exports.upload = multer({ storage: Storage }).single("hero");

const CERT_IMAGE_EXTS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
const CERT_DOC_EXTS = [".pdf", ".doc", ".docx", ".txt", ".rtf", ".odt", ".ppt", ".pptx"];
const CERT_ALL_EXTS = [...CERT_IMAGE_EXTS, ...CERT_DOC_EXTS];

exports.uploadCertificationFiles = multer({
    storage: Storage,
    limits: { fileSize: 15 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname || "").toLowerCase();
        if (file.fieldname === "hero") {
            if (CERT_IMAGE_EXTS.includes(ext) || file.mimetype?.startsWith("image/")) {
                return cb(null, true);
            }
            return cb(new Error("Badge image must be JPG, PNG, WebP, or GIF."));
        }
        if (file.fieldname === "certificateFile") {
            if (CERT_ALL_EXTS.includes(ext) || file.mimetype?.startsWith("image/") || file.mimetype === "application/pdf") {
                return cb(null, true);
            }
            return cb(new Error("Certificate file must be an image, PDF, DOC, DOCX, PPT, ODT, RTF, or TXT."));
        }
        return cb(null, true);
    }
}).fields([
    { name: "hero", maxCount: 1 },
    { name: "certificateFile", maxCount: 1 },
]);

exports.uploadResumeFile = multer({
    storage: Storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname || "").toLowerCase();
        const mime = (file.mimetype || "").toLowerCase();
        if (ext === ".pdf" || mime === "application/pdf" || mime === "application/x-pdf") {
            return cb(null, true);
        }
        return cb(new Error("Only PDF files (.pdf) are allowed for resume upload."));
    },
}).single("resume");
