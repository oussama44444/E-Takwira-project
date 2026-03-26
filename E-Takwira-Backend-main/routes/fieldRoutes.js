const express = require("express");
const router = express.Router();
const upload = require("../config/Uploads")

const { 
    createField, 
    removeField, 
    getUnapprovedFields, 
    getApprovedFields, 
    getFieldsByOwner ,toggleApproval,getAllFields,toggleExistance,updateField,getFieldById,getFieldCity,
    checkFieldExistence,getApprovedAndExistingFields,getAllTimeSlots
} = require("../controllers/FieldController");
const isAutho = require("../middleware/authoFieldOwnerMiddleware");
const protect = require("../middleware/authFieldOwnerMiddleware");

router.post("/new", protect, upload.array("images", 5), createField);

router.delete("/:id", protect, removeField);

router.get("/unapproved", protect,isAutho(["admin"]), getUnapprovedFields);
router.get("/approved", protect,isAutho(["admin"]), getApprovedFields);
router.put("/toggle-approval/:id", protect,isAutho(["admin"]), toggleApproval);
router.get("/owner", protect, getFieldsByOwner);
router.get("/:fieldId/city", getFieldCity);
router.get("/:fieldId/available-slots", getAllTimeSlots);

router.get("/all", getAllFields);

router.put("/toggle-existance/:fieldId",protect,isAutho(["user"]), toggleExistance);
router.post("/check-field", checkFieldExistence);
router.put("/update-field/:fieldId",protect,isAutho(["user"]), updateField);
router.get('/get-field/:fieldId',getFieldById);
router.get('/approved-and-existing', getApprovedAndExistingFields);

module.exports = router;
