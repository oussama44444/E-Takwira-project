import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import FieldService from "../../services/fieldService";
import { toast } from "react-hot-toast";
import "../../assets/EditField.css"

function EditField() {
  const { fieldId } = useParams();
  const [field, setField] = useState(null);
  const [error, setError] = useState("");
  const [newImages, setNewImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchField = async () => {
      if (!fieldId) {
        setIsLoading(false);
        return;
      }

      try {
        const fetchedField = await FieldService.getField(fieldId);
        let processedField = { ...fetchedField };
        
        if (processedField.images && Array.isArray(processedField.images)) {
          setExistingImages(processedField.images);
        }
        
        if (processedField.availability && Array.isArray(processedField.availability)) {
          setAvailability(processedField.availability);
        } else {
          setAvailability([{ day: "Monday", openingTime: "08:00", closingTime: "22:00" }]);
        }

        setField(processedField);

      } catch (err) {
        setError("Error loading field details.");
        console.error("Error fetching field:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchField();
  }, [fieldId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setField((prevField) => ({
      ...prevField,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setNewImages((prevImages) => [...prevImages, ...files]);
  };

  const handleRemoveImage = (index) => {
    setNewImages(newImages.filter((_, i) => i !== index));
  };

  const handleRemoveExistingImage = (index) => {
    setExistingImages(existingImages.filter((_, i) => i !== index));
  };

  const addAvailability = () => {
    if (availability.length < 7) {
      setAvailability([
        ...availability,
        { day: "Monday", openingTime: "08:00", closingTime: "22:00" },
      ]);
    }
  };

  const handleAvailabilityChange = (index, fieldName, value) => {
    const updatedAvailability = availability.map((slot, i) => {
      if (i === index) {
        return { ...slot, [fieldName]: value };
      }
      return slot;
    });
    setAvailability(updatedAvailability);
  };

  const removeAvailability = (index) => {
    setAvailability(availability.filter((_, i) => i !== index));
  };

  const allDays = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  const selectedDays = availability.map((slot) => slot.day);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
        if (!field) {
            setError("No field data available.");
            return;
        }

        // Prepare the data to send
        const fieldData = {
            ...field,
            availability: availability,
            images: existingImages, // Send existing images as array
            // For new images, you'll need to handle uploads separately or modify backend
        };

        // Remove the _id field if it exists to avoid mongoose errors
        delete fieldData._id;
        delete fieldData.__v;
        delete fieldData.createdAt;
        delete fieldData.updatedAt;

        const response = await FieldService.updateField(fieldId, fieldData);
        
        if (response && (response.field || response.message)) {
            toast.success(response.message || "Field updated successfully!");
            navigate("/field-owner/dashboard", { 
                state: { 
                    fieldUpdated: true,
                    fieldId: fieldId
                }
            });
        } else {
            throw new Error("Invalid response from server");
        }

    } catch (err) {
        console.error("Error updating field:", err);
        const errorMessage = err.response?.data?.message || err.message || "Error updating field.";
        setError(errorMessage);
        toast.error(errorMessage);
    }
};

  if (isLoading) {
    return <div className="loading">Loading field details...</div>;
  }

  if (!field) {
    return <div className="error-message">Field not found</div>;
  }

  return (
    <div className="form-container">
      <h2>Edit Field</h2>
      {error && <div className="error-message">{error}</div>}
      <form className="field-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Name:</label>
          <input
            type="text"
            name="name"
            value={field.name || ""}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
         
          <div className="coordinates-display">
            {field.location?.coordinates ? 
              `Latitude: ${field.location.coordinates[1]}, Longitude: ${field.location.coordinates[0]}` : 
              "Location not set"}
          </div>
        </div>

        <div className="form-group">
          <label>Price (per hour):</label>
          <input
            type="number"
            name="price"
            value={field.price || ""}
            onChange={handleInputChange}
            min="0"
            step="0.01"
            required
          />
        </div>

        <div className="form-group">
          <label>Ideal Number of Players:</label>
          <input
            type="number"
            name="idealNumberOfPlayers"
            value={field.idealNumberOfPlayers || ""}
            onChange={handleInputChange}
            min="1"
            required
          />
        </div>

        <div className="form-group">
          <label>Reservation Duration (HH:MM):</label>
          <input
            type="text"
            name="reservationDuration"
            value={field.reservationDuration || "01:00"}
            onChange={handleInputChange}
            pattern="\d{2}:\d{2}"
            placeholder="HH:MM"
            required
          />
        </div>

        <div className="form-group">
          <label>Field Images:</label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileChange}
            className="file-input"
          />
          <div className="image-preview">
            {existingImages.map((image, index) => (
              <div key={`existing-${index}`} className="image-container">
                <img
                  src={`http://localhost:5000/uploads/${image}`}
                  alt={`Existing ${index + 1}`}
                  className="preview-img"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveExistingImage(index)}
                  className="remove-image-button"
                >
                  ×
                </button>
              </div>
            ))}
            {newImages.map((image, index) => (
              <div key={`new-${index}`} className="image-container">
                <img
                  src={URL.createObjectURL(image)}
                  alt={`New ${index + 1}`}
                  className="preview-img"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(index)}
                  className="remove-image-button"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Availability:</label>
          {availability.map((slot, index) => (
            <div key={index} className="availability-slot">
              <select
                value={slot.day}
                onChange={(e) => handleAvailabilityChange(index, "day", e.target.value)}
                required
              >
                {allDays.map((day) => (
                  <option
                    key={day}
                    value={day}
                    disabled={selectedDays.includes(day) && availability.findIndex(s => s.day === day) !== index}
                  >
                    {day}
                  </option>
                ))}
              </select>
              <input
                type="time"
                value={slot.openingTime}
                onChange={(e) => handleAvailabilityChange(index, "openingTime", e.target.value)}
                required
              />
              <input
                type="time"
                value={slot.closingTime}
                onChange={(e) => handleAvailabilityChange(index, "closingTime", e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => removeAvailability(index)}
                className="remove-button"
                disabled={availability.length <= 1}
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addAvailability}
            disabled={availability.length >= 7}
            className="add-availability-button"
          >
            Add Time Slot
          </button>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate("/field-owner/dashboard")}
            className="cancel-button"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="submit-button"
          >
            Update Field
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditField;