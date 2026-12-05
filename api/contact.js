// Save4Good contact form — Vercel serverless function.
//
// Receives the website contact form POST at /api/contact, validates it with
// the same rules as the site, and forwards it by email to
// nancy@save-4-good.com through FormSubmit's AJAX endpoint
// (https://formsubmit.co/ajax/nancy@save-4-good.com).
//
// Success is returned ONLY when the FormSubmit forward succeeds. If the
// forward fails, the visitor gets an error and the site shows its
// "not sent — please try again, or email us directly" message instead of
// the confirmation.
//
// NOTE: FormSubmit requires a one-time activation. The very first real
// submission sends an activation email to nancy@save-4-good.com; click the
// confirmation link in that email once and every later inquiry is
// delivered straight to the inbox.

const FORM_SUBMIT_URL = "https://formsubmit.co/ajax/nancy@save-4-good.com";
const DESTINATION = "nancy@save-4-good.com";

// Must match the "Reason for Contacting Us" options on the website.
const CONTACT_REASONS = [
  "Business Solutions",
  "Individual or Family Interest",
  "Women Warriors",
  "Kids Hero",
  "Corporate Sponsorship",
  "Government or Institutional Partnership",
  "Recycling and Resource Recovery Partnership",
  "General Inquiry",
  "Investor Inquiry",
  "Strategic Partnership",
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function fail(res, status, message) {
  res.status(status).json({ ok: false, error: message });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    fail(res, 405, "Method not allowed.");
    return;
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }
  if (!body || typeof body !== "object") {
    fail(res, 400, "Please complete the form and try again.");
    return;
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const organization =
    typeof body.organization === "string" ? body.organization.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const reason = typeof body.reason === "string" ? body.reason : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const website = typeof body.website === "string" ? body.website : "";

  // Honeypot: a field real visitors never see or fill. Bots that fill it
  // get a success-shaped response, but nothing is forwarded.
  if (website.trim() !== "") {
    res.status(200).json({ ok: true });
    return;
  }

  // Same validation as the website form and the original server action.
  if (!name || name.length > 120) {
    fail(res, 400, "Please add your full name.");
    return;
  }
  if (!email || email.length > 200 || !EMAIL_PATTERN.test(email)) {
    fail(res, 400, "Please add a valid email address.");
    return;
  }
  if (organization.length > 160) {
    fail(res, 400, "Organization or Business Name is too long.");
    return;
  }
  if (phone.length > 40) {
    fail(res, 400, "Phone Number is too long.");
    return;
  }
  if (!CONTACT_REASONS.includes(reason)) {
    fail(res, 400, "Please choose a reason for contacting us.");
    return;
  }
  if (!message || message.length > 2000) {
    fail(res, 400, "Please write a brief message.");
    return;
  }

  // Forward the inquiry to the Save4Good business inbox via FormSubmit.
  let forward;
  try {
    forward = await fetch(FORM_SUBMIT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        _subject: `Website inquiry: ${reason} — ${name}`,
        _replyto: email,
        _template: "table",
        _captcha: "false",
        "Full Name": name,
        "Email Address": email,
        "Organization or Business Name": organization || "(not provided)",
        "Phone Number": phone || "(not provided)",
        "Reason for Contacting Us": reason,
        Message: message,
      }),
    });
  } catch {
    fail(
      res,
      502,
      "Your inquiry could not be sent. Please try again, or email us directly at " +
        DESTINATION +
        ".",
    );
    return;
  }

  let result = null;
  try {
    result = await forward.json();
  } catch {
    result = null;
  }

  // FormSubmit answers HTTP 200 with { success: "true", ... } when the
  // email has been accepted for delivery. Anything else is a failure, and
  // the visitor must not see the confirmation message.
  const delivered =
    forward.ok && result && String(result.success) === "true";
  if (!delivered) {
    fail(
      res,
      502,
      "Your inquiry could not be sent. Please try again, or email us directly at " +
        DESTINATION +
        ".",
    );
    return;
  }

  res.status(200).json({ ok: true });
}
