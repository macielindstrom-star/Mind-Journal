import React, { useState } from 'react';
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
import { useJournal } from '@/contexts/JournalContext';
import { getMoodByType, MOODS } from '@/constants/moods';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstWeekday(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

function toDateStr(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

interface DayCellProps {
  day: number;
  dateStr: string;
  moodColor?: string;
  isToday: boolean;
  hasEntry: boolean;
  onPress: () => void;
}

function DayCell({ day, moodColor, isToday, hasEntry, onPress }: DayCellProps) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.dayCell,
        { opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View
        style={[
          styles.dayCellInner,
          {
            backgroundColor: moodColor ? moodColor + '30' : 'transparent',
            borderWidth: isToday ? 2 : 0,
            borderColor: isToday ? colors.primary : 'transparent',
          },
        ]}
      >
        <Text
          style={[
            styles.dayText,
            {
              color: moodColor ? moodColor : isToday ? colors.primary : colors.foreground,
              fontFamily: isToday ? 'Inter_700Bold' : 'Inter_400Regular',
            },
          ]}
        >
          {day}
        </Text>
        {moodColor && (
          <View style={[styles.dot, { backgroundColor: moodColor }]} />
        )}
        {hasEntry && !moodColor && (
          <View style={[styles.dot, { backgroundColor: colors.mutedForeground + '80' }]} />
        )}
      </View>
    </Pressable>
  );
}

export default function CalendarScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getMoodByDate, getEntryByDate } = useJournal();

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());

  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const daysInMonth = getDaysInMonth(year, month);
  const firstWeekday = getFirstWeekday(year, month);

  function prevMonth() {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
  }
  function nextMonth() {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
    
  }

  function handleDayPress(dateStr: string) {
    const entry = getEntryByDate(dateStr);
    if (entry) router.push({ pathname: '/entry/[id]', params: { id: entry.id } });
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
        <Text style={[styles.pageTitle, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
          Mood Calendar
        </Text>

        {/* Month navigation */}
        <View style={[styles.monthNav, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Pressable onPress={prevMonth} style={styles.navBtn}>
            <Ionicons name="chevron-back" size={22} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.monthLabel, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
            {MONTH_NAMES[month]} {year}
          </Text>
          <Pressable onPress={nextMonth} style={styles.navBtn}>
            <Ionicons name="chevron-forward" size={22} color={colors.foreground} />
          </Pressable>
        </View>

        {/* Weekday headers */}
        <View style={styles.weekRow}>
          {WEEKDAYS.map((d, i) => (
            <View key={i} style={styles.weekdayCell}>
              <Text style={[styles.weekday, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>
                {d}
              </Text>
            </View>
          ))}
        </View>

        {/* Calendar grid */}
        <View style={styles.grid}>
          {Array.from({ length: firstWeekday }).map((_, i) => (
            <View key={`empty-${i}`} style={styles.dayCell} />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dateStr = toDateStr(year, month, day);
            const moodLog = getMoodByDate(dateStr);
            const moodConfig = moodLog ? getMoodByType(moodLog.mood) : undefined;
            const entry = getEntryByDate(dateStr);
            return (
              <DayCell
                key={day}
                day={day}
                dateStr={dateStr}
                moodColor={moodConfig?.color}
                isToday={dateStr === todayStr}
                hasEntry={!!entry}
                onPress={() => handleDayPress(dateStr)}
              />
            );
          })}
        </View>

        {/* Legend */}
        <View style={[styles.legend, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.legendTitle, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>
            Mood Legend
          </Text>
          <View style={styles.legendItems}>
            {MOODS.map(mood => (
              <View key={mood.type} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: mood.color }]} />
                <Text style={[styles.legendLabel, { color: colors.foreground, fontFamily: 'Inter_400Regular' }]}>
                  {mood.label}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
  pageTitle: { fontSize: 28 },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    borderWidth: 1,
    padding: 8,
  },
  navBtn: { padding: 8 },
  monthLabel: { fontSize: 17 },
  weekRow: { flexDirection: 'row' },
  weekdayCell: { flex: 1, alignItems: 'center', paddingVertical: 6 },
  weekday: { fontSize: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: `${100 / 7}%`, aspectRatio: 1, padding: 2 },
  dayCellInner: {
    flex: 1,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  dayText: { fontSize: 14 },
  dot: { width: 4, height: 4, borderRadius: 2 },
  legend: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  legendTitle: { fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  legendItems: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { fontSize: 13 },
});
