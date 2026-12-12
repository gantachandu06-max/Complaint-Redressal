const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./src/config/db");
const authRoutes = require("./src/routes/authRoutes");
const complaintRoutes = require("./src/routes/complaintRoutes");
const { refreshEscalations } = require("./src/services/escalationService");
const errorHandler = require("./src/middleware/errorHandler");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Welcome to LG-14 Complaint Redressal API" });
});
app.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintRoutes);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    await refreshEscalations();
    // Re-check escalation status once every hour.
    setInterval(() => {
      refreshEscalations().catch(err => console.error("Escalation check failed:", err.message));
    }, 60 * 60 * 1000);

    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}
startServer();
