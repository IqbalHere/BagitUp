import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app'
import { getAuth, Auth } from 'firebase/auth'
import { getStorage, FirebaseStorage } from 'firebase/storage'

// Validate if real Firebase config is provided
const hasRealFirebaseConfig = () => {
  if (process.env.NEXT_PUBLIC_DISABLE_FIREBASE === 'true') {
    return false
  }
  const required = [
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  ]
  
  const allPresent = required.every(val => val && val.length > 0)
  const noDemoValues = !required.some(val => val?.includes('demo') || val?.includes('123456789'))
  
  return allPresent && noDemoValues
}

const isConfigured = hasRealFirebaseConfig()

if (!isConfigured) {
  console.log('ℹ️ Running in development mode with mock authentication enabled (Firebase disabled or not configured).')
}

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '',
}

// Initialize Firebase
let app: FirebaseApp | null = null
let auth: Auth | null = null
let storage: FirebaseStorage | null = null

if (isConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp()
    auth = getAuth(app)
    storage = getStorage(app)
    console.log('✅ Firebase initialized successfully')
  } catch (error) {
    console.warn('⚠️ Firebase initialization failed, falling back to mock auth:', error)
  }
}

export { app, auth, storage, isConfigured as firebaseEnabled }
