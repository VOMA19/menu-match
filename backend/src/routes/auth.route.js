const express = require("express");

const authController = require("../controllers/auth.controller");

const router = express.Router();

const pagination = require("../middlewares/pagination");
const body       = require("../middlewares/body");
const auth       = require("../middlewares/auth.middleware");

router.post("/auth/signin", body, authController.signIn);
router.post("/auth/signup", body, authController.signUp);

module.exports = router;
