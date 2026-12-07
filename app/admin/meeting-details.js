export function MeetingDetails({ request }) {
  return <div className="ad-meeting-details">
    <b>{request.meeting_purpose}</b>
    <small>Preferred date <time dateTime={request.meeting_date}>{request.meeting_date}</time></small>
    {request.meeting_message && <p>{request.meeting_message}</p>}
  </div>;
}

export function MeetingAppLink({ code }) {
  if (!code || !/^[A-Za-z0-9_-]{1,4000}$/.test(code)) return null;
  return <a className="ad-btn sm" href={'/app/' + code} target="_blank" rel="noreferrer">Open built app</a>;
}
