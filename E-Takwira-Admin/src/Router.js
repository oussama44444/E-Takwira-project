import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import PublicRoutes from "./routes/PublicRoutes";
import PrivateRoutes from "./routes/PrivateRoutes";
import FieldOwnerRoutes from "./routes/FieldOwnerRoutes";
import AdminRoutes from "./routes/AdminRoutes";

const AppRouter = () => {
    return (
        <Router>
            <Routes>
                <Route path="/*" element={<PublicRoutes />} />
                <Route path="/dashboard" element={<PrivateRoutes />} />
                <Route path="/field-owner/*" element={<FieldOwnerRoutes />} />
                <Route path="/admin/*" element={<AdminRoutes />} />
            </Routes>
        </Router>
    );
};

export default AppRouter;
