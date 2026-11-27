import mongoose from "mongoose";


// const  offerSkillsSchema = new mongoose.Schema({
//     skill:{
//         type:mongoose.Schema.Types.ObjectId,
//         ref:"Skill",
//         required:true
//     },
//    proficiency: {
//     type: String,
//     enum: ["Beginner", "Intermediate", "Expert"],
//     required: true
// },
//     yearsOfExperience:{
//         type:Number,
//         min:0,
//         default:0

//     },
// },
//     {_id:false});

//     const wantedSkillsSchemas =  new mongoose.Schema({
//       skill:{
//         type:mongoose.Schema.Types.ObjectId,
//             ref:"Skill",
//         required:true
//     },
//     skillWant:{
//         type:String,
//         required:true
//     },
//     desiredLevel: {
//     type: String,
//     enum: ["Beginner", "Intermediate", "Expert"],
//     default: "Beginner"
// },  
//     },
//     {_id:false})


// const availabilitySchema = new mongoose.Schema({
//     day:{
//         type:String,
//         enum:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],
//         required:true
//     },
//     startTime:{
//         type:String,
//         required:true
//     },
//     endTime:{
//         type:String,
//         required:true
//     },

// },
//     {_id:false});

// const userSchema = new mongoose.Schema({
//     name:{
//         type:String,
//         required:true,
//         minlength:2,
//         maxlength:20,
//         trim:true
//     },
//     email:{
//         type:String,
//         required:true,
//         unique:true,
//         lowercase:true,
//         trim:true
//     },
//     password:{
//         type:String,
//         required:true,

//     },
//     token:{
//         type:String,
//     },  
//     bio:{
//         type:String,
//         maxlength:500,
//         default:""
//     },
//     offerSkills:{
//         type:[offerSkillsSchema],
//         default:[]
//     },
//     wantedSkills:{
//         type:[wantedSkillsSchemas],
//         default:[]
//     },
//     availability:{
//         type:[availabilitySchema],
//         default:[],
//     },
//     timeZone:{
//         type:String,
//         default:"UTC",
//     },
//     preference:{
//         formats:{
//             type:[String],
//             enum:["online","in-person"],
//             default:["online"]  
//         },
//         sessionTypes:{
//             type:[String],
//             enum:["one-to-one","group"],
//             default:["one-to-one"],  
//         },
//     },

//     role:{
//         type:String,
//         enum:["user","admin"],
//         default:"user"
//     },
//     isActive:{
//         type:Boolean,
//         default:true
// },
// },
//     {timestamps:true})


//     export default mongoose.model("User",userSchema);


// const mongoose = require("mongoose");

// If you already have a User model from login/register, merge the profile
// fields below into it instead of replacing it.
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true},
    token:{type:String,default:""},
    // Profile
    // avatar: { type: String, default: "" },
    bio: { type: String, maxlength: 500, default: "" },
    profilePicture: {
    type: String,
    default: ""
},
    location: { type: String, default: "" },
    onlineOnly: { type: Boolean, default: true },
    timezone: { type: String, default: "Asia/Kolkata" },
    availability: {
      type: [
        {
          day: { type: String, enum: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] },
          from: String, // "18:00"
          to: String, // "21:00"
        },  
      ],
      default: [],
    },

    // Reputation (kept in sync by the Review model)
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0 },

    // Trust & safety
    role: { type: String, enum: ["user", "admin"], default: "user" },
    emailVerified: { type: Boolean, default: false },
    // isBlocked: { type: Boolean, default: false }, // blocked by admin
    // blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // blocked by this user
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);