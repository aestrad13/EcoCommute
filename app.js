const screens = [
  { id: "welcome", label: "Welcome / Onboarding" },
  { id: "signup", label: "Sign Up / Verification" },
  { id: "search", label: "Search Ride" },
  { id: "rides", label: "Available Rides" },
  { id: "details", label: "Ride Details" },
  { id: "confirmation", label: "Request Confirmation" },
  { id: "trips", label: "My Trips" },
  { id: "progress", label: "Trip In Progress" },
  { id: "rating", label: "Rate Your Ride" },
  { id: "impact", label: "Impact Dashboard" },
];

const rideCatalog = [
  {
    id: "ride-carlos",
    driver: "Carlos M.",
    initials: "CM",
    rating: 4.9,
    reviews: 52,
    car: "Toyota Corolla",
    plate: "ABC-123-A",
    from: "Campus",
    fromDetail: "Campus Main Entrance",
    to: "Downtown",
    toDetail: "Downtown Square",
    time: "7:30 AM",
    durationMinutes: 20,
    seats: 3,
    price: 25,
    status: "confirmed",
  },
  {
    id: "ride-ana",
    driver: "Ana R.",
    initials: "AR",
    rating: 4.8,
    reviews: 38,
    car: "Nissan Versa",
    plate: "LRM-420-B",
    from: "Campus",
    fromDetail: "Engineering Building",
    to: "North Zone",
    toDetail: "North Zone Offices",
    time: "8:00 AM",
    durationMinutes: 28,
    seats: 2,
    price: 30,
    status: "pending",
  },
  {
    id: "ride-diego",
    driver: "Diego S.",
    initials: "DS",
    rating: 4.7,
    reviews: 24,
    car: "Kia Rio",
    plate: "TRP-909-C",
    from: "Campus",
    fromDetail: "Library Entrance",
    to: "Tech Park",
    toDetail: "Tech Park Tower A",
    time: "8:15 AM",
    durationMinutes: 24,
    seats: 3,
    price: 25,
    status: "confirmed",
  },
];

const rideSortOptions = [
  { id: "best", label: "Best Match" },
  { id: "price", label: "Lowest Price" },
  { id: "rating", label: "Top Rated" },
  { id: "duration", label: "Shortest Trip" },
];

const defaultState = {
  currentScreen: "welcome",
  activeTab: "home",
  selectedRideId: rideCatalog[0].id,
  search: {
    from: "My Location",
    to: "Where are you going?",
    date: "May 20, 2024",
    time: "7:00 AM",
  },
  rideSort: "best",
  tripsFilter: "upcoming",
  rating: 5,
  highlights: ["Punctuality"],
  comment: "",
  requestAdded: false,
};

const state = structuredClone(defaultState);
const screenRoot = document.getElementById("screen-root");
const flowRoot = document.getElementById("flow-steps");
const toast = document.getElementById("toast");

let toastTimer = null;

function selectedRide() {
  return rideCatalog.find((ride) => ride.id === state.selectedRideId) ?? rideCatalog[0];
}

function sortLabel(sortId) {
  return rideSortOptions.find((option) => option.id === sortId)?.label ?? "Best Match";
}

function rideArrivalTime(ride) {
  const [rawHour, rawMinute] = ride.time.split(" ");
  const [hourPart, minutePart] = rawHour.split(":").map(Number);
  const isPm = rawMinute === "PM";
  const baseDate = new Date(2024, 4, 20, isPm && hourPart !== 12 ? hourPart + 12 : hourPart === 12 && !isPm ? 0 : hourPart, minutePart);
  baseDate.setMinutes(baseDate.getMinutes() + ride.durationMinutes);

  return baseDate.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function sortedRides() {
  const rides = [...rideCatalog];

  switch (state.rideSort) {
    case "price":
      return rides.sort((left, right) => left.price - right.price || right.rating - left.rating);
    case "rating":
      return rides.sort((left, right) => right.rating - left.rating || left.price - right.price);
    case "duration":
      return rides.sort((left, right) => left.durationMinutes - right.durationMinutes || left.price - right.price);
    default:
      return rides;
  }
}

function currentTrips() {
  const requestedRide = selectedRide();
  const dynamicTrip = {
    id: "trip-requested",
    driver: requestedRide.driver,
    initials: requestedRide.initials,
    rating: requestedRide.rating,
    from: requestedRide.from,
    to: requestedRide.to,
    time: requestedRide.time,
    status: "confirmed",
  };

  const baseTrips = [
    dynamicTrip,
    {
      id: "trip-ana",
      driver: "Ana R.",
      initials: "AR",
      rating: 4.8,
      from: "Campus",
      to: "North Zone",
      time: "8:00 AM",
      status: "pending",
    },
    {
      id: "trip-diego",
      driver: "Diego S.",
      initials: "DS",
      rating: 4.7,
      from: "Campus",
      to: "Tech Park",
      time: "8:15 AM",
      status: "confirmed",
    },
  ];

  if (state.tripsFilter === "past") {
    return [
      {
        id: "trip-past",
        driver: "Maria L.",
        initials: "ML",
        rating: 5.0,
        from: "Campus",
        to: "Historic Center",
        time: "May 14",
        status: "completed",
      },
    ];
  }

  return baseTrips;
}

function icon(name) {
  const icons = {
    back: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5L8 12l7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    menu: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    bell: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9a6 6 0 1112 0v5l2 2H4l2-2V9zM10 19a2 2 0 004 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    filter: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7h12M9 12h6M10.5 17h3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    share: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 8a3 3 0 10-2.9-3.8L8.7 6.8a3 3 0 100 10.4l4.4 2.6A3 3 0 1014 18l-4.4-2.6a3 3 0 000-2.8L14 10a3 3 0 002 .8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    home: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-6 8 6v8a1 1 0 01-1 1h-4v-5H9v5H5a1 1 0 01-1-1v-8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
    car: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 14l1.4-4.1A2 2 0 018.3 8h7.4a2 2 0 011.9 1.4L19 14v4h-2v-2H7v2H5v-4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="8" cy="15.5" r="1.3" fill="currentColor"/><circle cx="16" cy="15.5" r="1.3" fill="currentColor"/></svg>`,
    trips: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14M5 12h14M5 18h10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    message: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14a1 1 0 011 1v8a1 1 0 01-1 1H9l-4 3v-3H5a1 1 0 01-1-1V7a1 1 0 011-1z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
    profile: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 100-8 4 4 0 000 8zm-7 8a7 7 0 0114 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    location: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s6-4.8 6-11a6 6 0 10-12 0c0 6.2 6 11 6 11z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="10" r="2.2" fill="currentColor"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v3M17 4v3M4 9h16M6 6h12a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v4l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    star: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.8l2.2 4.5 5 .7-3.6 3.5.8 5-4.4-2.3-4.4 2.3.8-5L4.8 10l5-.7L12 4.8z" fill="currentColor"/></svg>`,
    seat: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 12V7a2 2 0 114 0v5m-4 0h7a3 3 0 013 3v2H4v-2a3 3 0 013-3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    money: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="6" width="16" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2.3" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,
    call: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 4h3L12 7l-2 2c1.4 2.8 3.2 4.6 6 6l2-2 3 1.5v3c0 1.1-.9 2-2 2C10.8 19.5 4.5 13.2 4.5 5a1 1 0 011-1z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 5-3.3 8.5-7 10-3.7-1.5-7-5-7-10V6l7-3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
    spark: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3zm7 13l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16zM5 15l.9 2.1L8 18l-2.1.9L5 21l-.9-2.1L2 18l2.1-.9L5 15z" fill="currentColor"/></svg>`,
    arrowRight: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };

  return `<span class="icon">${icons[name] ?? ""}</span>`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2200);
}

function setScreen(screenId, options = {}) {
  state.currentScreen = screenId;
  if (options.activeTab) {
    state.activeTab = options.activeTab;
  }
  render();
}

function handleBack() {
  const fallback = {
    signup: "welcome",
    search: "signup",
    rides: "search",
    details: "rides",
    confirmation: "details",
    trips: "confirmation",
    progress: "trips",
    rating: "progress",
    impact: "rating",
  };

  setScreen(fallback[state.currentScreen] ?? "welcome");
}

function bottomNav(active) {
  const tabs = [
    { id: "home", label: "Home", icon: "home", screen: "search" },
    { id: "rides", label: "Rides", icon: "car", screen: "rides" },
    { id: "trips", label: "My Trips", icon: "trips", screen: "trips" },
    { id: "messages", label: "Messages", icon: "message", screen: null },
    { id: "profile", label: "Profile", icon: "profile", screen: "impact" },
  ];

  return `
    <nav class="bottom-nav" aria-label="Bottom navigation">
      ${tabs
        .map(
          (tab) => `
            <button
              class="nav-tab ${active === tab.id ? "active" : ""}"
              data-action="tab"
              data-tab="${tab.id}"
              ${tab.screen ? `data-screen="${tab.screen}"` : ""}
            >
              ${icon(tab.icon)}
              <span>${tab.label}</span>
            </button>
          `,
        )
        .join("")}
    </nav>
  `;
}

function sectionHeader(title, subtitle = "") {
  return `
    <div class="section-header">
      <h2 class="screen-title">${title}</h2>
      ${subtitle ? `<p class="screen-subtitle">${subtitle}</p>` : ""}
    </div>
  `;
}

function rideCard(ride) {
  return `
    <article class="ride-card" data-action="select-ride" data-ride-id="${ride.id}">
      <div class="ride-card-top">
        <div class="driver-row">
          <div class="avatar">${ride.initials}</div>
          <div>
            <div class="meta-name">${ride.driver}</div>
            <div class="rating-line">${icon("star")} ${ride.rating} (${ride.reviews})</div>
          </div>
        </div>
        <div class="price">$${ride.price} MXN</div>
      </div>
      <div class="route-line">
        <span class="route-dot"></span>
        <span>${ride.from}</span>
        <span aria-hidden="true">→</span>
        <span>${ride.to}</span>
      </div>
      <div class="summary-row">
        <span class="tiny-copy">${ride.time}</span>
        <span class="tiny-copy">${ride.durationMinutes} min</span>
      </div>
      <div class="summary-row">
        <span class="tiny-copy">${ride.seats} seats available</span>
        <span class="mini-pill">${sortLabel(state.rideSort) === "Best Match" ? "Suggested" : sortLabel(state.rideSort)}</span>
      </div>
    </article>
  `;
}

function tripCard(trip) {
  const statusClass = trip.status === "pending" ? "pending" : "confirmed";
  const label = trip.status === "pending" ? "Pending" : trip.status === "completed" ? "Completed" : "Confirmed";
  return `
    <article class="trip-card" data-action="${trip.status === "completed" ? "noop" : "open-trip"}" data-trip-id="${trip.id}">
      <div class="trip-card-top">
        <div class="driver-row">
          <div class="avatar">${trip.initials}</div>
          <div>
            <div class="meta-name">${trip.driver}</div>
            <div class="rating-line">${icon("star")} ${trip.rating}</div>
          </div>
        </div>
        <div class="tiny-copy">${trip.time}</div>
      </div>
      <div class="route-line">
        <span class="route-dot"></span>
        <span>${trip.from}</span>
        <span aria-hidden="true">→</span>
        <span>${trip.to}</span>
      </div>
      <div class="summary-row">
        <span class="tiny-copy">Upcoming trip</span>
        <span class="status-pill ${statusClass}">${label}</span>
      </div>
    </article>
  `;
}

function renderWelcome() {
  return `
    <section class="screen hero-screen">
      <div>
        <div class="logo-lockup">
          <div class="logo-glyph">
            <span class="logo-tree"></span>
            <span class="logo-bars"></span>
          </div>
          <div class="brand-name">Eco<span>Commute</span></div>
        </div>
        <h2 class="screen-title" style="margin-top: 26px;">Share rides.<br /><strong style="color: var(--green-700);">Save money.</strong><br /><strong style="color: var(--blue-500);">Reduce emissions.</strong></h2>
        <p class="hero-copy">
          Connect with verified students and employees traveling your route.
        </p>
      </div>

      <div>
        <div class="hero-illustration">
          <div class="city-skyline"></div>
          <div class="wind-turbines"></div>
          <div class="car-scene"></div>
        </div>
        <div class="button-stack">
          <button class="button" data-action="goto" data-screen="signup">Get Started</button>
          <button class="ghost-button" data-action="goto" data-screen="signup">Log In</button>
        </div>
      </div>
    </section>
  `;
}

function renderSignup() {
  return `
    <section class="screen">
      <div class="top-nav center-title">
        <button class="nav-action" data-action="back" aria-label="Go back">${icon("back")}</button>
        <h2 class="screen-title" style="font-size: 1.5rem;">Create your account</h2>
      </div>
      <p class="screen-subtitle centered-copy">
        Use your university or company email to join EcoCommute.
      </p>
      <div class="illustration-badge">
        <div class="shield-badge"></div>
      </div>

      <div class="form-section">
        <div class="input-field">
          ${icon("message")}
          <input type="email" id="signup-email" value="name@university.edu" aria-label="Email address" />
        </div>
        <button class="button" data-action="goto" data-screen="search">Verify Email</button>
      </div>

      <div class="helper-divider">or</div>

      <div class="form-section">
        <button class="social-button" data-action="goto" data-screen="search">Continue with Google</button>
        <button class="social-button" data-action="goto" data-screen="search">Continue with Apple</button>
      </div>

      <p class="legal-copy" style="margin-top: auto; padding-top: 18px;">
        By continuing, you agree to our <strong>Terms of Service</strong> and
        <strong>Privacy Policy</strong>.
      </p>
    </section>
  `;
}

function renderSearch() {
  return `
    <section class="screen">
      <div class="top-nav">
        <button class="nav-action" data-action="toast" data-message="Menu is not interactive in this prototype." aria-label="Open menu">${icon("menu")}</button>
        <button class="nav-action" data-action="toast" data-message="Notifications are mocked for the demo." aria-label="Open notifications">${icon("bell")}</button>
      </div>
      ${sectionHeader("Find a ride", "Find people traveling your route.")}
      <div class="landscape-card"></div>
      <div class="form-section" style="margin-top: 0;">
        <div class="input-group">
          <label class="input-label" for="from-input">From</label>
          <div class="input-field">
            ${icon("location")}
            <input id="from-input" type="text" value="${state.search.from}" data-field="from" />
          </div>
        </div>
        <div class="input-group">
          <label class="input-label" for="to-input">To</label>
          <div class="input-field">
            ${icon("location")}
            <input id="to-input" type="text" value="${state.search.to}" data-field="to" />
          </div>
        </div>
        <div class="input-group">
          <label class="input-label" for="date-input">Date</label>
          <div class="input-field">
            ${icon("calendar")}
            <input id="date-input" type="text" value="${state.search.date}" data-field="date" />
          </div>
        </div>
        <div class="input-group">
          <label class="input-label" for="time-input">Time</label>
          <div class="input-field">
            ${icon("clock")}
            <input id="time-input" type="text" value="${state.search.time}" data-field="time" />
          </div>
        </div>
      </div>

      <div class="empty-space"></div>
      <button class="button" data-action="goto" data-screen="rides" data-tab="rides">Search Rides</button>
    </section>
  `;
}

function renderRides() {
  const rides = sortedRides();
  return `
    <section class="screen">
      <div class="top-nav center-title">
        <button class="nav-action" data-action="back" aria-label="Go back">${icon("back")}</button>
        <div>
          <h2 class="screen-title" style="font-size: 1.45rem; text-align: center;">Available Rides</h2>
          <p class="tiny-copy" style="margin: 4px 0 0; text-align: center;">${state.search.date} · ${state.search.time}</p>
        </div>
        <button class="nav-action" data-action="toast" data-message="Use the sort options below to reorder the ride list." aria-label="Open filters">${icon("filter")}</button>
      </div>

      <div class="sort-panel">
        <div class="summary-row">
          <div>
            <div class="sort-label">Sort by</div>
            <div class="tiny-copy">Try price, rating, or shortest route.</div>
          </div>
          <div class="mini-pill">${sortLabel(state.rideSort)}</div>
        </div>
        <div class="sort-chip-row" role="tablist" aria-label="Sort rides">
          ${rideSortOptions
            .map(
              (option) => `
                <button class="sort-chip ${state.rideSort === option.id ? "active" : ""}" data-action="sort-rides" data-sort="${option.id}">
                  ${option.label}
                </button>
              `,
            )
            .join("")}
        </div>
      </div>

      <p class="screen-subtitle" style="margin-bottom: 16px;">We found ${rides.length} rides for you.</p>
      <div class="ride-list">
        ${rides.map(rideCard).join("")}
      </div>
      ${bottomNav("rides")}
    </section>
  `;
}

function renderDetails() {
  const ride = selectedRide();
  return `
    <section class="screen">
      <div class="top-nav center-title">
        <button class="nav-action" data-action="back" aria-label="Go back">${icon("back")}</button>
        <h2 class="screen-title" style="font-size: 1.45rem;">Ride Details</h2>
        <button class="nav-action" data-action="toast" data-message="Sharing is not wired up in this prototype." aria-label="Share ride">${icon("share")}</button>
      </div>

      <div class="summary-card" style="margin-top: 12px;">
        <div class="driver-row">
          <div class="avatar large">${ride.initials}</div>
          <div>
            <div class="meta-name">${ride.driver}</div>
            <div class="rating-line">${icon("star")} ${ride.rating} (${ride.reviews})</div>
            <div class="meta-subline">${ride.car} · ${ride.plate}</div>
          </div>
        </div>

        <div class="timeline">
          <div class="timeline-item">
            <div class="tiny-copy">${ride.time}</div>
            <div style="margin-top: 6px; font-weight: 600;">${ride.fromDetail}</div>
          </div>
          <div class="timeline-item">
            <div class="tiny-copy">${rideArrivalTime(ride)}</div>
            <div style="margin-top: 6px; font-weight: 600;">${ride.toDetail}</div>
          </div>
        </div>

        <div class="detail-stack">
          <div class="icon-line">${icon("seat")} <span>${ride.seats} seats available</span></div>
          <div class="icon-line">${icon("money")} <span>$${ride.price} MXN per seat</span></div>
          <div class="icon-line">${icon("clock")} <span>${ride.durationMinutes} min trip duration</span></div>
          <div class="icon-line">${icon("message")} <span>Cash or in-app payment</span></div>
        </div>
      </div>

      <div style="margin-top: auto; padding-top: 18px;">
        <button class="button" data-action="request-ride">Request Ride</button>
      </div>
    </section>
  `;
}

function renderConfirmation() {
  const ride = selectedRide();
  return `
    <section class="screen">
      <div class="top-nav">
        <button class="nav-action" data-action="back" aria-label="Go back">${icon("back")}</button>
      </div>

      <div class="confirmation-mark"></div>
      <div class="centered-copy">
        <h2 class="screen-title" style="font-size: 1.55rem;">Your request has been sent!</h2>
        <p class="screen-subtitle">You will be notified when ${ride.driver} accepts your request.</p>
      </div>

      <div class="summary-card" style="margin-top: 22px;">
        <div class="trip-card-top">
          <div class="driver-row">
            <div class="avatar">${ride.initials}</div>
            <div>
              <div class="meta-name">${ride.driver}</div>
              <div class="rating-line">${icon("star")} ${ride.rating}</div>
            </div>
          </div>
          <div class="tiny-copy">${state.search.date}<br />${ride.time}</div>
        </div>
        <div class="timeline" style="margin-bottom: 0;">
          <div class="timeline-item"><div style="font-weight: 600;">${ride.fromDetail}</div></div>
          <div class="timeline-item"><div style="font-weight: 600;">${ride.toDetail}</div></div>
        </div>
        <div class="summary-row">
          <span class="tiny-copy">Prototype shortcut</span>
          <span class="price">$${ride.price} MXN</span>
        </div>
      </div>

      <div style="margin-top: auto; padding-top: 18px;">
        <button class="button" data-action="goto" data-screen="trips" data-tab="trips">View My Trips</button>
      </div>
    </section>
  `;
}

function renderTrips() {
  return `
    <section class="screen">
      ${sectionHeader("My Trips")}
      <div class="segmented-control" role="tablist" aria-label="Trip filter">
        <button class="tab-chip ${state.tripsFilter === "upcoming" ? "active" : ""}" data-action="trip-filter" data-filter="upcoming">Upcoming</button>
        <button class="tab-chip ${state.tripsFilter === "past" ? "active" : ""}" data-action="trip-filter" data-filter="past">Past</button>
      </div>

      <div class="trip-list">
        ${currentTrips().map(tripCard).join("")}
      </div>

      ${bottomNav("trips")}
    </section>
  `;
}

function renderProgress() {
  const ride = selectedRide();
  return `
    <section class="screen">
      <div class="top-nav center-title">
        <button class="nav-action" data-action="back" aria-label="Go back">${icon("back")}</button>
        <h2 class="screen-title" style="font-size: 1.45rem;">Trip in Progress</h2>
        <button class="nav-action" data-action="toast" data-message="Safety tools are visual only in this prototype." aria-label="Open safety tools">${icon("shield")}</button>
      </div>

      <div class="summary-card" style="margin-top: 14px;">
        <div class="summary-row">
          <div class="driver-row">
            <div class="avatar">${ride.initials}</div>
            <div>
              <div class="meta-name">${ride.driver}</div>
              <div class="rating-line">${icon("star")} ${ride.rating}</div>
            </div>
          </div>
          <div class="floating-actions">
            <button class="circle-button" data-action="toast" data-message="Calling is not connected in the prototype." aria-label="Call driver">${icon("call")}</button>
            <button class="circle-button" data-action="toast" data-message="Chat is not connected in the prototype." aria-label="Message driver">${icon("message")}</button>
          </div>
        </div>
        <div class="meta-subline">${ride.car} · ${ride.plate}</div>
        <div class="summary-row" style="margin-top: 6px;">
          <div>
            <div class="tiny-copy">Pickup in</div>
            <div style="font-weight: 800; font-size: 1.25rem;">3 min</div>
          </div>
          <div style="text-align: right;">
            <div class="tiny-copy">Arriving at</div>
            <div style="font-weight: 800; font-size: 1.25rem;">${ride.time}</div>
          </div>
        </div>
      </div>

      <div class="trip-map" style="margin-top: 14px;">
        <div class="route-path">
          <svg viewBox="0 0 320 240" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M56 182C88 164 126 172 146 150C168 126 190 102 220 104C252 106 260 82 284 60" stroke="#0E6B42" stroke-width="8" stroke-linecap="round" stroke-dasharray="10 14"/>
          </svg>
        </div>
        <span class="map-pin start"></span>
        <span class="map-pin end"></span>
        <span class="map-pin user"></span>
      </div>

      <div class="summary-card" style="margin-top: 14px;">
        <div class="timeline" style="margin: 6px 0 0;">
          <div class="timeline-item">
            <div style="font-weight: 700;">${ride.fromDetail}</div>
            <div class="tiny-copy">Pickup Point</div>
          </div>
          <div class="timeline-item">
            <div style="font-weight: 700;">${ride.toDetail}</div>
            <div class="tiny-copy">Drop-off Point</div>
          </div>
        </div>
      </div>

      <div style="margin-top: auto; padding-top: 18px;">
        <button class="button secondary" data-action="goto" data-screen="rating">Mark Trip Complete</button>
      </div>
    </section>
  `;
}

function renderRating() {
  const ride = selectedRide();
  const chips = ["Punctuality", "Driving", "Communication", "Car Cleanliness", "Safety"];
  return `
    <section class="screen">
      <div class="top-nav center-title">
        <button class="nav-action" data-action="back" aria-label="Go back">${icon("back")}</button>
        <h2 class="screen-title" style="font-size: 1.45rem;">Rate your ride</h2>
      </div>

      <div class="summary-card" style="margin-top: 14px;">
        <div class="driver-row">
          <div class="avatar">${ride.initials}</div>
          <div>
            <div class="meta-name">${ride.driver}</div>
            <div class="meta-subline">${state.search.date}</div>
          </div>
        </div>

        <div style="margin-top: 16px;">
          <div style="font-weight: 700;">How was your ride?</div>
          <div class="stars" role="radiogroup" aria-label="Rate your ride">
            ${[1, 2, 3, 4, 5]
              .map(
                (value) => `
                  <button
                    class="star ${value <= state.rating ? "active" : ""}"
                    data-action="rate"
                    data-value="${value}"
                    aria-label="Rate ${value} star${value > 1 ? "s" : ""}"
                  >
                    ${icon("star")}
                  </button>
                `,
              )
              .join("")}
          </div>
        </div>

        <div style="font-weight: 700; margin-top: 4px;">What did you like most?</div>
        <div class="chip-grid">
          ${chips
            .map(
              (chip) => `
                <button class="option-chip ${state.highlights.includes(chip) ? "selected" : ""}" data-action="toggle-chip" data-chip="${chip}">
                  ${chip}
                </button>
              `,
            )
            .join("")}
        </div>

        <div class="comment-box">
          <textarea data-action="comment" id="comment-box" placeholder="Add a comment (optional)">${state.comment}</textarea>
        </div>
      </div>

      <div style="margin-top: auto; padding-top: 18px;">
        <button class="button" data-action="submit-rating">Submit Rating</button>
      </div>
    </section>
  `;
}

function renderImpact() {
  return `
    <section class="screen">
      <div class="top-nav">
        <button class="nav-action" data-action="toast" data-message="Sustainability badge unlocked in concept only." aria-label="Open sustainability badge">${icon("spark")}</button>
        <div></div>
      </div>
      ${sectionHeader("My Impact", "Your rides make a difference!")}
      <div class="impact-banner">
        <div class="wind-turbines"></div>
      </div>

      <div class="stats-grid">
        <article class="impact-stat">
          <div class="tiny-copy">Trips Shared</div>
          <div class="impact-value">12</div>
        </article>
        <article class="impact-stat">
          <div class="tiny-copy">Money Saved</div>
          <div class="impact-value">$450 <span style="font-size: 0.95rem;">MXN</span></div>
        </article>
        <article class="impact-stat">
          <div class="tiny-copy">CO₂ Reduced</div>
          <div class="impact-value">18 <span style="font-size: 0.95rem;">kg</span></div>
        </article>
        <article class="impact-stat">
          <div class="tiny-copy">Trees Equivalent</div>
          <div class="impact-value">1.2</div>
        </article>
      </div>

      <p class="screen-subtitle centered-copy" style="margin-top: 20px;">
        Thank you for commuting sustainably!
      </p>

      ${bottomNav("profile")}
    </section>
  `;
}

function renderScreen() {
  switch (state.currentScreen) {
    case "welcome":
      return renderWelcome();
    case "signup":
      return renderSignup();
    case "search":
      return renderSearch();
    case "rides":
      return renderRides();
    case "details":
      return renderDetails();
    case "confirmation":
      return renderConfirmation();
    case "trips":
      return renderTrips();
    case "progress":
      return renderProgress();
    case "rating":
      return renderRating();
    case "impact":
      return renderImpact();
    default:
      return renderWelcome();
  }
}

function renderFlow() {
  flowRoot.innerHTML = screens
    .map(
      (screen, index) => `
        <button class="flow-step ${state.currentScreen === screen.id ? "active" : ""}" data-action="goto" data-screen="${screen.id}">
          <span class="flow-step-index">${index + 1}</span>
          <span class="flow-step-text">${screen.label}</span>
        </button>
      `,
    )
    .join("");
}

function render() {
  screenRoot.innerHTML = renderScreen();
  renderFlow();
}

document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-action]");
  if (!trigger) {
    return;
  }

  const { action } = trigger.dataset;

  if (action === "goto") {
    const { screen, tab } = trigger.dataset;
    setScreen(screen, { activeTab: tab });
    return;
  }

  if (action === "back") {
    handleBack();
    return;
  }

  if (action === "select-ride") {
    state.selectedRideId = trigger.dataset.rideId;
    setScreen("details");
    return;
  }

  if (action === "request-ride") {
    state.requestAdded = true;
    setScreen("confirmation");
    return;
  }

  if (action === "trip-filter") {
    state.tripsFilter = trigger.dataset.filter;
    render();
    return;
  }

  if (action === "sort-rides") {
    state.rideSort = trigger.dataset.sort;
    render();
    return;
  }

  if (action === "open-trip") {
    setScreen("progress");
    return;
  }

  if (action === "rate") {
    state.rating = Number(trigger.dataset.value);
    render();
    return;
  }

  if (action === "toggle-chip") {
    const chip = trigger.dataset.chip;
    if (state.highlights.includes(chip)) {
      state.highlights = state.highlights.filter((value) => value !== chip);
    } else {
      state.highlights = [...state.highlights, chip];
    }
    render();
    return;
  }

  if (action === "submit-rating") {
    setScreen("impact", { activeTab: "profile" });
    showToast("Thanks! Your feedback was recorded for the prototype.");
    return;
  }

  if (action === "toast") {
    showToast(trigger.dataset.message);
    return;
  }

  if (action === "tab") {
    if (trigger.dataset.tab === "messages") {
      showToast("Messages are not included in this prototype yet.");
      return;
    }

    setScreen(trigger.dataset.screen, { activeTab: trigger.dataset.tab });
  }
});

document.addEventListener("input", (event) => {
  const field = event.target.dataset.field;
  if (field) {
    state.search[field] = event.target.value;
  }

  if (event.target.id === "comment-box") {
    state.comment = event.target.value;
  }
});

render();
