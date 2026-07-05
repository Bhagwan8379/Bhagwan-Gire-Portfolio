const router = require("express").Router()
const projectController = require("../controllers/projects.controller")

router
    .delete("/delete-project/:id", projectController.deleteProjects)
    .get("/get-all-projects", projectController.GetAllProjects)
    .post("/add-projects", projectController.addProjects)
    .put("/update-project/:id", projectController.updateProjects)


module.exports = router



