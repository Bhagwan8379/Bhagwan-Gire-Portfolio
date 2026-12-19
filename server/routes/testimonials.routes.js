const router = require("express").Router();
const ctrl = require("../controllers/testimonials.controller");
const { adminProtected } = require("../middleware/Protected");

router
    .get("/get-all", ctrl.getAllTestimonials)
    .post("/add", adminProtected, ctrl.addTestimonial)
    .put("/update/:id", adminProtected, ctrl.updateTestimonial)
    .delete("/delete/:id", adminProtected, ctrl.deleteTestimonial);

module.exports = router;
