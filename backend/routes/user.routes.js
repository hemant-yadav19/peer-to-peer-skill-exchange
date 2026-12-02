import {Router} from "express";
import multer from "multer";
import crypto from "crypto";
import { acceptConnectionRequest, completeProfile, getMyConnections, getSkills, getUser, login, MyConnections, register, registerSkills, registerUserDetails, searchOfferedSkills, sendConnectionRequest, showSuggestions, uploadProfilePicture } from "../controllesrs/user.controller.js";
import { getSkillMatches } from "../matchingSkill/matchSkill.js";
// import authMiddleware from "../middlewares/authMiddleware.js";
import path from "path";
const router = Router();

const storage = multer.diskStorage({
  destination:(req,file,cb)=>{
    cb(null,"uploads/")

  },
  filename:(req,file,cb)=>{
    crypto.randomBytes(12, function(err,bytes){
      const fn = bytes.toString("hex") + path.extname(file.originalname)
      cb(null,fn);
    })
  }

})

const uploads = multer({storage:storage});


router.route("/register").post(register);
router.route("/login").post(login);
router.route("/userSkills").post(completeProfile);
router.route("/skill").post(registerSkills);
router.route("/match/token").get(getSkillMatches);
router.route("/skills").get(getSkills);
router.route("/getUser/token").get(getUser);
router.route("/uploadProfile").post(uploads.single("file"),uploadProfilePicture);
router.route("/sendingRequest").post(sendConnectionRequest);
router.route("/getConnections/token").get(getMyConnections);
router.route("/myConnections/token").get(MyConnections);
router.route("/acceptConnectionRequest").post(acceptConnectionRequest);
router.route("/registerDetails").put(registerUserDetails);
router.route("/showSuggestions").get(showSuggestions);
router.route("/searchOfferedSkills").get(searchOfferedSkills);
// router.route("/matchSkills").get(matchSkils);
export default router;