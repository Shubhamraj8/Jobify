// job titles are typed by recruiters, so escape them before putting them in an email
const escapeHtml = (text: string) =>
    text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const applicationStatusTemplate = (jobTitle: string) => `
<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:40px 0;background-color:#f4f4f4;font-family:Arial,sans-serif;">
<div style="max-width:600px;margin:0 auto;background-color:#ffffff;border-radius:8px;overflow:hidden;">
<h1 style="margin:0;padding:40px 30px;background-color:#667eea;color:#ffffff;font-size:28px;text-align:center;">Application Update</h1>
<div style="padding:40px 30px;color:#333333;font-size:16px;line-height:1.6;">
<p>Hi there,</p>
<p>Your application for <strong>${escapeHtml(jobTitle)}</strong> has been updated.</p>
<p>Log in to Jobify to check your application status.</p>
</div>
</div>
</body>
</html>
`;
