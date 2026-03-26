import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import authService from "../../services/authService";
import Cookies from "js-cookie";
import "../../assets/Register.css";
const Register = () => {
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        phone: "",
        email: "",
        password: "",
    });

    const [errors, setErrors] = useState({});
    const [generalError, setGeneralError] = useState("");
    const [isFormValid, setIsFormValid] = useState(false);
    const navigate = useNavigate();

    const validatePhone = async () => {
        const phoneRegex = /^[0-9]{8}$/;
        if (!phoneRegex.test(formData.phone)) {
            setErrors((prev) => ({ ...prev, phone: "The phone number must be exactly 8 digits." }));
            return;
        }
        try {
            await authService.checkPhone(formData.phone);
            setErrors((prev) => ({ ...prev, phone: "" }));
        } catch (err) {
            setErrors((prev) => ({ ...prev, phone: "This phone number is already in use." }));
        }
    };

    const validateEmail = async () => {
        try {
            await authService.checkEmail(formData.email);
            setErrors((prev) => ({ ...prev, email: "" }));
        } catch (err) {
            setErrors((prev) => ({ ...prev, email: "This email is already in use." }));
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        setErrors((prev) => ({ ...prev, [name]: "" }));
        setGeneralError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setGeneralError("");

        try {
            const token = await authService.register(
                formData.firstName,
                formData.lastName,
                formData.phone,
                formData.email,
                formData.password
            );
            Cookies.set("token", token);
            navigate("/dashboard");
        } catch (err) {
            if (err.response?.data?.msg === "User already exists") {
                setGeneralError("This email or phone number is already registered.");
            } else {
                setGeneralError("Registration failed. Please try again.");
            }
        }
    };

    useEffect(() => {
        setIsFormValid(
            Object.values(errors).every((error) => !error) &&
            Object.values(formData).every((value) => value.trim() !== "")
        );
    }, [errors, formData]);

    return (
        <div className="auth-container">
            <div className="auth-box">
                <div className="auth-header"></div>

                {generalError && <div className="auth-error auth-general-error">{generalError}</div>}

                <form onSubmit={handleSubmit} className="auth-form">
                    <input type="text" name="firstName" placeholder="First Name" onChange={handleChange} required />
                    <input type="text" name="lastName" placeholder="Last Name" onChange={handleChange} required />
                    <input type="text" name="phone" placeholder="Phone" onBlur={validatePhone} onChange={handleChange} required />
                    {errors.phone && <span className="auth-error">{errors.phone}</span>}
                    <input type="email" name="email" placeholder="Email" onBlur={validateEmail} onChange={handleChange} required />
                    {errors.email && <span className="auth-error">{errors.email}</span>}
                    <input type="password" name="password" placeholder="Password" onChange={handleChange} required />
                    <button type="submit" disabled={!isFormValid}>Register</button>
                    <Link to="/login" className="login-register-link">Already have an account? Login</Link>
                </form>
            </div>
        </div>
    );
};

export default Register;