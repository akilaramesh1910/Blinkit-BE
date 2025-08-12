import User from "../models/user.js";

const admin = async (req, res, next) => {
    try {
        const userId = req.userId;

        const user = await User.findById(userId)

        if(!user) {
            return res.status(400).json({
                message: "User not found.",
                error: true,
                success: false
            })
        }

        if(user.role !== "ADMIN") {
            return res.status(400).json({
                message: "Permission denied.",
                error: true,
                success: false
            })
        }

        next()
    } catch (error) {
        return res.status(500).json({
            message: error.message || "Permission denied.",
            error: true,
            success: false
        })
    }
}

export default admin
