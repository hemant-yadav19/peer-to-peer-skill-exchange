
// import User from "../models/User.js";
import User from "../models/user.model.js";

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Authentication required"
            });
        }

        const token = authHeader.split(" ")[1];

        const user = await User.findOne({ token });

        if (!user) {
            return res.status(401).json({
                message: "Invalid or expired token"
            });
        }

        req.user = {
            id: user._id
        };

        next();

    } catch (error) {
        return res.status(500).json({
            message: "Authentication failed"
        });
    }
};

export default authMiddleware;
