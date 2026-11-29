import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../AppProvider';

interface Props {
  title: string;
  onCancel: () => void;
  onConfirm: () => void;
  children: ReactNode;
}

/**
 * A dialog in the app style, for the date and the time pickers. It follows the theme, the accent and the look.
 * A tap outside the card or the back button cancels it.
 */
export function PickerDialog({ title, onCancel, onConfirm, children }: Props) {
  const { colors, comic, t } = useApp();
  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={onCancel} accessibilityLabel={t.cancel}>
        {/* A tap on the card must not close the dialog. */}
        <Pressable style={[styles.card, { backgroundColor: colors.surface }, comic.frame]} onPress={() => {}}>
          <Text style={[styles.title, { color: colors.text }, comic.heading]}>{title}</Text>
          {children}
          <View style={styles.buttons}>
            <DialogButton label={t.cancel} color={colors.accent} onPress={onCancel} />
            <DialogButton label={t.ok} color={colors.accent} onPress={onConfirm} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function DialogButton({ label, color, onPress }: { label: string; color: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" hitSlop={8} style={({ pressed }) => [styles.button, { opacity: pressed ? 0.6 : 1 }]}>
      <Text style={[styles.buttonText, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', padding: 20 },
  card: { borderRadius: 24, padding: 20, gap: 16, maxWidth: 400, width: '100%', alignSelf: 'center' },
  title: { fontSize: 18, fontWeight: '700' },
  buttons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  button: { paddingHorizontal: 12, paddingVertical: 8 },
  buttonText: { fontSize: 16, fontWeight: '700' },
});
