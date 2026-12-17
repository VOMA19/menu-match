const express = require("express");

const userController = require("../controllers/user.controller");

const router = express.Router();

const pagination = require("../middlewares/pagination");
const body       = require("../middlewares/body");

router.get   ("/users/:id",             userController.getOne);
router.get   ("/users",     pagination, userController.getAll);
router.post  ("/users",     body,       userController.create);
router.put   ("/users/:id", body,       userController.update);
router.delete("/users/:id", body,       userController.remove);

module.exports = router;
