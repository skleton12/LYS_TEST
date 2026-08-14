import { createReactionGame, GameState } from './game-state.js';
import { saveScore, getTop } from './firebase-service.js';

const screenEl = document.getElementById('game-screen');
const messageEl = document.getElementById('message');
const resultMsEl = document.getElementById('result-ms');
const startBtn = document.getElementById('start-btn');
const retryBtn = document.getElementById('retry-btn');
const resultPanel = document.getElementById('result-panel');
const nicknameInput = document.getElementById('nickname-input');
const saveBtn = document.getElementById('save-btn');
const saveStatusEl = document.getElementById('save-status');
const leaderboardListEl = document.getElementById('leaderboard-list');
const bestRecordEl = document.getElementById('best-record');

const NICKNAME_STORAGE_KEY = 'reaction-nickname';

const game = createReactionGame();
let currentMs = 0;

const savedNickname = localStorage.getItem(NICKNAME_STORAGE_KEY);
if (savedNickname) {
  nicknameInput.value = savedNickname;
}

const MESSAGE_BY_STATE = {
  [GameState.IDLE]: '버튼을 눌러 시작하세요',
  [GameState.WAITING]: '빨간색으로 바뀔 때까지 기다리세요',
  [GameState.READY]: '지금 클릭하세요!',
  [GameState.RESULT]: '성공! 기록이 측정되었습니다',
  [GameState.FAIL]: '너무 빨리 클릭했습니다. 다시 시도하세요',
};

function render() {
  const state = game.getState();
  screenEl.className = `state-${state}`;
  messageEl.textContent = MESSAGE_BY_STATE[state];
  startBtn.classList.toggle('hidden', state !== GameState.IDLE);
  retryBtn.classList.toggle('hidden', state !== GameState.RESULT && state !== GameState.FAIL);
  resultPanel.classList.toggle('hidden', state !== GameState.RESULT);
  resultMsEl.textContent = state === GameState.RESULT ? `${currentMs} ms` : '';
}

async function refreshLeaderboard() {
  try {
    const top = await getTop(10);
    leaderboardListEl.innerHTML = '';
    top.forEach((entry) => {
      const li = document.createElement('li');
      li.textContent = `${entry.nickname} - ${entry.ms}ms`;
      leaderboardListEl.appendChild(li);
    });
    bestRecordEl.textContent = top.length
      ? `최고기록: ${top[0].nickname} - ${top[0].ms}ms`
      : '아직 기록이 없습니다';
  } catch (err) {
    bestRecordEl.textContent = `랭킹을 불러오지 못했습니다: ${err.message}`;
  }
}

startBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  saveStatusEl.textContent = '';
  game.start(render);
  render();
});

retryBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  game.reset();
  saveStatusEl.textContent = '';
  render();
});

resultPanel.addEventListener('click', (e) => e.stopPropagation());

screenEl.addEventListener('click', () => {
  const state = game.getState();
  if (state === GameState.WAITING) {
    game.clickDuringWaiting();
    render();
  } else if (state === GameState.READY) {
    currentMs = game.clickDuringReady();
    render();
    refreshLeaderboard();
  }
});

saveBtn.addEventListener('click', async () => {
  const nickname = nicknameInput.value.trim() || '익명';
  saveBtn.disabled = true;
  saveStatusEl.textContent = '저장 중...';
  try {
    await saveScore(currentMs, nickname);
    localStorage.setItem(NICKNAME_STORAGE_KEY, nickname);
    saveStatusEl.textContent = '저장되었습니다';
    await refreshLeaderboard();
  } catch (err) {
    saveStatusEl.textContent = `저장 실패: ${err.message}`;
  } finally {
    saveBtn.disabled = false;
  }
});

render();
refreshLeaderboard();
