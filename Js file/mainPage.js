// Firebase imports
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  getDoc,
  doc,
  updateDoc,
  increment,
  serverTimestamp,
  query,
  orderBy,
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyAX-PrF2rk2RHJZ7xV6pEbH8kcmEJnbfWs",
  authDomain: "the-evento.firebaseapp.com",
  projectId: "the-evento",
  storageBucket: "the-evento.firebasestorage.app",
  messagingSenderId: "888439120654",
  appId: "1:888439120654:web:ff27204e56b68319302d5f",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// DOM Elements
const eventsContainer = document.getElementById("events-container");
const eventForm = document.getElementById("event-form");
const createNewEventBtn = document.getElementById("create_event_btn");
const loginBtn = document.getElementById("login-btn");
const signupBtn = document.getElementById("signup-btn");
const logoutBtn = document.getElementById("logout-btn");
const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const showAllBtn = document.getElementById("show-all-btn");
const authButtons = document.querySelector(".auth-buttons");
const userInfo = document.getElementById("user-info");
const userEmail = document.getElementById("user-email");
const adminOnlyElements = document.querySelectorAll(".admin-only");
const successMessage = document.getElementById("success-message");
const errorMessage = document.getElementById("error-message");

// Global variables
let currentEvent = null;
let showingAllEvents = false;
let events = [];
let currentUser = null;
logoutBtn.style.display = "none";

// Initialize the app
function init() {
  setupEventListeners();
  checkAuthState();
  loadEvents();
}

// Setup event listeners
function setupEventListeners() {
  // Close modals
  const closeModalBtns = document.querySelectorAll(".close-modal");
  closeModalBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const loginModal = document.getElementById("login-modal");
      const signupModal = document.getElementById("signup-modal");
      if (loginModal) loginModal.style.display = "none";
      if (signupModal) signupModal.style.display = "none";
    });
  });

  // Auth forms
  loginBtn.addEventListener("click", (e) => {
    e.preventDefault();
    window.location.href = "./Pages/loginPage.html";
  });
  signupBtn.addEventListener("click", (e) => {
    e.preventDefault();
    window.location.href = "./Pages/signUpPage.html";
  });

  logoutBtn.addEventListener("click", async (e) => {
    e.preventDefault();
    try {
      await signOut(auth);
      console.log("User logged out successfully");
      window.location.href = "./Pages/loginPage.html";
    } catch (error) {
      console.error("Error logging out:", error);
      errorMessage.innerHTML = "Failed to logout: " + error.message;
    }
  });

  // Show all events button
  showAllBtn.addEventListener("click", () => {
    showingAllEvents = !showingAllEvents;
    renderEvents();
  });
}

// Check authentication state
function checkAuthState() {
  onAuthStateChanged(auth, (user) => {
    currentUser = user;
    if (user) {
      // User is signed in
      // console.log("User logged in:", user.uid);
      //   authButtons.style.display = "none";
      signupBtn.style.display = "none";
      loginBtn.style.display = "none";
      logoutBtn.style.display = "block";
      userInfo.style.display = "flex";
      userEmail.textContent = user.email;

      // Show admin-only elements
      adminOnlyElements.forEach((el) => {
        el.style.display = "block";
      });

      showSuccess(`Welcome back, ${user.email}`);
    } else {
      // User is signed out
      authButtons.style.display = "flex";
      userInfo.style.display = "none";

      // Hide admin-only elements
      adminOnlyElements.forEach((el) => {
        el.style.display = "none";
      });
    }
  });
}

// Load my events from Firebase
async function loadEvents() {
  try {
    eventsContainer.innerHTML = '<div class="loading">Loading events...</div>';

    const eventsQuery = query(collection(db, "events"), orderBy("date", "asc"));
    const eventsSnapshot = await getDocs(eventsQuery);

    events = [];
    eventsSnapshot.forEach((doc) => {
      const eventData = doc.data();
      events.push({
        id: doc.id,
        title: eventData.title || "",
        description: eventData.description || "",
        date: eventData.date || "",
        location: eventData.location || "",
        price: eventData.price || 0,
        capacity: eventData.capacity || 0,
        ticketsSold: eventData.ticketsSold || 0,
        // Ensure we include an image URL (fallback to placeholder)
        image:
          eventData.image || "https://via.placeholder.com/300x200?text=Event",
        createdAt: eventData.createdAt || new Date(),
      });
    });

    // If no events exist, add sample events
    if (events.length === 0) {
      await addSampleEvents();
      await loadEvents(); 
    } else {
      renderEvents();
    }
  } catch (error) {
    console.error("Error loading events:", error);
    showError("Failed to load events");
    eventsContainer.innerHTML =
      '<div class="error-message">Failed to load events. Please try again later.</div>';
  }
}

createNewEventBtn.addEventListener("click", () => {
  if (!currentUser) {
    showError("You must be logged in to create events");
    return;
  } else {
    window.location.href = "./Pages/newEventPage.html";
  }
});

// Render events
function renderEvents() {
  eventsContainer.innerHTML = "";

  const eventsToShow = showingAllEvents ? events : events.slice(0, 6);

  if (eventsToShow.length === 0) {
    eventsContainer.innerHTML =
      '<div class="no-events">No events found. Create one!</div>';
    return;
  }

  eventsToShow.forEach((event) => {
    const eventCard = document.createElement("div");
    eventCard.className = "event-card";

    const ticketsRemaining = event.capacity - event.ticketsSold;
    const isLowTickets = ticketsRemaining < event.capacity * 0.2;

    eventCard.innerHTML = `
        <div class="event-image">
          <span>${event.title}</span>
          <img src="${
            event.image || "https://via.placeholder.com/300x200?text=Event"
          }" alt="${event.title}" />
        </div>
        <div class="event-details">
          <h3 class="event-title">${event.title}</h3>
          <div class="event-info">
            <i>📅</i>
            <span>${formatDate(event.date)}</span>
          </div>
          <div class="event-info">
            <i>📍</i>
            <span>${event.location}</span>
          </div>
          <p>${event.description}</p>
          <div class="event-price">$${event.price.toFixed(2)}</div>
          <div class="tickets-remaining ${
            isLowTickets ? "low" : ""
          }">${ticketsRemaining} tickets remaining</div>
          <div class="event-actions">
            <button class="btn view-btn" data-id="${
              event.id
            }">View Event</button>
          </div>
        </div>
      `;

    eventsContainer.appendChild(eventCard);
  });

  // Update show all button text
  showAllBtn.textContent = showingAllEvents
    ? "Show Less Events"
    : "Show All Events";
  showAllBtn.style.display = events.length > 6 ? "block" : "none";

  // Add event listeners to view buttons
  document.querySelectorAll(".view-btn").forEach((button) => {
    button.addEventListener("click", (e) => {
      const eventId = e.target.getAttribute("data-id");
      const eventObj = events.find((ev) => ev.id === eventId);
      if (!eventObj) return;
      // Ensure image field exists
      if (!eventObj.image)
        eventObj.image = "https://via.placeholder.com/600x400?text=Event";
      localStorage.setItem("viewEvent", JSON.stringify(eventObj));
      window.location.href = "./Pages/eventDisplayPage.html";
    });
  });
}

// Format date for display
function formatDate(dateString) {
  if (!dateString) return "Date not set";
  try {
    // If it's a Firestore timestamp
    if (dateString.toDate) {
      const options = { year: "numeric", month: "long", day: "numeric" };
      return dateString.toDate().toLocaleDateString(undefined, options);
    }
    // If it's a string date
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(dateString).toLocaleDateString(undefined, options);
  } catch (e) {
    console.error("Error formatting date:", e);
    return "Invalid date";
  }
}

// Show success message
function showSuccess(message) {
  successMessage.textContent = message;
  successMessage.style.display = "block";
  setTimeout(() => {
    successMessage.style.display = "none";
  }, 5000);
}

// Show error message
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.style.display = "block";
  setTimeout(() => {
    errorMessage.style.display = "none";
  }, 5000);
}

document.addEventListener("DOMContentLoaded", init);



 //  my Carousel 
const carouselTrack = document.querySelector(".carousel-track");
const carouselItems = document.querySelectorAll(".carousel-item");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const carouselDotsContainer = document.getElementById("carouselDots");

let currentIndex = 2; // Start with the middle item (cour3)
const totalItems = carouselItems.length;

// Create dots
for (let i = 0; i < totalItems; i++) {
const dot = document.createElement("div");
dot.className = "carousel-dot" + (i === currentIndex ? " active" : "");
dot.addEventListener("click", () => goToItem(i));
carouselDotsContainer.appendChild(dot);
}

function updateCarousel() {
carouselItems.forEach((item, index) => {
    item.classList.remove("active");
    if (index === currentIndex) {
    item.classList.add("active");
    }
});

// Update active dot
document.querySelectorAll(".carousel-dot").forEach((dot, index) => {
    dot.classList.remove("active");
    if (index === currentIndex) {
    dot.classList.add("active");
    }
});

const activeItem = carouselItems[currentIndex];
const itemWidth = activeItem.offsetWidth;
const gap = 15;
const scrollOffset =
    currentIndex * (itemWidth + gap) -
    carouselTrack.offsetWidth / 2 +
    itemWidth / 2;

carouselTrack.scrollTo({
    left: scrollOffset,
    behavior: "smooth",
});
}

function goToItem(index) {
currentIndex = index;
updateCarousel();
}

function nextItem() {
currentIndex = (currentIndex + 1) % totalItems;
updateCarousel();
}

function prevItem() {
currentIndex = (currentIndex - 1 + totalItems) % totalItems;
updateCarousel();
}

prevBtn.addEventListener("click", prevItem);
nextBtn.addEventListener("click", nextItem);

setInterval(nextItem, 5000);


updateCarousel();





// Hamburger Menu 
const hamburgerBtn = document.getElementById("hamburger-btn");
const navMenu = document.getElementById("nav-menu");

hamburgerBtn.addEventListener("click", () => {
hamburgerBtn.classList.toggle("active");
navMenu.classList.toggle("active");
});

// Close menu when a link is clicked
const navLinks = navMenu.querySelectorAll("a");
navLinks.forEach((link) => {
link.addEventListener("click", () => {
    hamburgerBtn.classList.remove("active");
    navMenu.classList.remove("active");
});
});
