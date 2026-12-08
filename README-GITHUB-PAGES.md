# Vanguard — GitHub Pages copy (patched Dec 6, 2026)

Source: `~/workspace/your_files/vanguard-netlify-deploy/dist/` (the corrected
Vanguard deploy package). Only `app.js` differs from that source; everything
else is byte-identical.

## What changed in app.js (and why)

The deploy package's contact and newsletter forms are wired for Netlify Forms
(`data-netlify="true"` + hidden `form-name`, JS POSTs urlencoded data to the
page path). GitHub Pages has no form backend: on Pages that POST fails, so
every contact/newsletter submission would show "Something went wrong" and the
lead would be lost.

Patch: `postFormData()` now opens the visitor's email app with a prefilled
message to `vanguardsolutions@inandoutrestorationstl.com` (subject "Vanguard
website contact" or "Vanguard newsletter signup", form fields in the body).
The on-page success lines were updated to match — they now say the email app
opened and to press Send there. The checklist form was NOT changed: it only
downloads the PDF and auto-fills the contact form, which works on Pages.

`node --check app.js` passes. No other `fetch()` remains in the site.

## Repo name matters — read before pushing

Every link, stylesheet, script, image and the checklist download in this site
uses root-absolute paths (`/contact`, `/styles.css`, `/app.js`,
`/downloads/...`). That only works on GitHub Pages if the repo is the user
site, named exactly:

`colemanmontez71-oss.github.io`

Then the live URL is `https://colemanmontez71-oss.github.io/`. If it is pushed
to a project repo instead (`colemanmontez71-oss.github.io/<repo>/`), the styles,
scripts, images, page links and checklist download all break. Do not deploy
this copy to a project repo without rewriting the absolute paths first.

## Before first lead can be read

Mail sent via the forms lands in the Zoho mailbox
`vanguardsolutions@inandoutrestorationstl.com`. Its password was
auto-generated and never shown — set it in the Zoho admin before first
sign-in, or the mail will sit unread.
