export type MoodType = 'radiant' | 'good' | 'okay' | 'low' | 'struggling';

export interface MoodConfig {
  type: MoodType;
  label: string;
  icon: string;
  sfSymbol: string;
  color: string;
}

export const MOODS: MoodConfig[] = [
  { type: 'radiant', label: 'Radiant', icon: 'sunny', sfSymbol: 'sun.max.fill', color: '#5EB86B' },
  { type: 'good', label: 'Good', icon: 'happy-outline', sfSymbol: 'face.smiling', color: '#4A90D4' },
  { type: 'okay', label: 'Okay', icon: 'partly-sunny-outline', sfSymbol: 'cloud.sun', color: '#D4A820' },
  { type: 'low', label: 'Low', icon: 'cloud-outline', sfSymbol: 'cloud', color: '#D4804A' },
  { type: 'struggling', label: 'Hard', icon: 'rainy-outline', sfSymbol: 'cloud.rain', color: '#C95555' },
];

export const getMoodByType = (type: MoodType): MoodConfig | undefined =>
  MOODS.find(m => m.type === type);
