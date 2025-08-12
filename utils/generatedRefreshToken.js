import jwt from 'jsonwebtoken';
import User from '../models/user.js';

const generatedRefreshToken = async (userId) => {
    const token = await jwt.sign(
        { id: userId },
        process.env.REFRESH_SECRET_KEY,
        { expiresIn: '7d' }
    )

    const updateRefreshToken = await User.updateOne(
        { _id: userId },
        { refresh_token: token }
    )

    return token;
}

export default generatedRefreshToken