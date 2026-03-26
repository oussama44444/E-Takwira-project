import React, { useState, useRef, useEffect } from "react";
import FieldService from "../../services/fieldService";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "../../assets/FieldForm.css";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIconShadow from "leaflet/dist/images/marker-shadow.png";

const defaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerIconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    shadowSize: [41, 41],
    shadowAnchor: [12, 41],
    popupAnchor: [1, -34],
});

L.Marker.prototype.options.icon = defaultIcon;

function FieldForm({ setFields, setError, error }) {
    const [formData, setFormData] = useState({
        name: "",
        price: "",
        idealNumberOfPlayers: 8,
        duration: "01:00",
    });
    const [isValidForm, setIsValidForm] = useState(false);
    const [isDuplicate, setIsDuplicate] = useState(false);
    
    const [availability, setAvailability] = useState([
        { day: "Monday", openingTime: "08:00", closingTime: "22:00" }
    ]);

    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedPosition, setSelectedPosition] = useState([36.8065, 10.1815]);
    const mapRef = useRef(null);
    const markerRef = useRef(null);
    useEffect(() => {
        validateForm();
    }, [formData, selectedPosition, availability]);
    
    useEffect(() => {
        if (!mapRef.current) {
            initMap();
        }
    }, []);
    const validateForm = async () => {
        const isPriceValid = formData.price > 0;
        const isAvailabilityValid = availability.every(slot => slot.day !== "");
    
        if (formData.name.trim()) {        
            const exists = await FieldService.checkFieldExistence(formData.name, selectedPosition.toString());
            const valid = isPriceValid && isAvailabilityValid && !exists.exists;
            setIsValidForm(valid);
            setIsDuplicate(exists.exists);
        } else {
            setIsValidForm(false);
        }
    };
    
    
    

    const initMap = () => {
        mapRef.current = L.map("field-form-map").setView(selectedPosition, 13);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "&copy; OpenStreetMap contributors",
        }).addTo(mapRef.current);

        markerRef.current = L.marker(selectedPosition, { draggable: true }).addTo(mapRef.current);
        markerRef.current.on("dragend", function (e) {
            const { lat, lng } = e.target.getLatLng();
            setSelectedPosition([lat, lng]);
        });
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        setImages((prevImages) => [...prevImages, ...files]);
    };

    const handleRemoveImage = (index) => {
        setImages(images.filter((_, i) => i !== index));
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAvailabilityChange = (index, field, value) => {
        const updatedAvailability = [...availability];
        updatedAvailability[index][field] = value;
        setAvailability(updatedAvailability);
    };

    const addAvailability = () => {
        if (availability.length < 7) {
            setAvailability([...availability, { day: "", openingTime: "08:00", closingTime: "22:00" }]);
        }
    };

    const removeAvailability = (index) => {
        setAvailability(availability.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(""); // Clear any previous errors
    
        try {
            const formDataToSend = new FormData();
            formDataToSend.append("name", formData.name);
            formDataToSend.append("price", formData.price);
            formDataToSend.append("location", selectedPosition.toString());
            formDataToSend.append("idealNumberOfPlayers", formData.idealNumberOfPlayers);
            formDataToSend.append("reservationDuration", formData.duration);
            formDataToSend.append('availability', JSON.stringify(availability));
            images.forEach((image) => {
                formDataToSend.append("images", image);
            });
    
            const response = await FieldService.createField(formDataToSend);
            
            if (response && response._id) {
                // Fetch the complete field data after creation
                const newField = await FieldService.getField(response._id);
                
                // Update the fields list with the complete field data
                setFields(prevFields => [...prevFields, newField]);
                resetForm();
                setError(""); // Clear any error messages
            } else {
                throw new Error("Field creation failed");
            }
        } catch (err) {
            console.error("Error creating field:", err);
            if (err.response?.data?.message === "Field created successfully") {
                // Handle successful creation even if it comes as an error
                const fieldId = err.response.data.field?._id;
                if (fieldId) {
                    const newField = await FieldService.getField(fieldId);
                    setFields(prevFields => [...prevFields, newField]);
                    resetForm();
                    setError(""); // Clear any error messages
                    return;
                }
            }
            setError(err.response?.data?.message || "Error adding field. Please try again.");
        } finally {
            setLoading(false);
        }
    };
    
    // Add this helper function to handle form reset
    const resetForm = () => {
        setFormData({ 
            name: "", 
            price: "", 
            idealNumberOfPlayers: 8, 
            duration: "01:00" 
        });
        setImages([]);
        setAvailability([{ 
            day: "Monday", 
            openingTime: "08:00", 
            closingTime: "22:00" 
        }]);
        setError("");
        
        // Reset map position
        setSelectedPosition([36.8065, 10.1815]);
        if (markerRef.current) {
            markerRef.current.setLatLng([36.8065, 10.1815]);
            mapRef.current.setView([36.8065, 10.1815], 13);
        }
    };

    const allDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const selectedDays = availability.map(slot => slot.day);

    return (
        <div className="field-form-container">
            <h2>Add a New Field</h2>
            {error && <p className="field-form-error-message">{error}</p>}

            <form onSubmit={handleSubmit} className="field-form-form">
                <label>Name:</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required />

                <label>Price:</label>
                <input type="number" name="price" value={formData.price} onChange={handleChange} required />

                <label>Duration:</label>
                <input type="time" name="duration" value={formData.duration} onChange={handleChange} required />

                <label>Location:</label>
                <div id="field-form-map" className="field-form-map-container"></div>
                <p>Selected Position: {selectedPosition.toString()}</p>

                <label>Availability:</label>
                {availability.map((slot, index) => (
                    <div key={index} className="field-form-availability-slot">
                        <select
                            value={slot.day}
                            onChange={(e) => handleAvailabilityChange(index, "day", e.target.value)}
                        >
                            <option value="" disabled>Select a day</option>
                            {allDays.map(day => (
                                <option
                                    key={day}
                                    value={day}
                                    disabled={selectedDays.includes(day)}
                                >
                                    {day}
                                </option>
                            ))}
                        </select>
                        <input type="time" value={slot.openingTime} onChange={(e) => handleAvailabilityChange(index, "openingTime", e.target.value)} required />
                        <input type="time" value={slot.closingTime} onChange={(e) => handleAvailabilityChange(index, "closingTime", e.target.value)} required />
                        <button type="button" onClick={() => removeAvailability(index)} className="field-form-remove-button">
                            Remove
                        </button>
                    </div>
                ))}

                <button type="button" onClick={addAvailability} disabled={availability.length >= 7}>
                    Add Availability
                </button>

                <label>Upload Images:</label>
                <input type="file" multiple onChange={handleFileChange} className="field-form-file-input" />
                <div className="field-form-image-preview">
                    {images.map((image, index) => (
                        <div key={index} className="field-form-image-container">
                            <img src={URL.createObjectURL(image)} alt="Preview" className="field-form-preview-img" />
                            <button type="button" onClick={() => handleRemoveImage(index)} className="field-form-remove-button">
                                X
                            </button>
                        </div>
                    ))}
                </div>

                <label>Ideal Number of Players:</label>
                <select name="idealNumberOfPlayers" value={formData.idealNumberOfPlayers} onChange={handleChange}>
                    {[8, 10, 12, 14, 16, 18, 20, 22].map((num) => (
                        <option key={num} value={num}>{num}</option>
                    ))}
                </select>

                <button type="submit" disabled={!isValidForm || loading}>
  {loading
    ? "Adding..."
    : !isValidForm
      ? "Complete the form"
      : "Add Field"}
</button>

            </form>
        </div>
    );
}

export default FieldForm;