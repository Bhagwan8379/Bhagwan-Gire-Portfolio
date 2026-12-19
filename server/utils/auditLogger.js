const ActivityLog = require("../model/ActivityLog");

const logActivity = async ({
    action,
    category = "general",
    details = "",
    status = "success",
    actor = "Admin",
    req = null,
}) => {
    try {
        const ip = req
            ? (req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "").toString().split(",")[0].trim()
            : "";
        const userAgent = req ? (req.headers["user-agent"] || "").slice(0, 220) : "";

        await ActivityLog.create({
            action,
            category,
            details,
            status,
            actor,
            ip,
            userAgent,
        });
    } catch (err) {
        // Never break primary flow because of audit logging
        console.error("Audit log failed:", err.message);
    }
};

module.exports = { logActivity };
