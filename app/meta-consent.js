export default function MetaConsent() {
  return <label style={{ display: 'flex', gap: '0.5em', alignItems: 'baseline', fontSize: '0.875rem' }}>
    <input type="checkbox" name="metaConsent" value="yes" style={{ width: 'auto' }}/>
    <span>I agree to share my submission and contact details with Meta to measure advertising.</span>
  </label>;
}
