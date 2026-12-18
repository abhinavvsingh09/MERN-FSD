
const express = require("express");
const router = express.Router();

const {
  protect,
  adminOnly,
  userOnly
} = require("../middleware/authMiddleware");

const {
  create,
  mine,
  all,
  getOne,
  update,
  submit,
  discard,
  cancel,
  review
} = require("../controller/requestController");

router.use(protect);

// List routes first
router.get("/my", userOnly, mine);
router.get("/", adminOnly, all);

// Create and detail
router.post("/", userOnly, create);
router.get("/:id", getOne);

// Request lifecycle
router.put("/:id", userOnly, update);
router.patch("/:id/submit", userOnly, submit);
router.patch("/:id/discard", userOnly, discard);
router.patch("/:id/cancel", userOnly, cancel);
router.patch("/:id/review", adminOnly, review);

module.exports = router;
