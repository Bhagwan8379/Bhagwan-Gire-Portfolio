const router = require("express").Router()
const educationController = require("../controllers/education.controller")

router
    .get("/get-all-education", educationController.GetAllEducation)
    .post("/add-education", educationController.AddEducation)
    .delete("/delete-education/:id", educationController.DeleteEducation)
    .put("/update-education/:id", educationController.UpdateEducation)


module.exports = router
