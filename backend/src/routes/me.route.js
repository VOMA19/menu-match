const express = require("express");

const meController = require("../controllers/me.controller");

const router = express.Router();

const pagination = require("../middlewares/pagination");
const body       = require("../middlewares/body");
const auth       = require("../middlewares/auth.middleware");

router.get   ("/me", auth.userAuth,       meController.getOne);
router.put   ("/me", auth.userAuth, body, meController.update);
router.delete("/me", auth.userAuth, body, meController.remove);

module.exports = router;
