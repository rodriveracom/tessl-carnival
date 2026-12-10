import { theme } from '../carnival';

const { colors } = theme;

/**
 * The midway map's pastel palette: a baby-blue to lavender sky, mint grass and
 * pink paths. Tent reds, creams and golds come from the
 * carnival theme; the sky, grass, paths and other scenery shades only the map
 * uses live here.
 */
export const palette = {
  sky: '#a8dcf5',
  skyHigh: '#c3aef0',
  cloud: '#ffffff',
  cloudShade: '#f1e4fb',
  haze: '#bfe8de',

  grass: '#9fe0b4',
  grassDark: '#86cf9e',
  grassEdge: '#72bd8b',
  grassLight: '#b8edc8',
  path: '#ffe3ec',
  pathShade: '#f7c6d6',
  hedge: '#7cc99a',
  hedgeDark: '#63b383',
  hedgeLight: '#97dcae',
  shadow: 'rgba(120, 80, 140, 0.22)',

  red: colors.stripeA,
  redShade: '#b8283a',
  cream: colors.stripeB,
  creamShade: '#e3d9c2',
  gold: colors.accent,
  goldShade: '#e0a91c',
  blue: '#2b8ccc',
  blueShade: '#1f6aa0',
  sky2: colors.water,
  pink: '#f59ac0',
  pinkShade: '#e076a4',
  purple: '#c084fc',
  wood: colors.wood,
  woodDark: '#6b4429',
  woodLight: '#b7834f',
  board: '#c8955b',
  metal: '#e9e4f2',
  metalShade: '#b9b0cc',
  ink: colors.background,
  opening: '#4a2a28',
  closed: '#a99cc4',
  closedShade: '#8a7daa',
  white: '#ffffff',

  skins: ['#f1c27d', '#c68642', '#8d5524', '#e0ac69', '#ffdbac'],
  hairs: ['#3b2219', '#1b1035', '#a55728', '#e6c35c', '#6b4429'],
  shirts: [colors.water, '#7bd389', '#b48ee0', colors.danger, '#2b8ccc', colors.stripeB],
  pants: ['#2d3a6b', '#3b2a4f', '#5a4a3a'],
  bunting: [colors.stripeA, colors.accent, '#f59ac0', '#c084fc', colors.stripeB],
  balloons: ['#f59ac0', colors.accent, '#c084fc', colors.water, '#7bd389'],
} as const;
