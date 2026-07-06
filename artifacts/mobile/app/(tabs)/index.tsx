import React from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useJournal, getToday } from '@/contexts/JournalContext';
import { getTodaysPrompt } from '@/constants/prompts';
import { getMoodByType, MoodType } from '@/constants/moods';
import { MoodSelector } from '@/components/MoodSelector';
import { PromptCard } from '@/components/PromptCard';
import * as Haptics from 'expo-haptics';

function formatGreeting(name: string): string {
  const hour = new Date().getHours();
  const base = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  return name ? `${base}, ${name}` : base;
}

function formatTodayFull(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export default function TodayScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { userName, logMood, getEntryByDate, getMoodByDate } = useJournal();
  const today = getToday();
  const todayEntry = getEntryByDate(today);
  const todayMood = getMoodByDate(today);
  const prompt = getTodaysPrompt();
  const moodConfig = todayMood ? getMoodByType(todayMood.mood) : undefined;

  async function handleMoodChange(mood: MoodType) {
    await logMood(mood);
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  function handleWrite() {
    if (todayEntry) {
      router.push({ pathname: '/entry/[id]', params: { id: todayEntry.id } });
    } else {
      router.push('/new-entry');
    }
  }

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPad + 20, paddingBottom: bottomPad + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerBlock}>
          <Text style={[styles.greeting, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
            {formatGreeting(userName)}
          </Text>
          <Text style={[styles.dateLabel, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            {formatTodayFull()}
          </Text>
        </View>

        {/* Mood Section */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
              How are you feeling?
            </Text>
            {moodConfig && (
              <View style={[styles.moodChip, { backgroundColor: moodConfig.color + '20' }]}>
                <Ionicons name={moodConfig.icon as any} size={14} color={moodConfig.color} />
                <Text style={[styles.moodChipText, { color: moodConfig.color, fontFamily: 'Inter_600SemiBold' }]}>
                  {moodConfig.label}
                </Text>
              </View>
            )}
          </View>
          <MoodSelector selected={todayMood?.mood} onChange={handleMoodChange} />
        </View>

        {/* Prompt Card */}
        <PromptCard prompt={prompt} onWrite={handleWrite} hasEntry={!!todayEntry} />

        {/* Today's Entry Preview */}
        {todayEntry && (
          <Pressable
            onPress={handleWrite}
            style={({ pressed }) => [
              styles.entryPreview,
              { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <View style={styles.entryPreviewHeader}>
              <Text style={[styles.entryPreviewLabel, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>
                Today's Entry
              </Text>
              <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
            </View>
            <Text
              numberOfLines={4}
              style={[styles.entryPreviewText, { color: colors.foreground, fontFamily: 'Inter_400Regular' }]}
            >
              {todayEntry.content}
            </Text>
          </Pressable>
        )}

        {/* Streak Nudge (no entries yet) */}
        {!todayEntry && !todayMood && (
          <View style={[styles.nudge, { backgroundColor: colors.muted }]}>
            <Ionicons name="leaf-outline" size={20} color={colors.primary} />
            <Text style={[styles.nudgeText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              Start your streak — log your mood or write an entry today.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
  headerBlock: { gap: 4, marginBottom: 4 },
  greeting: { fontSize: 26 },
  dateLabel: { fontSize: 14 },
  section: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    gap: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: { fontSize: 15 },
  moodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  moodChipText: { fontSize: 12 },
  entryPreview: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    gap: 10,
  },
  entryPreviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  entryPreviewLabel: { fontSize: 13 },
  entryPreviewText: { fontSize: 15, lineHeight: 23 },
  nudge: {
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  nudgeText: { fontSize: 14, flex: 1, lineHeight: 20 },
});
