# Tracks 4 Treats website

The coded website for Tracks 4 Treats Mobile Dog Gym, built with [Eleventy](https://www.11ty.dev/) into plain HTML, CSS and JavaScript.

- `content/`: prices, hours, FAQs, reviews, photos and menu. See [how to edit the site](content/README.md).
- `site/`: page templates, styles, scripts, photos, video and fonts.
- `dist/`: the finished site, ready to upload to any web host. Do not edit it by hand; it is rebuilt from the two folders above.
- `shopify/`: an unpublished Shopify theme from an earlier trial. The website does not use it.

## Commands

- `npm install`: set up, once.
- `npm start`: view the site at http://localhost:4317 and rebuild as files change.
- `npm run build`: rebuild `dist/`.
- `PREVIEW=1 npx eleventy`: build `preview/` with relative links, for viewing from any folder.

## Page addresses

Pages keep the addresses they have on the current WordPress site, so search results and old links continue to work. That is why the About page is at `/mobile-dog-gym-austin/` and Contact is at `/form/`. New pages: `/how-it-works/` and `/faqs/`.

## Before launch

- **Forms do not send yet.** Set `formEndpoint` in `content/business.json` to a form service that accepts a POST and returns a success status. The subscription form collects home addresses, so choose one with private storage. Until it is set, forms say that nothing was sent.
- Redirect the retired `/unsubscribe-me/` and `/unsubscribe-confirmation/` pages.
- Google Analytics and the Facebook pixel run only on https://tracks4treats.com.

Booking is covered in [BOOKING-INTEGRATION.md](BOOKING-INTEGRATION.md).
