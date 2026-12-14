document.addEventListener("DOMContentLoaded", () => {
  const bookingForm = document.getElementById("bookingForm");
  const bookingList = document.getElementById("bookingList");
  const formMessage = document.getElementById("formMessage");
  const clearBookingsButton = document.getElementById("clearBookings");
  const planSelect = document.getElementById("plan");
  const dateInput = document.getElementById("date");
  const menuToggle = document.getElementById("menuToggle");
  const navigation = document.getElementById("navigation");
  const STORAGE_KEY = "forgeFitnessBookings";

  // Use local calendar date, avoiding UTC date shifts.
  function getLocalDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  dateInput.min = getLocalDateString();

  function getBookings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  function saveBookings(bookings) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
      return true;
    } catch {
      showMessage("Could not save your booking in this browser. Check your storage settings.", true);
      return false;
    }
  }

  function addTextElement(parent, tag, text, className = "") {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    parent.appendChild(element);
    return element;
  }

  function renderBookings() {
    const bookings = getBookings();
    bookingList.replaceChildren();

    if (bookings.length === 0) {
      addTextElement(bookingList, "p", "You haven't booked any sessions yet.", "empty-message");
      return;
    }

    bookings.forEach((booking) => {
      const item = document.createElement("article");
      item.className = "booking-item";
      const details = document.createElement("div");

      addTextElement(details, "h3", booking.service || "Training session");
      addTextElement(details, "p", `Name: ${booking.name || ""}`);
      addTextElement(details, "p", `Date: ${booking.date || ""} at ${booking.time || ""}`);
      addTextElement(details, "p", `Membership: ${booking.plan || "Not selected"}`);

      const status = addTextElement(item, "span", "SAVED ON THIS DEVICE", "booking-status");
      item.insertBefore(details, status);
      bookingList.appendChild(item);
    });
  }

  function showMessage(message, isError = false) {
    formMessage.textContent = message;
    formMessage.classList.toggle("error", isError);
  }

  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!bookingForm.reportValidity()) return;

    const formData = new FormData(bookingForm);
    const booking = {
      id: Date.now(),
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      service: String(formData.get("service") || ""),
      plan: String(formData.get("plan") || ""),
      date: String(formData.get("date") || ""),
      time: String(formData.get("time") || ""),
      goals: String(formData.get("goals") || "").trim()
    };

    if (booking.date < getLocalDateString()) {
      showMessage("Please select today or a future date.", true);
      return;
    }

    const bookings = getBookings();
    bookings.push(booking);

    if (!saveBookings(bookings)) return;

    renderBookings();
    bookingForm.reset();
    dateInput.min = getLocalDateString();
    showMessage("Booking saved on this device. Please contact the studio to confirm availability.");

    document.getElementById("dashboard").scrollIntoView({ behavior: "smooth" });
  });

  document.querySelectorAll(".select-plan").forEach((button) => {
    button.addEventListener("click", () => {
      planSelect.value = button.dataset.plan;
      document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
    });
  });

  clearBookingsButton.addEventListener("click", () => {
    if (getBookings().length === 0) return;

    if (window.confirm("Are you sure you want to delete all your saved bookings?")) {
      try {
        localStorage.removeItem(STORAGE_KEY);
        renderBookings();
        showMessage("Saved bookings cleared.");
      } catch {
        showMessage("Unable to clear saved bookings in this browser.", true);
      }
    }
  });

  menuToggle.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("active");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  renderBookings();
});
