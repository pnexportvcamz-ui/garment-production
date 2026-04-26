import express from "express";
import { getDashboard } from "../services/productionService.js";

export const dashboardRouter = express.Router();

dashboardRouter.get("/summary", (_req, res) => {
  res.json(getDashboard());
});
