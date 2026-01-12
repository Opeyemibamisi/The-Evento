// Firebase imports
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  doc,
  updateDoc,
  increment,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";
import {
  getAuth,
  onAuthStateChanged,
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

const container = document.getElementById("event-container");
const purchaseModal = document.getElementById("purchase-modal");
const ticketQuantity = document.getElementById("ticket-quantity");
const summaryQuantity = document.getElementById("summary-quantity");
const ticketPrice = document.getElementById("ticket-price");
const totalPrice = document.getElementById("total-price");
const decreaseTicketsBtn = document.getElementById("decrease-tickets");
const increaseTicketsBtn = document.getElementById("increase-tickets");
const confirmPurchaseBtn = document.getElementById("confirm-purchase");
const closeModalBtn = document.getElementById("closeModal");

let currentEvent = null;
let currentUser = null;

onAuthStateChanged(auth, (user) => {
  currentUser = user;
});


function formatDate(dateString) {
  if (!dateString) return "Date not set";
  try {
    if (dateString.toDate) return dateString.toDate().toLocaleDateString();
    return new Date(dateString).toLocaleDateString();
  } catch (e) {
    return "Invalid date";
  }
}

function updatePurchaseSummary(quantity) {
  ticketQuantity.textContent = quantity;
  summaryQuantity.textContent = quantity;
  ticketPrice.textContent = `$${(currentEvent.price || 0).toFixed(2)}`;
  const price = currentEvent.price * quantity;
  totalPrice.textContent = `$${price.toFixed(2)}`;
}

// Countdown
let countdownInterval = null;

function parseEventDate(dateValue) {
  if (!dateValue) return null;
  try {
    if (dateValue.toDate) return dateValue.toDate();
    const d = new Date(dateValue);
    if (isNaN(d)) return null;
    return d;
  } catch (e) {
    return null;
  }
}

function startCountdown(targetDate) {
  const countdownEl = document.getElementById("countdown");
  if (!countdownEl) return;

  function update() {
    const now = new Date();
    const diff = targetDate - now;
    if (diff <= 0) {
      countdownEl.textContent = "Event has started";
      clearInterval(countdownInterval);
      countdownInterval = null;
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    countdownEl.textContent = `${days}d ${hours}h ${minutes}m ${seconds}s`;
  }

  if (countdownInterval) clearInterval(countdownInterval);
  update();
  countdownInterval = setInterval(update, 1000);
}

async function confirmPurchase() {
  if (!currentUser) {
    alert("Please log in to purchase tickets");
    return;
  }

  const quantity = parseInt(ticketQuantity.textContent);
  const totalCost = currentEvent.price * quantity;
  const ticketsRemaining = currentEvent.capacity - currentEvent.ticketsSold;

  // Validate quantity
  if (quantity > ticketsRemaining) {
    alert("Not enough tickets available. Please select a smaller quantity.");
    return;
  }

  try {
    // Update event with new ticket count
    const eventRef = doc(db, "events", currentEvent.id);
    await updateDoc(eventRef, {
      ticketsSold: increment(quantity),
    });

    // Create purchase record in Firestore
    await addDoc(collection(db, "purchases"), {
      eventId: currentEvent.id,
      eventTitle: currentEvent.title,
      userId: currentUser.uid,
      userEmail: currentUser.email,
      quantity: quantity,
      totalPrice: totalCost,
      purchaseDate: serverTimestamp(),
    });

    // Store ticket details in localStorage
    const ticketDetails = {
      eventTitle: currentEvent.title,
      eventDate: currentEvent.date,
      eventLocation: currentEvent.location,
      eventId: currentEvent.id,
      quantity: quantity,
      ticketPrice: currentEvent.price,
      totalPrice: totalCost,
      purchaseDate: new Date().toLocaleDateString(),
      userName: currentUser.displayName || "Guest",
      userEmail: currentUser.email,
    };

    localStorage.setItem("ticketDetails", JSON.stringify(ticketDetails));

    alert("Ticket purchased successfully! ");
    setTimeout(() => {
      window.location.href = "../Pages/ticketOutputpage.html";
    }, 500);
  } catch (error) {
    console.error("Error confirming purchase:", error);
    alert("Error processing purchase: " + error.message);
  }
}

function renderEvent(event) {
  currentEvent = event;

  container.innerHTML = `
    <div class="event-hero">
      <img src="${
        event.image || "https://via.placeholder.com/1200x600?text=Event"
      }" alt="${event.title}" class="event-image"/>
    </div>
    <div class="event-body">
      <h1 class="event-title">${event.title}</h1>
      <div class="event-meta">${formatDate(event.date)} · ${
    event.location
  }</div>
      <div id="countdown" style="font-size:18px;margin:8px 0;color:#d10000;font-weight:600"></div>
      <div class="event-desc">${event.description}</div>
      <div class="event-info">
        <p><strong>Price:</strong> $${(event.price || 0).toFixed(2)}</p>
        <p><strong>Capacity:</strong> ${event.capacity}</p>
        <p><strong>Tickets Sold:</strong> ${event.ticketsSold}</p>
      </div>
      <div class="event-actions">
        <button class="btn" id="purchaseNow">Purchase Tickets</button>
        <button class="btn btn-outline" id="backBtn">Back to Events</button>
      </div>
    </div>
  `;

  document.getElementById("backBtn").addEventListener("click", () => {
    window.location.href = "../index.html";
  });

  document.getElementById("purchaseNow").addEventListener("click", () => {
    
    ticketQuantity.textContent = "1";
    updatePurchaseSummary(1);
    purchaseModal.style.display = "flex";
  });

  const evDate = parseEventDate(event.date);
  if (evDate) startCountdown(evDate);
}




//  modal 
decreaseTicketsBtn.addEventListener("click", () => {
  let quantity = parseInt(ticketQuantity.textContent);
  if (quantity > 1) {
    quantity--;
    updatePurchaseSummary(quantity);
  }
});

increaseTicketsBtn.addEventListener("click", () => {
  let quantity = parseInt(ticketQuantity.textContent);
  const ticketsRemaining = currentEvent.capacity - currentEvent.ticketsSold;
  if (quantity < ticketsRemaining) {
    quantity++;
    updatePurchaseSummary(quantity);
  }
});

confirmPurchaseBtn.addEventListener("click", confirmPurchase);

closeModalBtn.addEventListener("click", () => {
  purchaseModal.style.display = "none";
});

window.addEventListener("click", (e) => {
  if (e.target === purchaseModal) purchaseModal.style.display = "none";
});

// Initialize page
(function init() {
  const raw = localStorage.getItem("viewEvent");
  if (!raw) {
    container.innerHTML =
      '<p style="padding:24px">No event selected. <a href="../index.html">Back to events</a></p>';
    return;
  }
  try {
    const event = JSON.parse(raw);
    renderEvent(event);
  } catch (e) {
    container.innerHTML =
      '<p style="padding:24px">Could not load event details.</p>';
    console.error(e);
  }
})();
