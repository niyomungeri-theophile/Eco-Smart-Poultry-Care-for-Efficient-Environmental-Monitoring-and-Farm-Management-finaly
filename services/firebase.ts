
import { initializeApp, getApp, getApps } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";

export const firebaseConfig = {
  apiKey: "AIzaSyCKX2k5KwnVFvcluU_F6MIEX18FAT8PyBQ",
  authDomain: "eco-smart-poultry-care.firebaseapp.com",
  databaseURL: "https://eco-smart-poultry-care-default-rtdb.firebaseio.com",
  projectId: "eco-smart-poultry-care",
  storageBucket: "eco-smart-poultry-care.firebasestorage.app",
  messagingSenderId: "317441590086",
  appId: "1:317441590086:web:7224ae10e278c3b5ff1b47",
  measurementId: "G-K40Q5KTENX"
};

// Initialize the main Firebase app
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getDatabase(app);
export const auth = getAuth(app);

/**
 * Secondary App instance to handle user creation without logging out the current admin.
 * This is a common pattern for admin panels in Firebase.
 */
export const getSecondaryAuth = () => {
  const secondaryAppName = "SecondaryAdminApp";
  let secondaryApp;
  
  if (getApps().find(app => app.name === secondaryAppName)) {
    secondaryApp = getApp(secondaryAppName);
  } else {
    secondaryApp = initializeApp(firebaseConfig, secondaryAppName);
  }
  
  return getAuth(secondaryApp);
};
