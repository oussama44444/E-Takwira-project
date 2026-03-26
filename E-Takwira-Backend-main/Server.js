const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const morgan = require("morgan");
const connectDB = require("./config/DataBase");
const authRoutes = require("./routes/AuthRoutes");
const fieldOwnerRoutes = require("./routes/fieldOwnerRoutes");
const fieldRoutes = require("./routes/fieldRoutes");
const path = require('path');
const userRoutes = require("./routes/UserRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const teamRoutes = require("./routes/teamRoutes");
const matchRoutes = require("./routes/matchRoutes");


dotenv.config();
connectDB();

const app = express();
app.use(express.json());
app.use(cors());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(morgan("dev"));
app.use("/api/fieldowners", fieldOwnerRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/fields", fieldRoutes);
app.use("/api/user", userRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/matches", matchRoutes);
app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
});
