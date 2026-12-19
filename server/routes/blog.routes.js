const router = require("express").Router();
const ctrl = require("../controllers/blog.controller");
const { adminProtected } = require("../middleware/Protected");

router
    .get("/get-all", ctrl.getAllBlogs)
    .post("/add", adminProtected, ctrl.addBlog)
    .put("/update/:id", adminProtected, ctrl.updateBlog)
    .patch("/toggle-status/:id", adminProtected, ctrl.toggleBlogStatus)
    .delete("/delete/:id", adminProtected, ctrl.deleteBlog);

module.exports = router;
