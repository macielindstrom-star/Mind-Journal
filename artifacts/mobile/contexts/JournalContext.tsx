import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MoodType } from '@/constants/moods';

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  prompt: string;
  content: string;
  mood: MoodType;
  createdAt: string;
  updatedAt: string;
}

export interface MoodLog {
  date: string; // YYYY-MM-DD
  mood: MoodType;
  loggedAt: string;
}

interface JournalContextType {
  entries: JournalEntry[];
  moodLogs: MoodLog[];
  userName: string;
  isLoaded: boolean;
  setUserName: (name: string) => Promise<void>;
  addEntry: (data: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => Promise<JournalEntry>;
  updateEntry: (id: string, updates: Partial<Pick<JournalEntry, 'content' | 'mood'>>) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  logMood: (mood: MoodType, date?: string) => Promise<void>;
  getEntryByDate: (date: string) => JournalEntry | undefined;
  getMoodByDate: (date: string) => MoodLog | undefined;
  getStreak: () => number;
  clearAll: () => Promise<void>;
}

const JournalContext = createContext<JournalContextType | null>(null);

const ENTRIES_KEY = '@bloom/entries';
const MOOD_LOGS_KEY = '@bloom/moodLogs';
const USER_NAME_KEY = '@bloom/userName';

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function getToday(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function JournalProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [moodLogs, setMoodLogs] = useState<MoodLog[]>([]);
  const [userName, setUserNameState] = useState<string>('');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [e, m, n] = await Promise.all([
          AsyncStorage.getItem(ENTRIES_KEY),
          AsyncStorage.getItem(MOOD_LOGS_KEY),
          AsyncStorage.getItem(USER_NAME_KEY),
        ]);
        if (e) setEntries(JSON.parse(e));
        if (m) setMoodLogs(JSON.parse(m));
        if (n) setUserNameState(n);
      } finally {
        setIsLoaded(true);
      }
    })();
  }, []);

  const setUserName = useCallback(async (name: string) => {
    setUserNameState(name);
    await AsyncStorage.setItem(USER_NAME_KEY, name);
  }, []);

  const addEntry = useCallback(async (data: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>): Promise<JournalEntry> => {
    const now = new Date().toISOString();
    const entry: JournalEntry = { ...data, id: generateId(), createdAt: now, updatedAt: now };
    setEntries(prev => {
      const updated = [entry, ...prev];
      AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(updated));
      return updated;
    });
    return entry;
  }, []);

  const updateEntry = useCallback(async (id: string, updates: Partial<Pick<JournalEntry, 'content' | 'mood'>>) => {
    setEntries(prev => {
      const updated = prev.map(e => e.id === id ? { ...e, ...updates, updatedAt: new Date().toISOString() } : e);
      AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteEntry = useCallback(async (id: string) => {
    setEntries(prev => {
      const updated = prev.filter(e => e.id !== id);
      AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const logMood = useCallback(async (mood: MoodType, date?: string) => {
    const targetDate = date ?? getToday();
    setMoodLogs(prev => {
      const exists = prev.some(m => m.date === targetDate);
      const updated = exists
        ? prev.map(m => m.date === targetDate ? { ...m, mood, loggedAt: new Date().toISOString() } : m)
        : [{ date: targetDate, mood, loggedAt: new Date().toISOString() }, ...prev];
      AsyncStorage.setItem(MOOD_LOGS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const getEntryByDate = useCallback((date: string) =>
    entries.find(e => e.date === date), [entries]);

  const getMoodByDate = useCallback((date: string) =>
    moodLogs.find(m => m.date === date), [moodLogs]);

  const getStreak = useCallback((): number => {
    const allDates = new Set([
      ...entries.map(e => e.date),
      ...moodLogs.map(m => m.date),
    ]);
    if (allDates.size === 0) return 0;

    const today = new Date();
    const todayStr = getToday();
    const startOffset = allDates.has(todayStr) ? 0 : 1;
    let streak = 0;

    for (let i = startOffset; i <= 365; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const ds = d.toISOString().split('T')[0];
      if (allDates.has(ds)) streak++;
      else break;
    }
    return streak;
  }, [entries, moodLogs]);

  const clearAll = useCallback(async () => {
    setEntries([]);
    setMoodLogs([]);
    await AsyncStorage.multiRemove([ENTRIES_KEY, MOOD_LOGS_KEY]);
  }, []);

  return (
    <JournalContext.Provider value={{
      entries, moodLogs, userName, isLoaded,
      setUserName, addEntry, updateEntry, deleteEntry,
      logMood, getEntryByDate, getMoodByDate, getStreak, clearAll,
    }}>
      {children}
    </JournalContext.Provider>
  );
}

export function useJournal() {
  const ctx = useContext(JournalContext);
  if (!ctx) throw new Error('useJournal must be used within JournalProvider');
  return ctx;
}
