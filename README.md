# 반응속도 측정 웹앱

버튼을 누르면 화면이 파란색으로 대기하다가 1~12초 사이 랜덤한 시점에 빨간색으로 바뀌고,
그 순간부터 클릭까지 걸린 시간(ms)을 측정하는 웹앱입니다. 빨간색이 되기 전에 클릭하면 실패 처리되고,
성공하면 닉네임을 입력해 기록을 Firebase에 저장하고 랭킹(TOP 10)을 확인할 수 있습니다.

## 동작 방식

1. `게임 시작` 버튼 클릭 → 화면 파란색(대기)
2. 1~12초 사이 랜덤 시점에 화면이 빨간색으로 전환
3. 빨간색이 된 후 클릭 → 반응속도(ms) 측정, 화면 초록색(결과)
4. 빨간색이 되기 전에 클릭 → 실패 처리, `다시하기`로 재시작
5. 결과 화면에서 닉네임 입력 후 저장하면 Firebase에 기록이 저장되고 랭킹에 반영

## 프로젝트 구조

```
index.html              화면 마크업
style.css               상태별 화면 스타일
js/game-state.js        게임 상태머신 (DOM에 의존하지 않는 순수 로직)
js/main.js              DOM 이벤트/렌더링, Firebase 연동 호출
js/firebase-config.js   Firebase 프로젝트 설정값 (로컬 개발용 플레이스홀더, 배포 시 Secrets로 자동 생성됨)
js/firebase-service.js  saveScore(ms, nickname), getTop(n) 구현
firestore.rules         Firestore 보안 규칙
.github/workflows/deploy.yml  GitHub Pages 배포 워크플로우
```

## Firebase 설정 방법 (필수)

이 저장소에는 실제 Firebase 프로젝트 자격 증명이 포함되어 있지 않습니다. 아래 순서대로 직접 설정해야 합니다.

1. [Firebase 콘솔](https://console.firebase.google.com/)에서 새 프로젝트를 생성합니다.
2. 프로젝트에서 **Firestore Database**를 생성합니다 (프로덕션 모드 권장).
3. Firestore의 **규칙(Rules)** 탭에 이 저장소의 `firestore.rules` 내용을 붙여넣고 게시합니다.
4. 콘솔의 **프로젝트 설정 > 일반 > 내 앱**에서 웹 앱을 추가하고, 발급된 설정값을 확인합니다.
   - Firebase 웹 설정값(apiKey 등)은 비밀값이 아니며 클라이언트에 노출되는 것이 정상입니다.
     실제 접근 제어는 3번의 Firestore 보안 규칙으로 이루어집니다.

### 로컬 개발용 설정

`js/firebase-config.js`의 `firebaseConfig` 객체에 4번에서 확인한 값을 직접 채워 넣습니다.
이 파일은 저장소에 커밋된 플레이스홀더이며, 로컬 테스트에만 사용됩니다.

### 배포용 설정 (GitHub Secrets)

GitHub Pages 배포본은 `js/firebase-config.js`를 커밋된 그대로 쓰지 않고, 배포 워크플로우
(`.github/workflows/deploy.yml`)가 아래 리포지토리 시크릿(Settings > Secrets and variables > Actions)으로
매 배포 시 이 파일을 새로 생성합니다.

| 시크릿 이름 | 값 |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | apiKey |
| `VITE_FIREBASE_AUTH_DOMAIN` | authDomain |
| `VITE_FIREBASE_PROJECT_ID` | projectId |
| `VITE_FIREBASE_STORAGE_BUCKET` | storageBucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | messagingSenderId |
| `VITE_FIREBASE_APP_ID` | appId |

시크릿을 등록하기 전까지는 배포된 사이트의 `firebase-config.js`가 빈 값으로 생성되어
기록 저장/랭킹 조회가 동작하지 않습니다. 시크릿 등록 후 워크플로우를 재실행(또는 재푸시)하면 반영됩니다.

## 로컬 실행

ES 모듈(`import`)을 사용하므로 `file://`로 직접 열면 CORS 오류가 발생합니다. 로컬 서버로 실행하세요.

```bash
npx serve .
# 또는
python3 -m http.server 8080
```

## GitHub Pages 배포

`main` 브랜치에 푸시하면 `.github/workflows/deploy.yml`이 저장소 루트를 정적 사이트로 빌드 없이 배포합니다.
저장소의 **Settings > Pages > Build and deployment > Source**를 `GitHub Actions`로 설정해야 합니다.

## 함수 시그니처

- `saveScore(ms, nickname)`: 반응속도(ms)와 닉네임을 Firestore `scores` 컬렉션에 저장
- `getTop(n)`: 반응속도가 빠른 순으로 상위 n개 기록을 조회 (첫 번째 항목이 최고기록)
