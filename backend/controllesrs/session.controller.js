
import User from "../models/user.model.js";
import UserSkill from "../models/userSkill.model.js";
import Session from "../models/session.model.js";

// Reusable authentication helper
const getAuthenticatedUser = async (req) => {
    const token =
        req.body?.token ||
        req.query?.token ||
        req.headers.authorization?.replace("Bearer ", "");

    if (!token) return null;

    return await User.findOne({ token });
};


// CREATE SESSION
export const createSession = async (req, res) => {
    try {
        const {
            token,
            participantId,
            skill,
            date,
            startTime,
            duration,
            description
        } = req.body;

        const host = await getAuthenticatedUser(req);

        if (!host) {
            return res.status(401).json({
                message: "Invalid or missing authentication token"
            });
        }

        if (!participantId || !skill || !date || !startTime) {
            return res.status(400).json({
                message: "Participant, skill, date and start time are required"
            });
        }

        if (host._id.toString() === participantId) {
            return res.status(400).json({
                message: "You cannot schedule a session with yourself"
            });
        }

        const participant = await User.findById(participantId);

        if (!participant) {
            return res.status(404).json({
                message: "Participant not found"
            });
        }

        // Validate date format
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({
                message: "Date must use YYYY-MM-DD format"
            });
        }

        const sessionDate = new Date(`${date}T00:00:00.000Z`);

        if (Number.isNaN(sessionDate.getTime()) ||
            sessionDate.toISOString().slice(0, 10) !== date) {
            return res.status(400).json({
                message: "Invalid session date"
            });
        }

        // Validate time format (24-hour format)
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)) {
            return res.status(400).json({
                message: "Start time must use HH:mm format"
            });
        }

        const sessionDuration = duration === undefined
            ? 60
            : Number(duration);

        if (!Number.isInteger(sessionDuration) ||
            sessionDuration < 15 ||
            sessionDuration > 240) {
            return res.status(400).json({
                message: "Duration must be between 15 and 240 minutes"
            });
        }

        // Find the selected skill in host's wanted skills
        const normalizedSkill = skill.trim().toLowerCase();

        const wantedSkill = await UserSkill.findOne({
            user: host._id,
            types: "want",
            skillName: {
                $regex: `^${normalizedSkill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                $options: "i"
            }
        });

        if (!wantedSkill) {
            return res.status(403).json({
                message: "You have not added this skill to your wanted skills"
            });
        }
        
        // Check whether participant offers the same skill
        const offeredSkill = await UserSkill.findOne({
            user: participant._id,
            types: "offer",
            skillName: {
                $regex: `^${normalizedSkill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                $options: "i"
            }
        });

        if (!offeredSkill) {
            return res.status(403).json({
                message: "This user is not matched with you for the selected skill"
            });
        }

        // Check whether the selected date and time are in the future
        const timezone = host.timezone || "Asia/Kolkata";

        const nowParts = new Intl.DateTimeFormat("en-GB", {
            timeZone: timezone,
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23"
        }).formatToParts(new Date());

        const getPart = (type) =>
            nowParts.find(part => part.type === type)?.value;

        const currentLocalDateTime =
            `${getPart("year")}-${getPart("month")}-${getPart("day")} ` +
            `${getPart("hour")}:${getPart("minute")}`;

        if (`${date} ${startTime}` <= currentLocalDateTime) {
            return res.status(400).json({
                message: "Please select a future date and time"
            });
        }

        const session = await Session.create({
            host: host._id,
            participant: participant._id,
            skill: normalizedSkill,
            date: sessionDate,
            startTime,
            duration: sessionDuration,
            description: description || "",
            status: "pending"
        });

        const populatedSession = await Session.findById(session._id)
            .populate("host", "name email profilePicture")
            .populate("participant", "name email profilePicture");

        return res.status(201).json({
            message: "Session invitation sent successfully",
            session: populatedSession
        });

    } catch (error) {
        console.log("Create session error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};


// GET ALL MY SESSIONS
export const getMySessions = async (req, res) => {
    try {
        const user = await getAuthenticatedUser(req);

        if (!user) {
            return res.status(401).json({
                message: "Invalid or missing authentication token"
            });
        }

        const sessions = await Session.find({
            $or: [
                { host: user._id },
                { participant: user._id }
            ]
        })
        .populate("host", "name email profilePicture")
        .populate("participant", "name email profilePicture")
        .sort({ date: 1, startTime: 1 });

        return res.status(200).json({
            message: "Sessions fetched successfully",
            sessions
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// ACCEPT OR REJECT SESSION INVITATION
export const respondToSession = async (req, res) => {
    try {
        const { sessionId, action } = req.body;

        const user = await getAuthenticatedUser(req);

        if (!user) {
            return res.status(401).json({
                message: "Invalid or missing authentication token"
            });
        }

        if (!sessionId || !["accept", "reject"].includes(action)) {
            return res.status(400).json({
                message: "Valid session ID and action are required"
            });
        }

        const session = await Session.findById(sessionId);

        if (!session) {
            return res.status(404).json({
                message: "Session not found"
            });
        }

        // Only invited participant can respond
        if (session.participant.toString() !== user._id.toString()) {
            return res.status(403).json({
                message: "You are not allowed to respond to this invitation"
            });
        }

        if (session.status !== "pending") {
            return res.status(400).json({
                message: "This invitation has already been responded to"
            });
        }

        session.status = action === "accept"
            ? "accepted"
            : "rejected";

        await session.save();

        return res.status(200).json({
            message: `Session ${session.status} successfully`,
            session
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// CANCEL SESSION
export const cancelSession = async (req, res) => {
    try {
        const { sessionId } = req.body;

        const user = await getAuthenticatedUser(req);

        if (!user) {
            return res.status(401).json({
                message: "Invalid or missing authentication token"
            });
        }

        if (!sessionId) {
            return res.status(400).json({
                message: "Session ID is required"
            });
        }

        const session = await Session.findById(sessionId);

        if (!session) {
            return res.status(404).json({
                message: "Session not found"
            });
        }

        // Only session creator can cancel
        if (session.host.toString() !== user._id.toString()) {
            return res.status(403).json({
                message: "Only the session creator can cancel this session"
            });
        }

        if (!["pending", "accepted"].includes(session.status)) {
            return res.status(400).json({
                message: "This session cannot be cancelled"
            });
        }

        session.status = "cancelled";

        await session.save();

        return res.status(200).json({
            message: "Session cancelled successfully",
            session
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};
