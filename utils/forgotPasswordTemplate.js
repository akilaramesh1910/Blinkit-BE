const forgotPasswordTemplate = ({ name, otp }) => {
    return `
      <div>
        <p>Dear ${name},</p>
        <p>You're requested a password reset. Please use the following OTP code to reset your password:</p>
        <p style="font-weight: bold; font-size: 24px; background-color: yellow; padding: 20px; text-align: center; border-radius: 5px;"><strong>${otp}</strong></p>
        <p>This OTP code will expire in 1 hour.</p>
        <p>If you did not request a password reset, please ignore this email.</p>
        <br/>
        <br/>
        <p>Thank you,</p>
      </div>
    `
} 

export default forgotPasswordTemplate;