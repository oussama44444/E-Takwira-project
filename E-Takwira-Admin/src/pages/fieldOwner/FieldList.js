import React, { useState, useEffect } from 'react';
import FieldService from "../../services/fieldService";
import BookingService from "../../services/bookingService";
import "../../assets/FieldList.css";
import { useNavigate } from 'react-router-dom';

function FieldList() {
    const [fields, setFields] = useState([]);
    const [expandedField, setExpandedField] = useState(null);
    const [bookings, setBookings] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    // Fetch fields on component mount
    useEffect(() => {
        fetchFields();
    }, []);

    const fetchFields = async () => {
        try {
            setLoading(true);
            const data = await FieldService.getMyFields();
            setFields(data);
        } catch (err) {
            setError("Failed to load fields. Please try again.");
            console.error("Error fetching fields:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleToggle = async (id) => {
        try {
            await FieldService.toggleExistence(id);
            // Refresh fields after toggle
            fetchFields();
        } catch (error) {
            console.error("Error toggling field status:", error);
            setError("Failed to update field status");
        }
    };

    const handleDelete = async (fieldId) => {
        if (window.confirm("Are you sure you want to delete this field?")) {
            try {
                await FieldService.deleteField(fieldId);
                setFields(fields.filter(field => field._id !== fieldId));
            } catch (error) {
                console.error("Error deleting field:", error);
                setError("Failed to delete field");
            }
        }
    };

    const handleExtraAction = (fieldId) => {
        navigate(`/field-owner/update-field/${fieldId}`);
    };

    const handleViewBookings = async (fieldId) => {
        try {
            setLoading(true);
            if (expandedField === fieldId) {
                setExpandedField(null);
                return;
            }
            const response = await BookingService.getFieldBookings(fieldId);
            setBookings({ ...bookings, [fieldId]: response });
            setExpandedField(fieldId);
        } catch (error) {
            console.error("Error fetching bookings:", error);
            setError("Failed to load bookings");
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading && !fields.length) {
        return <div className="field-list-loading">Loading fields...</div>;
    }

    return (
        <div className="field-list-container">
            <h2>My Fields</h2>
            {error && <p className="field-list-error-message">{error}</p>}
            <ul className="field-list-list">
                {fields.length > 0 ? (
                    fields.map((field) => (
                        <li key={field._id}>
                            <div className="field-list-item">
                                <div className="field-list-info">
                                    <h3>{field.name}</h3>
                                    <p>Price: {field.price} DT</p>
                                    <p>Players: {field.idealNumberOfPlayers}</p>
                                    <p>Status: {field.isActive ? 'Active' : 'Inactive'}</p>
                                </div>
                                <div className="field-list-actions">
                                    <label className="field-list-switch">
                                        <input
                                            type="checkbox"
                                            checked={field.isActive}
                                            onChange={() => handleToggle(field._id)}
                                        />
                                        <span className="field-list-slider field-list-round"></span>
                                    </label>
                                    <button 
                                        onClick={() => handleViewBookings(field._id)} 
                                        className="field-list-view-button"
                                    >
                                        {expandedField === field._id ? 'Hide Bookings' : 'View Bookings'}
                                    </button>
                                    <button 
                                        onClick={() => handleExtraAction(field._id)} 
                                        className="field-list-extra-button"
                                    >
                                        Edit Field
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(field._id)} 
                                        className="field-list-delete-button"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                            {expandedField === field._id && (
                                <div className="field-list-bookings">
                                    {loading ? (
                                        <div className="field-list-loading">Loading bookings...</div>
                                    ) : bookings[field._id]?.length > 0 ? (
                                        <table className="bookings-table">
                                            <thead>
                                                <tr>
                                                    <th>Date</th>
                                                    <th>Time Slots</th>
                                                    <th>User</th>
                                                    <th>Contact</th>
                                                    <th>Price</th>
                                                    <th>Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                            {bookings[field._id].map((booking) => (
    <tr key={booking._id}>
        <td>{formatDate(booking.date)}</td>
        <td>
            {booking.timeSlot.map((slot, index) => (
                <div key={index}>
                    {slot.startTime} - {slot.endTime}
                </div>
            ))}
        </td>
        <td>{booking.user?.name || 'N/A'}</td>
        <td>{booking.user?.email || 'N/A'}</td>
        <td>{booking.totalPrice || (booking.timeSlot.length * field.price)} DT</td>
        <td>
            <span className={`booking-status ${booking.status}`}>
                {booking.status || 'Pending'}
            </span>
        </td>
    </tr>
))}
                                            </tbody>
                                        </table>
                                    ) : (
                                        <div className="no-bookings">No bookings found for this field</div>
                                    )}
                                </div>
                            )}
                        </li>
                    ))
                ) : (
                    <div className="field-list-empty">No fields found. Create your first field to get started!</div>
                )}
            </ul>
        </div>
    );
}

export default FieldList;