const router = require("express").Router();
const ctrl = require("../controllers/skills.controller");
const { adminProtected } = require("../middleware/Protected");

router
    .get("/get-all", ctrl.getAllSkills)
    .post("/add", adminProtected, ctrl.addSkill)
    .put("/update/:id", adminProtected, ctrl.updateSkill)
    .delete("/delete/:id", adminProtected, ctrl.deleteSkill);

module.exports = router;
