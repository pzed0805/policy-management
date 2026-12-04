import "dotenv/config";
import express from "express";
import connectDB from "./config/db.js";
import policyRoutes from "./routes/policy.routes.js";
import startCPUMonitor from "./services/cpuMonitor.js";
import messageRoutes from "./routes/message.routes.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/policies", policyRoutes);
app.use("/api/messages", messageRoutes);

await connectDB();

const PORT = process.env.PORT || 5900;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
startCPUMonitor();