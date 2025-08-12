const verifyEmailTemplate = ({name, url}) => {
  return (
   `
    <h1 style="color: #333; font-family: Arial, sans-serif;">Hello ${name},</h1>
    <p>Thank you for registering blinkit.</P>
    <a href=${url} style="margin-top: 10px; color: #fff; background-color: #007bff; padding: 10px 20px; border-radius: 5px;">
            Verify Email
    </a>
   ` 
  )
} 

export default verifyEmailTemplate