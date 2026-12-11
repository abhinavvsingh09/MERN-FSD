const express = require("express");

const connectDB = require("./config/db");

const userRoute = require("./routes/userRoute");

const errorMiddleware = require("./Middleware/errorMiddleware");

const app = express();

// Middleware
app.use(express.json());

// Health endpoint
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Server is healthy"
    });
});

// User routes
app.use("/api/users", userRoute);

// Error middleware (must come after routes)
app.use(errorMiddleware);

// Start server
const PORT = 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.log("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();