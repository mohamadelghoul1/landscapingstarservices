# Landscaping Star — landscapingstarservices.com.au

Static website (plain HTML/CSS/JS, no build step), hosted on GitHub Pages.

- `index.html` — the page (content, contact details, SEO/business info)
- `assets/style.css` — original design styles
- `assets/enhancements.css` — newer layout additions (trust strip, 6-service grid, footer, lightbox, mobile call bar)
- `assets/main.js` — menu, scroll reveal, gallery lightbox, enquiry form
- `images/` — photos (WebP); `images/og-image.jpg` is the link-preview image
- `CNAME` — custom domain for GitHub Pages

## Enquiry form
Enquiries are emailed to Landscapingstar@hotmail.com via FormSubmit (formsubmit.co).
The **first** enquiry triggers an activation email to that inbox — click the link in it once
to start receiving enquiries. If sending fails, the form falls back to opening the visitor's email app.

Edit `index.html` and push; GitHub Pages redeploys automatically.
