import { Image } from 'react-native';

const wordmark = require('../../../assets/images/white SharesOrbit Fintech Orbit Logo.png');

interface BrandMarkProps {
  height?: number;
}

/**
 * Compact SharesOrbit wordmark used on onboarding and auth screens.
 * Placed in the upper-left corner so every entry point feels consistent.
 */
export function BrandMark({ height = 32 }: BrandMarkProps) {
  return (
    <Image
      source={wordmark}
      style={{ height, width: height * 3 }}
      resizeMode="contain"
      accessible
      accessibilityLabel="SharesOrbit logo"
    />
  );
}
