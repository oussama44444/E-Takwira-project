import React from "react";
import { Routes, Route, Outlet } from "react-router-dom";
import UseRole from "../hooks/UseRole";
import AdminDashboard from "../pages/admin/AdminDashboard"; 

const AdminRoutes = () => {
    const role = UseRole();
    console.log("AdminRoutes: role", role);

    return (
        <Routes>
            <Route path="/dashboard" element={<AdminDashboard />} />
        </Routes>
    );
};

export default AdminRoutes;
