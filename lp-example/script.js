(function () {
  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.querySelector(".site-nav");
  const navLinks = document.querySelectorAll(".site-nav a");

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      navToggle.setAttribute("aria-label", expanded ? "Open navigation menu" : "Close navigation menu");
      siteNav.classList.toggle("is-open", !expanded);
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open navigation menu");
        siteNav.classList.remove("is-open");
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open navigation menu");
        siteNav.classList.remove("is-open");
        navToggle.focus();
      }
    });
  }

  // Light-level filter for plants in stock
  const filterButtons = document.querySelectorAll(".filter-btn");
  const plantItems = document.querySelectorAll(".plant-item");
  const statusEl = document.getElementById("plants-status");

  const filterLabels = {
    all: "on the benches",
    shade: "for low light & shade",
    indirect: "for bright indirect light",
    hardy: "for courtyards & outdoor steps"
  };

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const filter = button.getAttribute("data-filter") || "all";

      filterButtons.forEach(function (btn) {
        const active = btn === button;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      let visibleCount = 0;
      plantItems.forEach(function (item) {
        const light = item.getAttribute("data-light");
        const match = filter === "all" || light === filter;
        item.hidden = !match;
        if (match) visibleCount += 1;
      });

      if (statusEl) {
        const noun = visibleCount === 1 ? "plant" : "plants";
        const suffix = filterLabels[filter] || "on the benches";
        statusEl.textContent = "Showing " + visibleCount + " " + noun + " " + suffix;
      }
    });
  });

  // Workshop reservation request drawer
  const reserveButtons = document.querySelectorAll(".reserve-btn");
  const bookingPanel = document.getElementById("workshop-booking");
  const closeBookingBtn = document.getElementById("close-booking");
  const workshopSelect = document.getElementById("booking-workshop");
  const bookingForm = document.getElementById("booking-form");
  const bookingFeedback = document.getElementById("booking-feedback");
  const nameInput = document.getElementById("booking-name");
  const emailInput = document.getElementById("booking-email");
  const placesSelect = document.getElementById("booking-places");

  reserveButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const chosen = btn.getAttribute("data-workshop");
      if (bookingPanel && workshopSelect) {
        bookingPanel.hidden = false;
        if (chosen) {
          workshopSelect.value = chosen;
        }
        if (bookingFeedback) {
          bookingFeedback.textContent = "";
          bookingFeedback.classList.remove("is-error");
        }
        bookingPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
        if (nameInput) {
          nameInput.focus({ preventScroll: true });
        }
      }
    });
  });

  if (closeBookingBtn && bookingPanel) {
    closeBookingBtn.addEventListener("click", function () {
      bookingPanel.hidden = true;
    });
  }

  if (bookingForm) {
    bookingForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!bookingFeedback) return;

      const name = nameInput ? nameInput.value.trim() : "";
      const email = emailInput ? emailInput.value.trim() : "";
      const places = placesSelect ? placesSelect.value : "1";
      const workshop = workshopSelect ? workshopSelect.value : "";

      if (!name || !email || email.indexOf("@") === -1) {
        bookingFeedback.textContent = "Please enter your name and a valid email address so we can hold your place.";
        bookingFeedback.classList.add("is-error");
        return;
      }

      const seatWord = places === "1" ? "place" : "places";
      bookingFeedback.classList.remove("is-error");
      bookingFeedback.textContent =
        "Bench request noted for " +
        name +
        " (" +
        places +
        " " +
        seatWord +
        " for " +
        workshop +
        "). Pay at the shop on the day.";
      bookingForm.reset();
      if (workshopSelect && workshop) {
        workshopSelect.value = workshop;
      }
    });
  }
})();
