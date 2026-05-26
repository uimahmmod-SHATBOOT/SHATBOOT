import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

let app;
let auth: any = null;
let db: any = null;
let isRealFirebase = false;

try {
  // Check if configuration is populated with a real client ID to avoid initializing Firebase with dummy data
  if (firebaseConfig.apiKey && firebaseConfig.apiKey !== "mock-api-key") {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    const dbId = (firebaseConfig as any).firestoreDatabaseId;
    db = dbId ? getFirestore(app, dbId) : getFirestore(app);
    isRealFirebase = true;
    console.log("Firebase initialized successfully in live mode with database:", dbId || "default");
  } else {
    console.log("Using local mock mode for Firebase services.");
  }
} catch (error) {
  console.error("Failed to initialize live Firebase, falling back to local mock mode:", error);
}

export { auth, db, isRealFirebase };
