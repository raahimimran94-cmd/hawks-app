// Only allowlisted diagnostics may reach logs or the admin UI. OAuth errors can
// contain request objects with client secrets and refresh tokens; never serialize them.
const oauthReasons=new Set(['invalid_grant','invalid_client','unauthorized_client','access_denied']);
const apiReasons=new Set(['SERVICE_DISABLED','ACCESS_TOKEN_SCOPE_INSUFFICIENT','PERMISSION_DENIED','INVALID_ARGUMENT','RESOURCE_EXHAUSTED','UNAUTHENTICATED','NOT_FOUND','UNAVAILABLE','INTERNAL']);
export class Ga4Error extends Error {
 constructor({stage='report',status=0,reason='unknown',report='' }={}){
  super('Google Analytics request failed.');this.name='Ga4Error';this.stage=stage;
  this.status=Number(status)||0;this.code=this.status||'GA4_ERROR';
  this.reason=oauthReasons.has(reason)||apiReasons.has(reason)||['network','missing_token'].includes(reason)?reason:'unknown';
  this.report=['runReport','runRealtimeReport'].includes(report)?report:'';
 }
}
export function ga4OAuthError(error){
 const status=Number(error?.response?.status||error?.status||error?.code)||0;
 const raw=error?.response?.data;
 return new Ga4Error({stage:'oauth',status,reason:typeof raw?.error==='string'?raw.error:status?'unknown':'network'});
}
export function ga4ReportError(status,payload,report){
 const error=payload?.error;
 const detailReason=error?.details?.map(x=>x.reason).find(x=>apiReasons.has(x));
 return new Ga4Error({stage:'report',status,report,reason:detailReason||error?.status||'unknown'});
}
export function ga4Issue(error){
 const e=error instanceof Ga4Error?error:new Ga4Error();
 let title='Google Analytics reports are unavailable',message='Google did not complete the report request. Retry, then check the GA4 runtime error code if it continues.',steps=[];
 if(e.reason==='invalid_grant'){
  title='Reconnect your Google Analytics account';
  message='Google rejected the saved authorization. The refresh token has expired, been revoked, or requires you to sign in again.';
  steps=['In Google Cloud, check Google Auth Platform > Audience. If the app is External and still in Testing, publish it to Production before authorizing again. Testing authorizations for Analytics expire after 7 days.','Run node scripts/ga4-oauth-token.mjs locally and authorize the Google account that can view this GA4 property.','Replace only GA4_REFRESH_TOKEN in the Vercel Production environment with the new token, then redeploy. Keep the OAuth client ID and secret that issued this token.'];
 }else if(['invalid_client','unauthorized_client'].includes(e.reason)){
  title='Check the Google OAuth client';message='Google rejected the OAuth client credentials.';
  steps=['Check that GA4_OAUTH_CLIENT_ID and GA4_OAUTH_CLIENT_SECRET belong to the same active Google Cloud OAuth client that issued GA4_REFRESH_TOKEN.','If that client was replaced or deleted, authorize the active client again and update the matching credentials in Vercel, then redeploy.'];
 }else if(e.reason==='SERVICE_DISABLED'){
  title='Enable the Google Analytics Data API';message='Google reports that the Data API is disabled for the OAuth client project.';
  steps=['Enable Google Analytics Data API in the Google Cloud project that owns your OAuth client, then retry.'];
 }else if(e.reason==='ACCESS_TOKEN_SCOPE_INSUFFICIENT'){
  title='Google Analytics read permission is missing';message='The Google authorization does not include the required Analytics read scope.';
  steps=['Run node scripts/ga4-oauth-token.mjs and approve Analytics read access, then update GA4_REFRESH_TOKEN in Vercel and redeploy.'];
 }else if(e.reason==='access_denied'||e.status===403){
  title='Check access to the GA4 property';message='Google denied access to this Analytics property.';
  steps=['In GA4 Admin > Property access management, confirm that the Google account used for authorization has Viewer access or higher.','Confirm GA4_PROPERTY_ID is the numeric property ID, not a Measurement ID starting with G-.'];
 }else if(e.status===401||e.reason==='missing_token'){
  title='Google Analytics authorization failed';message='Google did not accept the authorization for this report.';
  steps=['Authorize the Google account again with node scripts/ga4-oauth-token.mjs, update GA4_REFRESH_TOKEN in Vercel and redeploy.'];
 }else if(e.status===429){
  title='Google Analytics quota reached';message='Google is temporarily limiting report requests. Wait a little before retrying.';
 }else if(e.status>=500||e.reason==='network'){
  title='Google Analytics is temporarily unreachable';message='The connection to Google failed. Retry shortly; this error alone does not mean your saved credentials have expired.';
 }else if(e.status===400){
  title='Google rejected an Analytics report';message='A report request was rejected. Check the property configuration and the report type shown below.';
 }else if(e.status===404){
  title='Google Analytics property was not found';message='Check the numeric GA4_PROPERTY_ID and the authorized account access.';
 }
 return {title,message,steps,code:e.reason==='unknown'?(e.status?'HTTP '+e.status:'GA4_ERROR'):e.reason,status:e.status,stage:e.stage,report:e.report};
}
