import UserSkill from "../models/userSkill.model.js";

import User from "../models/user.model.js"

// // import UserSkill from "../models/UserSkill.js";


// export const getSkillMatches = async (req, res) => {
//   try {
//     // 1. Get the logged-in user's ID.
//     // Assumes authentication middleware sets req.user.id.
//     const userId = req.user.id;

//     // 2. Fetch the user's skills.
//     const mySkills = await UserSkill.find({
//       user: userId,
//     }).select("skill types level");

//     const myOffers = mySkills.filter(
//       (item) => item.types === "offer"
//     );

//     const myWants = mySkills.filter(
//       (item) => item.types === "want"
//     );

//     // Convert ObjectIds to strings for reliable comparison.
//     const myOfferIds = [
//       ...new Set(myOffers.map((item) => item.skill.toString())),
//     ];

//     const myWantIds = [
//       ...new Set(myWants.map((item) => item.skill.toString())),
//     ];

//     // There is nothing to match if the user has no wanted skills.
//     if (myWantIds.length === 0) {
//       return res.status(200).json({
//         success: true,
//         message: "Add skills you want to learn to find matches.",
//         matches: [],
//       });
//     }

//     // 3. Find other users who offer skills that I want.
//     const potentialOffers = await UserSkill.find({
//       user: { $ne: userId },
//       types: "offer",
//       skill: { $in: myWantIds },
//     })
//       .populate("user", "name bio ratingAvg ratingCount location onlineOnly")
//       .populate("skill", "name category");

//     // Remove records whose associated user no longer exists.
//     const validOffers = potentialOffers.filter(
//       (item) => item.user !== null
//     );

//     // 4. Group offered skills by candidate user.
//     const candidates = new Map();

//     for (const item of validOffers) {
//       const candidateId = item.user._id.toString();

//       if (!candidates.has(candidateId)) {
//         candidates.set(candidateId, {
//           user: item.user,
//           offeredToMe: [],
//         });
//       } 

//       const candidate = candidates.get(candidateId);

//       // Prevent duplicate skills in the results.
//       const alreadyAdded = candidate.offeredToMe.some(
//         (skill) => skill.skillId === item.skill._id.toString()
//       );

//       if (!alreadyAdded) {
//         candidate.offeredToMe.push({
//           skillId: item.skill._id.toString(),
//           name: item.skill.name,
//           category: item.skill.category,
//           level: item.level,
//         });
//       }
//     }

//     const candidateIds = [...candidates.keys()];

//     // No one offers any of the skills I want.
//     if (candidateIds.length === 0) {
//       return res.status(200).json({
//         success: true,
//         message: "No matching users found yet.",
//         matches: [],
//       });
//     }

//     // 5. Find which skills these candidates want to learn.
//     // Only retrieve skills that I offer.
//     const candidateWants = await UserSkill.find({
//       user: { $in: candidateIds },
//       types: "want",
//       skill: { $in: myOfferIds },
//     }).populate("skill", "name category");

//     // Group reciprocal matches by candidate.
//     const reciprocalMap = new Map();

//     for (const item of candidateWants) {
//       const candidateId = item.user.toString();

//       if (!reciprocalMap.has(candidateId)) {
//         reciprocalMap.set(candidateId, []);
//       }

//       const reciprocal = reciprocalMap.get(candidateId);

//       const skillId = item.skill._id.toString();

//       if (!reciprocal.some((skill) => skill.skillId === skillId)) {
//         reciprocal.push({
//           skillId,
//           name: item.skill.name,
//           category: item.skill.category,
//         });
//       }
//     }

//     // 6. Calculate scores and build the final results.
//     const matches = [];

//     for (const [candidateId, candidate] of candidates) {
//       const reciprocalSkills = reciprocalMap.get(candidateId) || [];

//       const offeredCount = candidate.offeredToMe.length;
//       const reciprocalCount = reciprocalSkills.length;

//       let score;

//       if (reciprocalCount > 0) {
//         // Mutual exchanges receive a higher score.
//         score = Math.min(100, 70 + reciprocalCount * 10);
//       } else {
//         // One-way matches receive a lower score.
//         score = Math.min(50, offeredCount * 20);
//       }

//       matches.push({
//         user: candidate.user,

//         offeredToMe: candidate.offeredToMe,

//         // Skills I offer that this candidate wants.
//         theyWantFromMe: reciprocalSkills,

//         mutualMatch: reciprocalCount > 0,

//         matchScore: score,
//       });
//     }

//     // 7. Sort the highest-scoring matches first.
//     matches.sort((a, b) => {
//       return (
//         b.matchScore - a.matchScore ||
//         b.offeredToMe.length - a.offeredToMe.length
//       );
//     });

//     return res.status(200).json({
//       success: true,
//       totalMatches: matches.length,
//       matches,
//     });
//   } catch (error) {
//     console.error("Skill matching error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to find skill matches.",
//     });
//   }
// };


export const getSkillMatches=async (req,res) => {
  const token = req.query.token;  
  try {
    const user = await User.findOne({token:token});

    if(!user){
      return res.status(404).json({message:"user not found"});
    }
    // console.log(user);
    
    const userSkill = await UserSkill.find({user:user._id});
    if(userSkill.length === 0) {
      return res.status(404).json({message:"userskills not found"});
    }
    
    // console.log(userSkill);
    
    const skillWant=userSkill.filter((item)=>item.types === "want").map((item)=> ({
      
      skillName:item.skillName,
      level:item.level
    })); 
  // console.log("skillwant",skillWant);
    
    
    const allUserSkills =  await UserSkill.find({user: { $ne: user._id },types:"offer",skillName: { $in: skillWant[0].skillName }}).populate("user");
    // console.log("alluserSkills",allUserSkills[0].level);
        // const match=allUserSkills.filter((item)=>item.types === "offer").map((item)=>item.skillName); 
      // console.log(match);
      // console.log(score);
      
      if(allUserSkills.length === 0) return res.status(400).json({message:"no match found"});
      
      return res.json({message:"perfect match",matches:allUserSkills});
        

      

  } catch (error) {
    return res.status(400).json({message:error.message});
  }
}