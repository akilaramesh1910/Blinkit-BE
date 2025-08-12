import jwt from "jsonwebtoken";

const auth = async (req, res, next) => {
    try {
        const token = req.cookies.accessToken || req?.headers?.authorization?.split(" ")[1];
        if (!token) {
            return res.status(401).json({
                message: "Access denied. No token provided.",
                error: true,
                success: false
            });
        }

        const decode = await jwt.verify(token, process.env.ACCESS_SECRET_KEY)

        if(!decode) {
            return res.status(401).json({
                message: "Invalid token.",
                error: true,
                success: false
            });
        }

        req.userId = decode.id;

        next();

    } catch (error) {
        return res.status(500).json({
            // message: error.message,
            message: "Please log in to continue.",
            error: true,
            success: false
        });
    }
}

export default auth;