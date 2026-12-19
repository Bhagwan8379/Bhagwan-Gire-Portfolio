const router = require("express").Router();
const ctrl = require("../controllers/analytics.controller");
const { adminProtected } = require("../middleware/Protected");
const { createRateLimiter } = require("../middleware/security");

const trackLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 40, message: "Rate limit exceeded." });

router
    .post("/track", trackLimiter, ctrl.trackEvent)
    .get("/summary", adminProtected, ctrl.getAnalyticsSummary)
    .post("/seed-sample", adminProtected, ctrl.seedSampleAnalytics)
    .delete("/reset", adminProtected, ctrl.resetAnalytics);

module.exports = router;
