import { randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { OAuth2Client } from 'google-auth-library';

const port = 53682;
const redirectUri = `http://localhost:${port}/oauth2callback`;
const scope = 'https://www.googleapis.com/auth/analytics.readonly';
const rl = createInterface({ input: stdin, output: stdout });

function readSecret(prompt) {
  if (!stdin.isTTY || typeof stdin.setRawMode !== 'function') {
    throw new Error('Run this script in an interactive terminal to enter the client secret safely.');
  }
  stdout.write(prompt);
  stdin.setRawMode(true);
  stdin.resume();
  stdin.setEncoding('utf8');
  return new Promise((resolve, reject) => {
    let value = '';
    const cleanup = () => {
      stdin.removeListener('data', onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write('\n');
    };
    const onData = input => {
      for (const character of input) {
        if (character === '\u0003') {
          cleanup();
          reject(new Error('Cancelled.'));
          return;
        }
        if (character === '\r' || character === '\n') {
          cleanup();
          resolve(value);
          return;
        }
        if (character === '\u007f' || character === '\b') {
          value = value.slice(0, -1);
        } else {
          value += character;
        }
      }
    };
    stdin.on('data', onData);
  });
}

let server;
try {
  const clientId = (await rl.question('OAuth Client ID: ')).trim();
  rl.close();
  const clientSecret = await readSecret('OAuth Client Secret (input hidden): ');
  const oauth = new OAuth2Client(clientId, clientSecret, redirectUri);
  const state = randomBytes(24).toString('hex');
  const authUrl = oauth.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: [scope],
    state,
  });

  server = createServer(async (request, response) => {
    const url = new URL(request.url, redirectUri);
    if (url.pathname !== '/oauth2callback') {
      response.writeHead(404).end('Not found.');
      return;
    }
    if (url.searchParams.get('state') !== state || url.searchParams.has('error')) {
      response.writeHead(400).end('Authorization failed. Return to the terminal for details.');
      console.error('OAuth authorization was cancelled or state validation failed.');
      server.close();
      return;
    }
    try {
      const { tokens } = await oauth.getToken(url.searchParams.get('code'));
      if (!tokens.refresh_token) throw new Error('Google did not return a refresh token.');
      response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' })
        .end('Authorization complete. You can close this tab and return to the terminal.');
      console.log('\nRefresh token (keep private; add it to Vercel as GA4_REFRESH_TOKEN):\n' + tokens.refresh_token);
      server.close();
    } catch (error) {
      response.writeHead(500).end('Token exchange failed. Check the OAuth client and redirect URI.');
      console.error('OAuth token exchange failed:', error.code || error.name);
      server.close();
      process.exitCode = 1;
    }
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  console.log('\nOpen this URL in your browser and authorize your GA4 Viewer account:\n' + authUrl);
  console.log('\nAfter Google redirects back, the refresh token will appear only in this terminal.');
} catch (error) {
  rl.close();
  if (server?.listening) server.close();
  console.error(error.message);
  process.exitCode = 1;
}
