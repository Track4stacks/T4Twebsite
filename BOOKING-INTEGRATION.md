# Booking and plans

Every "Book a run" button links to the Setmore booking page. The address is `bookingUrl` in `content/business.json`.

Plan requests go through the form at `/subscription-form/`. The customer picks a plan, dog count and billing frequency, and the team follows up by hand to agree days and times. The form takes no payment and reserves no appointments.

Prices come from `content/pricing.json`. Never commit API tokens or payment credentials.
