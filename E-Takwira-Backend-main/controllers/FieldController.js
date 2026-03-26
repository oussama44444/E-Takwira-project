const Field = require("../models/Field");
const FieldOwner = require("../models/FieldOwner");
const fs = require("fs");
const path = require("path");
const sendApprovalEmail = require("../functions/sendApprovalEmail");
const generateTimeSlots = require("../functions/generateTimeSlots");
const { getCityFromCoordinates } = require("../functions/getCityFromCoordinates");
const { console } = require("inspector");


/**
 * @desc    Create a new field and associate it with its owner
 * @route   POST /api/fields/new
 * @access  Private (Field Owner)
 * This function allows a field owner to create a new field. 
 * It saves the field details, uploads images, and stores availability.
 */
exports.createField = async (req, res) => {
    try {
        console.log(req.body);
        const {
            name,
            price,
            location,
            idealNumberOfPlayers,
            reservationDuration, 
        } = req.body;
        const availability = req.body.availability ? JSON.parse(req.body.availability) : [];
        const owner = req.user._id;
        let images = [];
        if (req.files) {
            images = req.files.map(file => file.filename);
        }

        if (availability && !Array.isArray(availability)) {
            return res.status(400).json({ message: "Invalid availability format. It should be an array." });
        }
            const city = await getCityFromCoordinates(location);
            console.log(city);
        const newField = new Field({
            name,
            price,
            location,
            city,
            owner,
            images,
            idealNumberOfPlayers,
            reservationDuration,
            availability
        });

        console.log(newField);

        await newField.save();
        res.status(201).json({ message: "Field created successfully", field: newField });
    } catch (error) {
        console.log('erooooooooooooooor  ',error.message);
        res.status(500).json({ error: error.message });
    }
};

/**
 * @desc    Remove a field and delete its associated images
 * @route   DELETE /api/fields/:id
 * @access  Private (Field Owner)
 * This function allows a field owner to delete a field they own. 
 * It ensures only the owner can delete their field and removes images from the server.
 */
exports.removeField = async (req, res) => {
    try {
        const { id } = req.params;
        const field = await Field.findById(id);

        if (!field) {
            return res.status(404).json({ message: "Field not found" });
        }

        // Verify if the user is the owner
        if (field.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to delete this field" });
        }

        // Delete images from filesystem using Promise.all for efficient parallel deletion
        await Promise.all(field.images.map(image => {
            return new Promise((resolve, reject) => {
                const imagePath = path.join(__dirname, "../uploads", image);
                fs.unlink(imagePath, (err) => {
                    if (err) {
                        console.error(`Error deleting image ${image}:`, err);
                        reject(err);
                    } else {
                        console.log(`Image ${image} deleted successfully`);
                        resolve();
                    }
                });
            });
        }));

        await field.deleteOne();
        res.status(200).json({ message: "Field removed successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * @desc    Get all unapproved fields
 * @route   GET /api/fields/unapproved
 * @access  Private (Admin)
 * This function fetches all fields that are pending approval. 
 * Only admins can view these fields.
 */
exports.getUnapprovedFields = async (req, res) => {
    try {
        const fields = await Field.find({ approval: false });
        res.status(200).json(fields);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * @desc    Get all approved fields
 * @route   GET /api/fields/approved
 * @access  Public
 * This function retrieves all fields that have been approved by an admin.
 */
exports.getApprovedFields = async (req, res) => {
    try {
        const fields = await Field.find({ approval: true });
        res.status(200).json(fields);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * @desc    Get all fields created by a specific owner
 * @route   GET /api/fields/owner
 * @access  Private (Field Owner)
 * This function fetches all fields created by the currently logged-in field owner.
 */
exports.getFieldsByOwner = async (req, res) => {
    try {
        const ownerId = req.user._id;
        const fields = await Field.find({ owner: ownerId });
        res.status(200).json(fields);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * @desc    Toggle the approval status of a field
 * @route   PUT /api/fields/toggle-approval/:id
 * @access  Private (Admin)
 * This function allows an admin to approve or disapprove a field.
 * If approved, an email notification is sent to the field owner.
 */
exports.toggleApproval = async (req, res) => {
    try {
        // Check if the current user has an admin role
        if (req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized to change approval status" });
        }
        const { id } = req.params;
        const field = await Field.findById(id);

        if (!field) {
            return res.status(404).json({ message: "Field not found" });
        }

        // Toggle approval status
        field.approval = !field.approval;

        // If approved, send an approval email to the field owner
        if (field.approval) {
            const owner = await FieldOwner.findById(field.owner);
            if (owner) {
                await sendApprovalEmail(owner.email);
            }
        }

        await field.save();
        res.status(200).json({ message: "Approval status updated", field });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * @desc    Get all fields with optional filters, sorting, and time slot generation
 * @route   GET /api/fields/all
 * @access  Public
 * This function retrieves all fields, applying filters for location, price range, and approval status.
 * It also generates available time slots for each field based on its availability.
 */
exports.getAllFields = async (req, res) => {
    try {
        let query = {};

        if (req.query.location) {
            query.location = { $regex: req.query.location, $options: "i" };
        }

        if (req.query.minPrice && req.query.maxPrice) {
            query.price = { 
                $gte: Number(req.query.minPrice), 
                $lte: Number(req.query.maxPrice) 
            };
        }

        if (req.query.approval) {
            query.approval = req.query.approval === "true";
        }

        const fields = await Field.find(query)
            .select("name images location price idealNumberOfPlayers reservationDuration availability city createdAt")
            .populate("owner", "phone")
            .sort({ createdAt: -1 });

        const fieldsWithSlots = fields.map(field => {
            if (field.reservationDuration && field.availability && field.availability.length) {
                const availabilityWithSlots = field.availability.map(avail => {
                    const slots = generateTimeSlots(avail.openingTime, avail.closingTime, field.reservationDuration);
                    return { ...avail.toObject(), slots };
                });
                return { ...field.toObject(), availability: availabilityWithSlots };
            }
            return field;
        });

        res.status(200).json(fieldsWithSlots);
    } catch (error) {
        res.status(500).json({ message: "Error fetching fields", error });
    }
};

/**
 * @desc    Get all available time slots for a field in the next 7 days
 * @route   GET /api/fields/:fieldId/available-slots
 * @access  Public
 * This function retrieves all time slots for a field in the next 7 days,
 * ignoring whether they are booked or not.
 */
exports.getAllTimeSlots = async (req, res) => {
    try {
        const { fieldId } = req.params;
        console.log(fieldId);
        const field = await Field.findById(fieldId);
        console.log(Field);
        if (!field) {
            return res.status(404).json({ message: "Field not found" ,id:fieldId});
        }
        if (!field.availability || !field.availability.length) {
            return res.status(404).json({ message: "No availability set for this field" });
        }
        if (!field.reservationDuration) {
            return res.status(400).json({ message: "Reservation duration not set for this field" });
        }

        let allSlots = [];
        const today = new Date();

        for (let i = 0; i < 7; i++) {
            const date = new Date();
            date.setDate(today.getDate() + i);
            const dayName = date.toLocaleString('en-US', { weekday: 'long' });

            const dayAvailability = field.availability.find(a => a.day === dayName);
            if (dayAvailability) {
                const slots = generateTimeSlots(dayAvailability.openingTime, dayAvailability.closingTime, field.reservationDuration);
                allSlots.push({ date: date.toISOString().split('T')[0], slots });
            }
        }
        res.status(200).json({ allSlots });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


/**
 * @desc    Toggle the existence status of a field (active/inactive)
 * @route   PUT /api/fields/toggle-existance/:fieldId
 * @access  Private (Field Owner)
 * This function allows a field owner to toggle the existence status of their field,
 * effectively enabling or disabling its visibility.
 */
exports.toggleExistance = async (req, res) => {
    try {
        const { fieldId } = req.params;

        // Find the field by ID
        const field = await Field.findById(fieldId);
        if (!field) {
            return res.status(404).json({ message: "Field not found" });
        }

        // Toggle the existance value
        field.existance = !field.existance;
        await field.save();

        res.status(200).json({ message: "Field existance toggled successfully", field });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * @desc    Update field details
 * @route   PUT /api/fields/update-field/:fieldId
 * @access  Private (Field Owner)
 * This function allows a field owner to update the details of their field.
 * It ensures validation and only updates permitted fields.
 */
exports.updateField = async (req, res) => {
    try {
        const { fieldId } = req.params;
        const updates = req.body; 

        const updatedField = await Field.findByIdAndUpdate(fieldId, updates, { new: true, runValidators: true });

        if (!updatedField) {
            return res.status(404).json({ message: "Field not found" });
        }

        res.status(200).json({ message: "Field updated successfully", field: updatedField });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * @desc    Get a field by its ID
 * @route   GET /api/fields/get-field/:fieldId
 * @access  Public
 * This function retrieves detailed information about a specific field based on its ID.
 */
exports.getFieldById = async (req, res) => {
    const { fieldId } = req.params; // Get the fieldId from the URL

    try {
        const field = await Field.findById(fieldId); // Find the field by ID
        if (!field) {
            return res.status(404).json({ message: "Field not found" });
        }
        return res.status(200).json(field); // Return the field details
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Error fetching field details" });
    }
};

/**
 * @desc    Get the city of a field based on its coordinates
 * @route   GET /api/fields/:fieldId/city
 * @access  Public
 * This function fetches the city where a field is located, using its GPS coordinates.
 */
exports.getFieldCity = async (req, res) => {
    try {
        const { fieldId } = req.params;
        const field = await Field.findById(fieldId);

        if (!field) {
            return res.status(404).json({ error: "Field not found" });
        }

        let city = field.city; // Check if city is already stored

        if (!city) {
            try {
                city = await getCityFromCoordinates(field.location);
                field.city = city; // Store the city in the field object

                // Optionally update the field in the database
                await field.save();
            } catch (error) {
                return res.status(500).json({ error: error.message });
            }
        }

        return res.status(200).json({ city });

    } catch (error) {
        console.error("Error fetching field:", error.message);
        return res.status(500).json({ error: "Internal server error" });
    }
};

/**
 * @desc    Check if a field already exists based on its name and location
 * @route   POST /api/fields/check-field
 * @access  Public
 * This function verifies whether a field already exists in the database
 * by comparing its name and city location.
 */
exports.checkFieldExistence = async (req, res) => {

    try {
        const { name, location } = req.body;

        if (!name || !location) {
            return res.status(400).json({ message: "Field name and location are required" });
        }

        const city = await getCityFromCoordinates(location);

        const fields = await Field.find({ name });

        const results = await Promise.all(fields.map(async (field) => {
            const fieldCity = await getCityFromCoordinates(field.location);
            return fieldCity === city;
        }));

        const fieldExists = results.some(Boolean);

        if (fieldExists) {
            return res.status(200).json({ exists: true, message: "Field exists in the database" });
        } else {
            return res.status(200).json({ exists: false, message: "Field does not exist in the database" });
        }

    } catch (error) {
        console.error("Error checking field existence:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

/**
 * @desc    Get all fields with approval and existance set to true
 * @route   GET /api/fields/approved-and-existing
 * @access  Public
 * This function retrieves all fields that have been approved and are currently existing.
 */
exports.getApprovedAndExistingFields = async (req, res) => {
    try {
        const fields = await Field.find({ approval: true, existance: true });
        res.status(200).json(fields);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
