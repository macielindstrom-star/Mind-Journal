import React, { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useJournal } from '@/contexts/JournalContext';
import { getMoodByType, MoodType } from '@/constants/moods';
import { MoodSelector } from '@/components/MoodSelector';
import * as Haptics from 'expo-haptics';

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

export default function EntryDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { entries, updateEntry, deleteEntry } = useJournal();

  const entry = entries.find(e => e.id === id);

  const [content, setContent] = useState(entry?.content ?? '');
  const [mood, setMood] = useState<MoodType>(entry?.mood ?? 'okay');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (entry) {
      setContent(entry.content);
      setMood(entry.mood);
    }
  }, [entry?.id]);

  const moodConfig = getMoodByType(mood);
  const isDirty = entry && (content !== entry.content || mood !== entry.mood);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  async function handleSave() {
    if (!entry || saving) return;
    setSaving(true);
    try {
      await updateEntry(entry.id, { content: content.trim(), mood });
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  function handleDelete() {
    if (!entry) return;
    Alert.alert('Delete Entry', 'This entry will be permanently deleted.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteEntry(entry.id);
          if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          router.back();
        },
      },
    ]);
  }

  if (!entry) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }]}>
        <Ionicons name="alert-circle-outline" size={40} color={colors.mutedForeground} />
        <Text style={[styles.notFound, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
          Entry not found
        </Text>
        <Pressable onPress={() => router.back()}>
          <Text style={[styles.backLink, { color: colors.primary, fontFamily: 'Inter_500Medium' }]}>
            Go back
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12, borderBottomColor: colors.border, backgroundColor: colors.background }]}>
        <Pressable onPress={() => router.back()} style={styles.headerBtn}>
          <Ionicons name="chevron-back" size={24} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerDate, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
          {formatDate(entry.date)}
        </Text>
        <View style={styles.headerActions}>
          {editing ? (
            <Pressable
              onPress={handleSave}
              disabled={saving}
              style={({ pressed }) => [
                styles.saveBtn,
                { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <Text style={[styles.saveBtnText, { fontFamily: 'Inter_600SemiBold' }]}>Done</Text>
            </Pressable>
          ) : (
            <View style={styles.headerBtnRow}>
              <Pressable onPress={() => setEditing(true)} style={styles.headerBtn}>
                <Ionicons name="create-outline" size={22} color={colors.foreground} />
              </Pressable>
              <Pressable onPress={handleDelete} style={styles.headerBtn}>
                <Ionicons name="trash-outline" size={22} color={colors.destructive} />
              </Pressable>
            </View>
          )}
        </View>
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
            Prompt
          </Text>
          <Text style={[styles.promptText, { color: colors.foreground, fontFamily: 'Inter_400Regular' }]}>
            {entry.prompt}
          </Text>
        </View>

        {/* Mood */}
        {editing ? (
          <View style={styles.moodSection}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>
              Mood
            </Text>
            <MoodSelector selected={mood} onChange={setMood} />
          </View>
        ) : (
          moodConfig && (
            <View style={[styles.moodDisplay, { backgroundColor: moodConfig.color + '18', borderColor: moodConfig.color + '30' }]}>
              <Ionicons name={moodConfig.icon as any} size={18} color={moodConfig.color} />
              <Text style={[styles.moodDisplayText, { color: moodConfig.color, fontFamily: 'Inter_600SemiBold' }]}>
                {moodConfig.label}
              </Text>
            </View>
          )
        )}

        {/* Content */}
        {editing ? (
          <TextInput
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
            autoFocus
            style={[
              styles.textArea,
              {
                color: colors.foreground,
                borderColor: colors.border,
                backgroundColor: colors.card,
                fontFamily: 'Inter_400Regular',
              },
            ]}
          />
        ) : (
          <Text style={[styles.entryContent, { color: colors.foreground, fontFamily: 'Inter_400Regular' }]}>
            {entry.content}
          </Text>
        )}

        {!editing && isDirty === false && (
          <Text style={[styles.updatedAt, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            Last updated {new Date(entry.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </Text>
        )}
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
    gap: 8,
  },
  headerBtn: { padding: 4 },
  headerDate: { flex: 1, fontSize: 15 },
  headerActions: { alignItems: 'flex-end' },
  headerBtnRow: { flexDirection: 'row', gap: 4 },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  saveBtnText: { color: '#fff', fontSize: 15 },
  scrollContent: { padding: 20, gap: 20 },
  promptBlock: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  promptLabel: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 },
  promptText: { fontSize: 14, lineHeight: 22 },
  moodSection: { gap: 12 },
  sectionLabel: { fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  moodDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  moodDisplayText: { fontSize: 14 },
  textArea: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    fontSize: 16,
    lineHeight: 26,
    minHeight: 240,
  },
  entryContent: { fontSize: 16, lineHeight: 28 },
  updatedAt: { fontSize: 12, textAlign: 'center', marginTop: 8 },
  notFound: { fontSize: 16, marginTop: 12 },
  backLink: { fontSize: 15, marginTop: 8 },
});
