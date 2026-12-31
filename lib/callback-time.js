import { meetingDateWindow, validMeetingZone } from './meeting-time.js';

export function callbackClock(zone, now = new Date()) {
  if (!validMeetingZone(zone)) throw new Error('Invalid time zone');
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(p => [p.type, p.value]));
  return { date: parts.year + '-' + parts.month + '-' + parts.day, time: parts.hour + ':' + parts.minute };
}

export function callbackSlots(date, zone, now = new Date()) {
  const window = meetingDateWindow(zone, now);
  if (date < window.min || date > window.max) return [];
  const clock = callbackClock(zone, now);
  const earliest = Number(clock.time.slice(0,2)) * 60 + Number(clock.time.slice(3)) + 30;
  return Array.from({length:17}, (_, i) => 9 * 60 + i * 30)
    .filter(minutes => date !== clock.date || minutes >= earliest)
    .map(minutes => String(Math.floor(minutes / 60)).padStart(2,'0') + ':' + String(minutes % 60).padStart(2,'0'));
}
