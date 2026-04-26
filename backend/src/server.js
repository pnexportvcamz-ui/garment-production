import cors from "cors";
import express from "express";
import { dashboardRouter } from "./routes/dashboard.js";
import { mastersRouter } from "./routes/masters.js";
import { productionRouter } from "./routes/production.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "garment-erp-backend", timestamp: new Date().toISOString() });
});

app.use("/api/masters", mastersRouter);
app.use("/api/production", productionRouter);
app.use("/api/dashboard", dashboardRouter);

app.listen(PORT, () => {
  console.log(`Garment ERP backend listening at http://localhost:${PORT}`);
});
