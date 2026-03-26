const User = require("../models/User");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 * This function creates a new user in the database after verifying that the email is not already used.
 * The password is hashed before storing it for security reasons.
 * If registration is successful, it returns the user’s basic details and a JWT token.
 */

const registerUser = async (req, res) => {
    const { firstname, lastname, email, password, city, phone, birthdate } = req.body;

    try {
        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ message: "Email already exists" });

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            firstname,
            lastname,
            email,
            password: hashedPassword,
            city,
            phone,
            birthdate
        });

        res.status(201).json({
            _id: user._id,
            firstname: user.firstname,
            lastname: user.lastname,
            email: user.email,
            token: generateToken(user._id),
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
};

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/auth/login
 * @access  Public
 * This function allows users to log in using either their email or phone number.
 * It checks if the user exists, verifies the password, and then returns a JWT token.
 */

const loginUser = async (req, res) => {
    const { emailOrPhone, password } = req.body;
    console.log(emailOrPhone,"rojfojrefjorf");

    try {        
        console.log(emailOrPhone);

        const user = await User.findOne({ $or: [{ email: emailOrPhone }, { phone: emailOrPhone }] }); 
        if (!user) return res.status(400).json({ message: "Invalid email or password" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid email or password" });

        res.json({
            _id: user._id,
            firstname: user.firstname,
            lastname: user.lastname,
            email: user.email,
            token: generateToken(user._id),
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
};

module.exports = { registerUser, loginUser };
