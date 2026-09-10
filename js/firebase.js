const firebaseConfig = {
  apiKey: "AIzaSyDw1Bbg-1x1fF8MaB2yaDQDJ1XyL8AZX1s",
  authDomain: "jscourseweb.firebaseapp.com",
  projectId: "jscourseweb",
  storageBucket: "jscourseweb.firebasestorage.app",
  messagingSenderId: "1022227683862",
  appId: "1:1022227683862:web:22c5084253e9444d8bf337"
};

const fb = typeof window !== "undefined" ? window.firebase : undefined;
let dbInstance = null;

if (fb && firebaseConfig.apiKey && firebaseConfig.apiKey !== "AIzaSyDw1Bbg-1x1fF8MaB2yaDQDJ1XyL8AZX1s") {
    try {
        if (!fb.apps || !fb.apps.length) {
            fb.initializeApp(firebaseConfig);
        }
        dbInstance = fb.firestore();
    } catch (err) {
        console.warn("[Firebase] Initialization noticce:", err.message);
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
        return { success: false, error };
    }
}