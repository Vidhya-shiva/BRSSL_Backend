import mongoose from "mongoose";

// Import models directly instead of using dynamic loading
import Jewel from "../models/jewel.js";
import Trash from "../models/Trash.js";

// GET /api/jewels
export const getJewels = async (req, res) => {
  try {
    const jewels = await Jewel.find().sort({ createdAt: -1 });
    console.log(`Fetched ${jewels.length} jewels from database`);
    res.json(jewels);
  } catch (err) {
    console.error("Error fetching jewels:", err.message);
    res.status(500).json({ message: err.message });
  }
};

// GET /api/jewels/:id
export const getJewelById = async (req, res) => {
  try {
    const id = req.params.id;
    let jewel;

    // Try finding by MongoDB ObjectId first
    if (mongoose.Types.ObjectId.isValid(id)) {
      jewel = await Jewel.findById(id);
    }

    // If not found, try finding by itemId
    if (!jewel) {
      jewel = await Jewel.findOne({ itemId: id });
    }

    if (!jewel) {
      return res.status(404).json({ message: "Jewel not found" });
    }

    res.json(jewel);
  } catch (err) {
    console.error("Error fetching jewel by ID:", err.message);
    res.status(500).json({ message: err.message });
  }
};

// POST /api/jewels
export const createJewel = async (req, res) => {
  try {
    const { name, category, material } = req.body;

    // Validate required fields
    if (!name || !category || !material) {
      return res.status(400).json({ 
        message: "All fields are required",
        received: { name, category, material }
      });
    }

    // Validate category enum
    const validCategories = ["RING", "EARRINGS", "NECKLACE", "CHAIN", "BRACELET", "ANKLET"];
    if (!validCategories.includes(category.toUpperCase())) {
      return res.status(400).json({ 
        message: "Invalid category",
        validCategories,
        received: category
      });
    }

    // Validate material enum
    const validMaterials = ["Gold", "Silver"];
    if (!validMaterials.includes(material)) {
      return res.status(400).json({ 
        message: "Invalid material",
        validMaterials,
        received: material
      });
    }

    const newJewel = new Jewel({
      name: name.trim(),
      category: category.toUpperCase(),
      material: material,
    });

    const saved = await newJewel.save();
    console.log("Jewel created successfully:", saved);
    res.status(201).json(saved);
  } catch (err) {
    console.error("Failed to create jewel:", err.message);
    
    // Handle mongoose validation errors
    if (err.name === 'ValidationError') {
      const validationErrors = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ 
        message: "Validation error", 
        errors: validationErrors,
        fullError: err.message
      });
    }
    
    res.status(400).json({ 
      message: "Failed to create jewel", 
      error: err.message 
    });
  }
};

// PUT /api/jewels/:id
export const updateJewel = async (req, res) => {
  try {
    const { name, category, material } = req.body;
    const id = req.params.id;

    // Find the jewel
    let jewel = await Jewel.findById(id);
    if (!jewel) {
      jewel = await Jewel.findOne({ itemId: id });
    }
    if (!jewel) {
      return res.status(404).json({ message: "Jewel not found" });
    }

    // Update fields if provided
    if (name) jewel.name = name.trim();
    if (category) {
      const validCategories = ["RING", "EARRINGS", "NECKLACE", "CHAIN", "BRACELET", "ANKLET"];
      if (!validCategories.includes(category.toUpperCase())) {
        return res.status(400).json({ 
          message: "Invalid category",
          validCategories,
          received: category
        });
      }
      jewel.category = category.toUpperCase();
    }
    if (material) {
      const validMaterials = ["Gold", "Silver"];
      if (!validMaterials.includes(material)) {
        return res.status(400).json({ 
          message: "Invalid material",
          validMaterials,
          received: material
        });
      }
      jewel.material = material;
    }

    const updated = await jewel.save();
    console.log("Jewel updated successfully:", updated);
    res.json(updated);
  } catch (err) {
    console.error("Failed to update jewel:", err.message);
    
    if (err.name === 'ValidationError') {
      const validationErrors = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ 
        message: "Validation error", 
        errors: validationErrors 
      });
    }
    
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/jewels/:id
export const deleteJewel = async (req, res) => {
  try {
    const id = req.params.id;
    
    // Find the jewel
    let jewel = await Jewel.findById(id);
    if (!jewel) {
      jewel = await Jewel.findOne({ itemId: id });
    }
    if (!jewel) {
      return res.status(404).json({ message: "Jewel not found" });
    }

    // Save to trash if Trash model is available
    try {
      const trashEntry = new Trash({
        type: "jewel",
        data: jewel.toObject(),
      });
      await trashEntry.save();
      console.log("Jewel moved to trash successfully");
    } catch (trashErr) {
      console.warn("Failed to save to trash, but continuing with deletion:", trashErr.message);
    }

    // Delete the jewel
    await Jewel.deleteOne({ _id: jewel._id });
    console.log("Jewel deleted successfully:", jewel.name);
    res.json({ message: "Jewel deleted successfully" });
  } catch (err) {
    console.error("Failed to delete jewel:", err.message);
    res.status(500).json({ message: err.message });
  }
};