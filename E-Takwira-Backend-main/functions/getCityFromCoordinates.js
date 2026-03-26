const axios = require("axios");

const getCityFromCoordinates = async (location) => {
    if (!location) {
        throw new Error("Location is missing");
    }

    const [latitude,longitude] = location.split(",").map(coord => coord.trim());
    if (!longitude || !latitude) {
        throw new Error("Invalid location format. Expected 'longitude,latitude'");
    }

    try {
        const url = `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=en`;
        const response = await fetch(url);
        const data = await response.json();
        return data.address.state || data.address.city || data.address.town || data.address.village || "Location not found";
    } catch (error) {
        console.error("Error fetching city:", error.message);
        throw new Error("Could not retrieve city information");
    }
};

module.exports = { getCityFromCoordinates };
