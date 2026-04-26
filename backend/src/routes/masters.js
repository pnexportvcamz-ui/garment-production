import express from "express";
import { createMaster, listAllMasterOptions, listMasters } from "../services/masterService.js";

export const mastersRouter = express.Router();

mastersRouter.get("/options", (_req, res) => {
  res.json(listAllMasterOptions());
});

mastersRouter.get("/:masterType", (req, res) => {
  try {
    res.json({ items: listMasters(req.params.masterType) });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

mastersRouter.post("/:masterType", (req, res) => {
  try {
    res.status(201).json(createMaster(req.params.masterType, req.body ?? {}));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});
