
const express = require("express");
const router = express.Router();
const { protect, adminOnly } = require("../middleware/authMiddleware");
const {
  create, mine, all, update, submit, discard, cancel, review
} = require("../controller/requestController");

router.use(protect);

router.get("/my", mine);
router.get("/", adminOnly, all);
router.post("/", create);
router.put("/:id", update);
router.patch("/:id/submit", submit);
router.patch("/:id/discard", discard);
router.patch("/:id/cancel", cancel);
router.patch("/:id/review", adminOnly, review);

module.exports = router;
