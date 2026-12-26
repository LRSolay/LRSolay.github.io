/**
 * Google Apps Script for Leo Raj Solay appointment booking.
 *
 * Deploy this file as a web app bound to Leo's Google account:
 *   Execute as: Me
 *   Who has access: Anyone
 *
 * Set the Apps Script project timezone to Asia/Riyadh (UTC+3).
 * The website reads busy slots with doGet() and creates events with doPost().
 *
 * Allowed meetings:
 *   - Friday or Saturday only
 *   - 14:00–14:45 or 15:00–15:45 Asia/Riyadh
 *   - At least 7 full days after today in Asia/Riyadh
 */

var BOOKING_TIMEZONE = "Asia/Riyadh";
var LEAD_DAYS = 7;
var LOOKAHEAD_DAYS = 56;
var ALLOWED_SLOTS = {
  "14:00": { startHour: 14, startMinute: 0, endHour: 14, endMinute: 45 },
  "15:00": { startHour: 15, startMinute: 0, endHour: 15, endMinute: 45 },
};

function doGet() {
  try {
    return jsonResponse({
      ok: true,
      timezone: BOOKING_TIMEZONE,
      busy: listBusySlots_(),
    });
  } catch (error) {
    return jsonResponse({ ok: false, error: String(error), busy: [] });
  }
}

function doPost(e) {
  try {
    var payload = parsePayload_(e);
    var check = validateBooking_(payload);
    if (!check.ok) return jsonResponse(check);

    var calendar = CalendarApp.getDefaultCalendar();
    if (hasConflict_(calendar, check.start, check.end)) {
      return jsonResponse({ ok: false, error: "That slot is already booked." });
    }

    var title = "Appointment with " + check.name;
    var description = [
      "Name: " + check.name,
      "Email: " + check.email,
      "Affiliation / Role: " + (check.affiliation || "Not provided"),
      "Discussion topic and agenda:",
      check.agenda,
      "",
      "Requested slot: " + check.date + " " + check.slot + " Asia/Riyadh",
    ].join("\n");

    var event = calendar.createEvent(title, check.start, check.end, {
      description: description,
      guests: check.email,
      sendInvites: true,
    });

    return jsonResponse({
      ok: true,
      eventId: event.getId(),
      date: check.date,
      slot: check.slot,
    });
  } catch (error) {
    return jsonResponse({ ok: false, error: String(error) });
  }
}

function listBusySlots_() {
  var calendar = CalendarApp.getDefaultCalendar();
  var today = riyadhToday_();
  var windowStart = astDate_(today, 0, 0);
  var windowEnd = astDate_(addDays_(today, LOOKAHEAD_DAYS), 23, 59);
  var events = calendar.getEvents(windowStart, windowEnd);
  var busy = [];
  var cursor = today;

  for (var i = 0; i < LOOKAHEAD_DAYS; i += 1) {
    if (isFridayOrSaturday_(cursor)) {
      Object.keys(ALLOWED_SLOTS).forEach(function (slotId) {
        var slot = ALLOWED_SLOTS[slotId];
        var start = astDate_(cursor, slot.startHour, slot.startMinute);
        var end = astDate_(cursor, slot.endHour, slot.endMinute);
        if (eventsOverlap_(events, start, end)) {
          busy.push({ date: cursor, slot: slotId });
        }
      });
    }
    cursor = addDays_(cursor, 1);
  }

  return busy;
}

function validateBooking_(payload) {
  var name = String(payload.name || "").trim();
  var email = String(payload.email || "").trim();
  var affiliation = String(payload.affiliation || "").trim();
  var agenda = String(payload.agenda || "").trim();
  var date = String(payload.date || "").trim();
  var slotId = String(payload.slot || "").trim();

  if (!name) return { ok: false, error: "Full name is required." };
  if (!isValidEmail_(email)) return { ok: false, error: "A valid email address is required." };
  if (agenda.length < 25) {
    return { ok: false, error: "Discussion topic and agenda must be at least 25 characters." };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ok: false, error: "A valid appointment date is required." };
  if (!isFridayOrSaturday_(date)) return { ok: false, error: "Appointments are offered on Fridays and Saturdays only." };
  if (!ALLOWED_SLOTS[slotId]) return { ok: false, error: "Please choose one of the two allowed AST slots." };

  var earliest = addDays_(riyadhToday_(), LEAD_DAYS);
  if (date < earliest) {
    return { ok: false, error: "That date is not available for booking." };
  }

  var slot = ALLOWED_SLOTS[slotId];
  return {
    ok: true,
    name: name,
    email: email,
    affiliation: affiliation,
    agenda: agenda,
    date: date,
    slot: slotId,
    start: astDate_(date, slot.startHour, slot.startMinute),
    end: astDate_(date, slot.endHour, slot.endMinute),
  };
}

function parsePayload_(e) {
  if (e && e.postData && e.postData.contents) {
    try {
      return JSON.parse(e.postData.contents);
    } catch (error) {
      return e.parameter || {};
    }
  }
  return (e && e.parameter) || {};
}

function hasConflict_(calendar, start, end) {
  return calendar.getEvents(start, end).some(function (event) {
    return event.getStartTime() < end && event.getEndTime() > start;
  });
}

function eventsOverlap_(events, start, end) {
  return events.some(function (event) {
    return event.getStartTime() < end && event.getEndTime() > start;
  });
}

function isFridayOrSaturday_(ymd) {
  // "u" is 1 for Monday through 7 for Sunday, evaluated in Asia/Riyadh.
  var day = Number(Utilities.formatDate(astDate_(ymd, 12, 0), BOOKING_TIMEZONE, "u"));
  return day === 5 || day === 6;
}

function riyadhToday_() {
  return Utilities.formatDate(new Date(), BOOKING_TIMEZONE, "yyyy-MM-dd");
}

function addDays_(ymd, days) {
  var parts = ymd.split("-");
  var utc = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]) + days));
  return Utilities.formatDate(utc, "UTC", "yyyy-MM-dd");
}

function astDate_(ymd, hour, minute) {
  var stamp =
    ymd +
    "T" +
    pad_(hour) +
    ":" +
    pad_(minute) +
    ":00+03:00";
  return new Date(stamp);
}

function isValidEmail_(email) {
  return /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/.test(
    email
  );
}

function pad_(value) {
  return (value < 10 ? "0" : "") + value;
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
