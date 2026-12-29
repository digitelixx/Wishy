import {
  BUSINESS_COLUMNS,
  GREETINGS_COLUMNS,
  INVITATIONS_COLUMNS,
  WISHES_COLUMNS,
} from './navMenus';
import type { CatalogSectionId } from '@greeting-platform/shared';
import type { TrendingFrameSpec } from '../components/ExploreTrendingSection';

export type SuperCategoryGroup = CatalogSectionId;

export interface SuperCategoryMeta {
  id: string;
  name: string;
  group: SuperCategoryGroup;
  subCategories: string[];
  /** Soft pastel card background gradient for the Image-4 horizontal strip */
  tileGradient: string;
  /** Miniature preview card colors on the right side of the Image-4 tile */
  miniBg: string;
  miniBorder: string;
  miniText: string;
  miniAccent: string;
  miniSymbol: string;
  miniRotate: string;
  /** Default palette cycle used to render curated frames for sub-categories */
  framePalettes: Array<{
    bg: string;
    border: string;
    textColor: string;
    accentColor: string;
    symbol: string;
    fontStyle: 'serif' | 'italic' | 'sans';
  }>;
}

function slugifyId(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const STYLE_MAP: Record<string, Omit<SuperCategoryMeta, 'id' | 'name' | 'group' | 'subCategories'>> = {
  'Pre-Wedding': {
    tileGradient: 'linear-gradient(135deg, #ffd1dc 0%, #ffe6c7 52%, #e9d5ff 100%)',
    miniBg: '#fdf2f8',
    miniBorder: '#ec4899',
    miniText: '#831843',
    miniAccent: '#d97706',
    miniSymbol: '◇',
    miniRotate: '-rotate-[4deg]',
    framePalettes: [
      { bg: '#6e1f2f', border: '#e2bc78', textColor: '#fdf1dc', accentColor: '#f2d59b', symbol: '✧', fontStyle: 'italic' },
      { bg: '#fff4e6', border: '#f0b865', textColor: '#7c3512', accentColor: '#c94f2a', symbol: '❋', fontStyle: 'serif' },
      { bg: '#f7eef5', border: '#e2bedb', textColor: '#6b2152', accentColor: '#c59a42', symbol: '❀', fontStyle: 'italic' },
      { bg: '#163d2d', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '◇', fontStyle: 'serif' },
    ],
  },
  Wedding: {
    tileGradient: 'linear-gradient(135deg, #f5d0fe 0%, #fde2e4 52%, #fef3c7 100%)',
    miniBg: '#0e192b',
    miniBorder: '#d8b66c',
    miniText: '#f2d59b',
    miniAccent: '#dfb663',
    miniSymbol: '✦',
    miniRotate: 'rotate-[6deg]',
    framePalettes: [
      { bg: '#0e192b', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '✦', fontStyle: 'serif' },
      { bg: '#faf4e8', border: '#dfcaa0', textColor: '#0e1726', accentColor: '#c59a42', symbol: '❋', fontStyle: 'italic' },
      { bg: '#6e1f2f', border: '#e2bc78', textColor: '#fdf1dc', accentColor: '#f2d59b', symbol: '✧', fontStyle: 'italic' },
      { bg: '#163d2d', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '◇', fontStyle: 'serif' },
      { bg: '#f7eef0', border: '#e2cbd1', textColor: '#6f2432', accentColor: '#c59a42', symbol: '❀', fontStyle: 'italic' },
      { bg: '#fcf3dc', border: '#e6c97a', textColor: '#8c6218', accentColor: '#cf8b1b', symbol: '✶', fontStyle: 'serif' },
      { bg: '#ffffff', border: '#e4d4af', textColor: '#0e1726', accentColor: '#b98e3b', symbol: '✦', fontStyle: 'serif' },
    ],
  },
  Birthday: {
    tileGradient: 'linear-gradient(135deg, #fed7aa 0%, #fbcfe8 52%, #fef08a 100%)',
    miniBg: '#7b2520',
    miniBorder: '#e5bc73',
    miniText: '#fcf3e3',
    miniAccent: '#f2d59b',
    miniSymbol: '✶',
    miniRotate: '-rotate-[5deg]',
    framePalettes: [
      { bg: '#f8f1e4', border: '#e3c89c', textColor: '#0e1726', accentColor: '#e35c36', symbol: '✶', fontStyle: 'sans' },
      { bg: '#0e192b', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '✦', fontStyle: 'serif' },
      { bg: '#f7ebf0', border: '#e6cad6', textColor: '#7d2649', accentColor: '#c59a42', symbol: '✧', fontStyle: 'italic' },
      { bg: '#7b2520', border: '#e5bc73', textColor: '#fcf3e3', accentColor: '#f2d59b', symbol: '★', fontStyle: 'sans' },
      { bg: '#142a22', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '❋', fontStyle: 'serif' },
      { bg: '#eef3f9', border: '#ccd8e8', textColor: '#163056', accentColor: '#c59a42', symbol: '◇', fontStyle: 'italic' },
      { bg: '#fcf6e6', border: '#e5cf9d', textColor: '#8d641d', accentColor: '#1d4935', symbol: '★', fontStyle: 'sans' },
    ],
  },
  'New Baby': {
    tileGradient: 'linear-gradient(135deg, #fce8e6 0%, #fff6f3 100%)',
    miniBg: '#faeae3',
    miniBorder: '#e2c0b6',
    miniText: '#7a332d',
    miniAccent: '#c59a42',
    miniSymbol: '☾',
    miniRotate: 'rotate-[5deg]',
    framePalettes: [
      { bg: '#fff8f5', border: '#e8cfc7', textColor: '#7a332d', accentColor: '#c59a42', symbol: '☾', fontStyle: 'italic' },
      { bg: '#eef4f8', border: '#ccdae6', textColor: '#1f3e5c', accentColor: '#c59a42', symbol: '✧', fontStyle: 'italic' },
      { bg: '#edf4ef', border: '#c8dccd', textColor: '#1b4735', accentColor: '#b98e3b', symbol: '◇', fontStyle: 'serif' },
      { bg: '#fcf5e3', border: '#e6cf9b', textColor: '#8c5e17', accentColor: '#1d4935', symbol: '❋', fontStyle: 'serif' },
      { bg: '#fbf4f6', border: '#e6ced6', textColor: '#7a2f46', accentColor: '#c59a42', symbol: '✦', fontStyle: 'italic' },
      { bg: '#ffffff', border: '#e5d9c2', textColor: '#0e1726', accentColor: '#c59a42', symbol: '★', fontStyle: 'sans' },
      { bg: '#15253e', border: '#e2c278', textColor: '#f6e3b8', accentColor: '#f2d59b', symbol: '☾', fontStyle: 'italic' },
    ],
  },
  'Baby & Kids': {
    tileGradient: 'linear-gradient(135deg, #bae6fd 0%, #fbcfe8 52%, #fef3c7 100%)',
    miniBg: '#eff6ff',
    miniBorder: '#f472b6',
    miniText: '#1e3a8a',
    miniAccent: '#f472b6',
    miniSymbol: '☾',
    miniRotate: 'rotate-[5deg]',
    framePalettes: [
      { bg: '#fff8f5', border: '#e8cfc7', textColor: '#7a332d', accentColor: '#c59a42', symbol: '☾', fontStyle: 'italic' },
      { bg: '#eef4f8', border: '#ccdae6', textColor: '#1f3e5c', accentColor: '#c59a42', symbol: '✧', fontStyle: 'italic' },
      { bg: '#edf4ef', border: '#c8dccd', textColor: '#1b4735', accentColor: '#b98e3b', symbol: '◇', fontStyle: 'serif' },
      { bg: '#fcf5e3', border: '#e6cf9b', textColor: '#8c5e17', accentColor: '#1d4935', symbol: '❋', fontStyle: 'serif' },
    ],
  },
  'Puja & Ceremonies': {
    tileGradient: 'linear-gradient(135deg, #fed7aa 0%, #fde68a 52%, #bbf7d0 100%)',
    miniBg: '#fff7ed',
    miniBorder: '#ea580c',
    miniText: '#7c2d12',
    miniAccent: '#16a34a',
    miniSymbol: '✺',
    miniRotate: '-rotate-[4deg]',
    framePalettes: [
      { bg: '#efe4d4', border: '#d9a472', textColor: '#5c321b', accentColor: '#c45b2b', symbol: '✺', fontStyle: 'serif' },
      { bg: '#174333', border: '#dfb663', textColor: '#f7e1ad', accentColor: '#dfb663', symbol: '✦', fontStyle: 'italic' },
      { bg: '#fcf2e3', border: '#e6ca9c', textColor: '#8a4a16', accentColor: '#1d4935', symbol: '❋', fontStyle: 'serif' },
      { bg: '#6e242a', border: '#e2bc78', textColor: '#fdf1dc', accentColor: '#f2d59b', symbol: '◇', fontStyle: 'serif' },
    ],
  },
  Parties: {
    tileGradient: 'linear-gradient(135deg, #c4b5fd 0%, #fbcfe8 52%, #fde68a 100%)',
    miniBg: '#312e81',
    miniBorder: '#facc15',
    miniText: '#ffffff',
    miniAccent: '#f472b6',
    miniSymbol: '✴',
    miniRotate: 'rotate-[5deg]',
    framePalettes: [
      { bg: '#312e81', border: '#facc15', textColor: '#ffffff', accentColor: '#f472b6', symbol: '✴', fontStyle: 'sans' },
      { bg: '#0d182b', border: '#dfb663', textColor: '#f5dba0', accentColor: '#dfb663', symbol: '✦', fontStyle: 'serif' },
      { bg: '#6e153e', border: '#f7c85c', textColor: '#fff6e5', accentColor: '#f7c85c', symbol: '✺', fontStyle: 'italic' },
      { bg: '#174d36', border: '#f6d58c', textColor: '#ffffff', accentColor: '#f6d58c', symbol: '❋', fontStyle: 'serif' },
    ],
  },
  'Business Events': {
    tileGradient: 'linear-gradient(135deg, #bfdbfe 0%, #ddd6fe 52%, #fde68a 100%)',
    miniBg: '#0f172a',
    miniBorder: '#e2bc6d',
    miniText: '#f5dba0',
    miniAccent: '#e2bc6d',
    miniSymbol: '◆',
    miniRotate: 'rotate-[4deg]',
    framePalettes: [
      { bg: '#0e1726', border: '#c59a42', textColor: '#ffffff', accentColor: '#dfb663', symbol: '◆', fontStyle: 'sans' },
      { bg: '#173054', border: '#dfb663', textColor: '#f5dba0', accentColor: '#dfb663', symbol: '◇', fontStyle: 'sans' },
      { bg: '#f4f5f7', border: '#cfd6e0', textColor: '#0e1726', accentColor: '#c59a42', symbol: '✦', fontStyle: 'sans' },
      { bg: '#ffffff', border: '#d8dfe9', textColor: '#0e1726', accentColor: '#173054', symbol: '◆', fontStyle: 'sans' },
    ],
  },
  Anniversary: {
    tileGradient: 'linear-gradient(135deg, #a7f3d0 0%, #d9f99d 50%, #fef08a 100%)',
    miniBg: '#174333',
    miniBorder: '#dfb663',
    miniText: '#f7e1ad',
    miniAccent: '#dfb663',
    miniSymbol: '❋',
    miniRotate: '-rotate-[4deg]',
    framePalettes: [
      { bg: '#174333', border: '#dfb663', textColor: '#f7e1ad', accentColor: '#dfb663', symbol: '❋', fontStyle: 'serif' },
      { bg: '#f2f4f8', border: '#cfd8e6', textColor: '#0e1726', accentColor: '#7a879a', symbol: '◇', fontStyle: 'serif' },
      { bg: '#0e192b', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '✦', fontStyle: 'serif' },
      { bg: '#6e242a', border: '#e2bc78', textColor: '#fdf1dc', accentColor: '#f2d59b', symbol: '✧', fontStyle: 'italic' },
      { bg: '#faf6ee', border: '#e5d4b0', textColor: '#6f4e16', accentColor: '#c59a42', symbol: '❀', fontStyle: 'italic' },
      { bg: '#ffffff', border: '#e4d4af', textColor: '#0e1726', accentColor: '#b98e3b', symbol: '✦', fontStyle: 'serif' },
      { bg: '#1b2434', border: '#c9a14e', textColor: '#f5dfb2', accentColor: '#c9a14e', symbol: '✶', fontStyle: 'serif' },
    ],
  },
  Memorial: {
    tileGradient: 'linear-gradient(135deg, #e2e8f0 0%, #f1f5f9 55%, #f8fafc 100%)',
    miniBg: '#f6f7fa',
    miniBorder: '#ccd4df',
    miniText: '#2d3748',
    miniAccent: '#8e9aaf',
    miniSymbol: '◇',
    miniRotate: 'rotate-[4deg]',
    framePalettes: [
      { bg: '#ffffff', border: '#d6dde6', textColor: '#243042', accentColor: '#7c8a9e', symbol: '◇', fontStyle: 'serif' },
      { bg: '#f4f6f9', border: '#cbd4e0', textColor: '#1e293b', accentColor: '#94a3b8', symbol: '✧', fontStyle: 'italic' },
      { bg: '#faf8f5', border: '#e0d8cc', textColor: '#3d372e', accentColor: '#b09a78', symbol: '❋', fontStyle: 'serif' },
      { bg: '#1d2736', border: '#9aa7b8', textColor: '#edf2f7', accentColor: '#cbd5e1', symbol: '◇', fontStyle: 'serif' },
      { bg: '#eef1f5', border: '#cfd6e0', textColor: '#334155', accentColor: '#7d8ca1', symbol: '✦', fontStyle: 'italic' },
      { bg: '#f7f5f2', border: '#ddd7ce', textColor: '#423c34', accentColor: '#9e8f7b', symbol: '◇', fontStyle: 'serif' },
      { bg: '#ffffff', border: '#d9dfe6', textColor: '#1f2937', accentColor: '#9ca3af', symbol: '✧', fontStyle: 'serif' },
    ],
  },
  'School & Career': {
    tileGradient: 'linear-gradient(135deg, #bfdbfe 0%, #c7d2fe 52%, #a5f3fc 100%)',
    miniBg: '#173054',
    miniBorder: '#dfb663',
    miniText: '#ffffff',
    miniAccent: '#dfb663',
    miniSymbol: '★',
    miniRotate: '-rotate-[6deg]',
    framePalettes: [
      { bg: '#173054', border: '#dfb663', textColor: '#ffffff', accentColor: '#dfb663', symbol: '★', fontStyle: 'sans' },
      { bg: '#f4f6fa', border: '#cbd6e6', textColor: '#0e1726', accentColor: '#b98e3b', symbol: '✦', fontStyle: 'serif' },
      { bg: '#10233f', border: '#c59a42', textColor: '#f5dba0', accentColor: '#c59a42', symbol: '◇', fontStyle: 'sans' },
      { bg: '#faf6ee', border: '#e3cfa0', textColor: '#0e1726', accentColor: '#173054', symbol: '❋', fontStyle: 'italic' },
      { bg: '#1d3a2f', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '✶', fontStyle: 'serif' },
      { bg: '#ffffff', border: '#d4dbe6', textColor: '#0e1726', accentColor: '#2c5282', symbol: '★', fontStyle: 'sans' },
      { bg: '#0e1726', border: '#e2bc78', textColor: '#f7e1ad', accentColor: '#dfb663', symbol: '✦', fontStyle: 'serif' },
    ],
  },
  Business: {
    tileGradient: 'linear-gradient(135deg, #dfeaf8 0%, #f4f7fc 100%)',
    miniBg: '#0e1726',
    miniBorder: '#c59a42',
    miniText: '#f5dba0',
    miniAccent: '#dfb663',
    miniSymbol: '◆',
    miniRotate: 'rotate-[5deg]',
    framePalettes: [
      { bg: '#0e1726', border: '#c59a42', textColor: '#ffffff', accentColor: '#dfb663', symbol: '◆', fontStyle: 'sans' },
      { bg: '#f4f5f7', border: '#cfd6e0', textColor: '#0e1726', accentColor: '#c59a42', symbol: '✦', fontStyle: 'sans' },
      { bg: '#173054', border: '#dfb663', textColor: '#f5dba0', accentColor: '#dfb663', symbol: '◇', fontStyle: 'sans' },
      { bg: '#ffffff', border: '#d8dfe9', textColor: '#0e1726', accentColor: '#173054', symbol: '◆', fontStyle: 'sans' },
      { bg: '#1d2430', border: '#c9a14e', textColor: '#f6e3b8', accentColor: '#c9a14e', symbol: '✶', fontStyle: 'serif' },
      { bg: '#eef2f6', border: '#c9d4e2', textColor: '#10233f', accentColor: '#b98e3b', symbol: '✦', fontStyle: 'sans' },
      { bg: '#0a1628', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '◇', fontStyle: 'sans' },
    ],
  },
  'Religious & Family': {
    tileGradient: 'linear-gradient(135deg, #fae8d4 0%, #fff6ea 100%)',
    miniBg: '#efe4d4',
    miniBorder: '#d98a52',
    miniText: '#5c321b',
    miniAccent: '#c45b2b',
    miniSymbol: '✺',
    miniRotate: '-rotate-[5deg]',
    framePalettes: [
      { bg: '#efe4d4', border: '#d9a472', textColor: '#5c321b', accentColor: '#c45b2b', symbol: '✺', fontStyle: 'serif' },
      { bg: '#174333', border: '#dfb663', textColor: '#f7e1ad', accentColor: '#dfb663', symbol: '✦', fontStyle: 'italic' },
      { bg: '#fcf2e3', border: '#e6ca9c', textColor: '#8a4a16', accentColor: '#1d4935', symbol: '❋', fontStyle: 'serif' },
      { bg: '#6e242a', border: '#e2bc78', textColor: '#fdf1dc', accentColor: '#f2d59b', symbol: '◇', fontStyle: 'serif' },
      { bg: '#faf6ee', border: '#e5d4b0', textColor: '#163d2d', accentColor: '#c59a42', symbol: '✧', fontStyle: 'italic' },
      { bg: '#f9ece6', border: '#e6c8b8', textColor: '#87351e', accentColor: '#c59a42', symbol: '✺', fontStyle: 'serif' },
      { bg: '#213d31', border: '#dfbe75', textColor: '#f6e7c2', accentColor: '#f2d59b', symbol: '✦', fontStyle: 'serif' },
    ],
  },
  'Festival Parties': {
    tileGradient: 'linear-gradient(135deg, #fbe0ef 0%, #fff3e0 100%)',
    miniBg: '#6e1c1a',
    miniBorder: '#f2d59b',
    miniText: '#f7e1ad',
    miniAccent: '#f2d59b',
    miniSymbol: '✴',
    miniRotate: 'rotate-[6deg]',
    framePalettes: [
      { bg: '#6e1c1a', border: '#f2d59b', textColor: '#f7e1ad', accentColor: '#dfb663', symbol: '✴', fontStyle: 'italic' },
      { bg: '#0d182b', border: '#dfb663', textColor: '#f5dba0', accentColor: '#dfb663', symbol: '✦', fontStyle: 'serif' },
      { bg: '#6e153e', border: '#f7c85c', textColor: '#fff6e5', accentColor: '#f7c85c', symbol: '✺', fontStyle: 'italic' },
      { bg: '#174d36', border: '#f6d58c', textColor: '#ffffff', accentColor: '#f6d58c', symbol: '❋', fontStyle: 'serif' },
      { bg: '#fff5df', border: '#e6b873', textColor: '#8c3d14', accentColor: '#c94f2a', symbol: '✧', fontStyle: 'italic' },
      { bg: '#2f2329', border: '#e6a89a', textColor: '#f7dca2', accentColor: '#e6a89a', symbol: '✶', fontStyle: 'serif' },
      { bg: '#103025', border: '#dfb663', textColor: '#f5dba0', accentColor: '#f2d59b', symbol: '✴', fontStyle: 'serif' },
    ],
  },
  National: {
    tileGradient: 'linear-gradient(135deg, #fed7aa 0%, #ffffff 50%, #bbf7d0 100%)',
    miniBg: '#ffffff',
    miniBorder: '#1a3366',
    miniText: '#0e1726',
    miniAccent: '#e57f2d',
    miniSymbol: '✺',
    miniRotate: '-rotate-[4deg]',
    framePalettes: [
      { bg: '#fffbf5', border: '#e57f2d', textColor: '#0e1726', accentColor: '#1a3366', symbol: '✺', fontStyle: 'serif' },
      { bg: '#f4f9f6', border: '#17613f', textColor: '#143f2d', accentColor: '#e57f2d', symbol: '✦', fontStyle: 'serif' },
      { bg: '#ffffff', border: '#1a3366', textColor: '#1a3366', accentColor: '#c76a1e', symbol: '◇', fontStyle: 'serif' },
      { bg: '#fcf3e6', border: '#e08232', textColor: '#8c3e0e', accentColor: '#17613f', symbol: '✺', fontStyle: 'italic' },
      { bg: '#13223b', border: '#e57f2d', textColor: '#ffffff', accentColor: '#6ba88a', symbol: '★', fontStyle: 'sans' },
      { bg: '#ecf5f0', border: '#6ba88a', textColor: '#144d33', accentColor: '#e57f2d', symbol: '❋', fontStyle: 'serif' },
      { bg: '#ffffff', border: '#d9985a', textColor: '#0e1726', accentColor: '#17613f', symbol: '✦', fontStyle: 'serif' },
    ],
  },
  Hindu: {
    tileGradient: 'linear-gradient(135deg, #fde2ea 0%, #fff1cc 100%)',
    miniBg: '#6e153e',
    miniBorder: '#f7c85c',
    miniText: '#fff6e5',
    miniAccent: '#f7c85c',
    miniSymbol: '✺',
    miniRotate: 'rotate-[5deg]',
    framePalettes: [
      { bg: '#6e153e', border: '#f7c85c', textColor: '#fff6e5', accentColor: '#f7c85c', symbol: '✺', fontStyle: 'italic' },
      { bg: '#fff5df', border: '#f0b865', textColor: '#7c3512', accentColor: '#c94f2a', symbol: '❋', fontStyle: 'serif' },
      { bg: '#fdf9f4', border: '#e8a2c8', textColor: '#822368', accentColor: '#24b3a8', symbol: '✿', fontStyle: 'italic' },
      { bg: '#fcf0d4', border: '#e2aa4a', textColor: '#6b360d', accentColor: '#c45b2b', symbol: '✦', fontStyle: 'serif' },
      { bg: '#7b2126', border: '#f2cf78', textColor: '#fff3d9', accentColor: '#f2cf78', symbol: '✺', fontStyle: 'serif' },
      { bg: '#1e3c30', border: '#dfb663', textColor: '#f6e4b8', accentColor: '#f2d59b', symbol: '◇', fontStyle: 'italic' },
      { bg: '#f5e8cc', border: '#d49a3a', textColor: '#5c2d0c', accentColor: '#a84316', symbol: '❋', fontStyle: 'serif' },
    ],
  },
  'Hindu (Jan-May)': {
    tileGradient: 'linear-gradient(135deg, #fde68a 0%, #fed7aa 50%, #fbcfe8 100%)',
    miniBg: '#ffe6b3',
    miniBorder: '#f59e0b',
    miniText: '#7c2d12',
    miniAccent: '#e11d48',
    miniSymbol: '✺',
    miniRotate: '-rotate-[4deg]',
    framePalettes: [
      { bg: '#fff5df', border: '#f0b865', textColor: '#7c3512', accentColor: '#c94f2a', symbol: '❋', fontStyle: 'serif' },
      { bg: '#fdf9f4', border: '#e8a2c8', textColor: '#822368', accentColor: '#24b3a8', symbol: '✿', fontStyle: 'italic' },
      { bg: '#fcf0d4', border: '#e2aa4a', textColor: '#6b360d', accentColor: '#c45b2b', symbol: '✦', fontStyle: 'serif' },
      { bg: '#6e153e', border: '#f7c85c', textColor: '#fff6e5', accentColor: '#f7c85c', symbol: '✺', fontStyle: 'italic' },
    ],
  },
  'Hindu (Jun-Sep)': {
    tileGradient: 'linear-gradient(135deg, #99f6e4 0%, #bae6fd 52%, #fde68a 100%)',
    miniBg: '#164e63',
    miniBorder: '#0d9488',
    miniText: '#fef08a',
    miniAccent: '#facc15',
    miniSymbol: '❋',
    miniRotate: 'rotate-[5deg]',
    framePalettes: [
      { bg: '#164e63', border: '#facc15', textColor: '#fef9c3', accentColor: '#5eead4', symbol: '❋', fontStyle: 'serif' },
      { bg: '#1e3c30', border: '#dfb663', textColor: '#f6e4b8', accentColor: '#f2d59b', symbol: '◇', fontStyle: 'italic' },
      { bg: '#fff5df', border: '#f0b865', textColor: '#7c3512', accentColor: '#0d9488', symbol: '✦', fontStyle: 'serif' },
      { bg: '#f5e8cc', border: '#d49a3a', textColor: '#5c2d0c', accentColor: '#a84316', symbol: '❋', fontStyle: 'serif' },
    ],
  },
  'Hindu (Oct-Dec)': {
    tileGradient: 'linear-gradient(135deg, #fbcfe8 0%, #fde68a 52%, #fdba74 100%)',
    miniBg: '#6e153e',
    miniBorder: '#f7c85c',
    miniText: '#fff6e5',
    miniAccent: '#fbbf24',
    miniSymbol: '✺',
    miniRotate: '-rotate-[5deg]',
    framePalettes: [
      { bg: '#6e153e', border: '#f7c85c', textColor: '#fff6e5', accentColor: '#f7c85c', symbol: '✺', fontStyle: 'italic' },
      { bg: '#7b2126', border: '#f2cf78', textColor: '#fff3d9', accentColor: '#f2cf78', symbol: '✺', fontStyle: 'serif' },
      { bg: '#fcf0d4', border: '#e2aa4a', textColor: '#6b360d', accentColor: '#c45b2b', symbol: '✦', fontStyle: 'serif' },
      { bg: '#1e3c30', border: '#dfb663', textColor: '#f6e4b8', accentColor: '#f2d59b', symbol: '◇', fontStyle: 'italic' },
    ],
  },
  Muslim: {
    tileGradient: 'linear-gradient(135deg, #99f6e4 0%, #bfdbfe 52%, #c7d2fe 100%)',
    miniBg: '#0d5452',
    miniBorder: '#6ce0d0',
    miniText: '#f9e7b2',
    miniAccent: '#f2d68a',
    miniSymbol: '☾',
    miniRotate: '-rotate-[5deg]',
    framePalettes: [
      { bg: '#0d5452', border: '#f2d68a', textColor: '#f9e7b2', accentColor: '#6ce0d0', symbol: '☾', fontStyle: 'italic' },
      { bg: '#134232', border: '#dfb663', textColor: '#f5dba0', accentColor: '#dfb663', symbol: '✦', fontStyle: 'serif' },
      { bg: '#2f2e6e', border: '#c8bfff', textColor: '#fff6dc', accentColor: '#c8bfff', symbol: '☾', fontStyle: 'italic' },
      { bg: '#faf6ee', border: '#d4b878', textColor: '#0e3b34', accentColor: '#c59a42', symbol: '✧', fontStyle: 'serif' },
      { bg: '#092f38', border: '#e2c278', textColor: '#f2e4bd', accentColor: '#6ce0d0', symbol: '❋', fontStyle: 'italic' },
      { bg: '#e9f4f2', border: '#9fd0c8', textColor: '#0a403d', accentColor: '#c59a42', symbol: '☾', fontStyle: 'serif' },
      { bg: '#1b352d', border: '#dfbe75', textColor: '#f5e6c4', accentColor: '#dfbe75', symbol: '✦', fontStyle: 'italic' },
    ],
  },
  Christian: {
    tileGradient: 'linear-gradient(135deg, #bbf7d0 0%, #fef3c7 50%, #fecaca 100%)',
    miniBg: '#174d36',
    miniBorder: '#f6d58c',
    miniText: '#ffffff',
    miniAccent: '#f6d58c',
    miniSymbol: '✦',
    miniRotate: 'rotate-[5deg]',
    framePalettes: [
      { bg: '#174d36', border: '#f6d58c', textColor: '#ffffff', accentColor: '#f6d58c', symbol: '✦', fontStyle: 'italic' },
      { bg: '#6e1c1a', border: '#f2d59b', textColor: '#f7e1ad', accentColor: '#f2d59b', symbol: '✴', fontStyle: 'serif' },
      { bg: '#f4fae8', border: '#b2cca0', textColor: '#2c4420', accentColor: '#c46a63', symbol: '❀', fontStyle: 'italic' },
      { bg: '#faf6ee', border: '#e2d4b8', textColor: '#0e1726', accentColor: '#c59a42', symbol: '✧', fontStyle: 'serif' },
      { bg: '#0e283b', border: '#e5c171', textColor: '#f7e7bf', accentColor: '#f2d59b', symbol: '✦', fontStyle: 'italic' },
      { bg: '#fdf2f0', border: '#e8c4be', textColor: '#7a2522', accentColor: '#1d4f38', symbol: '❋', fontStyle: 'serif' },
      { bg: '#1d3c2f', border: '#dfb663', textColor: '#f5e2b5', accentColor: '#d93832', symbol: '✦', fontStyle: 'serif' },
    ],
  },
  'Sikh & Punjabi': {
    tileGradient: 'linear-gradient(135deg, #fde68a 0%, #fed7aa 48%, #bfdbfe 100%)',
    miniBg: '#1e4682',
    miniBorder: '#f5c14d',
    miniText: '#fff6e0',
    miniAccent: '#f5c14d',
    miniSymbol: '✺',
    miniRotate: '-rotate-[4deg]',
    framePalettes: [
      { bg: '#edaa3a', border: '#9c4e12', textColor: '#451d06', accentColor: '#fff6e0', symbol: '✺', fontStyle: 'italic' },
      { bg: '#1e4a8c', border: '#f5dba0', textColor: '#fff6df', accentColor: '#f5dba0', symbol: '✦', fontStyle: 'serif' },
      { bg: '#fcf3dc', border: '#d9a44a', textColor: '#5c2d08', accentColor: '#1e4a8c', symbol: '❋', fontStyle: 'serif' },
      { bg: '#153466', border: '#dfb663', textColor: '#f5dba0', accentColor: '#9fc3f5', symbol: '◇', fontStyle: 'italic' },
    ],
  },
  Sikh: {
    tileGradient: 'linear-gradient(135deg, #fde68a 0%, #fed7aa 48%, #bfdbfe 100%)',
    miniBg: '#edaa3a',
    miniBorder: '#5c280a',
    miniText: '#451d06',
    miniAccent: '#fff6e0',
    miniSymbol: '✺',
    miniRotate: '-rotate-[4deg]',
    framePalettes: [
      { bg: '#edaa3a', border: '#9c4e12', textColor: '#451d06', accentColor: '#fff6e0', symbol: '✺', fontStyle: 'italic' },
      { bg: '#1e4a8c', border: '#f5dba0', textColor: '#fff6df', accentColor: '#f5dba0', symbol: '✦', fontStyle: 'serif' },
      { bg: '#fcf3dc', border: '#d9a44a', textColor: '#5c2d08', accentColor: '#1e4a8c', symbol: '❋', fontStyle: 'serif' },
      { bg: '#153466', border: '#dfb663', textColor: '#f5dba0', accentColor: '#9fc3f5', symbol: '◇', fontStyle: 'italic' },
      { bg: '#f7cf68', border: '#b86814', textColor: '#451d06', accentColor: '#1e4a8c', symbol: '✺', fontStyle: 'serif' },
      { bg: '#eef3fa', border: '#b8cae6', textColor: '#163566', accentColor: '#d99a26', symbol: '✦', fontStyle: 'serif' },
      { bg: '#3e2109', border: '#f2c85b', textColor: '#fae4a2', accentColor: '#f2c85b', symbol: '❋', fontStyle: 'italic' },
    ],
  },
  'New Year': {
    tileGradient: 'linear-gradient(135deg, #ddd6fe 0%, #fbcfe8 52%, #fed7aa 100%)',
    miniBg: '#261f24',
    miniBorder: '#e6a89a',
    miniText: '#f7dca2',
    miniAccent: '#e6a89a',
    miniSymbol: '✶',
    miniRotate: 'rotate-[6deg]',
    framePalettes: [
      { bg: '#0d182b', border: '#dfb663', textColor: '#f5dba0', accentColor: '#dfb663', symbol: '✶', fontStyle: 'serif' },
      { bg: '#2f2329', border: '#e6a89a', textColor: '#f7dca2', accentColor: '#f2c4b8', symbol: '✦', fontStyle: 'italic' },
      { bg: '#fff8ea', border: '#e2c278', textColor: '#0e1726', accentColor: '#b98e3b', symbol: '✧', fontStyle: 'serif' },
      { bg: '#18181f', border: '#f2d59b', textColor: '#f5e0b0', accentColor: '#dfb663', symbol: '✴', fontStyle: 'sans' },
      { bg: '#f7edf0', border: '#e2c2cc', textColor: '#5e2436', accentColor: '#c59a42', symbol: '❋', fontStyle: 'italic' },
      { bg: '#122638', border: '#e5c171', textColor: '#f7e5b8', accentColor: '#e5c171', symbol: '✶', fontStyle: 'serif' },
      { bg: '#ffffff', border: '#d8dfe9', textColor: '#0e1726', accentColor: '#c59a42', symbol: '✦', fontStyle: 'sans' },
    ],
  },
  'Jain & Buddhist': {
    tileGradient: 'linear-gradient(135deg, #fef08a 0%, #dcfce7 52%, #ffedd5 100%)',
    miniBg: '#faf6ec',
    miniBorder: '#d9b56c',
    miniText: '#5e3f10',
    miniAccent: '#c59a42',
    miniSymbol: '❀',
    miniRotate: '-rotate-[4deg]',
    framePalettes: [
      { bg: '#fffaf0', border: '#e0c27e', textColor: '#5e3f10', accentColor: '#c59a42', symbol: '❀', fontStyle: 'serif' },
      { bg: '#edf4ee', border: '#b8d0bd', textColor: '#1f422b', accentColor: '#c59a42', symbol: '❋', fontStyle: 'italic' },
      { bg: '#213a2d', border: '#dfb663', textColor: '#f5e0b0', accentColor: '#dfb663', symbol: '◇', fontStyle: 'serif' },
      { bg: '#fcf2e3', border: '#e3c48e', textColor: '#7c4c12', accentColor: '#b98e3b', symbol: '✧', fontStyle: 'italic' },
      { bg: '#f5f2eb', border: '#d8d0c0', textColor: '#3d3426', accentColor: '#c59a42', symbol: '❀', fontStyle: 'serif' },
      { bg: '#ffffff', border: '#e2d2aa', textColor: '#0e1726', accentColor: '#c59a42', symbol: '✦', fontStyle: 'serif' },
      { bg: '#5a3a18', border: '#f2d59b', textColor: '#faf0d7', accentColor: '#f2d59b', symbol: '❋', fontStyle: 'italic' },
    ],
  },
  'Parsi & Sindhi': {
    tileGradient: 'linear-gradient(135deg, #bae6fd 0%, #fde68a 52%, #fecdd3 100%)',
    miniBg: '#163d5c',
    miniBorder: '#e2bc78',
    miniText: '#f5e0b0',
    miniAccent: '#e2bc78',
    miniSymbol: '✧',
    miniRotate: 'rotate-[5deg]',
    framePalettes: [
      { bg: '#163d5c', border: '#e2bc78', textColor: '#f5e0b0', accentColor: '#e2bc78', symbol: '✧', fontStyle: 'serif' },
      { bg: '#fff8ee', border: '#e3c798', textColor: '#6b3e12', accentColor: '#163d5c', symbol: '❀', fontStyle: 'italic' },
      { bg: '#e9f3f8', border: '#b2cedd', textColor: '#123854', accentColor: '#c59a42', symbol: '❋', fontStyle: 'serif' },
      { bg: '#702430', border: '#f2d59b', textColor: '#faf0e0', accentColor: '#f2d59b', symbol: '✦', fontStyle: 'italic' },
      { bg: '#faf6ee', border: '#dfd0b4', textColor: '#0e1726', accentColor: '#b98e3b', symbol: '◇', fontStyle: 'serif' },
      { bg: '#1a423c', border: '#dfb663', textColor: '#f5e2b5', accentColor: '#dfb663', symbol: '✧', fontStyle: 'serif' },
      { bg: '#ffffff', border: '#cbd9e6', textColor: '#163d5c', accentColor: '#c59a42', symbol: '✦', fontStyle: 'italic' },
    ],
  },
  Jayanti: {
    tileGradient: 'linear-gradient(135deg, #fed7aa 0%, #e9d5ff 52%, #fde68a 100%)',
    miniBg: '#4f2c17',
    miniBorder: '#e6b86a',
    miniText: '#fae6be',
    miniAccent: '#e6b86a',
    miniSymbol: '✺',
    miniRotate: '-rotate-[5deg]',
    framePalettes: [
      { bg: '#4f2c17', border: '#e6b86a', textColor: '#fae6be', accentColor: '#e6b86a', symbol: '✺', fontStyle: 'serif' },
      { bg: '#fcf5eb', border: '#e2c49e', textColor: '#5c3114', accentColor: '#b98e3b', symbol: '✦', fontStyle: 'serif' },
      { bg: '#1d2d4a', border: '#dfb663', textColor: '#f5e0b0', accentColor: '#dfb663', symbol: '◇', fontStyle: 'italic' },
      { bg: '#f4eef7', border: '#d2c2dd', textColor: '#432854', accentColor: '#c59a42', symbol: '❋', fontStyle: 'serif' },
      { bg: '#70341a', border: '#f2cf78', textColor: '#fff2d6', accentColor: '#f2cf78', symbol: '✺', fontStyle: 'serif' },
      { bg: '#ffffff', border: '#dfd2bc', textColor: '#0e1726', accentColor: '#b98e3b', symbol: '✦', fontStyle: 'serif' },
      { bg: '#183c2c', border: '#dfbe75', textColor: '#f6e7c2', accentColor: '#dfbe75', symbol: '◇', fontStyle: 'italic' },
    ],
  },
  'Special Days': {
    tileGradient: 'linear-gradient(135deg, #fecdd3 0%, #f5d0fe 52%, #fde68a 100%)',
    miniBg: '#fff1f2',
    miniBorder: '#e11d48',
    miniText: '#881337',
    miniAccent: '#f59e0b',
    miniSymbol: '✦',
    miniRotate: 'rotate-[4deg]',
    framePalettes: [
      { bg: '#6e1f2f', border: '#f2d0b6', textColor: '#fff1eb', accentColor: '#f2c89c', symbol: '❀', fontStyle: 'italic' },
      { bg: '#fff4e6', border: '#f0b865', textColor: '#7c3512', accentColor: '#e11d48', symbol: '✦', fontStyle: 'serif' },
      { bg: '#fdf2f8', border: '#f9a8d4', textColor: '#831843', accentColor: '#c59a42', symbol: '✧', fontStyle: 'italic' },
      { bg: '#0e192b', border: '#e2bc6d', textColor: '#f5e0b0', accentColor: '#f2d59b', symbol: '✶', fontStyle: 'serif' },
    ],
  },
  'Awareness Days': {
    tileGradient: 'linear-gradient(135deg, #a7f3d0 0%, #bae6fd 52%, #d9f99d 100%)',
    miniBg: '#ecfdf5',
    miniBorder: '#16a34a',
    miniText: '#14532d',
    miniAccent: '#0ea5e9',
    miniSymbol: '❋',
    miniRotate: '-rotate-[4deg]',
    framePalettes: [
      { bg: '#ecfdf5', border: '#86efac', textColor: '#14532d', accentColor: '#0284c7', symbol: '❋', fontStyle: 'sans' },
      { bg: '#eff6ff', border: '#93c5fd', textColor: '#1e3a8a', accentColor: '#16a34a', symbol: '✦', fontStyle: 'serif' },
      { bg: '#163a2c', border: '#86efac', textColor: '#ecfdf5', accentColor: '#7dd3fc', symbol: '◇', fontStyle: 'sans' },
      { bg: '#ffffff', border: '#bbf7d0', textColor: '#14532d', accentColor: '#0ea5e9', symbol: '✧', fontStyle: 'serif' },
    ],
  },
  'Daily Wishes': {
    tileGradient: 'linear-gradient(135deg, #fef08a 0%, #fed7aa 52%, #fbcfe8 100%)',
    miniBg: '#fff5de',
    miniBorder: '#e5b96b',
    miniText: '#6d4515',
    miniAccent: '#c59a42',
    miniSymbol: '☀',
    miniRotate: '-rotate-[4deg]',
    framePalettes: [
      { bg: '#fff5de', border: '#e5b96b', textColor: '#5c390e', accentColor: '#c59a42', symbol: '☀', fontStyle: 'italic' },
      { bg: '#182738', border: '#dfc07a', textColor: '#f9f4e7', accentColor: '#dfc07a', symbol: '☾', fontStyle: 'serif' },
      { bg: '#fcf3e0', border: '#e4c791', textColor: '#0e1726', accentColor: '#b98e3b', symbol: '✦', fontStyle: 'italic' },
      { bg: '#163a2c', border: '#e2c278', textColor: '#fdf4dc', accentColor: '#e2c278', symbol: '❋', fontStyle: 'serif' },
    ],
  },
  'Personal Wishes': {
    tileGradient: 'linear-gradient(135deg, #a7f3d0 0%, #bae6fd 52%, #fef08a 100%)',
    miniBg: '#163a2c',
    miniBorder: '#e2c278',
    miniText: '#fdf4dc',
    miniAccent: '#e2c278',
    miniSymbol: '✦',
    miniRotate: 'rotate-[5deg]',
    framePalettes: [
      { bg: '#163a2c', border: '#e2c278', textColor: '#fdf4dc', accentColor: '#e2c278', symbol: '✦', fontStyle: 'italic' },
      { bg: '#faf6ee', border: '#d6c29d', textColor: '#2a231c', accentColor: '#9b762a', symbol: '◇', fontStyle: 'serif' },
      { bg: '#0e192b', border: '#d8b66c', textColor: '#f2d59b', accentColor: '#dfb663', symbol: '✧', fontStyle: 'serif' },
      { bg: '#ffffff', border: '#e3d5b8', textColor: '#0e1726', accentColor: '#c59a42', symbol: '❋', fontStyle: 'italic' },
    ],
  },
  'Love & Relationships': {
    tileGradient: 'linear-gradient(135deg, #fbcfe8 0%, #fecdd3 52%, #e9d5ff 100%)',
    miniBg: '#6e1f2f',
    miniBorder: '#f2d0b6',
    miniText: '#fff1eb',
    miniAccent: '#f2c89c',
    miniSymbol: '❀',
    miniRotate: '-rotate-[5deg]',
    framePalettes: [
      { bg: '#6e1f2f', border: '#f2d0b6', textColor: '#fff1eb', accentColor: '#f2c89c', symbol: '❀', fontStyle: 'italic' },
      { bg: '#fdf0ed', border: '#e3b9b0', textColor: '#5e1f2a', accentColor: '#9b4450', symbol: '✧', fontStyle: 'italic' },
      { bg: '#ffffff', border: '#e5cdd2', textColor: '#6e1f2f', accentColor: '#c59a42', symbol: '✦', fontStyle: 'serif' },
      { bg: '#3f1120', border: '#e6bc7c', textColor: '#fff3e8', accentColor: '#e6bc7c', symbol: '❋', fontStyle: 'italic' },
    ],
  },
  Marketing: {
    tileGradient: 'linear-gradient(135deg, #bfdbfe 0%, #a5f3fc 52%, #fde68a 100%)',
    miniBg: '#0e192b',
    miniBorder: '#e2bc6d',
    miniText: '#ffffff',
    miniAccent: '#e2bc6d',
    miniSymbol: '◆',
    miniRotate: 'rotate-[4deg]',
    framePalettes: [
      { bg: '#0e192b', border: '#e2bc6d', textColor: '#ffffff', accentColor: '#e2bc6d', symbol: '◆', fontStyle: 'sans' },
      { bg: '#f4f6fa', border: '#cbd6e6', textColor: '#0e1726', accentColor: '#1e4a8c', symbol: '★', fontStyle: 'sans' },
      { bg: '#173054', border: '#dfb663', textColor: '#f5dba0', accentColor: '#dfb663', symbol: '◇', fontStyle: 'sans' },
      { bg: '#ffffff', border: '#d8dfe9', textColor: '#0e1726', accentColor: '#b98e3b', symbol: '✦', fontStyle: 'sans' },
    ],
  },
  'Cards & Stationery': {
    tileGradient: 'linear-gradient(135deg, #fde68a 0%, #e5e7eb 52%, #c7d2fe 100%)',
    miniBg: '#0e1726',
    miniBorder: '#dfc07a',
    miniText: '#f5e0b0',
    miniAccent: '#dfc07a',
    miniSymbol: '◇',
    miniRotate: '-rotate-[4deg]',
    framePalettes: [
      { bg: '#0e1726', border: '#dfc07a', textColor: '#ffffff', accentColor: '#dfc07a', symbol: '◇', fontStyle: 'sans' },
      { bg: '#fffdf8', border: '#c59a42', textColor: '#0e1726', accentColor: '#9b762a', symbol: '★', fontStyle: 'serif' },
      { bg: '#f4f5f7', border: '#cfd6e0', textColor: '#0e1726', accentColor: '#c59a42', symbol: '✦', fontStyle: 'serif' },
      { bg: '#1c2b3d', border: '#e2bc78', textColor: '#f7e6bd', accentColor: '#e2bc78', symbol: '◆', fontStyle: 'serif' },
    ],
  },
  Announcements: {
    tileGradient: 'linear-gradient(135deg, #c7d2fe 0%, #bae6fd 52%, #fde68a 100%)',
    miniBg: '#173054',
    miniBorder: '#e2bc6d',
    miniText: '#ffffff',
    miniAccent: '#f2d59b',
    miniSymbol: '✶',
    miniRotate: 'rotate-[5deg]',
    framePalettes: [
      { bg: '#173054', border: '#e2bc6d', textColor: '#ffffff', accentColor: '#f2d59b', symbol: '✶', fontStyle: 'sans' },
      { bg: '#faf6ee', border: '#dfd0b4', textColor: '#0e1726', accentColor: '#b98e3b', symbol: '✦', fontStyle: 'serif' },
      { bg: '#f4f6f9', border: '#cbd4e0', textColor: '#1e293b', accentColor: '#64748b', symbol: '◇', fontStyle: 'serif' },
      { bg: '#0e1726', border: '#c59a42', textColor: '#f5dba0', accentColor: '#c59a42', symbol: '◆', fontStyle: 'sans' },
    ],
  },
  'Community & Social': {
    tileGradient: 'linear-gradient(135deg, #bbf7d0 0%, #99f6e4 52%, #fef08a 100%)',
    miniBg: '#edf4f1',
    miniBorder: '#b5cec4',
    miniText: '#12382a',
    miniAccent: '#1f5c45',
    miniSymbol: '❋',
    miniRotate: '-rotate-[5deg]',
    framePalettes: [
      { bg: '#edf4f1', border: '#b5cec4', textColor: '#12382a', accentColor: '#1f5c45', symbol: '❋', fontStyle: 'sans' },
      { bg: '#17382b', border: '#d8b66c', textColor: '#f2e0b4', accentColor: '#d8b66c', symbol: '✦', fontStyle: 'serif' },
      { bg: '#f4f6fa', border: '#cbd6e6', textColor: '#0e1726', accentColor: '#1f5c45', symbol: '◇', fontStyle: 'sans' },
      { bg: '#ffffff', border: '#d1ded8', textColor: '#12382a', accentColor: '#b98e3b', symbol: '★', fontStyle: 'sans' },
    ],
  },
};

const DEFAULT_META_STYLE = STYLE_MAP.Wedding;

function buildFromColumns(
  columns: { title: string; items: string[] }[][],
  group: SuperCategoryGroup
): SuperCategoryMeta[] {
  const result: SuperCategoryMeta[] = [];
  for (const col of columns) {
    for (const grp of col) {
      const style = STYLE_MAP[grp.title] ?? DEFAULT_META_STYLE;
      result.push({
        id: slugifyId(grp.title),
        name: grp.title,
        group,
        subCategories: grp.items,
        ...style,
      });
    }
  }
  return result;
}

export const ALL_SUPER_CATEGORIES: SuperCategoryMeta[] = [
  ...buildFromColumns(GREETINGS_COLUMNS, 'greetings'),
  ...buildFromColumns(INVITATIONS_COLUMNS, 'invitations'),
  ...buildFromColumns(WISHES_COLUMNS, 'wishes'),
  ...buildFromColumns(BUSINESS_COLUMNS, 'business'),
];

/** Builds a rich 7+ card grid of curated frames for any super category (or filtered sub-category). */
export function buildCuratedFramesForSuperCategory(
  meta: SuperCategoryMeta,
  activeSubCategory: string | null
): Array<{ key: string; spec: TrendingFrameSpec; superName: string; subName: string }> {
  const items = activeSubCategory ? [activeSubCategory] : meta.subCategories;
  const output: Array<{
    key: string;
    spec: TrendingFrameSpec;
    superName: string;
    subName: string;
  }> = [];

  if (activeSubCategory) {
    // Show a full 7-card row of creative variations for the chosen sub-category
    const variants = [
      'Royal Classic',
      'Minimal Modern',
      'Floral Edition',
      'Gold Foil',
      'Pastel Soft',
      'Evening Gala',
      'Signature',
    ];
    variants.forEach((variant, idx) => {
      const p = meta.framePalettes[idx % meta.framePalettes.length];
      output.push({
        key: `${meta.id}-${slugifyId(activeSubCategory)}-${idx}`,
        superName: meta.name,
        subName: activeSubCategory,
        spec: {
          eyebrow: meta.name,
          title: activeSubCategory,
          subtitle: variant,
          ...p,
        },
      });
    });
    return output;
  }

  // Ensure at least 7 cards (1 full row) or full list of sub-categories (e.g., 9 for Wedding, 20 for Hindu!)
  const sourceList =
    items.length >= 7
      ? items
      : [
          ...items,
          ...Array.from({ length: 7 - items.length }).map(
            (_, idx) => items[idx % items.length]
          ),
        ];

  const subtitleVariants = [
    'Signature Design',
    'Gold Foil Edition',
    'Minimal Serif',
    'Royal Crest',
    'Modern Invite',
    'Classic Card',
    'Festive Edit',
  ];

  sourceList.forEach((sub, idx) => {
    const p = meta.framePalettes[idx % meta.framePalettes.length];
    output.push({
      key: `${meta.id}-${idx}`,
      superName: meta.name,
      subName: sub,
      spec: {
        eyebrow: meta.name,
        title: sub,
        subtitle: subtitleVariants[idx % subtitleVariants.length],
        ...p,
      },
    });
  });

  return output;
}

export function findSuperCategoryByInput(
  query: string,
  categoryParam: string
): SuperCategoryMeta | null {
  const param = categoryParam.trim().toLowerCase();
  if (param && param !== 'all') {
    const direct = ALL_SUPER_CATEGORIES.find(
      (sc) => sc.id === param || sc.name.toLowerCase() === param
    );
    if (direct) return direct;
  }

  const q = query.trim().toLowerCase();
  if (!q) return null;

  // Exact match on super category name/id
  const exactSuper = ALL_SUPER_CATEGORIES.find(
    (sc) => sc.name.toLowerCase() === q || sc.id === q
  );
  if (exactSuper) return exactSuper;

  // Match on sub-category name
  const subMatch = ALL_SUPER_CATEGORIES.find((sc) =>
    sc.subCategories.some(
      (item) => item.toLowerCase() === q || item.toLowerCase().includes(q)
    )
  );
  if (subMatch) return subMatch;

  // Loose match on super category name
  return (
    ALL_SUPER_CATEGORIES.find(
      (sc) =>
        sc.name.toLowerCase().includes(q) || q.includes(sc.name.toLowerCase())
    ) ?? null
  );
}
