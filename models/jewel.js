import mongoose from "mongoose";

const jewelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Item name is required"],
    trim: true,
    maxlength: [100, "Name cannot exceed 100 characters"],
  },
  category: {
    type: String,
    required: [true, "Category is required"],
    enum: {
      values: ["RING", "EARRINGS", "NECKLACE", "CHAIN", "BRACELET", "ANKLET"],
      message: 'Category must be one of: RING, EARRINGS, NECKLACE, CHAIN, BRACELET, ANKLET'
    },
    uppercase: true,
  },
  material: {
    type: String,
    required: [true, "Material is required"],
    enum: {
      values: ["Gold", "Silver"],
      message: 'Material must be either Gold or Silver'
    },
  },
  itemId: {
    type: String,
    unique: true,
    sparse: true, // Allows multiple documents to have no itemId
  },
}, { 
  timestamps: true,
  collection: 'jewels' // Explicitly set collection name
});

// Generate itemId before saving
jewelSchema.pre("save", function (next) {
  if (!this.itemId && this.isNew) {
    // Create more unique itemId
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 5);
    this.itemId = `${this.material.substring(0, 1)}-${this.category.substring(0, 3)}-${timestamp}-${random}`;
  }
  next();
});

// Add indexes for better performance
jewelSchema.index({ material: 1, category: 1 });
jewelSchema.index({ name: 1 });
jewelSchema.index({ itemId: 1 });

// Ensure model is not re-compiled in cloud environments
let Jewel;
try {
  Jewel = mongoose.model("Jewel");
} catch (error) {
  Jewel = mongoose.model("Jewel", jewelSchema);
}

export default Jewel;