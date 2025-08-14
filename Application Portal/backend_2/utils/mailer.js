import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: true, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
    // Add this to prevent certificate validation issues
    rejectUnauthorized: false,
  },
});

// Email template components
const emailHeader = `
  <div style="background: linear-gradient(135deg, #1e1b4b 0%, #3b1f65 50%, #1e1b4b 100%); padding: 30px 20px; text-align: center; border-radius: 12px 12px 0 0;">
    <h1 style="color: #ffffff; font-size: 32px; font-weight: 700; margin: 0; letter-spacing: 1px;">
      TradeIT Solutions
    </h1>
    <p style="color: #e5e7eb; font-size: 14px; margin: 8px 0 0 0; font-weight: 300;">
      Professional Trading Education
    </p>
  </div>
`;

const emailSignature = `
  <div style="border-top: 2px solid #e5e7eb; margin-top: 30px; padding-top: 20px; text-align: center; font-size: 12px; color: #6b7280; line-height: 1.6;">
    <p style="margin: 0 0 8px 0; font-weight: 600; color: #374151;">
      <strong>TradeIT Solutions, LLC</strong>
    </p>
    <p style="margin: 0 0 4px 0;">
      2911 Turtle Creek Blvd, STE 300<br>
      Dallas, TX 75219
    </p>
    <p style="margin: 0;">
      <a href="mailto:support@tradeitsolutions.com" style="color: #3b82f6; text-decoration: none;">support@tradeitsolutions.com</a> | 
      <a href="https://www.tradeitsolutions.com" target="_blank" style="color: #3b82f6; text-decoration: none;">www.tradeitsolutions.com</a>
    </p>
  </div>
`;

const emailFooter = `
  <div style="background-color: #f9fafb; padding: 20px; margin-top: 0; text-align: center; font-size: 12px; color: #6b7280; border-radius: 0 0 12px 12px;">
    <p style="margin: 0;">&copy; ${new Date().getFullYear()} TradeIT Solutions, LLC. All rights reserved.</p>
  </div>
`;

// Email template wrapper function
const createEmailTemplate = (content) => {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif; color: #374151; max-width: 600px; margin: auto; background: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
      ${emailHeader}
      <div style="padding: 40px 30px;">
        ${content}
        ${emailSignature}
      </div>
      ${emailFooter}
    </div>
  `;
};

export const sendPasswordResetEmail = async (email, resetUrl) => {
  try {
    const emailContent = `
      <h1 style="color: #1f2937; font-size: 28px; margin-bottom: 8px; font-weight: 700;">
        Password Reset Request
      </h1>
      <p style="color: #6b7280; font-size: 16px; margin-bottom: 24px;">
        We received a request to reset your password for your TradeIT Solutions account.
      </p>
      
      <div style="background: linear-gradient(135deg, #dbeafe 0%, #e0e7ff 100%); padding: 24px; border-radius: 8px; border-left: 4px solid #3b82f6; margin: 24px 0;">
        <h3 style="color: #1e40af; margin: 0 0 12px 0; font-size: 18px;">
          🔐 Security Notice
        </h3>
        <p style="margin: 0; color: #374151; line-height: 1.6;">
          If you did not request this password reset, please ignore this email. or you can contact Support at: support@tradeitsolutions.com
        </p>
      </div>

      <div style="text-align: center; margin: 32px 0;">
        <a href="${resetUrl}" target="_blank" style="display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: #ffffff; padding: 16px 32px; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 14px rgba(59, 130, 246, 0.3); transition: all 0.2s;">
          Reset Your Password
        </a>
      </div>

      <div style="background: #fef3c7; padding: 20px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 24px 0;">
        <h4 style="color: #92400e; margin: 0 0 12px 0; font-size: 16px;">
          ⏰ Important: This Link Expires Soon
        </h4>
        <p style="margin: 0; color: #374151; line-height: 1.6;">
          For security reasons, this password reset link will expire in <strong>10 minutes</strong>. Please reset your password promptly.
        </p>
      </div>

      <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 24px 0;">
        <h4 style="color: #374151; margin: 0 0 12px 0; font-size: 16px;">
          Need Assistance?
        </h4>
        <p style="margin: 0; color: #6b7280; line-height: 1.6;">
          If you're having trouble with the reset link or have any questions, please contact our support team at 
          <a href="mailto:support@tradeitsolutions.com" style="color: #3b82f6; text-decoration: none;">support@tradeitsolutions.com</a>
        </p>
      </div>

      <p style="color: #6b7280; margin-top: 32px; line-height: 1.6;">
        If the button above doesn't work, you can copy and paste the following link into your browser:
      </p>
      
      <div style="background: #f3f4f6; padding: 15px; border-radius: 6px; margin: 16px 0; word-break: break-all;">
        <a href="${resetUrl}" style="color: #3b82f6; text-decoration: none; font-size: 14px;">${resetUrl}</a>
      </div>
      
      <p style="color: #374151; margin-top: 24px; font-weight: 500;">
        Best regards,<br/>
        <span style="color: #3b82f6;">The TradeIT Solutions Team</span>
      </p>
    `;

    const mailOptions = {
      from: `"TradeIT Solutions" <${process.env.SMTP_USER}>`,
      to: email,
      subject: "Password Reset Request - TradeIT Solutions",
      html: createEmailTemplate(emailContent),
    };

    await transporter.sendMail(mailOptions);
    console.log(`Password reset email sent to ${email}`);
    
  } catch (error) {
    console.error(`Error sending password reset email to ${email}:`, error);
    throw error;
  }
};