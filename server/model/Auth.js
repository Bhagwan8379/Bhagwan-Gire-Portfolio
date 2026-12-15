const mongoose = require("mongoose")

const authSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    mobile: { type: String },
    password: { type: String, required: true },
    voiceSecretSentence: { type: String, default: "hi Jarvis" },
    voiceReferenceFile: { type: String },
    resetOtpHash: { type: String },
    resetOtpExpiry: { type: Date },
    resetOtpAttempts: { type: Number, default: 0 },
}, { timestamps: true })

module.exports = mongoose.model("Auth", authSchema)
