import { Navigate } from "react-router-dom";
import getUserRole from "../hooks/UseRole";

const PrivateRoutes = () => {
    const role = getUserRole();
    console.log("PrivateRoutes: role", role);

    if (!role) {
        return <Navigate to="/login" />; 
    }

    if (role === "user") {
        return <Navigate to="/field-owner/dashboard" />;
    } else if (role === "admin") {
        return <Navigate to="/admin/dashboard" />;
    }

    return <Navigate to="/login" />;
};

export default PrivateRoutes;
