# Editing the site

Change a file here, then run `npm run build`. Every page that uses the information updates.

| File | What it controls |
| --- | --- |
| `business.json` | Phone, email, hours, social links, service areas, map, visitor statistics, form address, who receives each form, flyer slogans |
| `request.json` | The “Request a run” button, form choices and thank-you message |
| `pricing.json` | Single-visit prices, plans, plan questions |
| `about.json` | Curtis’s story on the About page |
| `faqs.json` | The FAQs page |
| `reviews.json` | Google rating and count, the reviews visitors flip through on the homepage (`flip`, with photos in `site/assets/reviews/`), and the quotes on the About page (`more`) |
| `pupmonials.json` | The gallery. Normally changed on the `/upload/` page, not by hand |
| `photos.json` | Which photo or video appears in each spot |
| `navigation.json` | The menu |

To swap a photo, add the new file to `site/assets/photos/`, then update its line in `photos.json`, including the description, width and height.
