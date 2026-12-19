const router = require("express").Router();
const ctrl = require("../controllers/emails.controller");
const { adminProtected } = require("../middleware/Protected");

router.use(adminProtected);

router
    .post("/send", ctrl.sendStudioEmail)
    .get("/logs", ctrl.getEmailLogs)
    .delete("/logs/:id", ctrl.deleteEmailLog)
    .get("/templates", ctrl.getTemplates)
    .post("/templates", ctrl.addTemplate)
    .put("/templates/:id", ctrl.updateTemplate)
    .delete("/templates/:id", ctrl.deleteTemplate)
    .get("/config-status", ctrl.getConfigStatus);

module.exports = router;
