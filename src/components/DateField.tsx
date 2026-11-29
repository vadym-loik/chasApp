import DateTimePicker from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';
import { useApp } from '../AppProvider';
import { DATE_FORMAT, TIME_FORMAT } from '../utils/counter';
import { DatePickerDialog } from './DatePickerDialog';
import { pillStyle } from './Field';
import { Icon } from './Icon';
import { TimePickerDialog } from './TimePickerDialog';

export interface DateFieldProps {
  label: string; // for screen readers, and the title of the dialog
  value: string; // YYYY-MM-DD, or HH:mm in the time mode
  onChange: (value: string) => void;
  mode?: 'date' | 'time';
}

/**
 * A small date or time button. Android opens a dialog in the app style:
 * the system dialog cannot follow the app theme while the app runs. iOS shows its compact picker.
 */
export function DateField({ label, value, onChange, mode = 'date' }: DateFieldProps) {
  const { colors, scheme, t } = useApp();
  const [open, setOpen] = useState(false);
  const isTime = mode === 'time';

  if (Platform.OS === 'ios') {
    const date = dayjs(isTime ? `2000-01-01T${value}` : value).toDate();
    return (
      <DateTimePicker
        value={date}
        mode={mode}
        display="compact"
        locale={t.pickerLocale}
        accentColor={colors.accent}
        themeVariant={scheme}
        accessibilityLabel={label}
        onValueChange={(_, d) => onChange(dayjs(d).format(isTime ? TIME_FORMAT : DATE_FORMAT))}
      />
    );
  }

  const Dialog = isTime ? TimePickerDialog : DatePickerDialog;
  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => [styles.pill, { backgroundColor: colors.track, opacity: pressed ? 0.7 : 1 }]}
      >
        <Icon name={isTime ? 'clock' : 'calendar'} size={16} color={colors.accent} />
        <Text style={[styles.text, { color: colors.text }]}>{isTime ? t.formatTime(value) : t.formatDate(value)}</Text>
      </Pressable>
      {open && <Dialog title={label} value={value} onChange={onChange} onClose={() => setOpen(false)} />}
    </>
  );
}

const styles = StyleSheet.create({
  pill: { ...pillStyle, flexDirection: 'row', alignItems: 'center', gap: 8 },
  text: { fontSize: 15, fontWeight: '600' },
});
