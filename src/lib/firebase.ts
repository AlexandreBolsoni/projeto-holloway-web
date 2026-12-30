import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAzz177af6IPV9AtGiB56qAKCxs6IVXwsA',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'projeto-holloway.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'projeto-holloway',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'projeto-holloway.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '719583404909',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:719583404909:web:6110afa3386587d406f064',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-VBPBRLPD3J',
};

export const firebaseApp: FirebaseApp =
  getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(firebaseApp);
auth.languageCode = 'pt-BR';

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const db = getFirestore(firebaseApp);

let analyticsInstance: Analytics | null = null;

export async function initFirebaseAnalytics(): Promise<Analytics | null> {
  if (typeof window === 'undefined') return null;
  if (analyticsInstance) return analyticsInstance;

  try {
    const supported = await isSupported();
    if (supported) {
      analyticsInstance = getAnalytics(firebaseApp);
      return analyticsInstance;
    }
  } catch {
    // Segue operando normalmente caso o navegador bloqueie o Analytics
  }

  return null;
}

/**
 * Converte códigos de erro do Firebase Auth em mensagens claras em português.
 */
export function formatFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-mail ou senha incorretos. Verifique os dados e tente novamente.';
    case 'auth/invalid-email':
      return 'Digite um endereço de e-mail válido.';
    case 'auth/email-already-in-use':
      return 'Este e-mail já possui cadastro. Mude para a aba "Entrar".';
    case 'auth/weak-password':
      return 'A senha deve ter pelo menos 6 caracteres.';
    case 'auth/popup-closed-by-user':
      return 'A janela de login com o Google foi fechada antes de concluir.';
    case 'auth/popup-blocked':
      return 'O navegador bloqueou a janela do Google. Permita pop-ups para este site.';
    case 'auth/unauthorized-domain':
      return 'Este domínio local ainda precisa estar autorizado em Authentication → Settings → Authorized domains no Firebase.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas seguidas. Aguarde um instante antes de tentar de novo.';
    default:
      return 'Não foi possível autenticar agora. Verifique sua conexão e tente novamente.';
  }
}
