import { Platform, Pressable } from 'react-native';
import { useApp } from '../AppProvider';
import { Icon, type IconName } from './Icon';

interface Props {
  icon: IconName;
  label: string;
  onPress: () => void;
  filled?: boolean;
}

export function HeaderButton({ icon, label, onPress, filled }: Props) {
  const { colors } = useApp();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel={label}
      // Native headers add side padding. The web header does not.
      style={Platform.OS === 'web' ? { marginHorizontal: 16 } : undefined}
    >
      <Icon name={icon} size={22} color={colors.accent} filled={filled} />
    </Pressable>
  );
}
