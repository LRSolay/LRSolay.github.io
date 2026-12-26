# Appointment booking setup

The website can collect Friday and Saturday appointment requests on its own. Live Google Calendar sync starts after these three steps.

## 1. Deploy the Apps Script

1. Open [Google Apps Script](https://script.google.com/) while signed in as Leo Raj Solay.
2. Create a new project, replace the default code with `google-calendar-booking.gs`, and save it.
3. Open **Project Settings** and set the timezone to **Asia/Riyadh**.
4. Click **Deploy → New deployment → Web app**.
5. Set **Execute as** to **Me** and **Who has access** to **Anyone**.
6. Authorize calendar access, then copy the web app URL.

## 2. Point the website at the web app

In `js/booking.js`, set:

```js
window.BOOKING_CONFIG = {
  appsScriptUrl: "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec",
  googleAppointmentScheduleUrl: "",
};
```

If a Google Calendar appointment schedule URL is preferred as an extra option, paste it into `googleAppointmentScheduleUrl`.

## 3. Publish the static site

Commit the updated `js/booking.js` and publish the GitHub Pages site. The page will then gray out booked Friday and Saturday slots and create confirmed events on Leo’s default Google Calendar, with the visitor invited by email.
