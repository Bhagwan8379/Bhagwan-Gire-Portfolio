const router = require("express").Router();
const ContactController = require("../controllers/contact.controller");
const { adminProtected } = require("../middleware/Protected");
const { createRateLimiter } = require("../middleware/security");

const contactLimiter = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 10, message: "Too many messages sent. Please wait a few minutes." });

router
    .post("/send-message", contactLimiter, ContactController.sendMessage)
    .get("/get-all-messages", adminProtected, ContactController.getAllMessage)
    .delete("/delete-messages/:id", adminProtected, ContactController.deleteMessage)
    .patch("/update-status/:id", adminProtected, ContactController.updateMessageStatus)
    .post("/reply/:id", adminProtected, ContactController.replyToMessage)
    .post("/bulk-delete", adminProtected, ContactController.bulkDeleteMessages)
    .post("/mark-all-read", adminProtected, ContactController.markAllRead);

module.exports = router;
