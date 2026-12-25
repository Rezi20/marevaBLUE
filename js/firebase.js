import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  doc,
  getDocs,
  query,
  where,
  writeBatch,
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBo3oFfWIPtr8qgyez45OaE7KM8h8NuRpXY",
  authDomain: "mareva-b0d39.firebaseapp.com",
  projectId: "mareva-b0d39",
  storageBucket: "mareva-b0d39.firebasestorage.app",
  messagingSenderId: "1032399816829",
  appId: "1:1032399816829:web:414e71e8cc88bc0bdac914",
  measurementId: "G-4Y4KKGV4CW",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Make the submission functions available to script.js
window.marevaFirebaseReady = Promise.resolve({
  // CONTACT FORM
  saveInquiry: async (data) => {
    return await addDoc(collection(db, "inquiries"), {
      ...data,
      status: "New",
      createdAt: serverTimestamp(),
    });
  },

  // CHECK EXISTING BOOKINGS FOR A DATE

getBookedSlots: async (date) => {
  const q = query(
    collection(db, "booking_slots"),
    where("date", "==", date)
  );

  const snapshot = await getDocs(q);

  // Current date and time in Albania
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Tirane",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(new Date());

  const now = Object.fromEntries(
    parts.map(part => [part.type, part.value])
  );

  const today = `${now.year}-${now.month}-${now.day}`;
  const currentTime = `${now.hour}:${now.minute}`;

  return snapshot.docs
    .map(item => item.data())
    .filter(booking => {
      if (booking.date > today) return true;
      if (booking.date < today) return false;

      return booking.time > currentTime;
    })
    .map(booking => booking.time);
},

  // SAVE BOOKING AND RESERVE ITS SLOT ATOMICALLY
  saveBooking: async (data) => {
    const bookingId = `${data.date}_${data.time}`;
    const batch = writeBatch(db);

    const bookingRef = doc(db, "bookings", bookingId);
    const slotRef = doc(db, "booking_slots", bookingId);

    batch.set(bookingRef, {
      ...data,
      status: "New",
      createdAt: serverTimestamp(),
    });

    batch.set(slotRef, {
      date: data.date,
      time: data.time,
    });

    await batch.commit();
  },

  // QUOTE CALCULATOR
  saveProjectRequest: async (data) => {
    return await addDoc(collection(db, "project_requests"), {
      ...data,
      status: "New",
      createdAt: serverTimestamp(),
    });
  },
});

console.log("MAREVA Firebase initialized successfully.");
