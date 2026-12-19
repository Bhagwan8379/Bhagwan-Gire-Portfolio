const expressAsyncHandler = require("express-async-handler");
const AnalyticsEvent = require("../model/AnalyticsEvent");
const { logActivity } = require("../utils/auditLogger");

const detectDevice = (ua = "") => {
    const lower = ua.toLowerCase();
    if (/ipad|tablet/.test(lower)) return "tablet";
    if (/mobile|android|iphone/.test(lower)) return "mobile";
    return "desktop";
};

const detectBrowser = (ua = "") => {
    if (/edg/i.test(ua)) return "Edge";
    if (/chrome/i.test(ua)) return "Chrome";
    if (/safari/i.test(ua)) return "Safari";
    if (/firefox/i.test(ua)) return "Firefox";
    return "Other";
};

const ALLOWED_EVENT_TYPES = new Set([
    "page_view",
    "project_click",
    "resume_download",
    "contact_submit",
    "theme_switch",
    "social_click",
    "blog_view",
]);

exports.trackEvent = expressAsyncHandler(async (req, res) => {
    const raw = req.body || {};
    const type = ALLOWED_EVENT_TYPES.has(raw.type) ? raw.type : "page_view";
    const ua = req.headers["user-agent"] || "";
    const created = await AnalyticsEvent.create({
        type,
        path: String(raw.path || "/").slice(0, 160),
        label: String(raw.label || "").slice(0, 160),
        theme: String(raw.theme || "Layout1").slice(0, 32),
        device: detectDevice(ua),
        browser: detectBrowser(ua),
        referrer: String(raw.referrer || "Direct").slice(0, 120),
        sessionId: String(raw.sessionId || "").slice(0, 80),
    });
    res.status(200).json({ success: true, id: created._id });
});

exports.getAnalyticsSummary = expressAsyncHandler(async (req, res) => {
    const range = req.query.range || "30d";
    const days = range === "7d" ? 7 : range === "all" ? 365 : 30;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const events = await AnalyticsEvent.find({ createdAt: { $gte: since } }).sort({ createdAt: -1 });

    const totalEvents = events.length;
    const pageViews = events.filter((e) => e.type === "page_view").length;
    const projectClicks = events.filter((e) => e.type === "project_click").length;
    const resumeDownloads = events.filter((e) => e.type === "resume_download").length;
    const contactSubmits = events.filter((e) => e.type === "contact_submit").length;
    const uniqueSessions = new Set(events.map((e) => e.sessionId).filter(Boolean)).size || Math.max(1, Math.round(pageViews * 0.65));

    // Build daily series for up to 14 days
    const chartDays = range === "7d" ? 7 : 14;
    const dailyMap = new Map();
    for (let i = chartDays - 1; i >= 0; i--) {
        const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
        const key = d.toISOString().slice(0, 10);
        dailyMap.set(key, {
            date: key,
            label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
            views: 0,
            interactions: 0,
        });
    }

    const deviceCounts = { desktop: 0, mobile: 0, tablet: 0 };
    const themeCounts = {};
    const projectMap = {};
    const referrerMap = {};

    events.forEach((ev) => {
        const dateKey = new Date(ev.createdAt).toISOString().slice(0, 10);
        if (dailyMap.has(dateKey)) {
            const entry = dailyMap.get(dateKey);
            if (ev.type === "page_view") entry.views += 1;
            else entry.interactions += 1;
        }
        deviceCounts[ev.device || "desktop"] = (deviceCounts[ev.device || "desktop"] || 0) + 1;
        if (ev.theme) themeCounts[ev.theme] = (themeCounts[ev.theme] || 0) + 1;
        if (ev.type === "project_click" && ev.label) {
            projectMap[ev.label] = (projectMap[ev.label] || 0) + 1;
        }
        const ref = ev.referrer || "Direct";
        referrerMap[ref] = (referrerMap[ref] || 0) + 1;
    });

    const topProjects = Object.entries(projectMap)
        .map(([name, clicks]) => ({ name, clicks }))
        .sort((a, b) => b.clicks - a.clicks)
        .slice(0, 6);

    const referrers = Object.entries(referrerMap)
        .map(([source, count]) => ({ source, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);

    res.status(200).json({
        success: true,
        result: {
            totals: {
                totalEvents,
                pageViews,
                uniqueSessions: totalEvents === 0 ? 0 : uniqueSessions,
                projectClicks,
                resumeDownloads,
                contactSubmits,
            },
            dailySeries: Array.from(dailyMap.values()),
            deviceCounts,
            themeCounts,
            topProjects,
            referrers,
            recentEvents: events.slice(0, 30),
        },
    });
});

exports.seedSampleAnalytics = expressAsyncHandler(async (req, res) => {
    const themes = ["Layout1", "Layout8", "Layout6", "Layout7"];
    const devices = ["desktop", "desktop", "mobile", "tablet"];
    const referrers = ["Direct", "github.com", "linkedin.com", "google.com"];
    const projects = ["Portfolio & Admin Dashboard", "Portfolio Mobile App", "Auth & REST API Backend", "Freelance Client Web Portal"];
    const docs = [];

    for (let i = 0; i < 42; i++) {
        const daysAgo = Math.floor(Math.random() * 14);
        const createdAt = new Date(Date.now() - daysAgo * 86400000 - Math.floor(Math.random() * 36000000));
        const r = Math.random();
        const type = r < 0.55 ? "page_view" : r < 0.78 ? "project_click" : r < 0.9 ? "resume_download" : "theme_switch";
        docs.push({
            type,
            path: "/",
            label: type === "project_click" ? projects[i % projects.length] : type === "resume_download" ? "Bhagwan_Gire-Resume.pdf" : "",
            theme: themes[i % themes.length],
            device: devices[i % devices.length],
            browser: i % 3 === 0 ? "Edge" : "Chrome",
            referrer: referrers[i % referrers.length],
            sessionId: `sess_${(i % 18) + 1}`,
            createdAt,
            updatedAt: createdAt,
        });
    }

    await AnalyticsEvent.insertMany(docs);
    await logActivity({
        action: "Sample Telemetry Seeded",
        category: "analytics",
        details: `Inserted ${docs.length} sample visitor events`,
        req,
    });
    res.status(200).json({ success: true, message: `Generated ${docs.length} sample telemetry events` });
});

exports.resetAnalytics = expressAsyncHandler(async (req, res) => {
    await AnalyticsEvent.deleteMany({});
    await logActivity({
        action: "Analytics Reset",
        category: "analytics",
        details: "Cleared all analytics event records",
        status: "warning",
        req,
    });
    res.status(200).json({ success: true, message: "Analytics cleared" });
});
