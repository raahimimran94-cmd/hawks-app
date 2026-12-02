import AccountForm from '../account-form';
export default async function Login({ searchParams }) {
  const { confirmation } = await searchParams;
  return <main className="login-page"><a className="brand" href="/">◢ Hawks</a><section className="login-panel"><h1>Log in to Hawks</h1>{confirmation === 'failed' && <p>Open the email link in the browser where you signed up, or log in if you already confirmed.</p>}<AccountForm/></section></main>;
}
