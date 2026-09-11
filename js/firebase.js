const firebaseConfig = {
  apiKey: "AIzaSyC0kNZDT7pvEhcGObTsT_HJDyV8fPEGZKw",
  authDomain: "jscourse-47241.firebaseapp.com",
  projectId: "jscourse-47241",
  storageBucket: "jscourse-47241.firebasestorage.app",
  messagingSenderId: "761691544252",
  appId: "1:761691544252:web:7515676f4ea8d7fdb24eb9"
};

const fb = typeof window !== "undefined" ? window.firebase : undefined;
let dbInstance = null;

if (!fb) {
    console.error("[Firebase] CDN scripts not loaded.");
} else {
    try {
        if (!fb.apps.length) {
            fb.initializeApp(firebaseConfig);
        }
        dbInstance = fb.firestore();
        console.log("[Firebase] SUCCESS: Firestore is initialized and ready!");
    } catch (err) {
        console.error("[Firebase] Failed to initialize:", err);
    }
}

export const db = dbInstance;

export async function saveFeedbackMessage(name, email, message) {
    if (!db) {
        console.warn("[Firebase] Database not connected. Check your credentials in firebase.js.");
        return { success: false, error: "Database offline" };
    }

    try {
        const docRef = await db.collection("feedback").add({
            name: name,
            email: email,
            message: message,
            createdAt: fb.firestore.FieldValue.serverTimestamp()
        });
        return { success: true, id: docRef.id};
    } catch (error) {
        console.error("Error saving to Firestore:", error);
        return { success: false, error: error.message };
    }
}