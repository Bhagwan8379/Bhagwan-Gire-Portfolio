const router = require("express").Router();
const ctrl = require("../controllers/settings.controller");
const { adminProtected } = require("../middleware/Protected");

router
    .get("/", ctrl.getSettings)
    .put("/", adminProtected, ctrl.updateSettings)
    .put("/resume", adminProtected, ctrl.updateResume)
    .get("/system-health", adminProtected, ctrl.getSystemHealth)
    .get("/export-backup", adminProtected, ctrl.exportBackup);

module.exports = router;
