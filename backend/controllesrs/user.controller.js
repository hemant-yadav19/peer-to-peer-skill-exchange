import express from "express";
const app = express();
// import Post from "../models/post.models.js";
import User from "../models/user.model.js";
import Skill from "../models/skill.model.js";   
import bcrypt from "bcrypt";
import crypto from "crypto";
import userSkill from "../models/userSkill.model.js";
import ConnectionRequest from "../models/connections.models.js";

// import { log } from "console";
// import userSkill from "../models/userSkill.model.js";
// import { getSkillMatches } from "../matchingSkill/matchSkill.js";
// import { log } from "console";
// import { type } from "os";

export const register = async (req,res) => {
    const {name,email,password} = req.body;
    // console.log(name,email);    
    try {

        if(!email || !name || !password) {return res.json({message:"All feilds required"})};

        const user = await User.findOne({email});
        if(user){
            return res.status(409).json({message:"user already registerd"});
        }
        const hashpassword = await bcrypt.hash(password,10);
        const newUser = new User({
            name:name,
            email:email,
            password:hashpassword
        })
        const newSkill = new Skill({});
        // await newSkill.save();
        await newUser.save();

        return res.status(201).json("user created succefully");
    } catch (error) {
        return res.status(400).json({message:error.message});
    }
}


export const login = async (req,res) => {
    const {email,password} = req.body;

    // console.log(email,password);
    try {
        if(!email || !password) {
            return res.status(400).json({message:"required all the fields"});
        }

        const user = await User.findOne({email});
        // console.log(user);
        // console.log(user);
        
        if(!user){
            return res.status(404).json({message:"you are not registered. Please signup"});
        }


//              console.log("1. Before bcrypt");

// console.log("Entered password:", password);
// console.log("Database password:", user.password);
        const isMatch = await bcrypt.compare(password,user.password);
        // console.log("password",isMatch);
        // console.log("user password",user.password);
        
        if(!isMatch){
            return res.status(400).json({message:"invalid cridentials"});

        }

// console.log("2. After bcrypt");
// console.log("Password matched:", isMatch);

        const token = crypto.randomBytes(32).toString("hex");
        // console.log(token);
        
        await User.updateOne({_id:user._id},{token});
        return res.json({token:token});
    } catch (error) {
        return res.json({message:error.message});
    }
}


export const registerUserDetails = async (req,res) => {
    const {token,location,bio,availability}=req.body;
    console.log(availability);
    
    try {
        
        const user = await User.findOne({token});
        if(!user){
            return res.status(400).json({message:"user not found"});
        }

        // const newDetails = new User({
            // profilePicture:profilePicture,
            user.location=location;
            user.bio=bio;
            user.availability=availability;
        // })

        await user.save();

        return res.status(200).json({message:"user udpated successfully"});

    } catch (error) {
        return res.status(404).json({message:error.message});
    }
}



export const registerSkills = async (req,res)   => {
        const {token,name,category} = req.body;
        try {
            // console.log(token);
            
            const user  = await User.findOne({token});

            if(!user){
                return res.status(400).json({message:"user not found"});
            }
            

               // Count user's existing skills
        const skillCount = await Skill.countDocuments({
            createdBy: user._id
        });

        // Check maximum skill limit
        if (skillCount >= 5) {
            return res.status(400).json({
                message: "You can add a maximum of 5 skills."
            });
        }

            const newSkill = new Skill({
                token:token,
                name:name,
                category:category,
               createdBy:user._id
            })

            await newSkill.save();
            return res.status(200).json({message:"skills updated"});

        } catch (error) {
            return res.status(400).json({message:error.message});
        }
}




export const getUser = async (req,res) => {
        try {
            const token = req.query.token;
            // console.log(token);
            
            const user = await User.find({token});
            if(!user){
                return res.status(404).json({message:"user not found"});
            }
            // console.log(user);
            return res.json({user});

        } catch (error) {
            return res.status(400).json({message:error.message});               
        }
}

// export const skills = async (req,res) => {
//     try {
//         const {token,name,category,description}=req.body;

//         const user = await User.findOne({token});
//         if(!user){
//             return res.status(409).json({message:"user not found"});
//         }

//         const newSkills = new Skill({
//             userId:user._id,
//             name:name,
//             category:category,
//             description:description,
//             // aliases:aliases,
//             // isActive:isActive,
//         })
//         await newSkills.updateOne();
//         await newSkills.save();
//         return res.json({message:"skills saved"});
        
//     } catch (error) {
//         return res.status(400).json({message:error.message});
//     }
// }



export const completeProfile = async (req,res) => {
    
    try {
       const {token,...profileData}=req.body;
    //    console.log(token);
       
       const user =await User.findOne({token});
       if(!user){
        return res.status(404).json({message:"user not found"});
       }

       const skillId = await Skill.findOne({createdBy:user._id});
    //    console.log(skillId);
       
        // console.log(skillId);
        //  console.log(skillId.name,profileData.skill);
    //    if(skillId.name === profileData.skill){
           
    //         return res.json({message:"offer and want skill cant't be same"});
    //     }   
        
       const newUserSkill = new userSkill({
            user:user._id,
            skill:skillId._id,
            types:profileData.types,
            skillName:profileData.skillName,
            level:profileData.level,
            description:profileData.description
       })
       
       await newUserSkill.save();
    //    const result = app.use(getSkillMatches);
    //    console.log(result);
       
       return res.status(200).json({message:"userSkills uploaded"});
    } catch (error) {
        return res.status(400).json({message:error.message});    
    }

}





export const getSkills = async (req, res) => {
    const { token } = req.query;

    try {
        const user = await User.findOne({ token });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const skills = await Skill.find({
            createdBy: user._id
        });

        return res.status(200).json({ skills });

    } catch (error) {
        return res.status(400).json({
            message: error.message
        });
    }
};

// export const getSkills = async (req,res) => {
//     const {token} = req.query;
//     // console.log(token);
    
//     try {
//         const skills = await Skill.find({token});
//         return res.json({skills});
//     } catch (error) {
//         return res.status(400).json({message:error.message})
//     }
// }

// export const matchSkils = async (req,res)=>{
//     try {
//         const skill = await Skill.find({})
//         if(!skill){
//             return res.status(404).json({message:"skill is not defined"});
//         }

//         const offeredSkill = await User.find({}).populate()
//     } catch (error) {
        
//     }
// }



// export const createPost = async (req,res) => {
//     const  {token,file} = req.body;
//     try {
        
//         const user = await User.findOne({token});
//         if(!user) return res.status(404).json({message:"user not found"});

//         const post = new Post({
//             userId:user._id,
//             media:file,
//         })

//         await post.save();
//         return res.status(200).json({message:"profile added"});
//     } catch (error) {
//         return res.status(400).json({message:error.message});
//     }
// }


export const uploadProfilePicture = async (req, res) => {
    try {

        const { token } = req.body;
        // console.log(req.file);
        
        const user = await User.findOne({ token });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }
    
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload an image"
            });
        }
    
        user.profilePicture = `/uploads/${req.file.filename}`;
        // console.log(user.profilePicture);
        
        await user.save();

        return res.status(200).json({
            message: "Profile picture uploaded successfully",
            profilePicture: user.profilePicture
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

export const sendConnectionRequest = async (req,res) => {
    try {
        const {token,connectionId}=req.body;

        const user = await User.findOne({token});
        if(!user){
            return res.status(404).json({message:"user not found"});
        }

         const connectionUser = await User.findOne({_id:connectionId});
        // console.log(connectionUser);
        if(!connectionUser){
            return res.status(404).json({message:"connection user not found"});
        }

        const existingUser = await ConnectionRequest.findOne(
            {
                userId:user._id,
                connectionId:connectionUser._id
            }
        )
  
        if(existingUser){
            return res.status(404).json({message:"request already sent to this user"});
        }


        const newRequest = new ConnectionRequest({
            userId:user._id,
            connectionId:connectionUser._id
        })

        await newRequest.save();

        return res.json({message:"request sent"});
    } catch (error) {
        return res.status(400).json({message:error.message});
    }
}

export const getMyConnections = async (req,res) =>{
    const {token} = req.query;
    // console.log( "my connection token :", token);
    try{
        const user =  await User.findOne({token});
        if(!user){
            return res.status(404).json({message:"User Not found"});
             }
            //  console.log("user ID: ",user._id);
        const connections =await ConnectionRequest.find({userId:user._id}).populate('connectionId','name username email profilePicture');
        // console.log("my connections :",connections);
        return res.json(connections);
    }catch (err){
        return res.status(500).json({message:err.message});
    }
}


export const MyConnections = async (req,res) =>{
        const {token} = req.query;
        // console.log(token);
    try{
        
        const user = await User.findOne({token:token});
        if(!user){
            return res.status(404).json({message:"user not found"});
        }

        const connections = await  ConnectionRequest.find({connectionId:user._id}).populate('userId' , 'name username email profilePicture');
        return res.json({connections});
    } catch(err){
        return res.status(500).json({message:err.message});
    } 
} 


export const acceptConnectionRequest = async (req,res) =>{
    const {token,requestId,action_type}=req.body;
    console.log(action_type);
    
    try{    
        const user = await User.findOne({token:token});
        if(!user) {
            return res.status(404).json({message:"user not found"});
        }
        const connection = await ConnectionRequest.findOne({_id:requestId});
        if(!connection){
            return res.status(404).json({message:"connection not found"});
        }
        
        if(action_type === "accept"){
            connection.status_accepted = true;
        }else{
            connection.status_accepted = false;
        }
        await connection.save();
        return res.json({message:"request accepted"});
    }catch(err){
        return res.status(500).json({message:err.message});
    }
} 



export const showSuggestions = async (req,res) => {
    try {
        const {search} = req.query;

        if(!search || !search.trim()){
            return res.status(200).json([]);
        }

        const skill = await Skill.find({ name:{$regex: "^" + search.trim(), $options: "i"} }).limit(10).select("name category");

        return res.status(200).json(skill);

    } catch (error) {
        return res.status(400).json({message:error.message});       
    }
}


export const searchOfferedSkills = async (req, res) => {
    try {
        const { search, token } = req.query;

        if (!search || !search.trim()) {
            return res.status(200).json({ results: [] });
        }

        // Find the currently logged-in user
        const currentUser = await User.findOne({ token });

        if (!currentUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Escape special regex characters
        const escapedSearch = search.trim().replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        // Find only users who OFFER the searched skill
        const results = await userSkill.find({
            types: "offer",
            skillName: {
                $regex: escapedSearch,
                $options: "i"
            },
            user: {
                $ne: currentUser._id
            }
        })
        .populate("user", "name email profilePicture bio location")
        .select("user skillName level description")
        .limit(20);

        return res.status(200).json({
            results
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};