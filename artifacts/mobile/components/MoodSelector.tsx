import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { MoodConfig, MoodType, MOODS } from '@/constants/moods';

interface MoodOptionProps {
  mood: MoodConfig;
  selected: boolean;
  onPress: () => void;
}

function MoodOption({ mood, selected, onPress }: MoodOptionProps) {
  const colors = useColors();
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  function handlePress() {
    if (Platform.OS !== 'web') {
      scale.value = withSequence(
        withTiming(0.8, { duration: 80 }),
        withTiming(1.1, { duration: 120 }),
        withTiming(1, { duration: 100 }),
      );
    }
    onPress();
  }

  return (
    <Pressable onPress={handlePress} style={styles.optionWrapper}>
      <Animated.View
        style={[
          styles.option,
          {
            backgroundColor: selected ? mood.color + '22' : colors.card,
            borderColor: selected ? mood.color : colors.border,
            borderWidth: selected ? 2 : 1,
          },
          animStyle,
        ]}
      >
        <Ionicons
          name={mood.icon as any}
          size={26}
          color={selected ? mood.color : colors.mutedForeground}
        />
      </Animated.View>
      <Text
        style={[
          styles.label,
          { color: selected ? mood.color : colors.mutedForeground, fontFamily: 'Inter_500Medium' },
        ]}
      >
        {mood.label}
      </Text>
    </Pressable>
  );
}

interface MoodSelectorProps {
  selected?: MoodType;
  onChange: (mood: MoodType) => void;
}

export function MoodSelector({ selected, onChange }: MoodSelectorProps) {
  return (
    <View style={styles.row}>
      {MOODS.map(mood => (
        <MoodOption
          key={mood.type}
          mood={mood}
          selected={selected === mood.type}
          onPress={() => onChange(mood.type)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  optionWrapper: {
    alignItems: 'center',
    gap: 6,
  },
  option: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 11,
  },
});
