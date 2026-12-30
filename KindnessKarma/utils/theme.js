export const colors = {
  purple: '#7C4DFF',
  pink: '#FF6B9D',
  yellow: '#FFD166',
  white: '#FFFFFF',
  green: '#22C55E',
  background: '#F8F6FF',
  text: '#1F1B2E',
  textSecondary: '#6B647A',
  border: '#E6E0F2',
};

export const typography = {
  fontSizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 22,
    xxl: 28,
    display: 34,
  },
  fontWeights: {
    regular: /** @type {'400'} */ ('400'),
    medium: /** @type {'500'} */ ('500'),
    semibold: /** @type {'600'} */ ('600'),
    bold: /** @type {'700'} */ ('700'),
  },
  lineHeights: {
    tight: 18,
    normal: 22,
    relaxed: 26,
    heading: 34,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 6,
  md: 12,
  lg: 18,
  xl: 24,
  full: 9999,
};

export const theme = {
  colors,
  typography,
  spacing,
  borderRadius,
};

export default theme;
