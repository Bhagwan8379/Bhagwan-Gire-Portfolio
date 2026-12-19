const escapeHtml = (value = "") =>
    String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

const securityHeaders = (req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("X-XSS-Protection", "0");
    res.setHeader("Permissions-Policy", "camera=(), geolocation=()");
    if (process.env.NODE_ENV === "production") {
        res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    return next();
};

const createRateLimiter = ({ windowMs = 60 * 1000, max = 30, message = "Too many requests. Please try again shortly." } = {}) => {
    const store = new Map();

    // Periodic cleanup to avoid memory growth
    const timer = setInterval(() => {
        const now = Date.now();
        for (const [key, entry] of store.entries()) {
            if (entry.resetAt <= now) {
                store.delete(key);
            }
        }
    }, Math.max(windowMs, 60 * 1000));
    if (typeof timer.unref === "function") timer.unref();

    return (req, res, next) => {
        const ip =
            (req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown")
                .toString()
                .split(",")[0]
                .trim();
        const now = Date.now();
        const existing = store.get(ip);

        if (!existing || existing.resetAt <= now) {
            store.set(ip, { count: 1, resetAt: now + windowMs });
            return next();
        }

        if (existing.count >= max) {
            return res.status(429).json({ message });
        }

        existing.count += 1;
        return next();
    };
};

module.exports = {
    escapeHtml,
    securityHeaders,
    createRateLimiter,
};
