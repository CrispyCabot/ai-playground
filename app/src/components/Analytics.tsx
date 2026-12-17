import { ConsentBanner, startGoogleAnalytics, useScreenViews } from '@chrisbridewell/analytics';
import { useLocation } from 'react-router';
import { experiments } from '../experiments/registry.js';

const measurementId: string | undefined = import.meta.env.VITE_GA_MEASUREMENT_ID;
if (measurementId) startGoogleAnalytics(measurementId);

export const analyticsBuiltIn = Boolean(measurementId);

const SCREENS = ['/', ...experiments.map(({ slug }) => `/${slug}`)];

export function Analytics() {
  useScreenViews(useLocation().pathname, SCREENS);
  return analyticsBuiltIn ? (
    <ConsentBanner appName="AI Playground" privacyUrl="https://chrisbridewell.dev/privacy#analytics" />
  ) : null;
}
