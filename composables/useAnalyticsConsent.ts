export type AnalyticsConsent = "accepted" | "declined";

export const analyticsConsentKey = "site-analytics-consent-v2";

export const useAnalyticsConsent = () =>
  useState<AnalyticsConsent | null>("analytics-consent", () => null);
