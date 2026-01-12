import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import {
  getFirestore,
  collection,
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";
import {
  getAuth,
  signInWithEmailAndPassword,
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

// Your web app's Firebase configuration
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

const Auth = getAuth();
const colRef = collection(db, "Users");

const loginBtn = document.getElementById("loginBtn");
const errorMessage = document.getElementById("errorMessage");
const togglePasswordBtn = document.getElementById("togglePassword");
const passwordInput = document.getElementById("password");

// To show/hide password

if (togglePasswordBtn && passwordInput) {
  togglePasswordBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const type =
    passwordInput.getAttribute("type") === "password" ? "text" : "password";
    passwordInput.setAttribute("type", type);

   
    const icon = togglePasswordBtn.querySelector(".password-icon");
    if (type === "text") {
      icon.textContent = "✖️"; // Eye with hand covering (hidden)
    } else {
      icon.textContent = "👁️‍🗨️"; // Open eye (visible)
    }
  });
}

async function logMeIn(e) {
  // if (e && typeof e.preventDefault === "function")
  e.preventDefault();
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  // console.log(email, password);

  if (!email || !password) {
    errorMessage.textContent = "Please fill in all fields";
    return;
  }

  try {
    const userCredential = await signInWithEmailAndPassword(
      Auth,
      email,
      password
    );
    const user = userCredential.user;

    // console.log(user);

    if (user.emailVerified === true) {
      alert("Login successful");
      window.location.href = "../index.html";
    } else {
      errorMessage.textContent = "Please verify your email before logging in.";
    }
  } catch (error) {
    const errorCode = error.code;
    if (errorCode === "auth/invalid-credential") {
      errorMessage.textContent = "Invalid credentials";
    } else if (errorCode === "auth/missing-password") {
      errorMessage.textContent = "Password is required";
    } else if (errorCode === "auth/invalid-email") {
      errorMessage.textContent = "Please enter a valid email";
    } else {
      errorMessage.textContent = "Something went wrong";
    }
    console.log(error.message);
  }
}

loginBtn.addEventListener("click", logMeIn);

// document.getElementById('login-form').addEventListener('submit', function(e) {
//     e.preventDefault();

//     const email = document.getElementById('email').value;
//     const password = document.getElementById('password').value;

//     // Simple validation
//     if(email && password) {
//         // In a real application, you would send this data to a server
//         alert('Login successful! (This is just a demo)');

//         // Reset form
//         document.getElementById('login-form').reset();
//     } else {
//         alert('Please fill in all fields');
//     }
// });

// // Add some interactive effects to form inputs
// const inputs = document.querySelectorAll('.form-control');
// inputs.forEach(input => {
//     input.addEventListener('focus', function() {
//         this.parentElement.parentElement.classList.add('focused');
//     });

//     input.addEventListener('blur', function() {
//         if(this.value === '') {
//             this.parentElement.parentElement.classList.remove('focused');
//         }
//     });
// });
