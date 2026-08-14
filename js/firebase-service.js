import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.13.0/firebase-app.js';
import {
  getFirestore,
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  getDocs,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const SCORES_COLLECTION = 'scores';

/**
 * 반응속도 기록을 Firestore에 저장한다.
 * @param {number} ms 반응속도 (밀리초)
 * @param {string} nickname 닉네임
 */
export async function saveScore(ms, nickname) {
  if (typeof ms !== 'number' || !Number.isFinite(ms) || ms <= 0) {
    throw new Error('유효하지 않은 기록입니다');
  }
  const name = (nickname || '익명').toString().slice(0, 12);

  await addDoc(collection(db, SCORES_COLLECTION), {
    ms,
    nickname: name,
    createdAt: serverTimestamp(),
  });
}

/**
 * 반응속도가 빠른 순으로 상위 n개 기록을 조회한다.
 * @param {number} n 조회할 개수
 * @returns {Promise<Array<{nickname: string, ms: number}>>}
 */
export async function getTop(n) {
  const q = query(collection(db, SCORES_COLLECTION), orderBy('ms', 'asc'), limit(n));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => doc.data());
}
