import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; 
import FieldService from "../../services/fieldService";
import authService from "../../services/authService"; 
import "../../assets/Admin.css";
const AdminDashboard = ({ token }) => {
    const [unapprovedFields, setUnapprovedFields] = useState([]);
    const [approvedFields, setApprovedFields] = useState([]);
    const navigate = useNavigate(); 

    useEffect(() => {
        fetchFields();
    }, []);

    const fetchFields = async () => {
        try {
            const unapproved = await FieldService.getUnapprovedFields(token);
            const approved = await FieldService.getApprovedFields(token);
            setUnapprovedFields(unapproved);
            setApprovedFields(approved);
        } catch (error) {
            console.error("Error fetching fields:", error);
        }
    };

    const handleToggleApproval = async (id) => {
        try {
            await FieldService.toggleApproval(id, token);
            fetchFields(); 
        } catch (error) {
            console.error("Error toggling approval:", error);
        }
    };

    const handleLogout = () => {
        authService.logout(); 
        navigate("/login", { replace: true }); 
        window.location.reload(); 
    };

    return (
        <div className="admin-dashboard-container">
            <div className="admin-header-container">
                <img src="/etakwira.png" alt="Logo" className="admin-logo-image" />
                <h1 className="admin-title-text">Admin Dashboard</h1>
                <button onClick={handleLogout} className="admin-logout-button">
                    <img src="/Logoutt.png" alt="Logout" className="admin-logout-icon" />
                    Logout
                </button>
            </div>

            <div className="admin-fields-wrapper">
                <div className="admin-unapproved-fields">
                    <h2>Unapproved Fields</h2>
                    <div className="admin-fields-list">
                        {unapprovedFields.length > 0 ? (
                            unapprovedFields.map(field => (
                                <div key={field._id} className="admin-field-card">
                                    <span>{field.location} - {field.price} DT</span>
                                    <button
                                        onClick={() => handleToggleApproval(field._id)}
                                        className="admin-approve-button"
                                    >
                                        Approve
                                    </button>
                                </div>
                            ))
                        ) : (
                            <p>No unapproved fields</p>
                        )}
                    </div>
                </div>
                <div className="admin-approved-fields">
                    <h2>Approved Fields</h2>
                    <div className="admin-fields-list">
                        {approvedFields.length > 0 ? (
                            approvedFields.map(field => (
                                <div key={field._id} className="admin-field-card">
                                    <span>{field.location} - {field.price} DT</span>
                                    <button
                                        onClick={() => handleToggleApproval(field._id)}
                                        className="admin-unapprove-button"
                                    >
                                        Unapprove
                                    </button>
                                </div>
                            ))
                        ) : (
                            <p>No approved fields</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;