import sendEmail from '../config/sentEmail.js';
import User from '../models/user.js';
import bcrypt from 'bcryptjs'
import verifyEmailTemplate from '../utils/verifyEmailTemplate.js';
import generatedAccessToken from '../utils/generatedAccessToken.js';
import generatedRefreshToken from '../utils/generatedRefreshToken.js';
import uploadImageCloudinary from '../utils/uploadImageCloudinary.js';
import { request, response } from 'express';
import generateOtp from '../utils/generateOtp.js';
import jwt from 'jsonwebtoken';
import forgotPasswordTemplate from '../utils/forgotPasswordTemplate.js';


export const redisterUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if( !name || ! email || !password ) {
            return res.status(400).json({
                success: false,
                error: true,
                message: "Please provide all required fields: name, email, and password."
            })
        }

        const user = await User.findOne({ email });

        if(user) {
            return res.status(400).json({
                success: false,
                error: true,
                message: "User already exists with this email."
            })
        }

        const salt = await bcrypt.genSalt(10);
        const hashPassword = await bcrypt.hash(password, salt);

        const payload = {
            name,
            email,
            password: hashPassword
        }

        const newUser = new User(payload);
        const save = await newUser.save();

        const verifyEmailUrl = `${process.env.FRONTEND_URL}/verify-email?code=${save._id}`;  

        const verifyEmail = await sendEmail({
            sendTo: email,
            subject: "VerifyEmail from Blinkit",
            html: verifyEmailTemplate({
                name,
                url: verifyEmailUrl,
            })
        })
        

        return res.status(200).json({
            success: true,
            error: false,
            message: "User registered successfully.",
            data: save
        })
    }
    catch (error) {
        return res.status(500).json({
            staus: false,
            message: error.message,
            error: true
        })
    }
}

export const verifyEmail = async (req, res) => {
    try{
        const { code } = req.body;
        const user = await User.findOne({ _id: code });

        if(!user) {
            return res.status(400).json({
                message: "Invalid verification code.",
                error: true,
                success: false
            })
        }

        const updatedUser = await User.updateOne({ _id: code },{
            verify_email: true
        })

        return res.status(200).json({
            message: "Email verified successfully.",
            error: false,
            success: true,
            //data: updatedUser
        })
    }
    catch(error) {
        return res.status(500).json({
            message: error.message,
            error: true,
            success: false
        })
    }
}

export const loginUser = async (req, res) => {
    console.log("req.body==========", req.body)
    try {
        const { email, password } = req.body;

        if(!email || !password ) {
            return res.status(400).json({
                success: false,
                error: true,
                message: "Please provide both email and password."
            })
        }

        const user = await User.findOne({ email });

        console.log("user===========", user)

        if(!user) {
            return res.status(400).json({
                success: false,
                error: true,
                message: "User not found with this email."
            })
        }

        if( user.status !== "Active" ) {
            return res.status(400).json({
                success: false,
                error: true,
                message: "Your account is not active. Please contact support."
            })
        }

        const isPsswordMatch = await bcrypt.compare(password, user.password);

        if(!isPsswordMatch) {
            return res.status(400).json({
                success: false,
                error: true,
                message: "Invalid password. Please try again."
            })
        }

        const accessToken = await generatedAccessToken(user._id);
        const refreshToken = await generatedRefreshToken(user._id);

        const updateUser = await User.findByIdAndUpdate(user?._id, {
            last_login_date: new Date()
        })

        const cookiesOption = {
            httpOnly: true,
            secure: true,
            sameSite: 'None',
        }

        res.cookie(
            'accessToken',
            accessToken,
            cookiesOption
        )

        res.cookie(
            'refreshToken',
            refreshToken,
            cookiesOption
        )

        return res.json({
            message: "Login successful.",
            success: true,
            error: false,
            data: {
                accessToken,
                refreshToken
            }
        })
    }
    catch( error ) {
        return res.status(500).json({
            message: error.message,
            error: true,
            success: false
        })
    }
}

export const logOut = async (req, res) => {
    try {

        console.log("req.userId==========", req.userId)
        const userid = req.userId;

        const cookiesOption = {
            httpOnly: true,
            secure: true,
            sameSite: 'None'
        }

        res.clearCookie('accessToken', cookiesOption);
        res.clearCookie('refreshToken', cookiesOption);

        const refreshToken = await User.findByIdAndUpdate(
            userid, 
            {
                refresh_token: ""
            }
        )

        return res.status(200).json({
            message: "Logged out successfully.",
            success: true,
            error: false
        })
    }
    catch (error) {
        return res.status(500).json({
            message: error.message,
            error: true,
            success: false
        })
    }
}

export const uploadAvatar = async (req, res) => {
    try {
        const userId = req.userId;

        const image = req.file;

        const upload = await uploadImageCloudinary(image);

        const updateUser = await User.findByIdAndUpdate(
            userId, 
            {
                avatar: upload.url
            }
        )

        return res.status(200).json({
            message: "Avatar uploaded successfully.",
            success: true,
            error: false,
            data: {
                _id: userId,
                avatar: upload.url
            }
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message,
            error: true,
            success: false
        })
    }
}

export const updateUserDetails = async (req, res) => {
    try {
        const userId = req.userId;

        const { name, email, mobile, password } = req.body;

        let hashPassword = "";

        if(password) {
            const salt = await bcrypt.genSalt(10);
            hashPassword = await bcrypt.hash(password, salt);
        }

        const updateUser = await User.updateOne(
            { _id: userId },
            {
                ...(name && { name: name }),
                ...(email && { email: email }),
                ...(mobile && { mobile: mobile }),
                ...(password && { password: hashPassword })
            },
        )

        return res.status(200).json({
            message: "User details updated successfully.",
            success: true,
            error: false,
            data: updateUser
        })
        
    } catch {
        return res.status(500).json({
            message: error.message,
            error: true,
            success: false
        })
    }
}

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });

        if(!user) {
            return res.status(400).json({
                message: "Please provide your email.",
                error: true,
                success: false
            })
        }

        const otp = generateOtp();
        const expireTime = new Date() + 60 * 60 * 1000;

        const update = await User.findByIdAndUpdate(
            user._id,
            {
                forgot_password_otp: otp,
                forgot_password_expiry: new Date(expireTime).toISOString()
            }
        )

        await sendEmail({
            sendTo: email,
            subject: "Forgot Password OTP from Blinkit",
            html: forgotPasswordTemplate({
                name: user.name,
                otp: otp,
            })
        })

        return res.status(200).json({
            message: "OTP sent to your email.",
            success: true,
            error: false
        })
    }
    catch {
        return res.status(500).json({
            message: error.message,
            error: true,
            success: false
        })
    }
}

export const verifyForgotPassword = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if(!email || !otp) {
             return res.status(400).json({
                message: "Provide required filed email & otp",
                error: true,
                success: false
            })
        }

        const user = await User.findOne({ email })

        if(!user) {
            return res.status(400).json({
                message: "Email not available",
                error: true,
                success: false
            })
        }

        const currentTime = new Date().toISOString()

        if(user.forgot_password_expiry < currentTime) {
            return res.status(400).json({
                message: "OTP is expired",
                error: true,
                success: false
            })
        }

        if(user.forgot_password_otp !== otp) {
            return res.status(400).json({
                message: "Invalid OTP",
                error: true,
                success: false
            })
        }

        const updateUser = await User.findByIdAndUpdate(
            user?._id,
            {
                forgot_password_otp: "",
                forgot_password_expiry: ""
            }
        )

        return res.status(200).json({
            message: "OTP verified successfully",
            success: true,
            error: false
        })

    } catch {
        return res.status(500).json({
            message: error.message,
            error: true,
            success: false
        })
    }
}

export const resetPassword = async (req, res) => {
    try {
        const { email, newPassword, confirmPassword } = req.body;

        if(!email || !newPassword || !confirmPassword) {
            return res.status(400).json({
                message: "Provide all required fields - email, newPassword, confirmPassword",
                error: true,
                success: false
            })
        }

        const user = await User.findOne({ email })

        if(!user) {
            return res.status(400).json({
                message: "Email is not available",
                error: true,
                success: false
            })
        }

        if(newPassword !== confirmPassword) {
            return res.status(400).json({
                message: "newPassword is not matched with confirmPassword",
                error: true,
                success: false
            })
        }

        const salt = await bcrypt.genSalt(10);
        const hashPassword = await bcrypt.hash(newPassword, salt);

        const update = await User.findByIdAndUpdate(
            user._id,
            {
                password: hashPassword
            }
        )

        return res.status(200).json({
            message: "Password reset successfully",
            success: true,
            error: false
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message,
            error: true,
            success: false
        })
    }
}

export const refreshToken = async (req, res) => {
    try {
        const refreshToken = res.cookies.refreshToken || req?.headers?.authorization?.split(" ")[1]

        if(!refreshToken) {
            return res.status(401).json({
                message: "Invalid Token.",
                error: true,
                success: false
            })
        }

        const verifyToken = await jwt.verify(refreshToken, process.env.REFRESH_SECRET_KEY)

        if(!verifyToken) {
            return res.status(401).json({
                message: "Token is expired.",
                error: true,
                success: false
            })
        }

        const userId = verifyToken?.id

        const newAccessToken = await generatedAccessToken(userId)

        const cookiesOption = {
            httpOnly: true,
            secure: true,
            sameSite: 'None'
        }

        response.cookie('accessToken', newAccessToken, cookiesOption)

        return res.status(500).json({
            message: "New access token generated successfully.",
            success: true,
            error: false,
            data: {
                accessToken: newAccessToken
            }
        })

    } catch {
        return res.status(500).json({
            message: error.message,
            error: true,
            success: false
        })
    }
}

export const getUserDetail = async (req, res) => {
    try {
        const userId = req.userId

        const user = await User.findById(userId).select('-password -refresh_token')

        return res.json({
            message: "User details fetched successfully.",
            success: true,
            error: false,
            data: user
        })
    } catch {
        return res.status(500).json({
            message: error.message,
            error: true,
            success: false
        })
    }
}