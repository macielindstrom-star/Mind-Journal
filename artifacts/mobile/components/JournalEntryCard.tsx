import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { JournalEntry } from '@/contexts/JournalContext';
import { getMoodByType } from '@/constants/moods';

interface Props {
  entry: JournalEntry;
  onPress: () => void;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function JournalEntryCard({ entry, onPress }: Props) {
  const colors = useColors();
  const mood = getMoodByType(entry.mood);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.date, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>
          {formatDate(entry.date)}
        </Text>
        {mood && (
          <View style={[styles.moodBadge, { backgroundColor: mood.color + '20' }]}>
            <Ionicons name={mood.icon as any} size={14} color={mood.color} />
            <Text style={[styles.moodLabel, { color: mood.color, fontFamily: 'Inter_600SemiBold' }]}>
              {mood.label}
            </Text>
          </View>
        )}
      </View>
      <Text
        numberOfLines={1}
        style={[styles.prompt, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}
      >
        {entry.prompt}
      </Text>
      <Text
        numberOfLines={3}
        style={[styles.content, { color: colors.foreground, fontFamily: 'Inter_400Regular' }]}
      >
        {entry.content}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    gap: 8,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    fontSize: 13,
  },
  moodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  moodLabel: {
    fontSize: 12,
  },
  prompt: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  content: {
    fontSize: 15,
    lineHeight: 22,
  },
});
