import { initializeApp } from 'firebase/app';
// Firestore Lite: 실시간 연결 없이 REST로 읽고 쓴다. 이 앱은 getDocs/getDoc/updateDoc만 쓰고,
// 연결이 계속 열려 있으면 프리렌더링(react-snap)이 끝나지 않아서 Lite를 쓴다.
import { getFirestore } from 'firebase/firestore/lite';

const firebaseConfig = {
  apiKey: process.env.REACT_APP_HOTPOT_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_HOTPOT_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_HOTPOT_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_HOTPOT_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_HOTPOT_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_HOTPOT_FIREBASE_APP_ID,
  measurementId: process.env.REACT_APP_HOTPOT_FIREBASE_MEASUREMENT_ID,
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
