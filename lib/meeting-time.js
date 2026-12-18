export const meetingZones = [
  ['United States', [
    ['America/New_York', 'Eastern (New York)'],
    ['America/Chicago', 'Central (Chicago)'],
    ['America/Denver', 'Mountain (Denver)'],
    ['America/Phoenix', 'Arizona (Phoenix)'],
    ['America/Los_Angeles', 'Pacific (Los Angeles)'],
    ['America/Anchorage', 'Alaska (Anchorage)'],
    ['Pacific/Honolulu', 'Hawaii (Honolulu)'],
  ]],
  ['United Kingdom', [['Europe/London', 'UK (London)']]],
  ['Canada', [
    ['America/St_Johns', 'Newfoundland (St. John’s)'],
    ['America/Halifax', 'Atlantic (Halifax)'],
    ['America/Toronto', 'Eastern (Toronto)'],
    ['America/Winnipeg', 'Central (Winnipeg)'],
    ['America/Regina', 'Saskatchewan (Regina)'],
    ['America/Edmonton', 'Mountain (Edmonton)'],
    ['America/Vancouver', 'Pacific (Vancouver)'],
  ]],
  ['Universal time', [['UTC', 'UTC']]],
];

const labels = new Map(meetingZones.flatMap(([, zones]) => zones));
export const meetingZoneLabel = zone => labels.get(zone) || zone.replaceAll('_', ' ');
export const isListedMeetingZone = zone => labels.has(zone);

export function validMeetingZone(zone) {
  if (zone !== 'UTC' && !/^[A-Za-z_+-]+(?:\/[A-Za-z0-9_+-]+)+$/.test(zone)) return false;
  try {
    new Intl.DateTimeFormat('en', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

export function meetingDateWindow(zone, now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now).map(({ type, value }) => [type, value]));
  const min = `${parts.year}-${parts.month}-${parts.day}`;
  const max = new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day) + 6)).toISOString().slice(0, 10);
  return { min, max };
}
