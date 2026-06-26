import { StyleSheet, View } from 'react-native';
import { colors, radii } from '../theme/theme';

interface ProgressBarProps {
  value: number;
  color?: string;
}

export const ProgressBar = ({ value, color = colors.accent }: ProgressBarProps) => {
  const width = `${Math.max(0, Math.min(100, value))}%`;
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: width as `${number}%`, backgroundColor: color }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  track: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.sm,
    height: 8,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: radii.sm,
    height: '100%',
  },
});
