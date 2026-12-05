# Save4Good website — static production bundle for Vercel

This ZIP is the built production bundle of the final Save4Good website,
ready to deploy to Vercel through the GitHub repository
`save4good/save4good-website`. Push the contents of this folder to the
repository root and Vercel will serve it as a plain static site.

## Contents

- `index.html` — the single page that serves every route. The site uses
  hash-based routing (`#/women-warriors`, `#/contact`, …), so all pages
  work from this one file.
- `assets/` — the compiled JavaScript and CSS plus all 22 image assets
  (photographs and logos).
- `vercel.json` — SPA fallback rewrites: every path except `/api/*`
  serves `index.html`.
- `api/contact.js` — Vercel serverless function for the contact form.

## Contact form

The form on the Contact page POSTs to `/api/contact` with the same fields
as the live preview (Full Name, Email Address, Organization or Business
Name (optional), Phone Number (optional), Reason for Contacting Us — the
same ten reasons — Message, plus a hidden honeypot field bots fill and
humans never see).

`api/contact.js` validates the submission, then forwards it by email to
**nancy@save-4-good.com** using FormSubmit
(`https://formsubmit.co/ajax/nancy@save-4-good.com`). It returns success
only when FormSubmit confirms the forward, and only then does the visitor
see the confirmation message: "Thank you for connecting with Save4Good.
We have received your inquiry and look forward to exploring the
possibilities together."

**One-time FormSubmit activation:** the first real submission triggers an
activation email to nancy@save-4-good.com. Click the confirmation link in
that email once; from then on, inquiries are delivered directly to the
inbox.
