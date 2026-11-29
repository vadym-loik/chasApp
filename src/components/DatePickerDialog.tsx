import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../AppProvider';
import { addDays, today } from '../utils/counter';
import { monthGrid, weekdayOrder } from '../utils/dateGrid';
import { PickerDialog } from './PickerDialog';

interface Props {
  title: string;
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  onClose: () => void;
}

/** A month calendar in the app style. The arrows change the month (‹ ›) or the year (« »). */
export function DatePickerDialog({ title, value, onChange, onClose }: Props) {
  const { colors, comic, t } = useApp();
  const [selected, setSelected] = useState(value);
  const [month, setMonth] = useState(value);
  const now = today();

  return (
    <PickerDialog
      title={title}
      onCancel={onClose}
      onConfirm={() => {
        onChange(selected);
        onClose();
      }}
    >
      <View style={styles.header}>
        <Arrow text="«" label={t.previousYear} onPress={() => setMonth(addDays(month, -1, 'year'))} />
        <Arrow text="‹" label={t.previousMonth} onPress={() => setMonth(addDays(month, -1, 'month'))} />
        <Text style={[styles.month, { color: colors.text }, comic.heading]} accessibilityRole="header">
          {t.formatMonth(month)}
        </Text>
        <Arrow text="›" label={t.nextMonth} onPress={() => setMonth(addDays(month, 1, 'month'))} />
        <Arrow text="»" label={t.nextYear} onPress={() => setMonth(addDays(month, 1, 'year'))} />
      </View>
      <View>
        <View style={styles.row}>
          {weekdayOrder(t.weekStart).map((day) => (
            <Text key={day} style={[styles.cell, styles.weekday, { color: colors.muted }]}>
              {t.weekday(day)}
            </Text>
          ))}
        </View>
        {monthGrid(month, t.weekStart).map((week, i) => (
          <View key={i} style={styles.row}>
            {week.map((day, j) => {
              if (!day) return <View key={j} style={styles.cell} />;
              const active = day === selected;
              return (
                <Pressable
                  key={day}
                  onPress={() => setSelected(day)}
                  accessibilityRole="button"
                  accessibilityLabel={t.formatLongDay(day)}
                  accessibilityState={{ selected: active }}
                  style={styles.cell}
                >
                  {/* Always set the background and the border: Android drops the round corners of a background added later. */}
                  <View
                    style={[
                      styles.day,
                      {
                        backgroundColor: active ? colors.accent : 'transparent',
                        borderColor: !active && day === now ? colors.accent : 'transparent',
                      },
                    ]}
                  >
                    <Text style={[styles.dayText, { color: active ? '#FFFFFF' : colors.text }]}>{Number(day.slice(8))}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </PickerDialog>
  );
}

function Arrow({ text, label, onPress }: { text: string; label: string; onPress: () => void }) {
  const { colors } = useApp();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={styles.arrow}>
      <Text style={[styles.arrowText, { color: colors.accent }]}>{text}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center' },
  month: { flex: 1, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  arrow: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  arrowText: { fontSize: 24, fontWeight: '700', lineHeight: 28 },
  row: { flexDirection: 'row' },
  cell: { flex: 1, height: 42, alignItems: 'center', justifyContent: 'center' },
  weekday: { fontSize: 12, fontWeight: '600', textAlign: 'center', textAlignVertical: 'center', textTransform: 'capitalize' },
  day: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  dayText: { fontSize: 15, fontWeight: '600' },
});
