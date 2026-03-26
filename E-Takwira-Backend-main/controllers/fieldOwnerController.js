const FieldOwner = require("../models/FieldOwner");
const generateToken = require("../utils/generateTokenFieldOwner");
const bcrypt = require("bcryptjs");
/**
 * @desc    Check if an email is already in use
 * @route   POST /api/fieldowners/check-email
 * @access  Public
 * This function verifies whether the provided email is already registered.
 */
const checkEmail = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email || !/.+@.+\..+/.test(email)) { 
            return res.status(400).json({ message: "Invalid email address" }); 
        } 
        const existingOwner = await FieldOwner.findOne({ email });
        if (existingOwner) {
            return res.status(400).json({ message: "Email already in use" });
        }
        res.status(200).json({ message: "Email available" });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

/**
 * @desc    Check if a phone number is already in use
 * @route   POST /api/fieldowners/check-phone
 * @access  Public
 * This function verifies whether the provided phone number is already registered.
 */
const checkPhoneNumber = async (req, res) => {
    try {
        const { phone } = req.body;
        const existingOwner = await FieldOwner.findOne({ phone });
        if (existingOwner) {
            return res.status(400).json({ message: "Phone number already in use" });
        }
        res.status(200).json({ message: "Phone number available" });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

/**
 * @desc    Register a new field owner
 * @route   POST /api/fieldowners/register
 * @access  Public
 * This function registers a new field owner after verifying email and phone uniqueness.
 * The password is hashed before being stored in the database.
 */

const addFieldOwner = async (req, res) => {
    try {
        const { firstName, lastName, phone, email, password } = req.body;
        console.log(req.body);

        const emailExists = await FieldOwner.findOne({ email });
        const phoneExists = await FieldOwner.findOne({ phone });

        if (emailExists) return res.status(400).json({ message: "Email already in use" });
        if (phoneExists) return res.status(400).json({ message: "Phone number already in use" });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const fieldOwner = await FieldOwner.create({
            firstName,
            lastName,
            phone,
            email,
            password: hashedPassword
        });

        if (fieldOwner) {
            res.status(201).json({
                _id: fieldOwner._id,
                firstName: fieldOwner.firstName,
                lastName: fieldOwner.lastName,
                email: fieldOwner.email,
                phone: fieldOwner.phone,
                token: generateToken(fieldOwner._id, fieldOwner.role)
            });
        } else {
            res.status(400).json({ message: "Invalid data" });
        }
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

/**
 * @desc    Authenticate a field owner & return token
 * @route   POST /api/fieldowners/login
 * @access  Public
 * This function allows field owners to log in using their email or phone number.
 * It verifies credentials and returns a JWT token upon successful authentication.
 */
const loginFieldOwner = async (req, res) => {
    const { identifier, password } = req.body;
    console.log(req.body);
    console.log(identifier, ' ', password);
    try {
        const foundOwner = await FieldOwner.findOne({ $or: [{ email: identifier }, { phone: identifier }] });
        console.log(foundOwner);
        if (!foundOwner) {
            console.log('User not registered');
            return res.status(400).json({ msg: "User not registered" });
        }
const ismatch = await bcrypt.compare(password, foundOwner.password);
        if (ismatch) {
            const token = generateToken(foundOwner._id, foundOwner.role);
            return res.status(200).json({ token: token });
        } else { console.log('Incorrect password');
            return res.status(400).json({ msg: "Incorrect password" });
        }

    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

/**
 * @desc    Get the profile of the logged-in field owner
 * @route   GET /api/fieldowners/profile
 * @access  Private (Requires authentication)
 * This function retrieves the profile of the currently authenticated field owner.
 * The password and role fields are excluded from the response.
 */
const getFieldOwnerProfile = async (req, res) => {
    try {
        const fieldOwner = await FieldOwner.findById(req.user._id).select("-password -role");
        if (!fieldOwner) return res.status(404).json({ message: "Owner not found" });

        res.status(200).json(fieldOwner);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

/**
 * @desc    Delete a field owner account
 * @route   DELETE /api/fieldowners/:id
 * @access  Private (Requires authentication)
 * This function deletes the account of a field owner based on the provided ID.
 */
const removeFieldOwner = async (req, res) => {
    try {
        const fieldOwner = await FieldOwner.findById(req.params.id);
        if (!fieldOwner) return res.status(404).json({ message: "Owner not found" });

        await FieldOwner.deleteOne({ _id: req.params.id });
        res.status(200).json({ message: "Owner successfully deleted" });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

module.exports = {
    checkEmail,
    checkPhoneNumber,
    addFieldOwner,
    loginFieldOwner,
    getFieldOwnerProfile,
    removeFieldOwner
};
