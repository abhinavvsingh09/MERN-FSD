const express = require("express");

const router = express.Router();

const userController = require("../controller/userController");

router.post("/addUser", userController.addUser);

router.get("/getAllUsers", userController.getAllUsers);

router.get("/getAUser/:id", userController.getAUser);

router.put("/updateUser/:id", userController.updateUser);

router.delete("/deleteUser/:id", userController.deleteUser);

module.exports = router;