import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore'

// Configuration web Firebase : ces valeurs identifient le projet et ne sont pas secrètes.
// L'accès aux données est contrôlé par les règles de sécurité (firestore.rules).
const firebaseConfig = {
  apiKey: 'AIzaSyAJAy9rZ0PskJW1rqFZjepGdA3prGmz8mU',
  authDomain: 'entretien-vehicules-4f834.firebaseapp.com',
  projectId: 'entretien-vehicules-4f834',
  storageBucket: 'entretien-vehicules-4f834.firebasestorage.app',
  messagingSenderId: '868713280764',
  appId: '1:868713280764:web:519d3bcf2102cb6c9ed379',
}

export const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()

// Cache local persistant : l'app fonctionne hors connexion et synchronise au retour du réseau.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
})
