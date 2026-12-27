const express = require("express");

const userController = require("../controllers/user.controller");

const router = express.Router();

const pagination = require("../middlewares/pagination");
const body       = require("../middlewares/body");
const auth       = require("../middlewares/auth.middleware");

router.get   ("/users/:id", auth.userAuth,              userController.getOne);
router.get   ("/users",     auth.userAuth,  pagination, userController.getAll);
router.post  ("/users",     auth.adminAuth, body,       userController.create);
router.put   ("/users/:id", auth.adminAuth, body,       userController.update);
router.delete("/users/:id", auth.adminAuth, body,       userController.remove);

module.exports = router;
