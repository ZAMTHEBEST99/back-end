const router = require("express").Router();
const { requireAuth } = require("../middleware/auth");

const {
  validateReservation,
  createReservation,
  myReservations,
  cancelReservation,
} = require("../controllers/reservations.Controller");

router.post("/", requireAuth, validateReservation, createReservation);
router.get("/mine", requireAuth, myReservations);
router.delete("/:id", requireAuth, cancelReservation);

module.exports = router;
