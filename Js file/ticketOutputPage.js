// Firebase imports
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  getDoc,
  doc,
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

// DOM Elements
const displayContainer = document.getElementById("display");

// Initialize when page loads
document.addEventListener("DOMContentLoaded", displayTicketDetails);

// Display ticket details from localStorage
function displayTicketDetails() {
  const ticketData = localStorage.getItem("ticketDetails");

  if (!ticketData) {
    displayContainer.innerHTML =
      '<p>No ticket details found. <a href="../index.html">Go back to events</a></p>';
    return;
  }

  const ticket = JSON.parse(ticketData);

  const ticketHTML = `
    <div class="ticket-container">
      <div class="ticket-header">
        <h1>Ticket Confirmation</h1>
        <p class="confirmation-date">Purchased on: ${ticket.purchaseDate}</p>
      </div>
      
      <div class="ticket-details">
        <div class="detail-section">
          <h2>Event Information</h2>
          <div class="detail-row">
            <span class="label">Event Name:</span>
            <span class="value">${ticket.eventTitle}</span>
          </div>
          <div class="detail-row">
            <span class="label">Date:</span>
            <span class="value">${formatDate(ticket.eventDate)}</span>
          </div>
          <div class="detail-row">
            <span class="label">Location:</span>
            <span class="value">${ticket.eventLocation}</span>
          </div>
        </div>
        
        <div class="detail-section">
          <h2>Ticket Information</h2>
          <div class="detail-row">
            <span class="label">Quantity:</span>
            <span class="value">${ticket.quantity} ticket(s)</span>
          </div>
          <div class="detail-row">
            <span class="label">Price per Ticket:</span>
            <span class="value">$${parseFloat(ticket.ticketPrice).toFixed(
              2
            )}</span>
          </div>
          <div class="detail-row total">
            <span class="label">Total Price:</span>
            <span class="value">$${parseFloat(ticket.totalPrice).toFixed(
              2
            )}</span>
          </div>
        </div>
        
        <div class="detail-section">
         
          <div class="detail-row">
            <span class="label">QR Code:</span>
            <span class="value"><img id="qrImg" alt="QR code" style="width:150px;height:150px;border:1px solid #ddd;border-radius:6px;"/></span>
          </div>
        </div>
      </div>
      
      <div class="ticket-actions">
        <button class="btn" onclick="window.print()">Print Ticket</button>
        <button class="btn btn-secondary" onclick="window.location.href='../index.html'">Back to Events</button>
      </div>
    </div>
  `;

  displayContainer.innerHTML = ticketHTML;
  // Generate QR code for purchaser name + email
  try {
    const qrImg = document.getElementById("qrImg");
    if (qrImg) {
      const qrDetails = encodeURIComponent(
        JSON.stringify({ name: ticket.userName || "", email: ticket.userEmail })
      );
      qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${qrDetails}`;
    }
  } catch (e) {
    console.error("QR generation failed", e);
  }
}

// Format date for display
function formatDate(dateString) {
  if (!dateString) return "Date not set";
  try {
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(dateString).toLocaleDateString(undefined, options);
  } catch (e) {
    return "Invalid date";
  }
}
