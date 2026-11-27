// const mongoose = require("mongoose");
import mongoose from "mongoose";

// One row = "this user offers/wants this skill". Separate collection makes
// search and matching queries simple and fast.
const userSkillSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    skill: { type: mongoose.Schema.Types.ObjectId, ref: "Skill", required: true, index: true },
    types: { type: String, enum: ["offer", "want"], required: true },
    skillName:{
        type:String,
        required:true
    },
    level: {
      type: String,
        enum: ["beginner", "intermediate", "expert"],
      default: "beginner",
    },
    description: { type: String, maxlength: 300, default: "" },
  },
  { timestamps: true }
);

// A user can't list the same skill twice under the same type.
// userSkillSchema.index({type: 1 }, { unique: true });
// Speeds up matching: "who offers skill X?" / "who wants skill Y?"
// userSkillSchema.index({ types: 1 });

export default mongoose.model("UserSkill", userSkillSchema);