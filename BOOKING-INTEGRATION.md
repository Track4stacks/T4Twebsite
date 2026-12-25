# Requests and plans

Every "Request a run" button opens the form at `/request-a-run/`. Visitors share their details, their dog, and the days and times they would like. It is a request, not a booking: the team follows up by hand to agree a time or add the visitor to the openings list. The same form serves people outside the service area, using their zip code. The public site does not link to the booking calendar.

The button, the form's choices and the thank-you message are in `content/request.json`.

Plan requests go through the form at `/subscription-form/`. The customer picks a plan, dog count and billing frequency, and the team follows up by hand to agree days and times. The form takes no payment and reserves no appointments.

Prices come from `content/pricing.json`. Never commit API tokens or payment credentials.
