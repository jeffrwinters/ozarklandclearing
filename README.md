# Ozark Land Clearing & Dirt Work

Static website for a Rolla, Missouri business serving the Lake of the Ozarks area.

## Preview

Run `python3 -m http.server 8000` in this folder and open http://localhost:8000/.
No build step is required.

## Focused browser checks

Requires Node 20+ and Playwright with its Chromium browser installed. On Agnes,
reuse the existing Playwright installation:

```sh
PLAYWRIGHT_PATH=/home/jeff/Projects/midwestboatparty/node_modules/playwright node --test tests/site.test.cjs
```

## Publishing

The production domain uses Namecheap shared hosting. A GitHub push alone does not publish to
https://ozarklandclearing.com/.

Back up the production files outside the public web root before uploading changes.
Upload `index.html`, `forestry-mulching.html`, `brush-lot-clearing.html`,
`dirt-work.html`, `snow-removal.html`, `css/style.css`, `js/site.js`, `images/logo.webp`,
`robots.txt`, `sitemap.xml`, and `.htaccess`, preserving their folder paths and other existing files.
Keep the existing photos and hero background. Do not upload `.git`, tests, or README.
After upload, check the live canonical URL, contact links, mobile layout, and
https://ozarklandclearing.com/sitemap.xml before submitting the sitemap in Search Console.

## Measurement

The existing Google Analytics measurement ID is retained. The `contact_click`
event records `contact_method` (phone/email) and `contact_location`
(contact/footer/mobile-bar). These clicks indicate contact intent; they are not
confirmed inquiries or booked jobs. No message, phone number, or email address
is added to the event parameters. Verify receipt in GA4 after deployment.

The broken placeholder Formspree form has been replaced by direct telephone and
email links. The email link requires the visitor to send their message using
their own email app. A web form needs a real configured endpoint and an inbox
delivery check before being restored.

Legacy HTML copies redirect to the production homepage through `.htaccess`.
Archived source copies are retained outside the repository on Agnes; hosting
backups and legacy files are kept outside `public_html`.
