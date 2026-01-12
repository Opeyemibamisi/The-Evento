import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  getDoc,
  doc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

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

const collRef = collection(db, "events");
const userRef = collection(db, "user");



let currentUser = null;

// Track current user
onAuthStateChanged(auth, async (user) => {
  currentUser = user;
  if (user) {
    console.log("User logged in:", user.uid);
  } else {
    console.log("User not logged in, redirecting to login...");
    window.location.href = "../Pages/loginPage.html";
  }
});

const eventForm = document.getElementById("event-form");

const events = [];

// Event form submission (guarded)
if (eventForm) {
  eventForm.addEventListener("submit", (e) => {
    e.preventDefault();
    createNewEvent();
  });
} else {
  console.warn('Event form not found on this page (id="event-form").');
}

// Create a new event
async function createNewEvent() {
  if (!currentUser) {
    alert("You must be logged in to create events");
    return;
  }

  const title = document.getElementById("event-title").value;
  const image = document.getElementById("event-image").value;
  const description = document.getElementById("event-description").value;
  const date = document.getElementById("event-date").value;
  const location = document.getElementById("event-location").value;
  const price = parseFloat(document.getElementById("event-price").value);
  const capacity = parseInt(document.getElementById("event-capacity").value);

  if (
    !title ||
    !image ||
    !description ||
    !date ||
    !location ||
    isNaN(price) ||
    isNaN(capacity)
  ) {
    alert("Please fill in all fields correctly");
    return;
  }

  try {
    const newEvent = {
      title,
      image,
      description,
      date,
      location,
      price,
      capacity,
      ticketsSold: 0,
      createdBy: currentUser.uid,
      createdAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, "events"), newEvent);
    console.log("Event created with ID:", docRef.id);

    eventForm.reset();
    alert("Event created successfully!");

    // Redirect back to main page
    setTimeout(() => {
      window.location.href = "../index.html";
    }, 2000);
  } catch (error) {
    console.error("Error creating event:", error);
    alert("Failed to create event: " + error.message);
  }
}
