export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  bg: string;
  card: string;
  cardAlt: string;
  surface: string;
  border: string;
  divider: string;
  track: string;
  inputBg: string;
  inputBorder: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  textSubtle: string;
  primary: string;
  primaryPressed: string;
  primarySoft: string;
  primarySoftPressed: string;
  primaryBorder: string;
  onPrimary: string;
  success: string;
  successText: string;
  successSoft: string;
  successBorder: string;
  warning: string;
  warningText: string;
  warningSoft: string;
  warningBorder: string;
  danger: string;
  dangerSoft: string;
  dangerSoftPressed: string;
  dangerBorder: string;
  shadow: string;
}

export const lightColors: ThemeColors = {
  bg: '#F8FAFC',
  card: '#FFFFFF',
  cardAlt: '#F8FAFC',
  surface: '#F8FAFC',
  border: '#E2E8F0',
  divider: '#F1F5F9',
  track: '#E2E8F0',
  inputBg: '#F1F5F9',
  inputBorder: '#CBD5E1',
  text: '#0F172A',
  textSecondary: '#334155',
  textMuted: '#64748B',
  textSubtle: '#94A3B8',
  primary: '#2563EB',
  primaryPressed: '#1D4ED8',
  primarySoft: '#EFF6FF',
  primarySoftPressed: '#DBEAFE',
  primaryBorder: '#BFDBFE',
  onPrimary: '#FFFFFF',
  success: '#10B981',
  successText: '#065F46',
  successSoft: '#ECFDF5',
  successBorder: '#A7F3D0',
  warning: '#F59E0B',
  warningText: '#92400E',
  warningSoft: '#FFFBEB',
  warningBorder: '#FDE68A',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  dangerSoftPressed: '#FCA5A5',
  dangerBorder: '#FECACA',
  shadow: '#0F172A',
};

export const darkColors: ThemeColors = {
  bg: '#090E1A',
  card: '#111A2E',
  cardAlt: '#17223B',
  surface: '#17223B',
  border: '#22304A',
  divider: '#1E293B',
  track: '#1E293B',
  inputBg: '#0F172A',
  inputBorder: '#2C3D5C',
  text: '#F1F5F9',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  textSubtle: '#64748B',
  primary: '#22D3EE',
  primaryPressed: '#06B6D4',
  primarySoft: '#0E293B',
  primarySoftPressed: '#16384E',
  primaryBorder: '#164E63',
  onPrimary: '#090E1A',
  success: '#4ADE80',
  successText: '#4ADE80',
  successSoft: '#0D2B22',
  successBorder: '#14532D',
  warning: '#FBBF24',
  warningText: '#FBBF24',
  warningSoft: '#2B2110',
  warningBorder: '#78350F',
  danger: '#FB7185',
  dangerSoft: '#2E131D',
  dangerSoftPressed: '#4C1D2D',
  dangerBorder: '#881337',
  shadow: '#000000',
};
