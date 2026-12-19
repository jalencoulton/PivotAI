import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut as firebaseSignOut, 
  onAuthStateChanged,
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile
} from "firebase/auth";
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  getDocFromServer 
} from "firebase/firestore";
import appletConfig from "../../firebase-applet-config.json";

/**
 * Firebase web config. Set the VITE_FIREBASE_* variables in .env.local to point
 * the app at your own Firebase project. Without them, it falls back to
 * firebase-applet-config.json (the project Google AI Studio created).
 */
const env = (import.meta as any).env || {};
const firebaseConfig = env.VITE_FIREBASE_PROJECT_ID
  ? {
      apiKey: env.VITE_FIREBASE_API_KEY,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || `${env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
      projectId: env.VITE_FIREBASE_PROJECT_ID,
      appId: env.VITE_FIREBASE_APP_ID,
      messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
      firestoreDatabaseId: env.VITE_FIREBASE_FIRESTORE_DATABASE_ID || "(default)",
    }
  : appletConfig;

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Auth & Firestore with database ID
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Google Auth provider
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

/**
 * Standard Firebase Firestore error handler in accordance with strict guidelines.
 */
export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Validates connection to Firestore upon application boot
 */
export async function validateFirestoreConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn("Firebase client appears to be offline. Verify your connection.");
    }
  }
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  subscriptionTier: "free" | "pro" | "coach_plus";
  createdAt: string;
}

/**
 * Synchronizes user authentication with a secured Firestore profile document.
 * Creates a default document if it doesn't already exist.
 */
export async function syncUserProfile(firebaseUser: FirebaseUser, fallbackDisplayName?: string): Promise<UserProfile> {
  const userDocRef = doc(db, "users", firebaseUser.uid);
  const path = `users/${firebaseUser.uid}`;

  try {
    const userDoc = await getDoc(userDocRef);
    if (userDoc.exists()) {
      return userDoc.data() as UserProfile;
    }

    const resolvedName = firebaseUser.displayName || fallbackDisplayName || firebaseUser.email?.split("@")[0] || "User";

    // Define new profile doc
    const newProfile: UserProfile = {
      uid: firebaseUser.uid,
      email: firebaseUser.email || "",
      displayName: resolvedName,
      photoURL: firebaseUser.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(resolvedName)}`,
      subscriptionTier: "pro", // Upgrade users automatically for MVP/preview
      createdAt: new Date().toISOString()
    };

    await setDoc(userDocRef, newProfile);
    return newProfile;
  } catch (error) {
    return handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Signs in using Firebase Google Popup Auth and syncs their profile.
 */
export async function signInWithGoogle(): Promise<UserProfile> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return await syncUserProfile(result.user);
  } catch (error) {
    console.error("Google Auth Error:", error);
    throw new Error(describeAuthError(error));
  }
}

/**
 * Turns Firebase Auth error codes into a message that says what to fix.
 */
function describeAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code || "";
  const host = typeof window !== "undefined" ? window.location.hostname : "this domain";
  switch (code) {
    case "auth/unauthorized-domain":
      return `Google sign-in is not enabled for ${host}. In the Firebase console for project "${firebaseConfig.projectId}", open Authentication, then Settings, then Authorized domains, and add ${host}.`;
    case "auth/operation-not-allowed":
      return `Google sign-in is turned off for Firebase project "${firebaseConfig.projectId}". Enable Google under Authentication, then Sign-in method.`;
    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in window. Allow pop-ups for this site and try again.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "The Google sign-in window was closed before sign-in finished.";
    case "auth/invalid-api-key":
    case "auth/api-key-not-valid.-please-pass-a-valid-api-key.":
      return "The Firebase API key is not valid. Check the VITE_FIREBASE_* values in .env.local.";
    default:
      return error instanceof Error ? error.message : "Failed to sign in with Google.";
  }
}

/**
 * Creates a brand new user using email and password, and synchronizes their profile securely in Firestore.
 */
export async function signUpWithEmail(email: string, password: string, displayName: string): Promise<UserProfile> {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    if (result.user) {
      await updateProfile(result.user, { displayName });
    }
    return await syncUserProfile(result.user, displayName);
  } catch (error) {
    console.warn("Email Sign Up Warning:", error);
    throw error;
  }
}

/**
 * Signs in an existing user using email and password, and synchronizes their profile securely.
 */
export async function signInWithEmail(email: string, password: string): Promise<UserProfile> {
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return await syncUserProfile(result.user);
  } catch (error) {
    console.warn("Email Sign In Warning:", error);
    throw error;
  }
}

/**
 * Logs out the current Google user sesssion.
 */
export async function signOutUser(): Promise<void> {
  await firebaseSignOut(auth);
}

/**
 * Listeners for real-time Firebase Auth status changes.
 */
export function onAuthStatusChanged(callback: (userProfile: UserProfile | null) => void) {
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser) {
      try {
        const profile = await syncUserProfile(firebaseUser);
        callback(profile);
      } catch (e) {
        console.error("Failed to fetch user profile during status transition:", e);
        callback(null);
      }
    } else {
      callback(null);
    }
  });
}
