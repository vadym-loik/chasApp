import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../AppProvider';
import { PickerDialog } from './PickerDialog';

interface Props {
  title: string;
  value: string; // HH:mm
  onChange: (value: string) => void;
  onClose: () => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);
const pad = (n: number) => String(n).padStart(2, '0');

/** Two lists in the app style: hours 00–23 and minutes 00–59. */
export function TimePickerDialog({ title, value, onChange, onClose }: Props) {
  const { t } = useApp();
  const [hour, setHour] = useState(Number(value.slice(0, 2)));
  const [minute, setMinute] = useState(Number(value.slice(3, 5)));

  return (
    <PickerDialog
      title={title}
      onCancel={onClose}
      onConfirm={() => {
        onChange(`${pad(hour)}:${pad(minute)}`);
        onClose();
      }}
    >
      <View style={styles.columns}>
        <Column label={t.hours} values={HOURS} selected={hour} onSelect={setHour} />
        <Column label={t.minutes} values={MINUTES} selected={minute} onSelect={setMinute} />
      </View>
    </PickerDialog>
  );
}

const ROW_HEIGHT = 44;
const VISIBLE_ROWS = 5;

interface ColumnProps {
  label: string;
  values: number[];
  selected: number;
  onSelect: (value: number) => void;
}

/** A scrolling list of numbers. It opens with the selected number in the middle. */
function Column({ label, values, selected, onSelect }: ColumnProps) {
  const { colors } = useApp();
  return (
    <View style={styles.column}>
      <Text style={[styles.label, { color: colors.muted }]}>{label}</Text>
      <FlatList
        data={values}
        keyExtractor={String}
        style={[styles.list, { backgroundColor: colors.track }]}
        getItemLayout={(_, index) => ({ length: ROW_HEIGHT, offset: ROW_HEIGHT * index, index })}
        initialScrollIndex={Math.max(0, selected - Math.floor(VISIBLE_ROWS / 2))}
        showsVerticalScrollIndicator={false}
        accessibilityLabel={label}
        renderItem={({ item }) => {
          const active = item === selected;
          return (
            <Pressable
              onPress={() => onSelect(item)}
              accessibilityRole="button"
              accessibilityLabel={`${label} ${pad(item)}`}
              accessibilityState={{ selected: active }}
              // Always set the background: Android drops the round corners of a background added later.
              style={[styles.row, { backgroundColor: active ? colors.accent : 'transparent' }]}
            >
              <Text style={[styles.value, { color: active ? '#FFFFFF' : colors.text }]}>{pad(item)}</Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  columns: { flexDirection: 'row', gap: 12 },
  column: { flex: 1, gap: 6 },
  label: { fontSize: 13, fontWeight: '600', textAlign: 'center', textTransform: 'uppercase', letterSpacing: 0.5 },
  list: { height: ROW_HEIGHT * VISIBLE_ROWS, borderRadius: 16 },
  row: { height: ROW_HEIGHT, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  value: { fontSize: 20, fontWeight: '600', fontVariant: ['tabular-nums'] },
});
