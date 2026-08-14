// Firebase 콘솔 > 프로젝트 설정 > 일반 탭에서 확인할 수 있는 값으로 교체하세요.
// 이 값들은 클라이언트에 그대로 노출되므로 비밀값이 아닙니다.
// 실제 보안은 Firestore 보안 규칙(firestore.rules)으로 제어합니다.
export const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT_ID.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_APP_ID',
};
