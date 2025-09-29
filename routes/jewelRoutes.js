import express from "express";
import {
  getJewels,
  getJewelById,
  createJewel,
  updateJewel,
  deleteJewel
} from "../controllers/jewelController.js";

const router = express.Router();

// GET /api/jewels - Get all jewels
router.get("/", getJewels);

// GET /api/jewels/:id - Get jewel by ID
router.get("/:id", getJewelById);

// POST /api/jewels - Create new jewel
router.post("/", createJewel);

// PUT /api/jewels/:id - Update jewel
router.put("/:id", updateJewel);

// DELETE /api/jewels/:id - Delete jewel (move to trash)
router.delete("/:id", deleteJewel);

export default router;