import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "../pages/login/Login";
import PrivateRoutes from "./PrivateRoutes";
import FieldOwnerRoutes from "./FieldOwnerRoutes";
import AdminRoutes from "./AdminRoutes";
import Register from "../pages/register/Register";
import Cookies from "js-cookie";

const AppRouter = () => {
    const token = Cookies.get("token");
    console.log("AppRouter: token", token);

    return (
        <Router>
            <Routes>
            <Route path="/*" element={token ? <PrivateRoutes /> : <Navigate to="/login" />} />
            <Route path="/field-owner/*" element={token ? <FieldOwnerRoutes /> : <Navigate to="/login" />} />
                <Route path="/admin/*" element={token ? <AdminRoutes /> : <Navigate to="/login" />} />
                <Route path="/login" element={token ? <PrivateRoutes /> : <Login />} />
                <Route path="/register" element={token ? <PrivateRoutes /> : <Register />} />
                
            </Routes>
        </Router>
    );
};

export default AppRouter;
