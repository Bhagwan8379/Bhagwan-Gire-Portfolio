const router = require("express").Router();
const multer = require("multer");
const os = require("os");
const AuthController = require("../controllers/auth.controller");
const { adminProtected } = require("../middleware/Protected");
const { createRateLimiter } = require("../middleware/security");

const upload = multer({ dest: os.tmpdir(), limits: { fileSize: 10 * 1024 * 1024 } });
const authLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 20, message: "Too many auth attempts. Please wait a few minutes." });

router
    .post("/register-admin", authLimiter, AuthController.RegisterAdmin)
    .post("/login-admin", authLimiter, AuthController.LoginAdmin)
    .post("/voice-login-admin", authLimiter, upload.single('audio'), AuthController.VoiceLoginAdmin)
    .post("/logout-admin", AuthController.logoutAdmin)
    .post("/forgot-password", authLimiter, AuthController.ForgotPassword)
    .post("/reset-password", authLimiter, AuthController.ResetPassword)
    .post("/change-password", adminProtected, AuthController.ChangePassword)
    .get("/get-biometrics", adminProtected, AuthController.GetBiometrics)
    .post("/update-biometrics", adminProtected, upload.single('audio'), AuthController.UpdateBiometrics)
    .get("/profile", adminProtected, AuthController.GetProfile)
    .put("/profile", adminProtected, AuthController.UpdateProfile)
    .get("/activity-logs", adminProtected, AuthController.GetActivityLogs)
    .delete("/activity-logs", adminProtected, AuthController.ClearActivityLogs)
    .get("/voice-secret-sentence", AuthController.GetVoiceSecretSentence);

module.exports = router;
