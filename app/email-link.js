'use client';

import { useEffect, useId, useRef, useState } from 'react';

export default function EmailLink({ email, subject = '', className, children }) {
  const [open, setOpen] = useState(false);

  return <>
    <button type="button" className={className || 'email-link'} aria-haspopup="dialog" onClick={() => setOpen(true)}>{children || email}</button>
    {open && <EmailChooser email={email} subject={subject} onClose={() => setOpen(false)}/>}
  </>;
}

function EmailChooser({ email, subject, onClose }) {
  const title = useId();
  const dialog = useRef(null);
  const address = useRef(null);
  const [feedback, setFeedback] = useState('');
  useEffect(() => { dialog.current.showModal(); }, []);

  const outlook = new URLSearchParams({ to: email, subject });
  const gmail = new URLSearchParams({ view: 'cm', fs: '1', to: email, su: subject });
  const mailto = 'mailto:' + email.split('@').map(encodeURIComponent).join('@') + (subject ? '?subject=' + encodeURIComponent(subject) : '');

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setFeedback('Email address copied.');
    } catch {
      address.current?.select();
      setFeedback('Email address selected. You can copy it now.');
    }
  }

  return <dialog className="email-chooser" ref={dialog} aria-labelledby={title} onClose={onClose}>
    <header><h2 id={title}>Open email with</h2><button type="button" aria-label="Close email options" onClick={() => dialog.current.close()}>×</button></header>
    <input aria-label="Recipient email address" value={email} readOnly ref={address} onFocus={event => event.target.select()}/>
    <div className="email-chooser-options">
      <a href={'https://mail.google.com/mail/?' + gmail} target="_blank" rel="noreferrer">Gmail</a>
      <a href={'https://outlook.live.com/mail/deeplink/compose?' + outlook} target="_blank" rel="noreferrer">Outlook.com</a>
      <a href={'https://outlook.office.com/mail/deeplink/compose?' + outlook} target="_blank" rel="noreferrer">Outlook for work or school</a>
      <a href={mailto}>Default email app</a>
    </div>
    <button type="button" className="email-link" onClick={copy}>Copy email</button>
    {feedback && <p role="status">{feedback}</p>}
  </dialog>;
}
