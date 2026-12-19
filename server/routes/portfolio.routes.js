const router = require("express").Router();
const ctrl = require("../controllers/portfolio.controller");

router.get("/public", ctrl.getPublicPortfolio);

module.exports = router;
