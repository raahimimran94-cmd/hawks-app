'use client';
import { useEffect, useRef, useState } from 'react';

const HELP_STEPS = new Set(['industry', 'confirm', 'intent', 'detail', 'business', 'features', 'style', 'first', 'discover', 'contact', 'email']);
const MID_STEPS = new Set(['detail', 'business', 'features', 'style', 'first', 'discover', 'contact', 'email']);

// Prompt state belongs to this visit, not persistent sessionStorage flags.
// A single scheduler survives chat-step changes and pauses while another dialog is open.
export default function useBuildHelp({ sessionId, step, ready, introReady, help, setHelp, paused, answersCount }) {
  const [cue, setCue] = useState(false);
  const latest = useRef(null);
  latest.current = { step, ready, introReady, help, paused, answersCount };
  const activity = useRef(0);
  useEffect(() => {
    const active = () => { activity.current = Date.now(); };
    window.addEventListener('keydown', active, true);
    window.addEventListener('pointerdown', active, true);
    return () => {
      window.removeEventListener('keydown', active, true);
      window.removeEventListener('pointerdown', active, true);
    };
  }, []);

  useEffect(() => {
    setCue(false);
    if (!sessionId) return;
    const state = { introSeen: false, midSeen: false, cueAt: 0, introDue: Date.now() + 900, midDue: 0, lastDialog: 0 };
    function clearCue() {
      if (state.cueAt) { state.cueAt = 0; setCue(false); }
    }
    const timer = setInterval(() => {
      const current = latest.current;
      const now = Date.now();
      if (current.help) {
        state.introSeen = true;
        if (current.help === 'exit') state.midSeen = true;
        state.lastDialog = now;
        clearCue();
        return;
      }
      if (!HELP_STEPS.has(current.step) || current.paused || document.visibilityState !== 'visible' || now - activity.current < 1400) {
        clearCue();
        state.introDue = now + 900;
        return;
      }
      if (!state.introSeen) {
        // Highlight after the welcome finishes, then open once the current question has finished.
        if (!(current.introReady ?? current.ready)) return;
        if (!state.cueAt && now >= state.introDue) {
          state.cueAt = now;
          setCue(true);
        }
        if (state.cueAt && now - state.cueAt >= 2400 && current.ready) {
          state.introSeen = true;
          state.lastDialog = now;
          clearCue();
          setHelp('expert');
        }
        return;
      }
      if (!state.midSeen && MID_STEPS.has(current.step) && current.answersCount >= 2) {
        state.midDue ||= now + 1800;
        if (current.ready && now >= state.midDue && now - state.lastDialog >= 8000) {
          state.midSeen = true;
          state.lastDialog = now;
          setHelp('exit');
        }
      }
    }, 150);
    return () => clearInterval(timer);
  }, [sessionId, setHelp]);
  return cue;
}
