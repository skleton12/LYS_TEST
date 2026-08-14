export const GameState = Object.freeze({
  IDLE: 'idle',
  WAITING: 'waiting',
  READY: 'ready',
  RESULT: 'result',
  FAIL: 'fail',
});

export function createReactionGame({ minDelayMs = 1000, maxDelayMs = 12000 } = {}) {
  let state = GameState.IDLE;
  let readyAt = 0;
  let timeoutId = null;

  function randomDelay() {
    return minDelayMs + Math.random() * (maxDelayMs - minDelayMs);
  }

  function start(onReady) {
    state = GameState.WAITING;
    timeoutId = setTimeout(() => {
      readyAt = performance.now();
      state = GameState.READY;
      onReady();
    }, randomDelay());
  }

  function clickDuringWaiting() {
    clearTimeout(timeoutId);
    state = GameState.FAIL;
  }

  function clickDuringReady() {
    const elapsedMs = Math.round(performance.now() - readyAt);
    state = GameState.RESULT;
    return elapsedMs;
  }

  function reset() {
    clearTimeout(timeoutId);
    state = GameState.IDLE;
  }

  function getState() {
    return state;
  }

  return { start, clickDuringWaiting, clickDuringReady, reset, getState };
}
