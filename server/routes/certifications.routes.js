const router = require("express").Router();
const ctrl = require("../controllers/certifications.controller");
const { adminProtected } = require("../middleware/Protected");

router
    .get("/get-all", ctrl.getAllCertifications)
    .post("/add", adminProtected, ctrl.addCertification)
    .put("/update/:id", adminProtected, ctrl.updateCertification)
    .patch("/toggle-featured/:id", adminProtected, ctrl.toggleFeatured)
    .delete("/delete/:id", adminProtected, ctrl.deleteCertification);

module.exports = router;
