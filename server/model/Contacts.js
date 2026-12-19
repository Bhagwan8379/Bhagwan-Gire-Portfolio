const mongoose = require("mongoose");

const replySchema = new mongoose.Schema({
    subject: { type: String, default: "" },
    body: { type: String, required: true },
    sentAt: { type: Date, default: Date.now },
}, { _id: false });

const contactSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    status: {
        type: String,
        enum: ["unread", "read", "replied", "archived"],
        default: "unread",
    },
    starred: { type: Boolean, default: false },
    notes: { type: String, default: "" },
    repliedAt: { type: Date },
    replies: { type: [replySchema], default: [] },
}, { timestamps: true });

module.exports = mongoose.model("Contact", contactSchema);
