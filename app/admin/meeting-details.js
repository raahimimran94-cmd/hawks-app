import { meetingZoneLabel } from '../../lib/meeting-time';

export function MeetingDetails({ request }) {
  const time = request.meeting_time?.slice(0, 5);
  const dateTime = request.meeting_date + (time ? 'T' + time : '');
  return <div className="ad-meeting-details">
    <b>{request.meeting_purpose}</b>
    <small>Preferred <time dateTime={dateTime}>{request.meeting_date}{time && ' at ' + time}</time>
      {request.meeting_time_zone && ' · ' + meetingZoneLabel(request.meeting_time_zone)}
    </small>
    {request.meeting_message && <p>{request.meeting_message}</p>}
  </div>;
}

export function MeetingAppLink({ code }) {
  if (!code || !/^[A-Za-z0-9_-]{1,4000}$/.test(code)) return null;
  return <a className="ad-btn sm" href={'/app/' + code} target="_blank" rel="noreferrer">Open built app</a>;
}
