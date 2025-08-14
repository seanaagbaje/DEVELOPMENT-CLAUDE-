// backend/utils/emailService.js

import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// Create a reusable transporter object using the default SMTP transport
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_PORT === "465", // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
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

// Send welcome email to newly registered user
export const sendWelcomeEmail = async (userEmail, userName) => {
  try {
    const loginUrl = `${process.env.CLIENT_URL}/auth`;

    const emailContent = `
      <h1 style="color: #1f2937; font-size: 28px; margin-bottom: 8px; font-weight: 700;">
        Welcome, ${userName}!
      </h1>
      <p style="color: #6b7280; font-size: 16px; margin-bottom: 24px;">
        Thank you for creating an account with TradeIT Solutions.
      </p>
      
      <div style="background: linear-gradient(135deg, #dbeafe 0%, #e0e7ff 100%); padding: 24px; border-radius: 8px; border-left: 4px solid #3b82f6; margin: 24px 0;">
        <h3 style="color: #1e40af; margin: 0 0 12px 0; font-size: 18px;">
          Next Steps
        </h3>
        <p style="margin: 0; color: #374151; line-height: 1.6;">
          To secure your spot in our comprehensive trading program, please complete your application. Our expert-designed curriculum will help you master the markets and accelerate your trading career.
        </p>
      </div>

      <div style="text-align: center; margin: 32px 0;">
        <a href="${loginUrl}" target="_blank" style="display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: #ffffff; padding: 16px 32px; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 14px rgba(59, 130, 246, 0.3); transition: all 0.2s;">
          Complete Your Application
        </a>
      </div>

      <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 24px 0;">
        <h4 style="color: #374151; margin: 0 0 12px 0; font-size: 16px;">
          Need Assistance?
        </h4>
        <p style="margin: 0; color: #6b7280; line-height: 1.6;">
          Our support team is available to assist you throughout the application process. Please contact us at 
          <a href="mailto:support@tradeitsolutions.com" style="color: #3b82f6; text-decoration: none;">support@tradeitsolutions.com</a>
        </p>
      </div>

      <p style="color: #6b7280; margin-top: 32px; line-height: 1.6;">
        We look forward to welcoming you to the TradeIT Solutions community.
      </p>
      
      <p style="color: #374151; margin-top: 24px; font-weight: 500;">
        Best regards,<br/>
        <span style="color: #3b82f6;">The TradeIT Solutions Team</span>
      </p>
    `;

    const mailOptions = {
      from: `"TradeIT Solutions" <${process.env.SMTP_USER}>`,
      to: userEmail,
      subject: "Welcome to TradeIT Solutions - Your Trading Journey Starts Here",
      html: createEmailTemplate(emailContent),
    };

    await transporter.sendMail(mailOptions);
    console.log(`Welcome email sent to ${userEmail}`);
    
  } catch (error) {
    console.error(`Error sending welcome email to ${userEmail}:`, error);
    throw error;
  }
};

// Send application submission confirmation email
export const sendApplicationSubmittedEmail = async (userEmail, userName) => {
  try {
    const dashboardUrl = `${process.env.CLIENT_URL}/dashboard`;

    const emailContent = `
      <h1 style="color: #1f2937; font-size: 28px; margin-bottom: 8px; font-weight: 700;">
        Application Received
      </h1>
      <p style="color: #6b7280; font-size: 16px; margin-bottom: 24px;">
        Dear ${userName},
      </p>
      
      <div style="background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%); padding: 24px; border-radius: 8px; border-left: 4px solid #10b981; margin: 24px 0;">
        <h3 style="color: #047857; margin: 0 0 12px 0; font-size: 18px;">
          Application Confirmation
        </h3>
        <p style="margin: 0; color: #374151; line-height: 1.6;">
          We have successfully received your application for the TradeIT Solutions trading program. Your submission is now in our review queue and will be evaluated by our admissions team.
        </p>
      </div>

      <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 24px 0;">
        <h4 style="color: #374151; margin: 0 0 12px 0; font-size: 16px;">
          Review Process
        </h4>
        <ul style="margin: 0; padding-left: 20px; color: #6b7280; line-height: 1.8;">
          <li>Our admissions team will carefully review your application</li>
          <li>You will receive email notifications regarding any updates</li>
          <li>Your application can be tracked through your dashboard</li>
        </ul>
      </div>

      <div style="text-align: center; margin: 32px 0;">
        <a href="${dashboardUrl}" target="_blank" style="display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: #ffffff; padding: 16px 32px; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 14px rgba(59, 130, 246, 0.3);">
          View Dashboard
        </a>
      </div>

      <div style="background: #fffbeb; padding: 20px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 24px 0;">
        <h4 style="color: #92400e; margin: 0 0 12px 0; font-size: 16px;">
          Review Timeline
        </h4>
        <p style="margin: 0; color: #374151; line-height: 1.6;">
          Our review process typically takes 3-5 business days. We appreciate your patience as we carefully evaluate each application.
        </p>
      </div>

      <p style="color: #374151; margin-top: 24px; font-weight: 500;">
        Best regards,<br/>
        <span style="color: #3b82f6;">The TradeIT Solutions Team</span>
      </p>
    `;

    const mailOptions = {
      from: `"TradeIT Solutions" <${process.env.SMTP_USER}>`,
      to: userEmail,
      subject: "Application Received - We're Reviewing Your Submission",
      html: createEmailTemplate(emailContent),
    };

    await transporter.sendMail(mailOptions);
    console.log(`Application submission email sent to ${userEmail}`);
    
  } catch (error) {
    console.error(`Error sending submission email to ${userEmail}:`, error);
    throw error;
  }
};

// Send application status update email
export const sendApplicationStatusUpdateEmail = async (userEmail, userName, applicationStatus, adminNotes = "") => {
  try {
    const dashboardUrl = `${process.env.CLIENT_URL}/dashboard`;
    
    let statusMessage = "";
    let statusColor = "#3b82f6";
    let statusBg = "#dbeafe";
    let subject = `Application Status Update - ${applicationStatus}`;

    // Configure status-specific messaging
    if (applicationStatus === "Accepted") {
      statusColor = "#10b981";
      statusBg = "#dcfce7";
      subject = "Congratulations - Your Application Has Been Accepted";
      statusMessage = `
        <div style="text-align: center; margin: 20px 0;">
          <h2 style="color: #047857; font-size: 32px; margin: 0;">
            CONGRATULATIONS
          </h2>
        </div>
        <p style="font-size: 18px; color: #047857; font-weight: 600; text-align: center; margin: 20px 0;">
          Your application has been <strong>ACCEPTED</strong>
        </p>
        <p style="line-height: 1.6;">
          We are pleased to inform you that your application to TradeIT Solutions has been approved. After careful review of your application, we are excited to offer you a place in our comprehensive trading program.
        </p>
        <p style="line-height: 1.6;">
          You will join a select group of individuals who will receive expert training, learn advanced trading strategies, and become part of our successful trading community.
        </p>
        <p style="line-height: 1.6; font-weight: 500; color: #047857;">
          Welcome to TradeIT Solutions. Your trading transformation begins now.
        </p>
      `;
    } else if (applicationStatus === "Rejected") {
      statusColor = "#ef4444";
      statusBg = "#fee2e2";
      subject = "Application Status Update - Thank You for Your Interest";
      statusMessage = `
        <p style="line-height: 1.6;">
          Thank you for your interest in TradeIT Solutions and for the time you invested in completing your application. We sincerely appreciate your consideration of our program.
        </p>
        <p style="line-height: 1.6;">
          After careful review of all applications, we regret to inform you that we are unable to offer you a place in our current program cohort. This decision was particularly challenging given the high caliber of candidates we received.
        </p>
        <p style="line-height: 1.6;">
          Please understand that this decision does not reflect your potential or capabilities. We encourage you to continue pursuing your trading education and professional development.
        </p>
        <p style="line-height: 1.6; font-weight: 500;">
          We wish you continued success in your trading endeavors.
        </p>
      `;
    } else if (applicationStatus === "Waitlisted") {
      statusColor = "#f59e0b";
      statusBg = "#fef3c7";
      subject = "Application Status Update - You Have Been Waitlisted";
      statusMessage = `
        <p style="line-height: 1.6;">
          Your application has been placed on our <strong>Priority Waitlist</strong>. This designation indicates that you are a qualified candidate who impressed our admissions committee.
        </p>
        <p style="line-height: 1.6;">
          While we do not have an immediate opening in our current cohort, you are among our preferred candidates should a position become available. Our waitlist is actively managed and we will contact you immediately if space opens up.
        </p>
        <p style="line-height: 1.6; font-weight: 500; color: #92400e;">
          Please monitor your email regularly as opportunities may arise with short notice.
        </p>
      `;
    } else {
      statusMessage = `
        <p style="line-height: 1.6;">
          We are writing to update you on the status of your application with TradeIT Solutions. Your current application status has been updated to: <strong>${applicationStatus}</strong>.
        </p>
        <p style="line-height: 1.6;">
          We will continue to keep you informed as your application progresses through our review process.
        </p>
      `;
    }

    const adminNotesSection = adminNotes ? `
      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; border-left: 4px solid #6b7280; margin: 24px 0;">
        <h4 style="color: #374151; margin: 0 0 12px 0; font-size: 16px;">
          Additional Notes from Our Team
        </h4>
        <p style="margin: 0; color: #374151; line-height: 1.6; font-style: italic;">
          "${adminNotes.replace(/\n/g, "<br>")}"
        </p>
      </div>
    ` : '';

    const emailContent = `
      <h1 style="color: #1f2937; font-size: 28px; margin-bottom: 8px; font-weight: 700;">
        Application Status Update
      </h1>
      <p style="color: #6b7280; font-size: 16px; margin-bottom: 24px;">
        Dear ${userName},
      </p>
      
      <div style="background: ${statusBg}; padding: 24px; border-radius: 8px; border-left: 4px solid ${statusColor}; margin: 24px 0;">
        ${statusMessage}
      </div>
      
      ${adminNotesSection}

      <div style="text-align: center; margin: 32px 0;">
        <a href="${dashboardUrl}" target="_blank" style="display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: #ffffff; padding: 16px 32px; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 14px rgba(59, 130, 246, 0.3);">
          View Your Dashboard
        </a>
      </div>

      <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 24px 0;">
        <h4 style="color: #374151; margin: 0 0 12px 0; font-size: 16px;">
          Questions or Concerns?
        </h4>
        <p style="margin: 0; color: #6b7280; line-height: 1.6;">
          If you have any questions regarding your application, please contact our support team at 
          <a href="mailto:support@tradeitsolutions.com" style="color: #3b82f6; text-decoration: none;">support@tradeitsolutions.com</a>
        </p>
      </div>

      <p style="color: #374151; margin-top: 24px; font-weight: 500;">
        Best regards,<br/>
        <span style="color: #3b82f6;">The TradeIT Solutions Team</span>
      </p>
    `;

    const mailOptions = {
      from: `"TradeIT Solutions" <${process.env.SMTP_USER}>`,
      to: userEmail,
      subject: subject,
      html: createEmailTemplate(emailContent),
    };

    await transporter.sendMail(mailOptions);
    console.log(`Application status update email sent to ${userEmail}`);
    
  } catch (error) {
    console.error(`Error sending status update email to ${userEmail}:`, error);
    throw error;
  }
};