const nodemailer = require('nodemailer');
const Settings = require('../models/Settings');

const getTransporter = async () => {
  const smtpSettings = await Settings.findOne({ key: 'smtp' });
  const config = smtpSettings?.value || {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    email: process.env.SMTP_EMAIL,
    password: process.env.SMTP_PASSWORD,
  };
  
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: { user: config.email, pass: config.password },
  });
};

exports.sendExamResult = async ({ student, result, exam }) => {
  const transporter = await getTransporter();
  const smtpSettings = await Settings.findOne({ key: 'smtp' });
  const from = smtpSettings?.value?.email || process.env.SMTP_EMAIL;
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8fafc; padding: 20px; border-radius: 12px;">
      <div style="background: linear-gradient(135deg, #1e40af, #3b82f6); padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 28px;">D's Education</h1>
        <p style="color: #bfdbfe; margin: 5px 0 0 0;">Exam Result Notification</p>
      </div>
      <div style="background: white; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e2e8f0; border-top: none;">
        <p style="color: #374151; font-size: 16px;">Dear Parent/Guardian,</p>
        <p style="color: #374151;">We are pleased to share the exam result of <strong>${student.name}</strong>.</p>
        <div style="background: #f0f9ff; border-left: 4px solid #3b82f6; padding: 20px; border-radius: 4px; margin: 20px 0;">
          <h3 style="color: #1e40af; margin: 0 0 15px 0;">Exam Details</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; color: #6b7280;">Student Name:</td><td style="padding: 8px 0; font-weight: bold; color: #111827;">${student.name}</td></tr>
            <tr><td style="padding: 8px 0; color: #6b7280;">Exam:</td><td style="padding: 8px 0; font-weight: bold; color: #111827;">${exam.title}</td></tr>
            <tr><td style="padding: 8px 0; color: #6b7280;">Marks Obtained:</td><td style="padding: 8px 0; font-weight: bold; color: #111827;">${result.marksObtained} / ${result.totalMarks}</td></tr>
            <tr><td style="padding: 8px 0; color: #6b7280;">Percentage:</td><td style="padding: 8px 0; font-weight: bold; color: #111827;">${result.percentage?.toFixed(2)}%</td></tr>
            <tr><td style="padding: 8px 0; color: #6b7280;">Grade:</td><td style="padding: 8px 0; font-weight: bold; color: #111827;">${result.grade}</td></tr>
            <tr><td style="padding: 8px 0; color: #6b7280;">Rank:</td><td style="padding: 8px 0; font-weight: bold; color: #1e40af;">#${result.rank}</td></tr>
            <tr><td style="padding: 8px 0; color: #6b7280;">Status:</td><td style="padding: 8px 0; font-weight: bold; color: ${result.status === 'pass' ? '#059669' : '#dc2626'};">${result.status.toUpperCase()}</td></tr>
          </table>
        </div>
        <p style="color: #374151; margin-top: 20px;">For detailed results and performance analysis, please visit the D's Education student portal.</p>
        <div style="border-top: 1px solid #e2e8f0; padding-top: 20px; margin-top: 20px; text-align: center; color: #6b7280; font-size: 14px;">
          <p>D's Education | Led by Vikram Rathore Sir</p>
          <p>Result-Driven Commerce Coaching</p>
        </div>
      </div>
    </div>
  `;
  
  await transporter.sendMail({
    from: `"D's Education" <${from}>`,
    to: student.parentEmail,
    subject: `Exam Result: ${student.name} scored ${result.percentage?.toFixed(1)}% in ${exam.title}`,
    html,
  });
};

exports.sendAnnouncement = async ({ to, subject, message }) => {
  const transporter = await getTransporter();
  const smtpSettings = await Settings.findOne({ key: 'smtp' });
  const from = smtpSettings?.value?.email || process.env.SMTP_EMAIL;
  
  await transporter.sendMail({
    from: `"D's Education" <${from}>`,
    to: Array.isArray(to) ? to.join(',') : to,
    subject,
    html: `<div style="font-family: Arial; max-width: 600px; margin: 0 auto; padding: 20px;">${message}</div>`,
  });
};
