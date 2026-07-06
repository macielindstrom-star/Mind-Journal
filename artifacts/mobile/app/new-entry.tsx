import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useJournal, getToday } from '@/contexts/JournalContext';
import { getTodaysPrompt } from '@/constants/prompts';
import { MoodType, getMoodByType } from '@/constants/moods';
import { MoodSelector } from '@/components/MoodSelector';
import * as Haptics from 'expo-haptics';
import { TextInput } from 'react-native';

export default function NewEntryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addEntry, logMood, getMoodByDate } = useJournal();
  const prompt = getTodaysPrompt();
  const today = getToday();
  const todayMood = getMoodByDate(today);

  const [content, setContent] = useState('');
  const [mood, setMood] = useState<MoodType>(todayMood?.mood ?? 'okay');
  const [saving, setSaving] = useState(false);

  const moodConfig = getMoodByType(mood);
  const canSave = content.trim().length > 0;

  async function handleSave() {
    if (!canSave || saving) return;
    setSaving(true);
    try {
      await addEntry({ date: today, prompt, content: content.trim(), mood });
      await logMood(mood, today);
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } finally {
      setSaving(false);
    }
  }

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12, borderBottomColor: colors.border, backgroundColor: colors.background }]}>
        <Pressable onPress={() => router.back()} style={styles.headerBtn}>
          <Ionicons name="close" size={24} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
          New Entry
        </Text>
        <Pressable
          onPress={handleSave}
          disabled={!canSave || saving}
          style={({ pressed }) => [
            styles.saveBtn,
            {
              backgroundColor: canSave ? colors.primary : colors.muted,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Text style={[styles.saveBtnText, { color: canSave ? '#fff' : colors.mutedForeground, fontFamily: 'Inter_600SemiBold' }]}>
            Save
          </Text>
        </Pressable>
      </View>

      <KeyboardAwareScrollView
        bottomOffset={20}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Prompt */}
        <View style={[styles.promptBlock, { backgroundColor: colors.primary + '10', borderColor: colors.primary + '25' }]}>
          <Text style={[styles.promptLabel, { color: colors.primary, fontFamily: 'Inter_500Medium' }]}>
            Today's Prompt
          </Text>
          <Text style={[styles.promptText, { color: colors.foreground, fontFamily: 'Inter_400Regular' }]}>
            {prompt}
          </Text>
        </View>

        {/* Mood */}
        <View style={styles.moodSection}>
          <View style={styles.moodRow}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>
              Mood
            </Text>
            {moodConfig && (
              <View style={[styles.moodBadge, { backgroundColor: moodConfig.color + '20' }]}>
                <Ionicons name={moodConfig.icon as any} size={13} color={moodConfig.color} />
                <Text style={[styles.moodBadgeText, { color: moodConfig.color, fontFamily: 'Inter_600SemiBold' }]}>
                  {moodConfig.label}
                </Text>
              </View>
            )}
          </View>
          <MoodSelector selected={mood} onChange={setMood} />
        </View>

        {/* Writing area */}
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="Write freely here…"
          placeholderTextColor={colors.mutedForeground}
          multiline
          textAlignVertical="top"
          style={[
            styles.textArea,
            {
              color: colors.foreground,
              borderColor: colors.border,
              backgroundColor: colors.card,
              fontFamily: 'Inter_400Regular',
            },
          ]}
          autoFocus
        />
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  headerBtn: { padding: 4 },
  headerTitle: { flex: 1, fontSize: 17, textAlign: 'center' },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  saveBtnText: { fontSize: 15 },
  scrollContent: { padding: 20, gap: 20 },
  promptBlock: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  promptLabel: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 },
  promptText: { fontSize: 15, lineHeight: 23 },
  moodSection: { gap: 12 },
  moodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionLabel: { fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  moodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  moodBadgeText: { fontSize: 12 },
  textArea: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    fontSize: 16,
    lineHeight: 26,
    minHeight: 240,
  },
});
