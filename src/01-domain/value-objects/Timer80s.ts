// 80초 고정밀 타이머 값 객체
// performance.now() 기반 델타 타임 방식
// T_remaining(t) = max(0, 80.0 - (t_now - t_start) / 1000)

export const TIMER_DURATION_SECONDS = 80;
export const WARNING_THRESHOLD_SECONDS = 15;
export const DANGER_THRESHOLD_SECONDS = 5;

export type TimerState = 'IDLE' | 'RUNNING' | 'WARNING' | 'DANGER' | 'EXPIRED';

export interface Timer80sSnapshot {
  remainingSeconds: number;
  elapsedSeconds: number;
  progress: number;      // 0.0 ~ 1.0 (경과 비율)
  state: TimerState;
  displayTime: string;   // "MM:SS.cc" 형식
}

export function calculateTimerSnapshot(
  startTime: number,
  currentTime: number
): Timer80sSnapshot {
  const elapsedMs = currentTime - startTime;
  const elapsedSeconds = elapsedMs / 1000;
  const remainingSeconds = Math.max(0, TIMER_DURATION_SECONDS - elapsedSeconds);
  const progress = Math.min(1, elapsedSeconds / TIMER_DURATION_SECONDS);

  let state: TimerState;
  if (remainingSeconds <= 0) {
    state = 'EXPIRED';
  } else if (remainingSeconds <= DANGER_THRESHOLD_SECONDS) {
    state = 'DANGER';
  } else if (remainingSeconds <= WARNING_THRESHOLD_SECONDS) {
    state = 'WARNING';
  } else {
    state = 'RUNNING';
  }

  const totalCentiseconds = Math.floor(remainingSeconds * 100);
  const minutes = Math.floor(totalCentiseconds / 6000);
  const seconds = Math.floor((totalCentiseconds % 6000) / 100);
  const centiseconds = totalCentiseconds % 100;

  const displayTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(centiseconds).padStart(2, '0')}`;

  return {
    remainingSeconds,
    elapsedSeconds,
    progress,
    state,
    displayTime,
  };
}
