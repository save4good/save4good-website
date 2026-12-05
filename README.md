# Save4Good website — static production bundle for Vercel (v2)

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
- `vercel.json` — SPA fallback rewrite: every path serves `index.html`.

There is no `api/` folder in this bundle. The previous bundle's
`api/contact.js` serverless function has been removed (see below).

## Contact form

The form on the Contact page posts **directly from the visitor's
browser** to FormSubmit's AJAX endpoint
(`https://formsubmit.co/ajax/nancy@save-4-good.com`). FormSubmit rejects
server-to-server posts ("Make sure you open this page through a web
server"), so the old `/api/contact` serverless forwarder could not
deliver inquiries and has been removed; nothing on the site calls it
any more.

The form sends the same fields as before — Full Name, Email Address,
Organization or Business Name (optional), Phone Number (optional),
Reason for Contacting Us (the same ten reasons), Message, plus a hidden
honeypot field bots fill and humans never see (a filled honeypot shows
the success state but sends nothing) — with the same validation, the
same `_subject` ("Website inquiry: <reason> — <name>"), `_replyto` set
to the visitor's email, `_template: "table"` and `_captcha: "false"`.

The visitor sees the confirmation message — "Thank you for connecting
with Save4Good. We have received your inquiry and look forward to
exploring the possibilities together." — **only** when FormSubmit
returns success true. On any other response, a network failure, or a
non-OK status, the visitor instead sees the not-sent message with
"email us directly at nancy@save-4-good.com".

**One-time FormSubmit activation:** the first real submission triggers
an activation email to nancy@save-4-good.com. Click the confirmation
link in that email once; from then on, inquiries are delivered directly
to the inbox.
