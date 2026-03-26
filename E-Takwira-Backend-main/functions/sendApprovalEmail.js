const nodemailer = require("nodemailer");

async function sendApprovalEmail(email) {
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: "electronic.takwira@gmail.com",
            pass: "lawk oqfj duwg jxxe"
        }
    });

    const mailOptions = {
        from: "electronic.takwira@gmail.com",
        to: email,
        subject: "Your Field is approved",
        text: "We are happy to inform you that your field has been approved. It is now visible for the users of our application. Thank you for your contribution."
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`📩 Email sent to ${email}`);
    } catch (error) {
        console.error("❌ Error sending email:", error);
    }
}

module.exports = sendApprovalEmail;
