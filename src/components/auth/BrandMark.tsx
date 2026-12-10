import { Image } from 'react-native';

import { useTheme } from '@/theme';

const wordmarkOnDark = require('../../../assets/images/white SharesOrbit Fintech Orbit Logo.png');
const wordmarkOnLight = require('../../../assets/images/SharesOrbit Fintech Logo.png');

interface BrandMarkProps {
  height?: number;
  /**
   * Force the wordmark variant for the background it sits on. When omitted it
   * follows the active theme, so light screens get the dark wordmark and dark
   * screens keep the white one.
   */
  onDark?: boolean;
}

/**
 * Compact SharesOrbit wordmark used on onboarding and auth screens.
 * Placed in the upper-left corner so every entry point feels consistent.
 */
export function BrandMark({ height = 32, onDark }: BrandMarkProps) {
  const { scheme } = useTheme();
  const isOnDark = onDark ?? scheme === 'dark';

  return (
    <Image
      source={isOnDark ? wordmarkOnDark : wordmarkOnLight}
      style={{ height, width: height * 3 }}
      resizeMode="contain"
      accessible
      accessibilityLabel="SharesOrbit logo"
    />
  );
}
