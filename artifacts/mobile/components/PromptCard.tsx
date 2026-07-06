import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';

interface Props {
  prompt: string;
  onWrite: () => void;
  hasEntry: boolean;
}

export function PromptCard({ prompt, onWrite, hasEntry }: Props) {
  const colors = useColors();
  const [expanded, setExpanded] = useState(true);

  return (
    <View style={[styles.card, { backgroundColor: colors.primary + '12', borderColor: colors.primary + '30' }]}>
      <Pressable onPress={() => setExpanded(v => !v)} style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="pencil-outline" size={16} color={colors.primary} />
          <Text style={[styles.label, { color: colors.primary, fontFamily: 'Inter_600SemiBold' }]}>
            Today's Prompt
          </Text>
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={colors.primary}
        />
      </Pressable>

      {expanded && (
        <>
          <Text style={[styles.prompt, { color: colors.foreground, fontFamily: 'Inter_400Regular' }]}>
            {prompt}
          </Text>
          <Pressable
            onPress={onWrite}
            style={({ pressed }) => [
              styles.button,
              { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Ionicons name={hasEntry ? 'create-outline' : 'add'} size={18} color="#fff" />
            <Text style={[styles.buttonText, { fontFamily: 'Inter_600SemiBold' }]}>
              {hasEntry ? 'Edit Entry' : 'Write Entry'}
            </Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontSize: 13,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  prompt: {
    fontSize: 16,
    lineHeight: 24,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
  },
});
