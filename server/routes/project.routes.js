const router = require("express").Router();
const projectController = require("../controllers/projects.controller");
const { adminProtected } = require("../middleware/Protected");

router
    .get("/get-all-projects", projectController.GetAllProjects)
    .post("/add-projects", adminProtected, projectController.addProjects)
    .put("/update-project/:id", adminProtected, projectController.updateProjects)
    .patch("/toggle-featured/:id", adminProtected, projectController.toggleFeatured)
    .delete("/delete-project/:id", adminProtected, projectController.deleteProjects)
    .post("/bulk-delete", adminProtected, projectController.bulkDeleteProjects);

module.exports = router;
