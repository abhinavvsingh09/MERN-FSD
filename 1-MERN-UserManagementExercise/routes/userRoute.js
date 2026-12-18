
const express = require("express");
const router = express.Router();

const userController = require("../controller/userController");

router.post("/", userController.addUser);
router.get("/", userController.getAllUsers);
router.get("/:id", userController.getAUser);
router.patch("/:id", userController.updateUser);
router.delete("/:id", userController.deleteUser);

module.exports = router;
