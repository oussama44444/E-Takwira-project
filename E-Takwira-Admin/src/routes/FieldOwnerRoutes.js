import React from "react";
import { Routes, Route, Outlet } from "react-router-dom";
import UseRole from "../hooks/UseRole";
import FieldOwnerDashboard from "../pages/fieldOwner/FieldOwnerDashboard";
import EditField from "../pages/fieldOwner/EditField";
import { Navigate } from "react-router-dom";

const FieldOwnerRoutes = () => {
  const role = UseRole();
  console.log("FieldOwnerRoutes: role", role);

  return (
    <Routes>
      <Route path="/dashboard" element={<FieldOwnerDashboard />} />
      <Route path="/update-field/:fieldId" element={<EditField />} />
      <Route path="/*" element={<Navigate to="/field-owner/dashboard" />} />
    </Routes>
  );
};

export default FieldOwnerRoutes;
