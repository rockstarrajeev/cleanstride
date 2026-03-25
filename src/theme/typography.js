import { StyleSheet } from 'react-native';
import { colors } from './colors';

export const typography = StyleSheet.create({
  heroHeading: {
    fontFamily: 'Inter-Bold',
    fontSize: 48,
    color: colors.textPrimary,
  },
  sectionHeader: {
    fontFamily: 'Inter-Bold',
    fontSize: 28,
    color: colors.primary,
  },
  cardTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 18,
    color: colors.textPrimary,
  },
  label: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
  },
  statValue: {
    fontFamily: 'Inter-Bold',
    fontSize: 36,
    color: colors.accent,
  },
  buttonText: {
    fontFamily: 'Inter-Bold',
    fontSize: 16,
    color: '#000000', // Buttons with primary background use black text
  },
});
