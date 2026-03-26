import React, { useState, useEffect } from "react";
import FieldService from "../../services/fieldService";
import AuthService from "../../services/authService"; 
import 'leaflet/dist/leaflet.css';
import "../../assets/FieldOwnerDashboard.css";
import FieldForm from './FieldForm';
import FieldList from './FieldList';

function FieldOwnerDashboard() {
    const [fields, setFields] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchFields();
    }, []);

    const fetchFields = async () => {
        try {
            const ownerFields = await FieldService.getMyFields();
            setFields(ownerFields);
        } catch (err) {
            setError("Error loading fields.");
        }
    };

    const handleDelete = async (fieldId) => {
        try {
            await FieldService.deleteField(fieldId);
            setFields(fields.filter((field) => field._id !== fieldId));
        } catch (err) {
            setError("Error deleting field.");
        }
    };

    const handleLogout = () => {
        AuthService.logout(); 
        window.location.href = "/login"; 
    };

    return (
        <div className="field-owner-dashboard-container">
            <div className="field-owner-header">
                <img src="/etakwira.png" alt="Logo" className="field-owner-logo" />
                <h1 className="field-owner-title">Field Owner Dashboard</h1>
                <button onClick={handleLogout} className="field-owner-logout">
                    <img src="/Logoutt.png" alt="Logout" className="field-owner-logout-icon" />
                    Logout
                </button>
            </div>

            <div className="field-owner-main-content">
                <div className="field-owner-form-container">
                    <FieldForm setFields={setFields} setError={setError} error={error} />
                </div>

                <div className="field-owner-fields-container">
                    <FieldList fields={fields} handleDelete={handleDelete} error={error} />
                </div>
            </div>
        </div>
    );
}

export default FieldOwnerDashboard;