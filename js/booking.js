/* Appointment booking for the static GitHub Pages site.
   Leave appsScriptUrl empty for local preview. After deploying
   google-calendar-booking.gs, paste the web-app URL here.
   googleAppointmentScheduleUrl is optional and opens or embeds a
   Google Calendar appointment schedule when provided. */
window.BOOKING_CONFIG = {
  appsScriptUrl: "",
  googleAppointmentScheduleUrl: "",
};

(function () {
  const config = window.BOOKING_CONFIG || {};
  const TIMEZONE = "Asia/Riyadh";
  const LEAD_DAYS = 7;
  const DATE_COUNT = 8;
  const AGENDA_MIN = 25;
  const SLOTS = [
    { id: "14:00", startHour: 14, startMinute: 0, endHour: 14, endMinute: 45, label: "2:00 PM – 2:45 PM AST" },
    { id: "15:00", startHour: 15, startMinute: 0, endHour: 15, endMinute: 45, label: "3:00 PM – 3:45 PM AST" },
  ];

  const datesEl = document.getElementById("booking-dates");
  const slotsEl = document.getElementById("booking-slots");
  const form = document.getElementById("booking-form");
  const statusEl = document.getElementById("booking-status");
  const confirmEl = document.getElementById("booking-confirm");
  const syncNote = document.getElementById("booking-sync-note");
  const scheduleEl = document.getElementById("booking-schedule");
  const submitBtn = document.getElementById("booking-submit");
  const agendaInput = document.getElementById("booking-agenda");
  const agendaCount = document.getElementById("booking-agenda-count");
  const agendaHelp = document.getElementById("booking-agenda-help");

  if (!datesEl || !slotsEl || !form) return;

  const state = {
    dates: [],
    selectedDate: "",
    selectedSlot: "",
    busy: new Set(),
    submitting: false,
  };

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function riyadhToday() {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  }

  function addDays(ymd, days) {
    const parts = ymd.split("-").map(Number);
    const utc = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + days));
    return utc.toISOString().slice(0, 10);
  }

  function weekdayIndex(ymd) {
    const parts = ymd.split("-").map(Number);
    return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12)).getUTCDay();
  }

  function isFridayOrSaturday(ymd) {
    const day = weekdayIndex(ymd);
    return day === 5 || day === 6;
  }

  function eligibleDates() {
    const earliest = addDays(riyadhToday(), LEAD_DAYS);
    const dates = [];
    let cursor = earliest;
    while (dates.length < DATE_COUNT) {
      if (isFridayOrSaturday(cursor)) dates.push(cursor);
      cursor = addDays(cursor, 1);
    }
    return dates;
  }

  function slotInstant(ymd, hour, minute) {
    return new Date(ymd + "T" + pad(hour) + ":" + pad(minute) + ":00+03:00");
  }

  function formatDateCard(ymd) {
    const instant = slotInstant(ymd, 12, 0);
    return {
      weekday: new Intl.DateTimeFormat(undefined, { weekday: "short", timeZone: TIMEZONE }).format(instant),
      day: new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", timeZone: TIMEZONE }).format(instant),
      full: new Intl.DateTimeFormat(undefined, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: TIMEZONE,
      }).format(instant),
    };
  }

  function formatLocalRange(ymd, slot) {
    const start = slotInstant(ymd, slot.startHour, slot.startMinute);
    const end = slotInstant(ymd, slot.endHour, slot.endMinute);
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "local time";
    const stamp = new Intl.DateTimeFormat(undefined, {
      weekday: "short",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    });
    return "Your time: " + stamp.format(start) + " – " + stamp.format(end) + " (" + zone + ")";
  }

  function busyKey(ymd, slotId) {
    return ymd + "T" + slotId;
  }

  function isValidEmail(value) {
    const email = String(value || "").trim();
    if (!email || email.length > 254) return false;
    return /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/.test(
      email
    );
  }

  function setError(id, message) {
    const el = document.getElementById(id);
    if (!el) return;
    if (message) {
      el.hidden = false;
      el.textContent = message;
    } else {
      el.hidden = true;
      el.textContent = "";
    }
  }

  function setStatus(message, kind) {
    if (!statusEl) return;
    statusEl.textContent = message || "";
    statusEl.classList.toggle("is-error", kind === "error");
    statusEl.classList.toggle("is-success", kind === "success");
  }

  function updateAgendaHelp() {
    if (!agendaInput || !agendaCount) return;
    const length = agendaInput.value.trim().length;
    agendaCount.textContent = length + " / " + AGENDA_MIN;
    if (agendaHelp) agendaHelp.classList.toggle("is-ready", length >= AGENDA_MIN);
  }

  function renderDates() {
    datesEl.innerHTML = state.dates
      .map(function (ymd) {
        const label = formatDateCard(ymd);
        const selected = ymd === state.selectedDate;
        return (
          '<button class="booking-date" type="button" role="option" data-date="' +
          ymd +
          '" aria-selected="' +
          String(selected) +
          '">' +
          '<span class="booking-date-weekday">' +
          label.weekday +
          "</span>" +
          '<span class="booking-date-day">' +
          label.day +
          "</span>" +
          "</button>"
        );
      })
      .join("");
  }

  function renderSlots() {
    if (!state.selectedDate) {
      slotsEl.innerHTML = '<p class="booking-note">Select a Friday or Saturday to view the two AST slots.</p>';
      return;
    }

    slotsEl.innerHTML = SLOTS.map(function (slot) {
      const busy = state.busy.has(busyKey(state.selectedDate, slot.id));
      const selected = state.selectedSlot === slot.id;
      return (
        '<button class="booking-slot" type="button" data-slot="' +
        slot.id +
        '" aria-pressed="' +
        String(selected) +
        '"' +
        (busy ? " disabled" : "") +
        ">" +
        '<span class="booking-slot-ast">' +
        slot.label +
        (busy ? " · Booked" : "") +
        "</span>" +
        '<span class="booking-slot-local">' +
        formatLocalRange(state.selectedDate, slot) +
        "</span>" +
        "</button>"
      );
    }).join("");
  }

  function selectedSlotMeta() {
    return SLOTS.find(function (slot) {
      return slot.id === state.selectedSlot;
    });
  }

  function utcStamp(ymd, hour, minute) {
    const instant = slotInstant(ymd, hour, minute);
    return (
      instant.getUTCFullYear() +
      pad(instant.getUTCMonth() + 1) +
      pad(instant.getUTCDate()) +
      "T" +
      pad(instant.getUTCHours()) +
      pad(instant.getUTCMinutes()) +
      "00Z"
    );
  }

  function calendarTemplateUrl(details) {
    const slot = selectedSlotMeta();
    if (!slot || !state.selectedDate) return "";
    const start = utcStamp(state.selectedDate, slot.startHour, slot.startMinute);
    const end = utcStamp(state.selectedDate, slot.endHour, slot.endMinute);
    const text = encodeURIComponent("Appointment with Leo Raj Solay");
    const body = encodeURIComponent(details);
    return (
      "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" +
      text +
      "&dates=" +
      start +
      "/" +
      end +
      "&details=" +
      body
    );
  }

  function bookingSummary(payload) {
    const slot = selectedSlotMeta();
    const dateLabel = formatDateCard(payload.date).full;
    return (
      payload.name +
      " · " +
      payload.email +
      (payload.affiliation ? " · " + payload.affiliation : "") +
      " · " +
      dateLabel +
      " · " +
      (slot ? slot.label : payload.slot)
    );
  }

  function showConfirmation(payload, mode, extraHtml) {
    if (!confirmEl) return;
    const details =
      "Name: " +
      payload.name +
      "\nEmail: " +
      payload.email +
      (payload.affiliation ? "\nAffiliation: " + payload.affiliation : "") +
      "\nAgenda: " +
      payload.agenda;
    const calendarUrl = calendarTemplateUrl(details);
    let note = "";
    if (mode === "preview") {
      note =
        "Your selected Friday or Saturday slot is shown below. You may also write to leoraj.solay@kaust.edu.sa.";
    } else if (mode === "live") {
      note = "The appointment was added to Leo Raj Solay’s Google Calendar, and a calendar invitation was sent to your email.";
    }
    confirmEl.hidden = false;
    confirmEl.innerHTML =
      "<p><strong>Appointment request received</strong></p>" +
      "<p>" +
      bookingSummary(payload) +
      "</p>" +
      "<p>" +
      note +
      "</p>" +
      (calendarUrl
        ? '<p><a class="btn" href="' + calendarUrl + '" target="_blank" rel="noopener noreferrer">Add to Google Calendar</a></p>'
        : "") +
      (extraHtml || "");
  }

  function validateForm() {
    const name = document.getElementById("booking-name").value.trim();
    const email = document.getElementById("booking-email").value.trim();
    const affiliation = document.getElementById("booking-affiliation").value.trim();
    const agenda = agendaInput.value.trim();
    let valid = true;

    if (!name) {
      setError("booking-name-error", "Please enter your full name.");
      valid = false;
    } else {
      setError("booking-name-error", "");
    }

    if (!isValidEmail(email)) {
      setError("booking-email-error", "Please enter a valid email address.");
      valid = false;
    } else {
      setError("booking-email-error", "");
    }

    if (agenda.length < AGENDA_MIN) {
      setError(
        "booking-agenda-error",
        "Please describe the discussion topic and agenda in at least 25 characters."
      );
      valid = false;
    } else {
      setError("booking-agenda-error", "");
    }

    if (!state.selectedDate || !state.selectedSlot) {
      setError("booking-slot-error", "Please select an eligible Friday or Saturday and one of the two AST slots.");
      valid = false;
    } else if (state.busy.has(busyKey(state.selectedDate, state.selectedSlot))) {
      setError("booking-slot-error", "That slot is already booked. Please choose another time.");
      valid = false;
    } else {
      setError("booking-slot-error", "");
    }

    return valid
      ? {
          name: name,
          email: email,
          affiliation: affiliation,
          agenda: agenda,
          date: state.selectedDate,
          slot: state.selectedSlot,
        }
      : null;
  }

  function renderScheduleLink() {
    const url = String(config.googleAppointmentScheduleUrl || "").trim();
    if (!scheduleEl || !url) return;
    scheduleEl.hidden = false;
    scheduleEl.innerHTML =
      '<p class="booking-note">A Google Calendar appointment schedule is also available.</p>' +
      '<p><a class="btn" href="' +
      url.replace(/"/g, "") +
      '" target="_blank" rel="noopener noreferrer">Open appointment schedule</a></p>' +
      '<iframe title="Google Calendar appointment schedule" src="' +
      url.replace(/"/g, "") +
      '" loading="lazy"></iframe>';
  }

  function loadBusySlots() {
    const url = String(config.appsScriptUrl || "").trim();
    if (!url) {
      if (syncNote) {
        syncNote.textContent = "";
        syncNote.hidden = true;
      }
      return;
    }

    if (syncNote) syncNote.textContent = "Checking Leo’s Google Calendar for booked Friday and Saturday slots…";
    fetch(url, { method: "GET" })
      .then(function (response) {
        if (!response.ok) throw new Error("Calendar lookup failed");
        return response.json();
      })
      .then(function (data) {
        const busy = Array.isArray(data && data.busy) ? data.busy : [];
        state.busy = new Set(
          busy
            .filter(function (item) {
              return item && item.date && item.slot;
            })
            .map(function (item) {
              return busyKey(item.date, item.slot);
            })
        );
        if (syncNote) syncNote.textContent = "Booked slots are grayed out from Leo’s live Google Calendar.";
        renderSlots();
      })
      .catch(function () {
        if (syncNote) {
          syncNote.textContent =
            "Live calendar availability could not be loaded. Please try again, or write to leoraj.solay@kaust.edu.sa.";
        }
      });
  }

  datesEl.addEventListener("click", function (event) {
    const button = event.target.closest(".booking-date");
    if (!button) return;
    state.selectedDate = button.dataset.date || "";
    state.selectedSlot = "";
    setError("booking-slot-error", "");
    renderDates();
    renderSlots();
  });

  slotsEl.addEventListener("click", function (event) {
    const button = event.target.closest(".booking-slot");
    if (!button || button.disabled) return;
    state.selectedSlot = button.dataset.slot || "";
    setError("booking-slot-error", "");
    renderSlots();
  });

  if (agendaInput) {
    agendaInput.addEventListener("input", updateAgendaHelp);
    updateAgendaHelp();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (state.submitting) return;
    const payload = validateForm();
    if (!payload) {
      setStatus("Please correct the highlighted fields before requesting an appointment.", "error");
      if (confirmEl) confirmEl.hidden = true;
      return;
    }

    const liveUrl = String(config.appsScriptUrl || "").trim();
    if (!liveUrl) {
      setStatus("Appointment request received.", "success");
      showConfirmation(payload, "preview");
      return;
    }

    state.submitting = true;
    if (submitBtn) submitBtn.disabled = true;
    setStatus("Sending the appointment request to Google Calendar…", "");
    if (confirmEl) confirmEl.hidden = true;

    fetch(liveUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    })
      .then(function (response) {
        if (!response.ok) throw new Error("Booking request failed");
        return response.json();
      })
      .then(function (data) {
        if (!data || !data.ok) {
          throw new Error((data && data.error) || "The appointment could not be booked.");
        }
        state.busy.add(busyKey(payload.date, payload.slot));
        renderSlots();
        setStatus("Appointment confirmed.", "success");
        showConfirmation(payload, "live");
      })
      .catch(function (error) {
        setStatus(error.message || "The appointment could not be booked. Please try again.", "error");
      })
      .finally(function () {
        state.submitting = false;
        if (submitBtn) submitBtn.disabled = false;
      });
  });

  state.dates = eligibleDates();
  renderDates();
  renderSlots();
  renderScheduleLink();
  loadBusySlots();
})();
