const router = require("express").Router();
const ctrl = require("../controllers/experience.controller");
const { adminProtected } = require("../middleware/Protected");

router
    .get("/get-all", ctrl.getAllExperience)
    .post("/add", adminProtected, ctrl.addExperience)
    .put("/update/:id", adminProtected, ctrl.updateExperience)
    .delete("/delete/:id", adminProtected, ctrl.deleteExperience);

module.exports = router;
