import type { ImageSourcePropType } from 'react-native';

// Static requires are required by React Native's bundler.
export const companyLogos: Record<string, ImageSourcePropType> = {
  NBM: require('../../assets/images/nationalbank.png'),
  ILLOVO: require('../../assets/images/illovo.png'),
  SUNBIRD: require('../../assets/images/sunbird.png'),
  STANDARD: require('../../assets/images/standardbank.jpg'),
  MPICO: require('../../assets/images/mpico.jpg'),
  PRESS: require('../../assets/images/press.jpg'),
  FDHB: require('../../assets/images/fdhb.png'),
  NICO: require('../../assets/images/nico.png'),
  TNM: require('../../assets/images/tnm.png'),
};

export const userAvatar = require('../../assets/images/user.png');
