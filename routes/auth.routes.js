const express = require("express");
const { registerUser, login, verifyOtp } = require("../controllers/auth.controller"); 

const router = express.Router();

router.post("/", registerUser);
router.post("/", login);
router.post("/verify-otp", verifyOtp);

module.exports = router;