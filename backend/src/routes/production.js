import express from "express";
import { createProductionOrder, listOrders, updateOperationProgress } from "../services/productionService.js";

export const productionRouter = express.Router();

productionRouter.get("/orders", (_req, res) => {
  res.json({ items: listOrders() });
});

productionRouter.post("/orders", (req, res) => {
  try {
    res.status(201).json(createProductionOrder(req.body ?? {}));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

productionRouter.patch("/operations/:operationId", (req, res) => {
  try {
    const { completedQty } = req.body ?? {};
    res.json(updateOperationProgress(req.params.operationId, completedQty));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});
