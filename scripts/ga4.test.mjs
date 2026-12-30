import test from 'node:test';
import assert from 'node:assert/strict';
import { OAuth2Client } from 'google-auth-library';
import { Ga4Error, ga4Issue, ga4OAuthError, ga4ReportError } from '../lib/ga4-errors.js';
import { ga4Dashboard } from '../lib/ga4.js';

test('revoked OAuth grants get reconnect instructions without leaking token request data',()=>{
 const raw={response:{status:400,data:{error:'invalid_grant',error_description:'SENSITIVE_DESCRIPTION'},config:{data:'client_secret=PRIVATE&refresh_token=PRIVATE'}}};
 const issue=ga4Issue(ga4OAuthError(raw));
 assert.equal(issue.code,'invalid_grant');assert.equal(issue.stage,'oauth');
 assert.match(issue.title,/Reconnect/);assert.ok(issue.steps.some(s=>s.includes('GA4_REFRESH_TOKEN')));
 assert.doesNotMatch(JSON.stringify(issue),/PRIVATE|SENSITIVE_DESCRIPTION/);
});
test('a rejected OAuth client is distinguished from an expired grant',()=>{
 const issue=ga4Issue(ga4OAuthError({response:{status:401,data:{error:'invalid_client'}}}));
 assert.equal(issue.code,'invalid_client');assert.match(issue.title,/OAuth client/);
});
test('disabled API and insufficient scope do not report a revoked token',()=>{
 for(const reason of ['SERVICE_DISABLED','ACCESS_TOKEN_SCOPE_INSUFFICIENT']){
  const issue=ga4Issue(ga4ReportError(403,{error:{status:'PERMISSION_DENIED',details:[{reason}],message:'PRIVATE'}},'runReport'));
  assert.equal(issue.code,reason);assert.equal(issue.report,'runReport');assert.doesNotMatch(JSON.stringify(issue),/PRIVATE|expired/);
 }
});
test('transient failures and quotas do not request unnecessary reauthorization',()=>{
 for(const error of [new Ga4Error({status:503}),new Ga4Error({status:429}),new Ga4Error({reason:'network'})]){
  const issue=ga4Issue(error);assert.equal(issue.steps.length,0);assert.doesNotMatch(issue.title,/Reconnect/);
 }
});
test('unknown errors never expose arbitrary messages or request headers',()=>{
 const issue=ga4Issue({message:'PRIVATE',response:{config:{headers:{Authorization:'Bearer PRIVATE'}}}});
 assert.equal(issue.code,'GA4_ERROR');assert.doesNotMatch(JSON.stringify(issue),/PRIVATE/);
});
test('dashboard preserves invalid_grant from the Google auth client',async t=>{
 const names=['GA4_PROPERTY_ID','GA4_OAUTH_CLIENT_ID','GA4_OAUTH_CLIENT_SECRET','GA4_REFRESH_TOKEN'];
 const before=names.map(n=>process.env[n]);
 t.after(()=>names.forEach((n,i)=>before[i]===undefined?delete process.env[n]:process.env[n]=before[i]));
 Object.assign(process.env,{GA4_PROPERTY_ID:'123456',GA4_OAUTH_CLIENT_ID:'test-client',GA4_OAUTH_CLIENT_SECRET:'test-secret',GA4_REFRESH_TOKEN:'test-refresh'});
 t.mock.method(OAuth2Client.prototype,'getAccessToken',async()=>{throw {response:{status:400,data:{error:'invalid_grant'},config:{data:'PRIVATE'}}};});
 await assert.rejects(ga4Dashboard(7),error=>error instanceof Ga4Error&&error.reason==='invalid_grant'&&error.stage==='oauth');
});
test('dashboard retains the failing report type and API reason',async t=>{
 const names=['GA4_PROPERTY_ID','GA4_OAUTH_CLIENT_ID','GA4_OAUTH_CLIENT_SECRET','GA4_REFRESH_TOKEN'];
 const before=names.map(n=>process.env[n]);
 t.after(()=>names.forEach((n,i)=>before[i]===undefined?delete process.env[n]:process.env[n]=before[i]));
 Object.assign(process.env,{GA4_PROPERTY_ID:'123456',GA4_OAUTH_CLIENT_ID:'test-client',GA4_OAUTH_CLIENT_SECRET:'test-secret',GA4_REFRESH_TOKEN:'test-refresh'});
 t.mock.method(OAuth2Client.prototype,'getAccessToken',async()=>({token:'test-access'}));
 t.mock.method(globalThis,'fetch',async()=>new Response(JSON.stringify({error:{status:'PERMISSION_DENIED',details:[{reason:'SERVICE_DISABLED'}],message:'PRIVATE'}}),{status:403,headers:{'Content-Type':'application/json'}}));
 await assert.rejects(ga4Dashboard(7),error=>error instanceof Ga4Error&&error.reason==='SERVICE_DISABLED'&&error.report==='runReport');
});