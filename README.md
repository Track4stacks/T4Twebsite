# Tracks 4 Treats website

The coded website for Tracks 4 Treats Mobile Dog Gym, built with [Eleventy](https://www.11ty.dev/) into plain HTML, CSS and JavaScript.

- `content/`: prices, hours, FAQs, reviews, photos and menu. See [how to edit the site](content/README.md).
- `site/`: page templates, styles, scripts, photos, video and fonts.
- `shapes.js`: draws the waves, blobs, rings and icons.
- `dist/`: the finished site, ready to upload to any web host. Do not edit it by hand; it is rebuilt from the two folders above.
- `shopify/`: an unpublished Shopify theme from an earlier trial. The website does not use it.

## Commands

- `npm install`: set up, once.
- `npm start`: view the site at http://localhost:4317 and rebuild as files change.
- `npm run build`: rebuild `dist/`.
- `PREVIEW=1 npx eleventy`: build `preview/` with relative links, for viewing from any folder.

## Look and feel

The colors and shapes come from the Tracks 4 Treats flyer. All colors are named once at the top of `site/assets/styles.css`:

| Color | Job |
| --- | --- |
| Cream | The page |
| Chocolate | Headlines, dark sections, header and footer |
| Mustard | Big energetic sections and highlights |
| Coral | The main button, plus blobs and wave ribbons |
| White | Cards, form fields and hand-drawn rings |

Darker and lighter steps of these exist for readable text and soft backgrounds. Text on coral is always the dark brown, never white.

Headlines use League Spartan and text uses DM Sans. Both are free (SIL Open Font License, included in `site/assets/fonts/`) and load from this site.

Between sections, `{% wave "cream", "mustard", "choc", 1 %}` draws a wave: the color above, the ribbon, the color below, and a shape from 1 to 4.

## Page addresses

Pages keep the addresses they have on the current WordPress site, so search results and old links continue to work. That is why the About page is at `/mobile-dog-gym-austin/` and Contact is at `/form/`. New pages: `/request-a-run/`, `/how-it-works/` and `/faqs/`.

## Before launch

- **Forms do not send yet.** They are set up for [Web3Forms](https://web3forms.com). Paste each form's access key under `formKeys` in `content/business.json` and rebuild. The request and contact keys should deliver to run@tracks4treats.com (one key can be used for both), and the subscription key to Plans@tracks4treats.com; the inbox is chosen in Web3Forms, not here (`formRecipients` is only a note). Access keys are public by design. Until a form has a key, it says that nothing was sent. The forms collect home addresses and dog health details, so set a short data retention in Web3Forms.
- Publish the `dist/` folder. `site/.htaccess` handles redirects from old addresses, the 404 page, and keeping test copies out of search engines.
- **Gallery uploads.** The team adds and removes pupmonials at `/upload/`, which is not linked from the site. It saves straight to this repository, so run `git pull` before changing or building anything. It needs a GitHub fine-grained token limited to this repository with Contents "Read and write"; treat it like a password and never commit it. `uploads` in `content/business.json` names the branch it saves to: change it to the branch the live site deploys from at launch.
- Google Analytics and the Facebook pixel run only on https://tracks4treats.com.

Booking is covered in [BOOKING-INTEGRATION.md](BOOKING-INTEGRATION.md).
