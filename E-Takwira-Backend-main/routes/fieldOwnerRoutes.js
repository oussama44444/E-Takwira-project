const express = require("express");
const {
    checkEmail,
    checkPhoneNumber,
    addFieldOwner,
    loginFieldOwner,
    getFieldOwnerProfile,
    removeFieldOwner
} = require("../controllers/fieldOwnerController");
const protect = require("../middleware/authFieldOwnerMiddleware");

const router = express.Router();

router.post("/check-email", checkEmail);

router.post("/check-phone", checkPhoneNumber);

router.post("/register", addFieldOwner);

router.post("/login", loginFieldOwner);

router.get("/profile", protect, getFieldOwnerProfile);

router.delete("/:id", protect, removeFieldOwner);

module.exports = router;
