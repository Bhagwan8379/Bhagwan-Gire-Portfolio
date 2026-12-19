const router = require("express").Router();
const ctrl = require("../controllers/whatsapp.controller");
const { adminProtected } = require("../middleware/Protected");

router.use(adminProtected);

router
    .get("/status", ctrl.getStatus)
    .post("/connect", ctrl.connect)
    .post("/disconnect", ctrl.disconnect)
    .post("/reset-session", ctrl.resetSession)
    .post("/send", ctrl.sendMessage)
    .post("/send-bulk", ctrl.sendBulkMessages)
    .get("/chats", ctrl.getChats)
    .get("/messages/:chatId", ctrl.getChatMessages)
    .get("/logs", ctrl.getLogs)
    .delete("/logs/:id", ctrl.deleteLog)
    .get("/templates", ctrl.getTemplates)
    .post("/templates", ctrl.addTemplate)
    .delete("/templates/:id", ctrl.deleteTemplate);

module.exports = router;
