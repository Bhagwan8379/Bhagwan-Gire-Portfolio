const expressAsyncHandler = require("express-async-handler")
const crypto = require("crypto")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const validator = require("validator")
const path = require("path")
const fs = require("fs")
const { AssemblyAI } = require('assemblyai')
const Auth = require("../model/Auth")
const { checkEmpty } = require("../utils/checkEmpty")
const sendEmail = require("../utils/email")
const { IO } = require("../socket/socket")
const { logActivity } = require("../utils/auditLogger")
const ActivityLog = require("../model/ActivityLog")
const cloudinary = require("../utils/cloudinary.config")
const { ASSEMBLYAI_API_KEY, ADMIN_SECRET_SENTENCE, ADMIN_VOICE_FILE } = require("../utils/admin_voice_data")

const safeUnlink = (filePath) => {
    if (filePath && fs.existsSync(filePath)) {
        try {
            fs.unlinkSync(filePath)
        } catch {
            // ignore temp cleanup errors
        }
    }
}

const getCookieOptions = () => {
    const isProd = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
    return {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
        sameSite: isProd ? "none" : "lax",
        secure: isProd,
    };
};


exports.RegisterAdmin = expressAsyncHandler(async (req, res) => {
    const existingCount = await Auth.countDocuments()
    if (existingCount > 0) {
        return res.status(403).json({ message: "Admin registration is disabled. An admin account already exists." })
    }
    const { name, email, password, mobile } = req.body
    const { isError, error } = checkEmpty({ name, email, password })
    if (isError) {
        return res.status(400).json({ message: "All Fields Required", error })
    }
    if (!validator.isEmail(email)) {
        return res.status(400).json({ message: "Enter a Valid Email" })
    }
    if (!validator.isStrongPassword(password)) {
        return res.status(400).json({ message: "Provide Strong Password" })
    }
    if (mobile && !validator.isMobilePhone(mobile, "en-IN")) {
        return res.status(400).json({ message: "Invalid Mobile Number" })
    }
    const isFound = await Auth.findOne({ $or: [{ email }, { mobile }] })
    if (isFound) {
        return res.status(400).json({ message: "Admin Already Registered." })
    }
    const hash = await bcrypt.hash(password, 10)
    const result = await Auth.create({ name, email, password: hash, mobile })
    res.status(200).json({
        message: "Register Admin Success",
        data: { _id: result._id, name: result.name, email: result.email },
    })
})

exports.LoginAdmin = expressAsyncHandler(async (req, res) => {
    const { username, password } = req.body

    const { isError, error } = checkEmpty({ username, password })
    if (isError) {
        return res.status(400).json({ message: "All Fields Required", error })
    }
    if (!validator.isStrongPassword(password)) {
        return res.status(400).json({ message: "Provide Strong Password" })
    }
    const isFound = await Auth.findOne({ $or: [{ email: username }, { mobile: username }] })
    if (!isFound) {
        return res.status(400).json({ message: "Admin Not Found", error: "Admin Not Registered" })
    }
    const verify = await bcrypt.compare(password, isFound.password)
    if (!verify) {
        return res.status(400).json({ message: "Password Not Matched.", error: "Your Password Do Not Matched" })
    }
    const token = jwt.sign({ userId: isFound._id }, process.env.JWT_KEY, { expiresIn: "1d" })
    res.cookie("Admin", token, getCookieOptions())
    await logActivity({
        action: "Admin Password Login",
        category: "auth",
        details: `${isFound.name} signed in via credentials`,
        actor: isFound.email,
        req,
    })
    res.status(200).json({
        message: "Admin Login Success", data: {
            _id: isFound._id,
            name: isFound.name,
            email: isFound.email,
            mobile: isFound.mobile || "",
            token,
        }
    })

})

exports.VoiceLoginAdmin = expressAsyncHandler(async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No audio file uploaded." });
        }
        const apiKey = process.env.ASSEMBLYAI_API_KEY || ASSEMBLYAI_API_KEY;
        if (!apiKey || apiKey === "YOUR_ASSEMBLYAI_API_KEY") {
            safeUnlink(req.file.path);
            return res.status(500).json({ message: "AssemblyAI API key not configured." });
        }

        const adminUser = await Auth.findOne();
        if (!adminUser) {
            safeUnlink(req.file.path);
            return res.status(404).json({ message: "No admin user found in the system." });
        }

        const client = new AssemblyAI({ apiKey });
        const userAudioPath = req.file.path;

        // 1. Transcribe user's audio to check the sentence
        const userTranscript = await client.transcripts.create({ audio_url: userAudioPath });

        if (!userTranscript.text) {
            safeUnlink(userAudioPath);
            return res.status(401).json({ 
                message: "No speech detected in the audio file. Please speak clearly.", 
                success: false 
            });
        }

        const secretSentence = adminUser.voiceSecretSentence || ADMIN_SECRET_SENTENCE;
        const cleanUserText = userTranscript.text.toLowerCase().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();
        const cleanSecretText = secretSentence.toLowerCase().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();

        if (cleanUserText !== cleanSecretText) {
            safeUnlink(userAudioPath);
            return res.status(401).json({ 
                message: `Sentence mismatch. Expected: "${secretSentence}", Transcribed: "${userTranscript.text}"`, 
                success: false 
            });
        }

        // 2. Verify voice print (supports both Cloudinary URL stored from Vercel and local file path)
        let referenceAudioSource;
        const isRemoteRef = Boolean(adminUser.voiceReferenceFile && /^https?:\/\//i.test(adminUser.voiceReferenceFile));
        if (isRemoteRef) {
            referenceAudioSource = adminUser.voiceReferenceFile;
        } else {
            referenceAudioSource = adminUser.voiceReferenceFile
                ? path.join(__dirname, '..', adminUser.voiceReferenceFile)
                : path.join(__dirname, '..', 'voice_data', ADMIN_VOICE_FILE);

            if (!fs.existsSync(referenceAudioSource)) {
                safeUnlink(userAudioPath);
                return res.status(500).json({ message: "Admin voice sample not found on server." });
            }
        }

        const [userDiarization, referenceDiarization] = await Promise.all([
            client.transcripts.create({ audio_url: userAudioPath, speaker_labels: true }),
            client.transcripts.create({ audio_url: referenceAudioSource, speaker_labels: true })
        ]);

        safeUnlink(userAudioPath);

        // Check if both files contain only one speaker.
        const userUtterances = Array.isArray(userDiarization?.utterances) ? userDiarization.utterances : [];
        const refUtterances = Array.isArray(referenceDiarization?.utterances) ? referenceDiarization.utterances : [];
        const userSpeakers = new Set(userUtterances.map(u => u.speaker));
        const referenceSpeakers = new Set(refUtterances.map(u => u.speaker));

        if (userSpeakers.size !== 1 || referenceSpeakers.size !== 1) {
            return res.status(401).json({ message: "Voice verification failed. Multiple speakers detected or voice does not match.", success: false });
        }

        // 3. If both checks pass, grant login
        if (!adminUser) {
            return res.status(404).json({ message: "No admin user found in the system." });
        }

        const token = jwt.sign({ userId: adminUser._id }, process.env.JWT_KEY, { expiresIn: "1d" });
        res.cookie("Admin", token, getCookieOptions());

        await logActivity({
            action: "Voice Biometric Login",
            category: "auth",
            details: `${adminUser.name} verified voice command`,
            actor: adminUser.email,
            req,
        });

        res.status(200).json({
            message: "Admin Login Success",
            success: true,
            data: {
                _id: adminUser._id,
                name: adminUser.name,
                email: adminUser.email,
                mobile: adminUser.mobile || "",
                token,
            }
        });

    } catch (error) {
        console.error("Voice login error:", error);
        // Clean up temp file on error if it exists
        if (req.file) {
            safeUnlink(req.file.path);
        }
        res.status(500).json({ message: "An error occurred during voice login.", error: error.message });
    }
});


exports.logoutAdmin = expressAsyncHandler(async (req, res) => {
    const isProd = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
    res.clearCookie("Admin", {
        httpOnly: true,
        sameSite: isProd ? "none" : "lax",
        secure: isProd,
    })
    await logActivity({
        action: "Admin Logout",
        category: "auth",
        details: "Admin session terminated",
        req,
    })
    res.json({ message: "Logout Success" })
})

exports.GetBiometrics = expressAsyncHandler(async (req, res) => {
    const admin = await Auth.findById(req.user);
    if (!admin) {
        return res.status(404).json({ message: "Admin not found" });
    }
    res.status(200).json({
        success: true,
        voiceSecretSentence: admin.voiceSecretSentence || "hi Jarvis",
        hasVoiceReference: !!admin.voiceReferenceFile
    });
});

exports.UpdateBiometrics = expressAsyncHandler(async (req, res) => {
    const { voiceSecretSentence } = req.body;
    const admin = await Auth.findById(req.user);
    if (!admin) {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        return res.status(404).json({ message: "Admin not found" });
    }

    if (voiceSecretSentence) {
        admin.voiceSecretSentence = voiceSecretSentence;
    }

    if (req.file) {
        try {
            if (process.env.VERCEL) {
                // Vercel filesystem is read-only; persist reference audio in Cloudinary
                const uploaded = await cloudinary.uploader.upload(req.file.path, {
                    folder: "voice_biometrics",
                    resource_type: "video",
                });
                admin.voiceReferenceFile = uploaded.secure_url;
            } else {
                // Local dev: keep storing in server/voice_data (copyFileSync avoids cross-device EXDEV errors)
                const voiceDir = path.join(__dirname, '..', 'voice_data');
                if (!fs.existsSync(voiceDir)) {
                    fs.mkdirSync(voiceDir, { recursive: true });
                }

                if (admin.voiceReferenceFile && !/^https?:\/\//i.test(admin.voiceReferenceFile)) {
                    const oldPath = path.join(__dirname, '..', admin.voiceReferenceFile);
                    safeUnlink(oldPath);
                }

                const filename = `reference_${admin._id}_${Date.now()}.wav`;
                const destPath = path.join(voiceDir, filename);
                fs.copyFileSync(req.file.path, destPath);
                admin.voiceReferenceFile = path.join('voice_data', filename).replace(/\\/g, '/');
            }
        } finally {
            safeUnlink(req.file.path);
        }
    }

    await admin.save();
    await logActivity({
        action: "Voice Biometrics Updated",
        category: "security",
        details: req.file ? "Updated voice secret phrase and reference audio" : "Updated voice secret phrase",
        actor: admin.email,
        req,
    });
    res.status(200).json({
        message: "Biometrics updated successfully",
        success: true,
        data: {
            voiceSecretSentence: admin.voiceSecretSentence,
            hasVoiceReference: !!admin.voiceReferenceFile
        }
    });
});

exports.GetVoiceSecretSentence = expressAsyncHandler(async (req, res) => {
    const adminUser = await Auth.findOne();
    const sentence = adminUser ? (adminUser.voiceSecretSentence || ADMIN_SECRET_SENTENCE) : ADMIN_SECRET_SENTENCE;
    res.status(200).json({ success: true, voiceSecretSentence: sentence });
});

exports.ForgotPassword = expressAsyncHandler(async (req, res) => {
    const rawEmail = (req.body?.email || "").trim();
    if (!rawEmail || !validator.isEmail(rawEmail)) {
        return res.status(400).json({ message: "Please enter a valid email address." });
    }

    const escaped = rawEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const admin = await Auth.findOne({ email: { $regex: new RegExp(`^${escaped}$`, "i") } });

    if (!admin) {
        return res.status(200).json({
            success: true,
            message: "If an admin account matches this email, a 6-digit OTP has been sent.",
        });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    admin.resetOtpHash = otpHash;
    admin.resetOtpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    admin.resetOtpAttempts = 0;
    await admin.save();

    const emailHtml = `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 28px; background: #f1f1f1; color: #141414; border-radius: 16px;">
            <p style="font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #fc4778; font-weight: 700; margin: 0 0 8px;">Portfolio Studio Admin</p>
            <h2 style="margin: 0 0 12px; font-size: 22px;">Password Reset Code</h2>
            <p style="font-size: 14px; line-height: 1.6; color: #444444; margin: 0 0 20px;">
                Use the 6-digit verification code below to reset your admin password. This code expires in 10 minutes.
            </p>
            <div style="background: #141518; color: #ffffff; text-align: center; padding: 18px; border-radius: 12px; font-size: 28px; font-weight: 800; letter-spacing: 8px; margin-bottom: 20px;">
                ${otp}
            </div>
            <p style="font-size: 12px; color: #666666; margin: 0;">
                If you did not request this password reset, you can safely ignore this email.
            </p>
        </div>
    `;

    const sent = await sendEmail({
        email: admin.email,
        subject: "Portfolio Admin — Password Reset OTP",
        message: emailHtml,
    });

    if (!sent) {
        admin.resetOtpHash = undefined;
        admin.resetOtpExpiry = undefined;
        admin.resetOtpAttempts = 0;
        await admin.save();
        return res.status(500).json({
            message: "Unable to send OTP email right now. Please check email configuration.",
        });
    }

    res.status(200).json({
        success: true,
        message: "If an admin account matches this email, a 6-digit OTP has been sent.",
    });
});

exports.ResetPassword = expressAsyncHandler(async (req, res) => {
    const rawEmail = (req.body?.email || "").trim();
    const otp = String(req.body?.otp || "").trim();
    const newPassword = req.body?.newPassword || "";

    if (!rawEmail || !validator.isEmail(rawEmail)) {
        return res.status(400).json({ message: "Valid email is required." });
    }
    if (!/^\d{6}$/.test(otp)) {
        return res.status(400).json({ message: "Enter a valid 6-digit OTP." });
    }
    if (!validator.isStrongPassword(newPassword)) {
        return res.status(400).json({
            message: "Password must be 8+ chars with uppercase, lowercase, number, and symbol.",
        });
    }

    const escaped = rawEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const admin = await Auth.findOne({ email: { $regex: new RegExp(`^${escaped}$`, "i") } });

    if (!admin || !admin.resetOtpHash || !admin.resetOtpExpiry) {
        return res.status(400).json({ message: "Invalid or expired OTP. Please request a new code." });
    }

    if (admin.resetOtpExpiry.getTime() < Date.now()) {
        admin.resetOtpHash = undefined;
        admin.resetOtpExpiry = undefined;
        admin.resetOtpAttempts = 0;
        await admin.save();
        return res.status(400).json({ message: "OTP has expired. Please request a new code." });
    }

    if ((admin.resetOtpAttempts || 0) >= 5) {
        admin.resetOtpHash = undefined;
        admin.resetOtpExpiry = undefined;
        admin.resetOtpAttempts = 0;
        await admin.save();
        return res.status(429).json({ message: "Too many invalid attempts. Please request a new OTP." });
    }

    const isOtpValid = await bcrypt.compare(otp, admin.resetOtpHash);
    if (!isOtpValid) {
        admin.resetOtpAttempts = (admin.resetOtpAttempts || 0) + 1;
        await admin.save();
        return res.status(400).json({ message: "Incorrect OTP code. Please check and try again." });
    }

    admin.password = await bcrypt.hash(newPassword, 10);
    admin.resetOtpHash = undefined;
    admin.resetOtpExpiry = undefined;
    admin.resetOtpAttempts = 0;
    await admin.save();

    res.status(200).json({
        success: true,
        message: "Password reset successful. You can now sign in with your new password.",
    });
});

exports.ChangePassword = expressAsyncHandler(async (req, res) => {
    const currentPassword = req.body?.currentPassword || "";
    const newPassword = req.body?.newPassword || "";

    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Current and new passwords are required." });
    }
    if (!validator.isStrongPassword(newPassword)) {
        return res.status(400).json({
            message: "New password must be 8+ chars with uppercase, lowercase, number, and symbol.",
        });
    }
    if (currentPassword === newPassword) {
        return res.status(400).json({ message: "New password must be different from your current password." });
    }

    const admin = await Auth.findById(req.user);
    if (!admin) {
        return res.status(404).json({ message: "Admin account not found." });
    }

    const matches = await bcrypt.compare(currentPassword, admin.password);
    if (!matches) {
        return res.status(400).json({ message: "Current password is incorrect." });
    }

    admin.password = await bcrypt.hash(newPassword, 10);
    await admin.save();

    await logActivity({
        action: "Admin Password Changed",
        category: "security",
        details: "Admin password updated from Security console",
        actor: admin.email,
        req,
    });

    res.status(200).json({
        success: true,
        message: "Password updated successfully.",
    });
});

exports.GetProfile = expressAsyncHandler(async (req, res) => {
    const admin = await Auth.findById(req.user).select("-password -resetOtpHash -resetOtpExpiry -resetOtpAttempts");
    if (!admin) {
        return res.status(404).json({ message: "Admin account not found." });
    }
    res.status(200).json({ success: true, data: admin });
});

exports.UpdateProfile = expressAsyncHandler(async (req, res) => {
    const { name, email, mobile } = req.body;
    const admin = await Auth.findById(req.user);
    if (!admin) {
        return res.status(404).json({ message: "Admin account not found." });
    }
    if (name && name.trim()) admin.name = name.trim();
    if (email && email.trim()) {
        if (!validator.isEmail(email.trim())) {
            return res.status(400).json({ message: "Enter a valid email address." });
        }
        admin.email = email.trim();
    }
    if (mobile !== undefined) {
        admin.mobile = String(mobile).trim();
    }
    await admin.save();
    await logActivity({
        action: "Admin Profile Updated",
        category: "security",
        details: `Updated profile for ${admin.email}`,
        actor: admin.email,
        req,
    });
    res.status(200).json({
        success: true,
        message: "Profile updated successfully.",
        data: {
            _id: admin._id,
            name: admin.name,
            email: admin.email,
            mobile: admin.mobile || "",
        }
    });
});

exports.GetActivityLogs = expressAsyncHandler(async (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 100, 300);
    const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(limit);
    res.status(200).json({ success: true, result: logs });
});

exports.ClearActivityLogs = expressAsyncHandler(async (req, res) => {
    await ActivityLog.deleteMany({});
    await logActivity({
        action: "Audit Logs Cleared",
        category: "security",
        details: "Previous activity logs were cleared by admin",
        req,
    });
    res.status(200).json({ success: true, message: "Activity logs cleared." });
});