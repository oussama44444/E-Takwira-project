const jwt = require("jsonwebtoken");

const generateTokenFieldOwner = (id,role) => {
    return jwt.sign({ id,role }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

module.exports = generateTokenFieldOwner;
