// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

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

import {
  addDoc,
  setDoc,
  doc,
  collection,
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  sendEmailVerification,
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const Auth = getAuth();
const colRef = collection(db, "Users");

console.log(Auth);
const signupBtn = document.getElementById("sign-up-btn");
const errorMessage = document.getElementById("errorMessage");
const togglePasswordBtn = document.getElementById("togglePassword");
const passwordInput = document.getElementById("password");

// Toggle password visibility
if (togglePasswordBtn && passwordInput) {
  togglePasswordBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const type =
      passwordInput.getAttribute("type") === "password" ? "text" : "password";
    passwordInput.setAttribute("type", type);

    // Update button text/icon based on state
    const icon = togglePasswordBtn.querySelector(".password-icon");
    if (type === "text") {
      icon.textContent = "✖️"; // Eye with hand covering (hidden)
    } else {
      icon.textContent = "👁️‍🗨️"; // Open eye (visible)
    }
  });
}

async function signUp() {
  const userName = document.getElementById("username").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const terms = document.getElementById("terms").checked;

  try {
    // if (!username || !email || !password) {
    //     return alert("fill all field")
    // }
    const userCredentail = await createUserWithEmailAndPassword(
      Auth,
      email,
      password
    );
    const user = userCredentail.user;

    if (user) {
      await setDoc(doc(colRef, user.uid), {
        userName,
        email,
        password,
      });
    }

    await sendEmailVerification(user);
    alert("sign up successful");
    window.location.href = "./loginPage.html";
  } catch (error) {
    const errorCode = error.code;
    if (errorCode == "auth/email-already-in-use") {
      errorMessage.textContent = "Email already exists";
    } else if (errorCode == "auth/missing-password") {
      errorMessage.textContent = "Password is required";
    } else if (errorCode == "auth/invalid-email") {
      errorMessage.textContent = "Please enter a valid email";
    } else {
      errorMessage.textContent = "Something went wrong";
    }
    // console.log(error.message);
  }
}

signupBtn.addEventListener("click", signUp);

document.getElementById("signup-form").addEventListener("submit", function (e) {
  e.preventDefault();

  const userName = document.getElementById("username").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const terms = document.getElementById("terms").checked;

  // Terms agreement validation
  if (!terms) {
    alert("Please agree to the Terms of Service and Privacy Policy");
    return;
  }

  // Simple validation
  if (userName && email && password) {
    signUp();
  } else {
    alert("Please fill in all fields");
  }
});

// Password strength 

document.getElementById("password").addEventListener("input", function () {
  const password = this.value;
  const strengthBar = document.getElementById("password-strength-bar");
  let strength = 0;

  // Length check - minimum 8 characters for better security
  if (password.length >= 8) strength += 25;
  else if (password.length >= 6) strength += 12;

  // Uppercase letters
  if (/[A-Z]/.test(password)) strength += 25;

  // Numbers
  if (/[0-9]/.test(password)) strength += 25;

  // Special characters
  if (/[^A-Za-z0-9]/.test(password)) strength += 25;

  strengthBar.style.width = strength + "%";

  if (strength === 0) {
    strengthBar.style.backgroundColor = "#eee";
  } else if (strength < 25) {
    strengthBar.style.backgroundColor = "#e74c3c"; // Red - Very weak
  } else if (strength < 50) {
    strengthBar.style.backgroundColor = "#e67e22"; // Orange - Weak
  } else if (strength < 75) {
    strengthBar.style.backgroundColor = "#f39c12"; // Yellow - Fair
  } else if (strength < 100) {
    strengthBar.style.backgroundColor = "#27ae60"; // Light green - Good
  } else {
    strengthBar.style.backgroundColor = "#2ecc71"; // Green - Strong
  }
});
