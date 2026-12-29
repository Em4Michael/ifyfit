const SWATCHES: Record<string, string> = {
  black: '#141316', white: '#ffffff', pink: '#e8588c', gold: '#c9a227', grey: '#8d8a90', gray: '#8d8a90', navy: '#1f2a52', blue: '#2f66c4', red: '#c0262c',
  green: '#2f7d4f', purple: '#6d3f9c', yellow: '#e8c32e', orange: '#dd7224', brown: '#7a4f35', beige: '#d9c6a5', cream: '#f3ead8', burgundy: '#6e1f33', teal: '#1d7f7a',
};
export const swatch = (colour: string) => SWATCHES[colour.trim().toLowerCase()];
