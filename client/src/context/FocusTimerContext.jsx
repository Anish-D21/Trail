import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';

const FocusTimerContext = createContext(null);

const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

// Gentle Web Audio chime when a Pomodoro interval ends
function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.5);
    });
  } catch {
    // Ignore audio context restriction errors
  }
}

export function FocusTimerProvider({ children }) {
  const { addToast } = useToast();
  const { user } = useAuth();
  const [mode, setMode] = useState('focus'); // 'focus' | 'break'
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [attachedCheckpoint, setAttachedCheckpoint] = useState(null);
  const [completedSessions, setCompletedSessions] = useState(0);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  // Reset timer state whenever the signed-in user changes or logs out
  useEffect(() => {
    setIsRunning(false);
    setIsExpanded(false);
    setAttachedCheckpoint(null);
    setCompletedSessions(0);
    setMode('focus');
    setSecondsLeft(FOCUS_SECONDS);
  }, [user?.id]);

  useEffect(() => {
    if (!isRunning) return undefined;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          playGentleChime();
          const finishedMode = modeRef.current;
          if (finishedMode === 'focus') {
            setCompletedSessions((s) => s + 1);
            addToast('Focus block complete! Time for a 5-minute break.', 'celebrate', 5000);
            setMode('break');
            setIsRunning(false);
            return BREAK_SECONDS;
          } else {
            addToast('Break finished! Ready for another focus block.', 'info', 4500);
            setMode('focus');
            setIsRunning(false);
            return FOCUS_SECONDS;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, addToast]);

  const startTimer = useCallback(() => setIsRunning(true), []);
  const pauseTimer = useCallback(() => setIsRunning(false), []);

  const resetTimer = useCallback((targetMode = modeRef.current) => {
    setIsRunning(false);
    setMode(targetMode);
    setSecondsLeft(targetMode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
  }, []);

  const switchMode = useCallback((nextMode) => {
    setIsRunning(false);
    setMode(nextMode);
    setSecondsLeft(nextMode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
  }, []);

  const attachCheckpoint = useCallback(
    (checkpoint, roadmapTitle = '') => {
      setAttachedCheckpoint({
        id: checkpoint._id,
        title: checkpoint.title,
        roadmapTitle,
      });
      setMode('focus');
      setSecondsLeft(FOCUS_SECONDS);
      setIsRunning(true);
      setIsExpanded(true);
      addToast(`Focus timer started for "${checkpoint.title}"`, 'info');
    },
    [addToast]
  );

  const detachCheckpoint = useCallback(() => {
    setAttachedCheckpoint(null);
  }, []);

  const totalSeconds = mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS;
  const progressPercent = Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100);

  return (
    <FocusTimerContext.Provider
      value={{
        mode,
        secondsLeft,
        isRunning,
        isExpanded,
        setIsExpanded,
        attachedCheckpoint,
        completedSessions,
        progressPercent,
        startTimer,
        pauseTimer,
        resetTimer,
        switchMode,
        attachCheckpoint,
        detachCheckpoint,
      }}
    >
      {children}
    </FocusTimerContext.Provider>
  );
}

export const useFocusTimer = () => {
  const ctx = useContext(FocusTimerContext);
  if (!ctx) throw new Error('useFocusTimer must be used inside FocusTimerProvider');
  return ctx;
};
