# Editing the site

Change a file here, then run `npm run build`. Every page that uses the information updates.

| File | What it controls |
| --- | --- |
| `business.json` | Phone, email, hours, booking link, social links, service areas, map, visitor statistics, form address |
| `pricing.json` | Single-visit prices, plans, plan questions |
| `faqs.json` | The FAQs page |
| `reviews.json` | Customer quotes and the Google review count |
| `photos.json` | Which photo or video appears in each spot |
| `navigation.json` | The menu |

To swap a photo, add the new file to `site/assets/photos/`, then update its line in `photos.json`, including the description, width and height.
