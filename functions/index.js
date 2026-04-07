const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const nodemailer = require("nodemailer");

const smtpUser = defineSecret("SMTP_USER");
const smtpPass = defineSecret("SMTP_PASS");
const adminEmail = defineSecret("ADMIN_EMAIL");

exports.report = onRequest({ cors: true, secrets: [smtpUser, smtpPass, adminEmail] }, async (req, res) => {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
      user: smtpUser.value(),
      pass: smtpPass.value(),
    },
  });
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const body = req.body;
    const { type } = body;

    let subject = "";
    let text = "";

    if (type === "add") {
      const { area, from, to, departureTime, arrivalTime, busName, reporterEmail, message } = body;
      subject = `[Bhungarni Transit] New Bus Added by ${reporterEmail}`;
      text = [
        "Type: Add New Bus",
        `Area: ${area}`,
        `From: ${from}`,
        `To: ${to}`,
        `Departure: ${departureTime}`,
        `Arrival: ${arrivalTime}`,
        `Bus Name: ${busName}`,
        `Reporter: ${reporterEmail}`,
        message ? `Message: ${message}` : "",
      ].filter(Boolean).join("\n");
    } else if (type === "report") {
      const { reason, area, from, to, busOperator, departureTime, arrivalTime, reporterEmail, message } = body;
      subject = `[Bhungarni Transit] Report: ${reason}`;
      text = [
        "Type: Report Issue",
        `Reason: ${reason}`,
        `Area: ${area}`,
        `Route: ${from} → ${to}`,
        `Bus: ${busOperator} at ${departureTime} → ${arrivalTime}`,
        `Reporter: ${reporterEmail}`,
        message ? `Message: ${message}` : "",
      ].filter(Boolean).join("\n");
    } else if (type === "contact") {
      const { name, reporterEmail, subject: subj, message } = body;
      subject = `[Bhungarni Transit] Contact from ${name}`;
      text = [
        "Type: Contact",
        `Name: ${name}`,
        `Email: ${reporterEmail}`,
        subj ? `Subject: ${subj}` : "",
        `Message: ${message}`,
      ].filter(Boolean).join("\n");
    } else {
      res.status(400).json({ error: "Invalid type" });
      return;
    }

    // Email to admin
    await transporter.sendMail({
      from: `"Bhungarni Transit" <${smtpUser.value()}>`,
      to: adminEmail.value(),
      replyTo: body.reporterEmail,
      subject,
      text,
    });

    // Confirmation email to user
    if (body.reporterEmail) {
      const userName = body.name || body.reporterEmail.split("@")[0];
      await transporter.sendMail({
        from: `"Bhungarni Transit" <${smtpUser.value()}>`,
        to: body.reporterEmail,
        subject: "Thank you for your contribution - Bhungarni Transit",
        text: `Hi ${userName},\n\nThank you for reaching out to Bhungarni Transit!\n\nYour request has been submitted successfully. Our team will review it and try to update the information as soon as possible.\n\nWe appreciate your help in keeping bus timings accurate for everyone.\n\nBest regards,\nBhungarni Transit Team\nhttps://bhungarnitransit.web.app`,
      });
    }

    res.status(200).json({ success: true });
  } catch (err) {
    console.error("Email send failed:", err);
    res.status(500).json({ error: "Failed to send email" });
  }
});
