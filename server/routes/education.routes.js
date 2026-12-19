const router = require("express").Router();
const educationController = require("../controllers/education.controller");
const { adminProtected } = require("../middleware/Protected");

router
    .get("/get-all-education", educationController.GetAllEducation)
    .post("/add-education", adminProtected, educationController.AddEducation)
    .delete("/delete-education/:id", adminProtected, educationController.DeleteEducation)
    .put("/update-education/:id", adminProtected, educationController.UpdateEducation);

module.exports = router;
