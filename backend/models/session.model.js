
import mongoose from "mongoose";
import { randomUUID } from "crypto";

const sessionSchema = new mongoose.Schema(
    {
        host: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        participant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        skill: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },

        date: {
            type: Date,
            required: true
        },

        startTime: {
            type: String,
            required: true
        },

        duration: {
            type: Number,
            default: 60,
            min: 15,
            max: 240
        },

        description: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ""
        },

        status: {
            type: String,
            enum: [
                "pending",
                "accepted",
                "rejected",
                "cancelled",
                "completed"
            ],
            default: "pending"
        },

        meetingId: {
            type: String,
            unique: true,
            default: () => randomUUID()
        }
    },
    { timestamps: true }
);

sessionSchema.index({ host: 1, date: 1 });
sessionSchema.index({ participant: 1, date: 1 });

const Session = mongoose.model("Session", sessionSchema);

export default Session;
