import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import authService from "../../services/authService";
import "../../assets/Login.css";
const Login = () => {
    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState({ identifier: "", password: "", general: "" });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError({ identifier: "", password: "", general: "" });

        try {
            await authService.login(identifier, password);
            navigate("/");
            window.location.reload();
            console.log("Login successful");
        } catch (err) {
            if (err.response?.data?.msg === "Incorrect password") {
                setError((prevError) => ({ ...prevError, password: "Incorrect password" }));
            } else if (err.response?.data?.msg === "User not registered") {
                setError((prevError) => ({ ...prevError, identifier: "Identifier does not exist" }));
            } else {
                setError((prevError) => ({ ...prevError, general: "Login failed. Please check your credentials." }));
            }
        }
    };

    return (
        <div className="login-container">
            <div className="login-box">
                <div className="login-header"></div>

                {error.general && <div className="login-error-message login-general-error">{error.general}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="login-form-group">
                        <label htmlFor="identifier" className="input">Email or Phone</label>
                        <input
                            type="text"
                            id="identifier"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            style={{ border: error.identifier ? "2px solid red" : undefined }}
                        />
                        {error.identifier && <span className="login-error-message">{error.identifier}</span>}
                    </div>
                    <div className="login-form-group">
                        <label htmlFor="password"  className="input">Password</label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={{ border: error.password ? "2px solid red" : undefined }}
                        />
                        {error.password && <span className="login-error-message">{error.password}</span>}
                    </div>
                    <button type="submit" className="login-button">Log In</button>
                    <p className="login-register-link">
                        Don’t have an account?
                        <Link to="/register"> Create an account</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Login;