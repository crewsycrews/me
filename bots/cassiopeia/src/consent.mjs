export const consentVersion = '2026-12-22';

export function acceptedConsent(data) {
  return data?.consent === true && data.consentVersion === consentVersion;
}
