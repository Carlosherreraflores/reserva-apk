export const THEME = {
  colors: {
    primary: '#1f578d',
    primaryDark: '#143a60',
    primaryLight: '#d9e8f5',
    background: '#f3f6fb',
    card: '#ffffff',
    text: '#172233',
    textMuted: '#6d7b90',
    border: '#d7e0ea',
    success: '#16a34a',
    successLight: '#dcfce7',
    warning: '#b26a00',
    warningLight: '#fdf3e0',
    danger: '#c0392b',
    dangerLight: '#fdecea',
    white: '#ffffff',
  },
  shadow: {
    shadowColor: '#0d2341',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  borderRadius: {
    sm: 8,
    md: 14,
    lg: 20,
    full: 9999,
  }
};

/**
 * Returns a HSL color string and light background based on cabin hue.
 */
export function getCabinColor(hue: number = 200) {
  return {
    primary: `hsl(${hue}, 75%, 40%)`,
    light: `hsl(${hue}, 85%, 94%)`,
    border: `hsl(${hue}, 60%, 75%)`,
    text: `hsl(${hue}, 85%, 25%)`,
  };
}

