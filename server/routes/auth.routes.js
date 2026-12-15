const router = require("express").Router();
const multer = require("multer");
const os = require("os");
const AuthController = require("../controllers/auth.controller");
const { adminProtected } = require("../middleware/Protected");

// Configure multer for file uploads
const upload = multer({ dest: os.tmpdir() });

router
    .post("/register-admin", AuthController.RegisterAdmin)
    .post("/login-admin", AuthController.LoginAdmin)
    .post("/voice-login-admin", upload.single('audio'), AuthController.VoiceLoginAdmin)
    .post("/logout-admin", AuthController.logoutAdmin)
    .post("/forgot-password", AuthController.ForgotPassword)
    .post("/reset-password", AuthController.ResetPassword)
    .post("/change-password", adminProtected, AuthController.ChangePassword)
    .get("/get-biometrics", adminProtected, AuthController.GetBiometrics)
    .post("/update-biometrics", adminProtected, upload.single('audio'), AuthController.UpdateBiometrics)
    .get("/voice-secret-sentence", AuthController.GetVoiceSecretSentence);

module.exports = router;
