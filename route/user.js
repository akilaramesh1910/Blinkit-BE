import { Router } from 'express';
import { loginUser, redisterUser, verifyEmail, logOut, uploadAvatar, updateUserDetails, forgotPassword, verifyForgotPassword, resetPassword, refreshToken, getUserDetail } from '../controllers/user.js';

import auth from '../middleware/auth.js';
import upload from '../middleware/multer.js';

const userRouter = Router();

userRouter.post('/register', redisterUser)

userRouter.post('/verify-email', verifyEmail);

userRouter.post('/login', loginUser)

userRouter.get('/logout', auth, logOut)

userRouter.put('/upload-avatar', auth, upload.single('avatar'), uploadAvatar)

userRouter.put('/update-user', auth, updateUserDetails)

userRouter.put('/forgot-password', forgotPassword)

userRouter.put('/verify-forgot-password-otp', verifyForgotPassword)

userRouter.put('/reset-password', resetPassword)

userRouter.put('/refresh-token', refreshToken)

userRouter.get('/user-details', auth, getUserDetail)

export default userRouter;
