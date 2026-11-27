import mongoose from "mongoose";

// const skillSchema = new mongoose.Schema(
//   {
//     userId:{
//       type:mongoose.Schema.Types.ObjectId,
//       ref:"User"
//     },
//     name: {
//       type: String,
//       required: true,
//       trim: true,
//       unique: true,
//     },
//     category: {
//       type: String,
//       required: true,
//       trim: true,
//     },
//     description: {
//       type: String,
//       default: "",
//     },
//     aliases: {
//       type: [String],
//       default: [],
//     },
//     isActive: {
//       type: Boolean,
//       default: true,
//     },
//   }
// );

// skillSchema.index({ category: 1, isActive: 1 });

// export default mongoose.model("Skill", skillSchema);


// const mongoose = require("mongoose");

// Shared catalog so skills stay consistent and searchable (no free-text typos).
const skillSchema = new mongoose.Schema(
  {
    token:{type:String},
    name: { type: String, required: true, trim: true, lowercase: true },
    category: {
      type: String,
      required: true,
      enum: ["programming", "design", "music", "language", "business", "academics", "fitness", "art", "other"],
      default: "other",
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

skillSchema.index({ name: "text" });

export default mongoose.model("Skill", skillSchema);