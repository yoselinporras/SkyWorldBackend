const express = require("express");
const { registerUser, login, verifyOtp, getUserByEmail } = require("../controllers/auth.controller"); 

const router = express.Router();

router.get("/:email", getUserByEmail)
router.post("/registrar", registerUser);
router.post("/login", login);
router.post("/verify-otp", verifyOtp);

module.exports = router;