
import express from "express";

import {
    createSession,
    getMySessions,
    respondToSession,
    cancelSession
} from "../controllesrs/session.controller.js";

const router = express.Router();

// Create a session invitation
router.post("/scheduleSession", createSession);

// Get all sessions for logged-in user
router.get("/mySessions", getMySessions);

// Accept or reject an invitation
router.put("/respondSession", respondToSession);

// Cancel a session
router.put("/cancelSession", cancelSession);

export default router;
