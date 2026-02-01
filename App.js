import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  SafeAreaView,
  Platform,
  Animated,
  ScrollView,
  Share,
  Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Notifications from 'expo-notifications';
import { captureRef } from 'react-native-view-shot';

// ⚠️ IMPORTANT: Les notifications locales (scheduleNotificationAsync) ne fonctionnent PAS dans Expo Go depuis SDK 53+
// Pour utiliser les notifications, il faut créer un build standalone (APK/IPA) avec EAS Build
// Documentation: https://docs.expo.dev/versions/latest/sdk/notifications/

// Configuration des notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// ============================================
// CONSTANTES & DESIGN SYSTEM MINIMALISTE
// ============================================
const STORAGE_KEY = '@habits_pro_v2';
const SETTINGS_KEY = '@settings_pro_v2';
const MOOD_KEY = '@mood_pro_v2';
const ARCHIVES_KEY = '@archives_pro_v1';
const BADGES_KEY = '@badges_pro_v1';
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Badges system
const BADGES = [
  { id: 'first_habit', name: 'Premier pas', icon: '1', desc: 'Crée ta première habitude', condition: (stats) => stats.totalHabits >= 1 },
  { id: 'streak_7', name: 'Une semaine', icon: '7', desc: 'Série de 7 jours', condition: (stats) => stats.bestStreak >= 7 },
  { id: 'streak_30', name: 'Un mois', icon: '30', desc: 'Série de 30 jours', condition: (stats) => stats.bestStreak >= 30 },
  { id: 'streak_100', name: 'Centurion', icon: '100', desc: 'Série de 100 jours', condition: (stats) => stats.bestStreak >= 100 },
  { id: 'perfect_week', name: 'Semaine parfaite', icon: '*', desc: '100% sur 7 jours', condition: (stats) => stats.perfectWeeks >= 1 },
  { id: 'habits_5', name: 'Multitâche', icon: '5', desc: '5 habitudes actives', condition: (stats) => stats.totalHabits >= 5 },
  { id: 'habits_10', name: 'Ambitieux', icon: '10', desc: '10 habitudes actives', condition: (stats) => stats.totalHabits >= 10 },
  { id: 'total_100', name: 'Persévérant', icon: 'D', desc: '100 jours complétés', condition: (stats) => stats.totalCompleted >= 100 },
  { id: 'total_500', name: 'Légende', icon: 'L', desc: '500 jours complétés', condition: (stats) => stats.totalCompleted >= 500 },
  { id: 'early_bird', name: 'Positif', icon: '+', desc: '30 jours avec humeur positive', condition: (stats) => stats.positiveMoods >= 30 },
];

// Design System Minimaliste - Glassmorphism
const THEMES = {
  night: {
    name: 'Nuit',
    background: '#0A0A0F',
    backgroundGradient: ['#0A0A0F', '#12121A', '#0A0A0F'],
    surface: 'rgba(30, 30, 40, 0.95)',
    surfaceLight: 'rgba(40, 40, 55, 0.9)',
    surfaceSolid: '#1E1E28',
    glass: 'rgba(255, 255, 255, 0.08)',
    glassBorder: 'rgba(255, 255, 255, 0.12)',
    primary: '#6366F1',
    primaryLight: '#818CF8',
    primaryGradient: ['#6366F1', '#8B5CF6'],
    accent: '#10B981',
    text: '#FFFFFF',
    textSecondary: 'rgba(255, 255, 255, 0.7)',
    textMuted: 'rgba(255, 255, 255, 0.45)',
    success: '#10B981',
    successLight: 'rgba(16, 185, 129, 0.15)',
    warning: '#F59E0B',
    danger: '#EF4444',
    border: 'rgba(255, 255, 255, 0.1)',
  },
  day: {
    name: 'Jour',
    background: '#F5F5F7',
    backgroundGradient: ['#F5F5F7', '#FFFFFF', '#F5F5F7'],
    surface: 'rgba(255, 255, 255, 0.95)',
    surfaceLight: 'rgba(245, 245, 247, 0.9)',
    surfaceSolid: '#FFFFFF',
    glass: 'rgba(0, 0, 0, 0.04)',
    glassBorder: 'rgba(0, 0, 0, 0.08)',
    primary: '#6366F1',
    primaryLight: '#818CF8',
    primaryGradient: ['#6366F1', '#8B5CF6'],
    accent: '#10B981',
    text: '#1A1A1A',
    textSecondary: 'rgba(0, 0, 0, 0.6)',
    textMuted: 'rgba(0, 0, 0, 0.4)',
    success: '#10B981',
    successLight: 'rgba(16, 185, 129, 0.15)',
    warning: '#F59E0B',
    danger: '#EF4444',
    border: 'rgba(0, 0, 0, 0.1)',
  },
};

const CATEGORIES = [
  { id: 'health', name: 'Santé', icon: 'H', color: '#10B981' },
  { id: 'work', name: 'Travail', icon: 'T', color: '#6366F1' },
  { id: 'learning', name: 'Apprendre', icon: 'A', color: '#8B5CF6' },
  { id: 'wellness', name: 'Bien-être', icon: 'B', color: '#EC4899' },
  { id: 'social', name: 'Social', icon: 'S', color: '#F59E0B' },
  { id: 'creative', name: 'Créatif', icon: 'C', color: '#06B6D4' },
];

const MOODS = [
  { id: 'great', icon: '😄', label: 'Super', color: '#10B981' },
  { id: 'good', icon: '🙂', label: 'Bien', color: '#6366F1' },
  { id: 'okay', icon: '😐', label: 'Neutre', color: '#F59E0B' },
  { id: 'bad', icon: '😔', label: 'Bof', color: '#EF4444' },
  { id: 'terrible', icon: '😢', label: 'Difficile', color: '#DC2626' },
];

const WEEKDAYS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const WEEKDAYS_FULL = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

const FREQUENCIES = [
  { id: 'daily', label: 'Tous les jours', desc: '7 fois par semaine' },
  { id: 'weekly', label: 'Par semaine', desc: 'X fois par semaine' },
  { id: 'monthly', label: 'Par mois', desc: 'X fois par mois' },
];

// Greeting helper
const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bonjour';
  if (hour < 18) return 'Bon après-midi';
  return 'Bonsoir';
};

// ============================================
// HELPERS
// ============================================
const formatDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
};

const getToday = () => formatDate(new Date());

const getLast7Days = () => {
  const days = [];
  const today = new Date();
  
  // Trouver le lundi de la semaine actuelle
  const dayOfWeek = today.getDay(); // 0 = dimanche, 1 = lundi, etc.
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Si dimanche, reculer de 6 jours
  
  const monday = new Date(today);
  monday.setDate(today.getDate() + diffToMonday);
  
  // Générer les 7 jours de la semaine (lundi à dimanche)
  for (let i = 0; i < 7; i++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    const dateStr = formatDate(date);
    days.push({
      date: dateStr,
      day: WEEKDAYS_FULL[date.getDay()],
      dayShort: WEEKDAYS[date.getDay()],
      isToday: dateStr === formatDate(today),
    });
  }
  return days;
};

const getDaysInMonth = () => new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
const getDaysElapsed = () => new Date().getDate();

const calculateStreak = (history) => {
  if (!history) return 0;
  let streak = 0;
  const today = new Date();
  let checkDate = new Date(today);
  
  if (!history[formatDate(today)]) {
    checkDate.setDate(checkDate.getDate() - 1);
  }
  
  while (history[formatDate(checkDate)]) {
    streak++;
    checkDate.setDate(checkDate.getDate() - 1);
  }
  return streak;
};

const calculateBestStreak = (history) => {
  if (!history) return 0;
  const dates = Object.keys(history).filter(d => history[d]).sort();
  if (dates.length === 0) return 0;
  
  let best = 1, current = 1;
  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1]);
    const curr = new Date(dates[i]);
    const diff = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
    if (diff === 1) {
      current++;
      best = Math.max(best, current);
    } else {
      current = 1;
    }
  }
  return best;
};

const getMonthlyStats = (history, frequency, habitType = 'positive') => {
  if (!history) return { completed: 0, total: getDaysElapsed(), percentage: 0 };
  const today = new Date();
  const month = today.getMonth() + 1;
  const year = today.getFullYear();
  
  const completed = Object.entries(history).filter(([date, done]) => {
    if (!done) return false;
    const parts = date.split('-').map(Number);
    return parts[0] === year && parts[1] === month;
  }).length;
  
  let total = getDaysElapsed();
  
  // Adapter le total en fonction de la fréquence
  if (frequency) {
    if (frequency.type === 'weekly') {
      const weeksElapsed = Math.ceil(getDaysElapsed() / 7);
      total = frequency.target * weeksElapsed;
    } else if (frequency.type === 'monthly') {
      total = frequency.target;
    }
  }
  
  // Pour les habitudes de type "limite", inverser la logique : moins de coches = mieux
  let percentage = 0;
  if (habitType === 'limit') {
    // Pour une limite : 0% si on dépasse, 100% si on respecte la limite
    if (completed <= total) {
      percentage = 100;
    } else {
      // Dépassement : calculer le pourcentage d'échec
      percentage = Math.max(0, 100 - Math.round(((completed - total) / total) * 100));
    }
  } else {
    // Habitude normale : plus de coches = mieux
    percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  }
  
  return { completed, total, percentage };
};

const getYearlyStats = (history, frequency, habitType = 'positive') => {
  if (!history) return { completed: 0, total: 0, percentage: 0 };
  const today = new Date();
  const year = today.getFullYear();
  const dayOfYear = Math.floor((today - new Date(year, 0, 0)) / (1000 * 60 * 60 * 24));
  
  const completed = Object.entries(history).filter(([date, done]) => {
    if (!done) return false;
    const parts = date.split('-').map(Number);
    return parts[0] === year;
  }).length;
  
  let total = dayOfYear;
  
  // Adapter selon la fréquence
  if (frequency) {
    if (frequency.type === 'weekly') {
      const weeksElapsed = Math.ceil(dayOfYear / 7);
      total = frequency.target * weeksElapsed;
    } else if (frequency.type === 'monthly') {
      const monthsElapsed = today.getMonth() + 1;
      total = frequency.target * monthsElapsed;
    }
  }
  
  // Pour les habitudes de type "limite", inverser la logique
  let percentage = 0;
  if (habitType === 'limit') {
    if (completed <= total) {
      percentage = 100;
    } else {
      percentage = Math.max(0, 100 - Math.round(((completed - total) / total) * 100));
    }
  } else {
    percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  }
  
  return { completed, total, percentage };
};

const getWeeklyStats = (habits) => {
  const days = getLast7Days();
  let totalDone = 0;
  let totalPossible = habits.length * 7;
  
  habits.forEach(habit => {
    days.forEach(day => {
      if (habit.history && habit.history[day.date]) totalDone++;
    });
  });
  
  return {
    done: totalDone,
    total: totalPossible,
    percentage: totalPossible > 0 ? Math.round((totalDone / totalPossible) * 100) : 0
  };
};

const getProgressColor = (percentage, colors) => {
  if (percentage >= 70) return colors.success;
  if (percentage >= 40) return colors.warning;
  return colors.danger;
};

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);

// Comparaison mois/mois
const getLastMonthStats = (history, frequency) => {
  if (!history) return { completed: 0, total: 0, percentage: 0 };
  const today = new Date();
  const lastMonth = today.getMonth() === 0 ? 12 : today.getMonth();
  const lastMonthYear = today.getMonth() === 0 ? today.getFullYear() - 1 : today.getFullYear();
  const daysInLastMonth = new Date(lastMonthYear, lastMonth, 0).getDate();
  
  const completed = Object.entries(history).filter(([date, done]) => {
    if (!done) return false;
    const parts = date.split('-').map(Number);
    return parts[0] === lastMonthYear && parts[1] === lastMonth;
  }).length;
  
  let total = daysInLastMonth;
  if (frequency) {
    if (frequency.type === 'weekly') {
      const weeksInMonth = Math.ceil(daysInLastMonth / 7);
      total = frequency.target * weeksInMonth;
    } else if (frequency.type === 'monthly') {
      total = frequency.target;
    }
  }
  
  return { completed, total, percentage: total > 0 ? Math.round((completed / total) * 100) : 0 };
};

// Calcul stats globales pour badges
const calculateGlobalStats = (habits, moodData) => {
  let totalCompleted = 0;
  let bestStreak = 0;
  let perfectWeeks = 0;
  const days = getLast7Days();
  
  habits.forEach(habit => {
    if (habit.history) {
      totalCompleted += Object.values(habit.history).filter(Boolean).length;
      const streak = calculateBestStreak(habit.history);
      if (streak > bestStreak) bestStreak = streak;
    }
  });
  
  // Check semaine parfaite
  if (habits.length > 0) {
    const weekPerfect = habits.every(habit => 
      days.every(day => habit.history && habit.history[day.date])
    );
    if (weekPerfect) perfectWeeks = 1;
  }
  
  // Humeurs positives
  const positiveMoods = Object.values(moodData).filter(m => m === 'great' || m === 'good').length;
  
  return {
    totalHabits: habits.length,
    totalCompleted,
    bestStreak,
    perfectWeeks,
    positiveMoods,
  };
};

// Export data as CSV (Excel compatible)
const exportDataAsCSV = (habits) => {
  // Build CSV content
  let csv = 'Habitude;Catégorie;Date;Fait\n';
  
  habits.forEach(habit => {
    const category = CATEGORIES.find(c => c.id === habit.category)?.name || 'Autre';
    if (habit.history) {
      Object.entries(habit.history).forEach(([date, done]) => {
        csv += `${habit.title};${category};${date};${done ? 'Oui' : 'Non'}\n`;
      });
    }
  });
  
  return csv;
};

// ============================================
// COMPOSANTS UI
// ============================================

const ProgressBar = ({ percentage, colors, height, showGlow }) => {
  const h = height || 4;
  const animatedWidth = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    Animated.spring(animatedWidth, {
      toValue: percentage,
      useNativeDriver: false,
      tension: 20,
      friction: 7,
    }).start();
  }, [percentage]);

  const width = animatedWidth.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  const barColor = percentage === 100 ? colors.success : colors.primary;

  return (
    <View style={[styles.progressTrack, { height: h, backgroundColor: colors.border }]}>
      <Animated.View style={[
        styles.progressBar, 
        { 
          width, 
          height: h, 
          backgroundColor: barColor,
        }
      ]} />
    </View>
  );
};

// Animated Checkbox
const AnimatedCheckbox = ({ checked, onPress, colors }) => {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: checked ? 1.05 : 1,
      friction: 4,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [checked]);

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Animated.View
        style={[
          styles.checkbox,
          {
            backgroundColor: checked ? colors.success : colors.glass,
            borderColor: checked ? colors.success : colors.border,
            transform: [{ scale }],
          },
        ]}
      >
        {checked && <Text style={styles.checkIcon}>✓</Text>}
      </Animated.View>
    </TouchableOpacity>
  );
};

const WeekView = ({ history, colors }) => {
  const days = getLast7Days();
  
  return (
    <View style={styles.weekView}>
      {days.map((day) => {
        const done = history && history[day.date];
        return (
          <View key={day.date} style={styles.weekDay}>
            <Text style={[styles.weekDayLabel, { color: colors.textMuted }]}>{day.dayShort}</Text>
            <View style={[
              styles.weekDayDot,
              { backgroundColor: done ? colors.success : colors.border },
              day.isToday && { borderWidth: 2, borderColor: colors.primary }
            ]}>
              {done && <Text style={styles.weekDayCheck}>✓</Text>}
            </View>
          </View>
        );
      })}
    </View>
  );
};

// Compact Mood Selector (horizontal row of colored circles)
const CompactMoodSelector = ({ selectedMood, onSelect, colors }) => {
  return (
    <View style={styles.compactMoodContainer}>
      <Text style={[styles.compactMoodLabel, { color: colors.textMuted }]}>Humeur</Text>
      <View style={styles.compactMoodRow}>
        {MOODS.map((mood) => (
          <TouchableOpacity
            key={mood.id}
            style={[
              styles.compactMoodBtn,
              { 
                backgroundColor: selectedMood === mood.id ? mood.color : colors.glass,
                borderColor: selectedMood === mood.id ? mood.color : colors.border,
                borderWidth: 1,
              }
            ]}
            onPress={() => onSelect(mood.id)}
            activeOpacity={0.7}
          >
            <Text style={[
              styles.compactMoodIcon,
              { color: selectedMood === mood.id ? '#fff' : colors.textMuted }
            ]}>{mood.icon}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

// Simplified Habit Card (compact, no week view on main screen)
const HabitCard = ({ habit, onToggle, onPress, colors, isReordering, onMoveUp, onMoveDown, canMoveUp, canMoveDown }) => {
  const today = getToday();
  const isDone = habit.history && habit.history[today];
  const streak = calculateStreak(habit.history);
  const category = CATEGORIES.find(c => c.id === habit.category) || CATEGORIES[0];
  
  const getFrequencyText = () => {
    if (!habit.frequency || habit.frequency.type === 'daily') return '7x/sem';
    if (habit.frequency.type === 'weekly') return `${habit.frequency.target}x/sem`;
    if (habit.frequency.type === 'monthly') return `${habit.frequency.target}x/mois`;
    return null;
  };
  const frequencyText = getFrequencyText();
  
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    if (isReordering) return;
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.98, duration: 100, useNativeDriver: Platform.OS !== 'web' }),
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: Platform.OS !== 'web' }),
    ]).start();
    onPress(habit);
  };

  return (
    <Animated.View style={[styles.habitCardWrapper, { transform: [{ scale: scaleAnim }] }]}>
      <View 
        style={[
          styles.habitCard, 
          { 
            backgroundColor: colors.surface,
            borderColor: colors.glassBorder,
            borderWidth: 1,
          }
        ]}
      >
        {/* Reorder buttons - only show in reorder mode */}
        {isReordering && (
          <View style={styles.reorderButtonsInline}>
            <TouchableOpacity 
              style={[styles.reorderBtnSmall, { opacity: canMoveUp ? 1 : 0.3 }]}
              onPress={onMoveUp}
              disabled={!canMoveUp}
            >
              <Text style={[styles.reorderBtnSmallText, { color: colors.primary }]}>↑</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.reorderBtnSmall, { opacity: canMoveDown ? 1 : 0.3 }]}
              onPress={onMoveDown}
              disabled={!canMoveDown}
            >
              <Text style={[styles.reorderBtnSmallText, { color: colors.primary }]}>↓</Text>
            </TouchableOpacity>
          </View>
        )}
        
        <TouchableOpacity 
          style={styles.habitCardContent}
          onPress={handlePress}
          activeOpacity={0.8}
        >
          <View style={[styles.habitIconContainer, { backgroundColor: category.color + '20' }]}>
            <Text style={styles.habitIcon}>{category.icon}</Text>
          </View>

          <View style={styles.habitContent}>
            <Text style={[
              styles.habitTitle, 
              { color: colors.text },
              isDone && styles.habitTitleDone
            ]}>
              {habit.title}
            </Text>
            <View style={styles.habitMeta}>
              <Text style={[styles.habitFrequency, { color: colors.textMuted }]}>{frequencyText}</Text>
              {streak > 0 && (
                <View style={styles.streakContainer}>
                  <Text style={[styles.streakIcon]}>S</Text>
                  <Text style={[styles.streakText, { color: colors.warning }]}>{streak}</Text>
                </View>
              )}
            </View>
          </View>
        </TouchableOpacity>

        {!isReordering && (
          <AnimatedCheckbox 
            checked={isDone} 
            onPress={() => onToggle(habit.id)} 
            colors={colors}
          />
        )}
      </View>
    </Animated.View>
  );
};

// Habit List with optional reorder mode
const HabitList = ({ habits, onReorder, onToggle, onPress, colors, isReordering }) => {
  const [localHabits, setLocalHabits] = useState(habits);
  
  useEffect(() => {
    setLocalHabits(habits);
  }, [habits]);

  const handleMoveUp = (index) => {
    if (index <= 0) return;
    const newHabits = [...localHabits];
    [newHabits[index - 1], newHabits[index]] = [newHabits[index], newHabits[index - 1]];
    setLocalHabits(newHabits);
    onReorder(newHabits);
  };

  const handleMoveDown = (index) => {
    if (index >= localHabits.length - 1) return;
    const newHabits = [...localHabits];
    [newHabits[index], newHabits[index + 1]] = [newHabits[index + 1], newHabits[index]];
    setLocalHabits(newHabits);
    onReorder(newHabits);
  };

  return (
    <View>
      {localHabits.map((habit, index) => (
        <HabitCard 
          key={habit.id}
          habit={habit} 
          onToggle={onToggle} 
          onPress={onPress}
          colors={colors}
          isReordering={isReordering}
          onMoveUp={() => handleMoveUp(index)}
          onMoveDown={() => handleMoveDown(index)}
          canMoveUp={index > 0}
          canMoveDown={index < localHabits.length - 1}
        />
      ))}
    </View>
  );
};

// Habit Detail Modal (shows week view and detailed stats)
const HabitDetailModal = ({ visible, habit, onClose, onEdit, onDelete, onToggle, colors }) => {
  if (!habit) return null;
  
  const handleToggle = (date) => {
    onToggle(habit.id, date);
  };
  
  const today = getToday();
  // Recalculated on every render to reflect state changes
  const isDone = React.useMemo(() => habit.history && habit.history[today], [habit.history, today]);
  const streak = React.useMemo(() => calculateStreak(habit.history), [habit.history]);
  const bestStreak = React.useMemo(() => calculateBestStreak(habit.history), [habit.history]);
  const stats = React.useMemo(() => getMonthlyStats(habit.history, habit.frequency, habit.habitType), [habit.history, habit.frequency, habit.habitType]);
  const category = CATEGORIES.find(c => c.id === habit.category) || CATEGORIES[0];

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalFullScreen}>
        <TouchableOpacity style={styles.modalBackdropArea} activeOpacity={1} onPress={onClose} />
        <View style={[styles.detailModal, { backgroundColor: colors.surfaceSolid }]}>
          <View style={styles.detailHeader}>
            <TouchableOpacity onPress={onClose} style={styles.detailCloseBtn}>
              <Text style={[styles.detailCloseBtnText, { color: colors.textSecondary }]}>Fermer</Text>
            </TouchableOpacity>
            <View style={styles.detailActions}>
              <TouchableOpacity onPress={() => { onClose(); onEdit(habit); }} style={styles.detailActionBtn}>
                <Text style={[styles.detailActionText, { color: colors.primary }]}>Modifier</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { onClose(); onDelete(habit.id); }} style={styles.detailActionBtn}>
                <Text style={[styles.detailActionText, { color: colors.danger }]}>Suppr.</Text>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView style={styles.detailBody} showsVerticalScrollIndicator={false}>
            <View style={styles.detailTitleRow}>
              <View style={[styles.detailCategoryBadge, { backgroundColor: category.color + '20' }]}>
                <Text style={styles.detailCategoryIcon}>{category.icon}</Text>
              </View>
              <Text style={[styles.detailTitle, { color: colors.text }]}>{habit.title}</Text>
            </View>

            <TouchableOpacity 
              style={[
                styles.detailToggleBtn,
                { 
                  backgroundColor: isDone ? colors.success : colors.glass,
                  borderWidth: 2,
                  borderColor: isDone ? colors.success : colors.border
                }
              ]}
              onPress={() => handleToggle(today)}
            >
              <Text style={[styles.detailToggleText, { color: isDone ? '#fff' : colors.text, fontWeight: '700' }]}>
                {isDone ? '✓ Fait aujourd\'hui' : 'Marquer comme fait'}
              </Text>
            </TouchableOpacity>

            <Text style={[styles.detailSectionTitle, { color: colors.textSecondary }]}>Cette semaine</Text>
            <WeekView history={habit.history} colors={colors} />

            <View style={styles.detailStatsGrid}>
              <View style={[styles.detailStatCard, { backgroundColor: colors.glass }]}>
                <Text style={[styles.detailStatValue, { color: colors.text }]}>{stats.percentage}%</Text>
                <Text style={[styles.detailStatLabel, { color: colors.textMuted }]}>Ce mois</Text>
              </View>
              <View style={[styles.detailStatCard, { backgroundColor: colors.glass }]}>
                <Text style={[styles.detailStatValue, { color: colors.warning }]}>{streak}j</Text>
                <Text style={[styles.detailStatLabel, { color: colors.textMuted }]}>Série</Text>
              </View>
              <View style={[styles.detailStatCard, { backgroundColor: colors.glass }]}>
                <Text style={[styles.detailStatValue, { color: colors.primary }]}>{bestStreak}j</Text>
                <Text style={[styles.detailStatLabel, { color: colors.textMuted }]}>Record</Text>
              </View>
            </View>

            <Text style={[styles.detailSectionTitle, { color: colors.textSecondary }]}>Progression mensuelle</Text>
            <ProgressBar percentage={stats.percentage} colors={colors} height={8} showGlow />
            <Text style={[styles.detailProgressText, { color: colors.textMuted }]}>
              {stats.completed} / {stats.total} jours complétés
            </Text>

            <View style={styles.monthGrid}>
              {Array.from({ length: getDaysInMonth() }, (_, i) => {
                const day = i + 1;
                const date = formatDate(new Date(new Date().getFullYear(), new Date().getMonth(), day));
                const done = habit.history && habit.history[date];
                const isPast = day <= getDaysElapsed();
                const isToday = day === getDaysElapsed();
                const dateObj = new Date(new Date().getFullYear(), new Date().getMonth(), day);
                const dayName = WEEKDAYS[dateObj.getDay()];
                
                return (
                  <View key={'mday-' + day} style={styles.monthDay}>
                    <TouchableOpacity 
                      onPress={() => isPast ? onToggle(habit.id, date) : null}
                      disabled={!isPast}
                      activeOpacity={0.7}
                      style={{ flex: 1 }}
                    >
                      <View style={[
                        styles.monthDayInner,
                        { backgroundColor: done ? colors.success : isPast ? colors.border : colors.glass },
                        isToday && { borderWidth: 2, borderColor: colors.primary }
                      ]}>
                        <Text style={[styles.monthDayDay, { color: done ? '#fff' : colors.textMuted }]}>{dayName}</Text>
                        <Text style={[styles.monthDayText, { color: done ? '#fff' : colors.textMuted }]}>{day}</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
            
            <View style={{ height: 100 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

// Statistiques detaillees
const StatsCard = ({ habit, colors, onShare, onToggle }) => {
  const stats = getMonthlyStats(habit.history, habit.frequency, habit.habitType);
  const lastMonthStats = getLastMonthStats(habit.history, habit.frequency);
  const streak = calculateStreak(habit.history);
  const bestStreak = calculateBestStreak(habit.history);
  const category = CATEGORIES.find(c => c.id === habit.category) || CATEGORIES[0];
  const diff = stats.percentage - lastMonthStats.percentage;

  return (
    <View style={[styles.statsCard, { backgroundColor: colors.surface }]}>
      <View style={styles.statsHeader}>
        <View style={[styles.statsCategoryBadge, { backgroundColor: category.color + '15' }]}>
          <Text style={[styles.statsCategoryIcon, { color: category.color }]}>{category.icon}</Text>
        </View>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={[styles.statsTitle, { color: colors.text }]}>{habit.title}</Text>
          {habit.habitType === 'limit' && (
            <View style={[styles.limitBadge, { backgroundColor: colors.danger + '20' }]}>
              <Text style={[styles.limitBadgeText, { color: colors.danger }]}>⚠ LIMITE</Text>
            </View>
          )}
        </View>
        <TouchableOpacity onPress={() => onShare(habit)} style={styles.shareBtn}>
          <Text style={[styles.shareBtnText, { color: colors.textMuted }]}>Partager</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: getProgressColor(stats.percentage, colors) }]}>{stats.percentage}%</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>{habit.habitType === 'limit' ? 'Respect' : 'Ce mois'}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.warning }]}>{streak}j</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Série</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.primary }]}>{bestStreak}j</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Record</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: habit.habitType === 'limit' && stats.completed > stats.total ? colors.danger : colors.text }]}>
            {stats.completed}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>/{stats.total} {habit.habitType === 'limit' ? 'max' : 'jours'}</Text>
        </View>
      </View>

      {/* Comparaison mois/mois */}
      {lastMonthStats.total > 0 && (
        <View style={[styles.monthComparison, { backgroundColor: colors.surfaceLight }]}>
          <Text style={[styles.monthComparisonLabel, { color: colors.textMuted }]}>vs mois dernier</Text>
          <Text style={[styles.monthComparisonValue, { color: diff >= 0 ? colors.success : colors.danger }]}>
            {diff >= 0 ? '↑' : '↓'} {Math.abs(diff)}%
          </Text>
          <Text style={[styles.monthComparisonPrev, { color: colors.textMuted }]}>({lastMonthStats.percentage}%)</Text>
        </View>
      )}

      <ProgressBar percentage={stats.percentage} colors={colors} height={8} />

      <View style={styles.monthGrid}>
        {Array.from({ length: getDaysInMonth() }, (_, i) => {
          const day = i + 1;
          const date = formatDate(new Date(new Date().getFullYear(), new Date().getMonth(), day));
          const done = habit.history && habit.history[date];
          const isPast = day <= getDaysElapsed();
          const isToday = day === getDaysElapsed();
          const dateObj = new Date(new Date().getFullYear(), new Date().getMonth(), day);
          const dayName = WEEKDAYS[dateObj.getDay()];
          
          return (
            <View key={'mday-' + day} style={styles.monthDay}>
              <TouchableOpacity 
                onPress={() => isPast ? onToggle(habit.id, date) : null}
                disabled={!isPast}
                activeOpacity={0.7}
                style={{ flex: 1 }}
              >
                <View style={[
                  styles.monthDayInner,
                  { backgroundColor: done ? colors.success : isPast ? colors.border : colors.surfaceLight },
                  isToday && { borderWidth: 2, borderColor: colors.primary }
                ]}>
                  <Text style={[styles.monthDayDay, { color: done ? '#fff' : colors.textMuted }]}>{dayName}</Text>
                  <Text style={[styles.monthDayText, { color: done ? '#fff' : colors.textMuted }]}>{day}</Text>
                </View>
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
    </View>
  );
};

// Mood Selector (kept for settings modal)
const MoodSelector = ({ selectedMood, onSelect, colors }) => {
  return (
    <View style={[styles.moodCard, { backgroundColor: colors.surface }]}>
      <Text style={[styles.moodTitle, { color: colors.text }]}>Comment te sens-tu ?</Text>
      <View style={styles.moodRow}>
        {MOODS.map((mood) => (
          <TouchableOpacity
            key={mood.id}
            style={[
              styles.moodBtn,
              { backgroundColor: colors.surfaceLight },
              selectedMood === mood.id && { backgroundColor: mood.color + '30', borderColor: mood.color, borderWidth: 2 }
            ]}
            onPress={() => onSelect(mood.id)}
          >
            <Text style={styles.moodIcon}>{mood.icon}</Text>
            <Text style={[styles.moodLabel, { color: selectedMood === mood.id ? mood.color : colors.textMuted }]}>{mood.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

// Toast Component (remplace Alert.alert)
const Toast = ({ visible, message, type, onHide, colors }) => {
  const translateY = useRef(new Animated.Value(-100)).current;
  
  useEffect(() => {
    if (visible) {
      Animated.sequence([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          tension: 100,
          friction: 10,
        }),
        Animated.delay(3000),
        Animated.timing(translateY, {
          toValue: -100,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        onHide();
      });
    }
  }, [visible]);
  
  if (!visible) return null;
  
  const bgColor = type === 'success' ? colors.success : type === 'error' ? colors.danger : colors.primary;
  
  return (
    <Animated.View style={[
      styles.toast,
      { 
        backgroundColor: bgColor,
        transform: [{ translateY }]
      }
    ]}>
      <Text style={styles.toastIcon}>
        {type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}
      </Text>
      <Text style={styles.toastMessage}>{message}</Text>
    </Animated.View>
  );
};

// Share Modal Component (design Garmin-style avec cercles)
const ShareModal = ({ visible, habit, onClose, colors }) => {
  const viewRef = useRef();
  const [isCapturing, setIsCapturing] = useState(false);
  
  if (!habit) return null;
  
  const stats = getMonthlyStats(habit.history, habit.frequency, habit.habitType);
  const streak = calculateStreak(habit.history);
  const bestStreak = calculateBestStreak(habit.history);
  const category = CATEGORIES.find(c => c.id === habit.category) || CATEGORIES[0];
  
  const handleShare = async () => {
    try {
      setIsCapturing(true);
      
      // Attendre un peu pour que la vue soit bien rendue
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Capturer la vue comme image
      const uri = await captureRef(viewRef, {
        format: 'png',
        quality: 1,
      });
      
      // Partager l'image
      if (Platform.OS === 'android' || Platform.OS === 'ios') {
        await Sharing.shareAsync(uri, {
          mimeType: 'image/png',
          dialogTitle: 'Partager mon activité',
        });
      }
      
      setIsCapturing(false);
    } catch (e) {
      console.log('Erreur partage:', e);
      setIsCapturing(false);
    }
  };
  
  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <View style={[styles.shareFullScreen, { backgroundColor: '#0a0a0a' }]}>
        {/* Header */}
        <View style={styles.shareHeader}>
          <TouchableOpacity onPress={onClose} style={styles.shareBackBtn}>
            <Text style={[styles.shareBackText, { color: '#fff' }]}>←</Text>
          </TouchableOpacity>
          <Text style={[styles.shareHeaderTitle, { color: '#fff' }]}>Partager</Text>
          <TouchableOpacity 
            onPress={handleShare} 
            style={styles.shareNextBtn}
            disabled={isCapturing}
          >
            <Text style={[styles.shareNextText, { color: isCapturing ? '#666' : category.color }]}>
              {isCapturing ? 'ENVOI...' : 'SUIVANT'}
            </Text>
          </TouchableOpacity>
        </View>
        
        {/* Content */}
        <ScrollView style={styles.shareContent} showsVerticalScrollIndicator={false}>
          {/* Card Premium avec cercles Garmin */}
          <View 
            ref={viewRef}
            collapsable={false}
            style={styles.sharePremiumCard}
          >
            {/* Header minimaliste */}
            <View style={styles.sharePremiumHeader}>
              <View style={[styles.sharePremiumAccent, { backgroundColor: category.color }]} />
              <View style={styles.sharePremiumHeaderContent}>
                <Text style={styles.sharePremiumTitle}>{habit.title}</Text>
                <Text style={styles.sharePremiumSubtitle}>{category.name} · {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</Text>
              </View>
            </View>
            
            {/* Cercle principal style Garmin */}
            <View style={styles.sharePremiumCircleSection}>
              <View style={styles.sharePremiumMainCircle}>
                <View style={[styles.sharePremiumCircleRing, { borderColor: category.color + '30' }]}>
                  <View style={[styles.sharePremiumCircleProgress, { 
                    borderColor: category.color,
                    borderTopColor: 'transparent',
                    borderRightColor: stats.percentage > 25 ? category.color : 'transparent',
                    borderBottomColor: stats.percentage > 50 ? category.color : 'transparent',
                    borderLeftColor: stats.percentage > 75 ? category.color : 'transparent',
                  }]} />
                  <View style={styles.sharePremiumCircleInner}>
                    <Text style={[styles.sharePremiumCircleValue, { color: category.color }]}>{stats.percentage}</Text>
                    <Text style={styles.sharePremiumCirclePercent}>%</Text>
                  </View>
                </View>
                <Text style={styles.sharePremiumCircleLabel}>Progression ce mois</Text>
              </View>
              
              {/* Mini cercles latéraux */}
              <View style={styles.sharePremiumSideCircles}>
                <View style={styles.sharePremiumSideCircle}>
                  <View style={[styles.sharePremiumSmallRing, { borderColor: '#FFB800' }]}>
                    <Text style={styles.sharePremiumSmallValue}>{streak}</Text>
                  </View>
                  <Text style={styles.sharePremiumSmallLabel}>Série</Text>
                </View>
                <View style={styles.sharePremiumSideCircle}>
                  <View style={[styles.sharePremiumSmallRing, { borderColor: '#00D364' }]}>
                    <Text style={styles.sharePremiumSmallValue}>{bestStreak}</Text>
                  </View>
                  <Text style={styles.sharePremiumSmallLabel}>Record</Text>
                </View>
              </View>
            </View>
            
            {/* Stats détaillées en bas */}
            <View style={styles.sharePremiumStats}>
              <View style={styles.sharePremiumStatItem}>
                <Text style={styles.sharePremiumStatValue}>{stats.completed}</Text>
                <Text style={styles.sharePremiumStatLabel}>Complétés</Text>
              </View>
              <View style={[styles.sharePremiumStatDivider, { backgroundColor: category.color + '30' }]} />
              <View style={styles.sharePremiumStatItem}>
                <Text style={styles.sharePremiumStatValue}>{stats.total}</Text>
                <Text style={styles.sharePremiumStatLabel}>Objectif</Text>
              </View>
              <View style={[styles.sharePremiumStatDivider, { backgroundColor: category.color + '30' }]} />
              <View style={styles.sharePremiumStatItem}>
                <Text style={styles.sharePremiumStatValue}>{stats.total - stats.completed}</Text>
                <Text style={styles.sharePremiumStatLabel}>Restants</Text>
              </View>
            </View>
            
            {/* Footer */}
            <View style={styles.sharePremiumFooter}>
              <View style={[styles.sharePremiumFooterLine, { backgroundColor: category.color + '20' }]} />
              <Text style={[styles.sharePremiumFooterBrand, { color: category.color }]}>MYTRACKER</Text>
              <View style={[styles.sharePremiumFooterLine, { backgroundColor: category.color + '20' }]} />
            </View>
          </View>
          
          <View style={{ height: 80 }} />
        </ScrollView>
      </View>
    </Modal>
  );
};

// Bottom Tab Bar
const BottomTabBar = ({ activeTab, onTabChange, colors }) => {
  const tabs = [
    { id: 'home', icon: '○', activeIcon: '●', label: 'Accueil' },
    { id: 'stats', icon: '△', activeIcon: '▲', label: 'Stats' },
    { id: 'settings', icon: '⚙️', activeIcon: '⚙️', label: 'Réglages' },
  ];

  return (
    <View style={[styles.bottomTabBar, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.id}
          style={styles.bottomTab}
          onPress={() => onTabChange(tab.id)}
          activeOpacity={0.7}
        >
          <View style={[
            styles.bottomTabIconContainer,
            activeTab === tab.id && { backgroundColor: colors.primary + '15' }
          ]}>
            <Text style={[
              styles.bottomTabIcon,
              { color: activeTab === tab.id ? colors.primary : colors.textMuted }
            ]}>{activeTab === tab.id ? tab.activeIcon : tab.icon}</Text>
          </View>
          <Text style={[
            styles.bottomTabLabel,
            { color: activeTab === tab.id ? colors.primary : colors.textMuted }
          ]}>{tab.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

// Settings Screen Component
const SettingsScreen = ({ 
  settings, 
  onUpdate, 
  onShowData, 
  onShowBadges,
  colors 
}) => {
  const [editingReminder, setEditingReminder] = useState(false);
  const [tempReminder, setTempReminder] = useState(settings.globalReminder || '20:00');

  const saveReminder = () => {
    const timeRegex = /^([01]?[0-9]|2[0-3]):([0-5][0-9])$/;
    if (timeRegex.test(tempReminder)) {
      onUpdate({ ...settings, globalReminder: tempReminder });
      setEditingReminder(false);
    } else {
      Alert.alert('Format invalide', 'Utilise le format HH:MM (ex: 20:00)');
    }
  };

  return (
    <ScrollView style={styles.settingsScreenClean} showsVerticalScrollIndicator={false}>
      <Text style={[styles.settingsTitleClean, { color: colors.text }]}>Réglages</Text>

      {/* Section: Général */}
      <View style={styles.settingsSection}>
        <Text style={[styles.settingsLabel, { color: colors.textMuted }]}>Général</Text>
        
        <TouchableOpacity 
          style={[styles.settingsItemClean, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={onShowBadges}
          activeOpacity={0.7}
        >
          <View style={styles.settingsItemLeft}>
            <View style={[styles.settingsIconCircle, { backgroundColor: colors.warning + '20' }]}>
              <View style={[styles.settingsIconDot, { backgroundColor: colors.warning }]} />
            </View>
            <Text style={[styles.settingsItemText, { color: colors.text }]}>Badges et succès</Text>
          </View>
          <Text style={[styles.settingsArrowClean, { color: colors.textMuted }]}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.settingsItemClean, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={onShowData}
          activeOpacity={0.7}
        >
          <View style={styles.settingsItemLeft}>
            <View style={[styles.settingsIconCircle, { backgroundColor: colors.primary + '20' }]}>
              <View style={[styles.settingsIconDot, { backgroundColor: colors.primary }]} />
            </View>
            <Text style={[styles.settingsItemText, { color: colors.text }]}>Gestion des données</Text>
          </View>
          <Text style={[styles.settingsArrowClean, { color: colors.textMuted }]}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Section: Apparence */}
      <View style={styles.settingsSection}>
        <Text style={[styles.settingsLabel, { color: colors.textMuted }]}>Apparence</Text>
        <View style={styles.themeGridClean}>
          {Object.entries(THEMES).map(([key, theme]) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.themeOptionClean,
                { backgroundColor: colors.surfaceLight, borderColor: colors.border },
                settings.theme === key && { borderColor: theme.primary, borderWidth: 2 }
              ]}
              onPress={() => onUpdate({ ...settings, theme: key })}
              activeOpacity={0.7}
            >
              <View style={[styles.themeColorPreview, { backgroundColor: theme.primary }]} />
              <Text style={[styles.themeOptionTextClean, { color: colors.text }]}>{theme.name}</Text>
              {settings.theme === key && (
                <View style={[styles.themeCheckmark, { backgroundColor: theme.primary }]}>
                  <Text style={styles.themeCheckmarkText}>✓</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Section: Notifications */}
      <View style={styles.settingsSection}>
        <Text style={[styles.settingsLabel, { color: colors.textMuted }]}>Notifications</Text>
        
        <View style={[styles.settingsItemClean, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.settingsItemLeft}>
            <View style={[styles.settingsIconCircle, { backgroundColor: colors.success + '20' }]}>
              <View style={[styles.settingsIconDot, { backgroundColor: colors.success }]} />
            </View>
            <View style={styles.settingsItemContent}>
              <Text style={[styles.settingsItemText, { color: colors.text }]}>Rappel quotidien</Text>
              {settings.reminderEnabled && (
                <Text style={[styles.settingsItemSubtext, { color: colors.textMuted }]}>Tous les jours à {settings.globalReminder || '20:00'}</Text>
              )}
            </View>
          </View>
          <TouchableOpacity
            style={[styles.toggleSwitchClean, { backgroundColor: settings.reminderEnabled ? colors.success : colors.border }]}
            onPress={() => onUpdate({ ...settings, reminderEnabled: !settings.reminderEnabled })}
            activeOpacity={0.8}
          >
            <View style={[styles.toggleThumbClean, { transform: [{ translateX: settings.reminderEnabled ? 20 : 2 }] }]} />
          </TouchableOpacity>
        </View>

        {settings.reminderEnabled && (
          <View style={[styles.timePickerClean, { backgroundColor: colors.surfaceLight, borderColor: colors.border }]}>
            {editingReminder ? (
              <View style={styles.timeEditRowClean}>
                <TextInput
                  style={[styles.timeInputClean, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.primary }]}
                  value={tempReminder}
                  onChangeText={setTempReminder}
                  placeholder="20:00"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numbers-and-punctuation"
                  maxLength={5}
                  autoFocus
                />
                <TouchableOpacity 
                  style={[styles.timeActionBtn, { backgroundColor: colors.primary }]} 
                  onPress={saveReminder}
                >
                  <Text style={styles.timeActionBtnText}>✓</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.timeActionBtn, { backgroundColor: colors.surface }]} 
                  onPress={() => setEditingReminder(false)}
                >
                  <Text style={[styles.timeActionBtnText, { color: colors.textMuted }]}>×</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity 
                style={styles.timeDisplayClean}
                onPress={() => { setTempReminder(settings.globalReminder || '20:00'); setEditingReminder(true); }}
                activeOpacity={0.7}
              >
                <Text style={[styles.timeLabelClean, { color: colors.textMuted }]}>Heure</Text>
                <View style={styles.timeValueRow}>
                  <Text style={[styles.timeValueClean, { color: colors.text }]}>{settings.globalReminder || '20:00'}</Text>
                  <Text style={[styles.timeEditIconClean, { color: colors.primary }]}>›</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

      {/* Section: Préférences */}
      <View style={styles.settingsSection}>
        <Text style={[styles.settingsLabel, { color: colors.textMuted }]}>Préférences</Text>
        
        <TouchableOpacity
          style={[styles.settingsItemClean, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => onUpdate({ ...settings, showMood: !settings.showMood })}
          activeOpacity={0.7}
        >
          <View style={styles.settingsItemLeft}>
            <View style={[styles.settingsIconCircle, { backgroundColor: colors.warning + '20' }]}>
              <View style={[styles.settingsIconDot, { backgroundColor: colors.warning }]} />
            </View>
            <Text style={[styles.settingsItemText, { color: colors.text }]}>Suivi de l'humeur</Text>
          </View>
          <Text style={[styles.settingsValueClean, { color: settings.showMood ? colors.success : colors.textMuted }]}>
            {settings.showMood ? 'Activé' : 'Désactivé'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 180 }} />
    </ScrollView>
  );
};

// Weekly Report
const WeeklyReport = ({ habits, moodData, colors, onClose }) => {
  const viewRef = useRef();
  const [isCapturing, setIsCapturing] = useState(false);
  const weekStats = getWeeklyStats(habits);
  const days = getLast7Days();
  
  // Calcul humeurs de la semaine
  const weekMoods = days.map(d => moodData[d.date]).filter(Boolean);
  const moodCounts = {};
  weekMoods.forEach(m => { moodCounts[m] = (moodCounts[m] || 0) + 1; });
  const dominantMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];
  const moodInfo = dominantMood ? MOODS.find(m => m.id === dominantMood[0]) : null;

  // Meilleure habitude
  let bestHabit = null;
  let bestScore = 0;
  habits.forEach(habit => {
    let score = 0;
    days.forEach(d => { if (habit.history && habit.history[d.date]) score++; });
    if (score > bestScore) { bestScore = score; bestHabit = habit; }
  });
  
  const handleShare = async () => {
    try {
      setIsCapturing(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      const uri = await captureRef(viewRef, { format: 'png', quality: 1 });
      if (Platform.OS === 'android' || Platform.OS === 'ios') {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Partager mon rapport hebdo' });
      }
      setIsCapturing(false);
    } catch (e) {
      console.log('Erreur partage:', e);
      setIsCapturing(false);
    }
  };

  return (
    <Modal visible={true} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={[styles.statsModalContainer, { backgroundColor: colors.surface }]}>
          <View style={styles.statsModalHeader}>
            <TouchableOpacity onPress={onClose} style={styles.statsModalClose}>
              <Text style={[styles.statsModalCloseText, { color: colors.textSecondary }]}>×</Text>
            </TouchableOpacity>
            <Text style={[styles.statsModalTitle, { color: colors.text }]}>Rapport Hebdo</Text>
            <TouchableOpacity onPress={handleShare} style={styles.statsModalAction} disabled={isCapturing}>
              <Text style={[styles.statsModalActionText, { color: isCapturing ? colors.textMuted : colors.primary }]}>
                {isCapturing ? '...' : 'Partager'}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.statsModalBody} showsVerticalScrollIndicator={false}>
            {/* Template avec cercles Garmin */}
            <View ref={viewRef} collapsable={false} style={styles.sharePremiumCard}>
              {/* Header */}
              <View style={styles.sharePremiumHeader}>
                <View style={[styles.sharePremiumAccent, { backgroundColor: '#00D4FF' }]} />
                <View style={styles.sharePremiumHeaderContent}>
                  <Text style={styles.sharePremiumTitle}>Rapport Hebdomadaire</Text>
                  <Text style={styles.sharePremiumSubtitle}>7 derniers jours · {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</Text>
                </View>
              </View>
              
              {/* Cercle principal */}
              <View style={styles.sharePremiumCircleSection}>
                <View style={styles.sharePremiumMainCircle}>
                  <View style={[styles.sharePremiumCircleRing, { borderColor: '#00D4FF30' }]}>
                    <View style={[styles.sharePremiumCircleProgress, { 
                      borderColor: '#00D4FF',
                      borderTopColor: 'transparent',
                      borderRightColor: weekStats.percentage > 25 ? '#00D4FF' : 'transparent',
                      borderBottomColor: weekStats.percentage > 50 ? '#00D4FF' : 'transparent',
                      borderLeftColor: weekStats.percentage > 75 ? '#00D4FF' : 'transparent',
                    }]} />
                    <View style={styles.sharePremiumCircleInner}>
                      <Text style={[styles.sharePremiumCircleValue, { color: '#00D4FF' }]}>{weekStats.percentage}</Text>
                      <Text style={styles.sharePremiumCirclePercent}>%</Text>
                    </View>
                  </View>
                  <Text style={styles.sharePremiumCircleLabel}>Score global</Text>
                </View>
                
                {/* Mini cercles */}
                <View style={styles.sharePremiumSideCircles}>
                  <View style={styles.sharePremiumSideCircle}>
                    <View style={[styles.sharePremiumSmallRing, { borderColor: '#00D364' }]}>
                      <Text style={styles.sharePremiumSmallValue}>{weekStats.done}</Text>
                    </View>
                    <Text style={styles.sharePremiumSmallLabel}>Faits</Text>
                  </View>
                  <View style={styles.sharePremiumSideCircle}>
                    <View style={[styles.sharePremiumSmallRing, { borderColor: '#FF6B6B' }]}>
                      <Text style={styles.sharePremiumSmallValue}>{weekStats.total - weekStats.done}</Text>
                    </View>
                    <Text style={styles.sharePremiumSmallLabel}>Manqués</Text>
                  </View>
                </View>
              </View>
              
              {/* Stats détaillées */}
              <View style={styles.sharePremiumStats}>
                <View style={styles.sharePremiumStatItem}>
                  <Text style={styles.sharePremiumStatValue}>{habits.length}</Text>
                  <Text style={styles.sharePremiumStatLabel}>Habitudes</Text>
                </View>
                {moodInfo && (
                  <>
                    <View style={[styles.sharePremiumStatDivider, { backgroundColor: '#00D4FF30' }]} />
                    <View style={styles.sharePremiumStatItem}>
                      <View style={[styles.sharePremiumMoodDot, { backgroundColor: moodInfo.color }]} />
                      <Text style={styles.sharePremiumStatLabel}>{moodInfo.label}</Text>
                    </View>
                  </>
                )}
                {bestHabit && (
                  <>
                    <View style={[styles.sharePremiumStatDivider, { backgroundColor: '#00D4FF30' }]} />
                    <View style={styles.sharePremiumStatItem}>
                      <Text style={styles.sharePremiumStatValue}>{bestScore}/7</Text>
                      <Text style={styles.sharePremiumStatLabel}>Top habit</Text>
                    </View>
                  </>
                )}
              </View>
              
              {/* Footer */}
              <View style={styles.sharePremiumFooter}>
                <View style={[styles.sharePremiumFooterLine, { backgroundColor: '#00D4FF20' }]} />
                <Text style={[styles.sharePremiumFooterBrand, { color: '#00D4FF' }]}>MYTRACKER</Text>
                <View style={[styles.sharePremiumFooterLine, { backgroundColor: '#00D4FF20' }]} />
              </View>
            </View>
            
            <View style={{ height: 80 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

// Badges Modal
const BadgesModal = ({ visible, onClose, unlockedBadges, globalStats, colors }) => {
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContainer, { backgroundColor: colors.surface }]}>
          <View style={styles.modalHeader}>
            <View style={{ width: 60 }} />
            <Text style={[styles.modalTitle, { color: colors.text }]}>Badges</Text>
            <TouchableOpacity onPress={onClose} style={styles.modalSaveBtn}>
              <Text style={[styles.modalSaveBtnText, { color: colors.primary }]}>Fermer</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody}>
            <View style={[styles.badgesSummary, { backgroundColor: colors.surfaceLight }]}>
              <Text style={[styles.badgesSummaryText, { color: colors.text }]}>
                {unlockedBadges.length}/{BADGES.length} debloques
              </Text>
              <ProgressBar percentage={(unlockedBadges.length / BADGES.length) * 100} colors={colors} height={6} />
            </View>

            <View style={styles.badgesGrid}>
              {BADGES.map((badge) => {
                const unlocked = unlockedBadges.includes(badge.id);
                return (
                  <View key={badge.id} style={[
                    styles.badgeItem,
                    { backgroundColor: colors.surfaceLight },
                    !unlocked && styles.badgeLocked
                  ]}>
                    <Text style={[styles.badgeIcon, !unlocked && styles.badgeIconLocked]}>{badge.icon}</Text>
                    <Text style={[styles.badgeName, { color: unlocked ? colors.text : colors.textMuted }]}>{badge.name}</Text>
                    <Text style={[styles.badgeDesc, { color: colors.textMuted }]}>{badge.desc}</Text>
                    {unlocked && <View style={[styles.badgeUnlockedMark, { backgroundColor: colors.success }]} />}
                  </View>
                );
              })}
            </View>
            
            <View style={{ height: 80 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

// Data Modal (Export/Import/Reset)
const DataModal = ({ visible, onClose, onExport, onImport, onReset, colors }) => {
  const [importText, setImportText] = useState('');
  const [showImport, setShowImport] = useState(false);

  const handleImport = () => {
    try {
      const data = JSON.parse(importText);
      if (data.habits && data.version) {
        onImport(data);
        setImportText('');
        setShowImport(false);
        Alert.alert('Succes', 'Donnees importees !');
      } else {
        Alert.alert('Erreur', 'Format de donnees invalide');
      }
    } catch (e) {
      Alert.alert('Erreur', 'JSON invalide');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContainer, { backgroundColor: colors.surface }]}>
          <View style={styles.modalHeader}>
            <View style={{ width: 60 }} />
            <Text style={[styles.modalTitle, { color: colors.text }]}>Donnees</Text>
            <TouchableOpacity onPress={onClose} style={styles.modalSaveBtn}>
              <Text style={[styles.modalSaveBtnText, { color: colors.primary }]}>Fermer</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody}>
            <TouchableOpacity style={[styles.dataBtn, { backgroundColor: colors.primary }]} onPress={onExport}>
              <View style={styles.dataBtnIconBox}>
                <Text style={styles.dataBtnIconText}>↑</Text>
              </View>
              <View>
                <Text style={styles.dataBtnText}>Exporter</Text>
                <Text style={styles.dataBtnSubtext}>Télécharger en Excel (.csv)</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.dataBtn, { backgroundColor: colors.surfaceLight }]} onPress={() => setShowImport(!showImport)}>
              <View style={styles.dataBtnIconBox}>
                <Text style={[styles.dataBtnIconText, { color: colors.text }]}>↓</Text>
              </View>
              <View>
                <Text style={[styles.dataBtnText, { color: colors.text }]}>Importer</Text>
                <Text style={[styles.dataBtnSubtext, { color: colors.textMuted }]}>Restaurer depuis JSON</Text>
              </View>
            </TouchableOpacity>

            {showImport && (
              <View style={styles.importSection}>
                <TextInput
                  style={[styles.importInput, { backgroundColor: colors.surfaceLight, color: colors.text, borderColor: colors.border }]}
                  value={importText}
                  onChangeText={setImportText}
                  placeholder="Coller le JSON ici..."
                  placeholderTextColor={colors.textMuted}
                  multiline
                  numberOfLines={6}
                />
                <TouchableOpacity style={[styles.importBtn, { backgroundColor: colors.success }]} onPress={handleImport}>
                  <Text style={styles.importBtnText}>Importer</Text>
                </TouchableOpacity>
              </View>
            )}

            <View style={[styles.dataDivider, { backgroundColor: colors.border }]} />

            <TouchableOpacity style={[styles.dataBtn, { backgroundColor: colors.danger + '15' }]} onPress={onReset}>
              <View style={[styles.dataBtnIconBox, { backgroundColor: colors.danger + '20' }]}>
                <Text style={[styles.dataBtnIconText, { color: colors.danger }]}>R</Text>
              </View>
              <View>
                <Text style={[styles.dataBtnText, { color: colors.danger }]}>Reset du mois</Text>
                <Text style={[styles.dataBtnSubtext, { color: colors.textMuted }]}>Archiver et recommencer</Text>
              </View>
            </TouchableOpacity>
            
            <View style={{ height: 80 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

// Monthly Stats Modal (end of month summary)
const MonthlyStatsModal = ({ visible, onClose, habits, colors }) => {
  const viewRef = useRef();
  const [isCapturing, setIsCapturing] = useState(false);
  const now = new Date();
  const currentMonth = now.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  
  // Calculer les statistiques globales du mois
  const monthStats = habits.map(habit => {
    const stats = getMonthlyStats(habit.history, habit.frequency, habit.habitType);
    const streak = calculateStreak(habit.history);
    const category = CATEGORIES.find(c => c.id === habit.category) || CATEGORIES[0];
    return { habit, stats, streak, category };
  });
  
  const totalPercentage = monthStats.length > 0 
    ? Math.round(monthStats.reduce((acc, h) => acc + h.stats.percentage, 0) / monthStats.length)
    : 0;
  
  const bestHabit = monthStats.reduce((best, current) => 
    current.stats.percentage > (best?.stats.percentage || 0) ? current : best
  , null);
  
  const mostConsistent = monthStats.reduce((best, current) => 
    current.streak > (best?.streak || 0) ? current : best
  , null);
  
  const totalCompleted = monthStats.reduce((acc, h) => acc + h.stats.completed, 0);
  const totalPossible = monthStats.reduce((acc, h) => acc + h.stats.total, 0);
  
  const handleShare = async () => {
    try {
      setIsCapturing(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      const uri = await captureRef(viewRef, { format: 'png', quality: 1 });
      if (Platform.OS === 'android' || Platform.OS === 'ios') {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Partager mon récap mensuel' });
      }
      setIsCapturing(false);
    } catch (e) {
      console.log('Erreur partage:', e);
      setIsCapturing(false);
    }
  };
  
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={[styles.statsModalContainer, { backgroundColor: colors.surface }]}>
          <View style={styles.statsModalHeader}>
            <TouchableOpacity onPress={onClose} style={styles.statsModalClose}>
              <Text style={[styles.statsModalCloseText, { color: colors.textSecondary }]}>×</Text>
            </TouchableOpacity>
            <Text style={[styles.statsModalTitle, { color: colors.text }]}>Récap du mois</Text>
            <TouchableOpacity onPress={handleShare} style={styles.statsModalAction} disabled={isCapturing}>
              <Text style={[styles.statsModalActionText, { color: isCapturing ? colors.textMuted : colors.primary }]}>
                {isCapturing ? '...' : 'Partager'}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.statsModalBody} showsVerticalScrollIndicator={false}>
            {/* Template avec cercles Garmin */}
            <View ref={viewRef} collapsable={false} style={styles.sharePremiumCard}>
              {/* Header */}
              <View style={styles.sharePremiumHeader}>
                <View style={[styles.sharePremiumAccent, { backgroundColor: '#8B5CF6' }]} />
                <View style={styles.sharePremiumHeaderContent}>
                  <Text style={styles.sharePremiumTitle}>Récap Mensuel</Text>
                  <Text style={styles.sharePremiumSubtitle}>{currentMonth} · {monthStats.length} habitudes</Text>
                </View>
              </View>
              
              {/* Cercle principal */}
              <View style={styles.sharePremiumCircleSection}>
                <View style={styles.sharePremiumMainCircle}>
                  <View style={[styles.sharePremiumCircleRing, { borderColor: '#8B5CF630' }]}>
                    <View style={[styles.sharePremiumCircleProgress, { 
                      borderColor: '#8B5CF6',
                      borderTopColor: 'transparent',
                      borderRightColor: totalPercentage > 25 ? '#8B5CF6' : 'transparent',
                      borderBottomColor: totalPercentage > 50 ? '#8B5CF6' : 'transparent',
                      borderLeftColor: totalPercentage > 75 ? '#8B5CF6' : 'transparent',
                    }]} />
                    <View style={styles.sharePremiumCircleInner}>
                      <Text style={[styles.sharePremiumCircleValue, { color: '#8B5CF6' }]}>{totalPercentage}</Text>
                      <Text style={styles.sharePremiumCirclePercent}>%</Text>
                    </View>
                  </View>
                  <Text style={styles.sharePremiumCircleLabel}>Score global</Text>
                </View>
                
                {/* Mini cercles */}
                <View style={styles.sharePremiumSideCircles}>
                  <View style={styles.sharePremiumSideCircle}>
                    <View style={[styles.sharePremiumSmallRing, { borderColor: '#00D364' }]}>
                      <Text style={styles.sharePremiumSmallValue}>{totalCompleted}</Text>
                    </View>
                    <Text style={styles.sharePremiumSmallLabel}>Jours</Text>
                  </View>
                  <View style={styles.sharePremiumSideCircle}>
                    <View style={[styles.sharePremiumSmallRing, { borderColor: '#FFB800' }]}>
                      <Text style={styles.sharePremiumSmallValue}>{mostConsistent?.streak || 0}</Text>
                    </View>
                    <Text style={styles.sharePremiumSmallLabel}>Série</Text>
                  </View>
                </View>
              </View>
              
              {/* Meilleure habitude */}
              {bestHabit && (
                <View style={styles.sharePremiumStats}>
                  <View style={[styles.sharePremiumStatItem, { flex: 2 }]}>
                    <Text style={[styles.sharePremiumStatValue, { fontSize: 14 }]}>{bestHabit.habit.title}</Text>
                    <Text style={styles.sharePremiumStatLabel}>Meilleure habitude</Text>
                  </View>
                  <View style={[styles.sharePremiumStatDivider, { backgroundColor: '#8B5CF630' }]} />
                  <View style={styles.sharePremiumStatItem}>
                    <Text style={[styles.sharePremiumStatValue, { color: '#00D364' }]}>{bestHabit.stats.percentage}%</Text>
                    <Text style={styles.sharePremiumStatLabel}>Réussite</Text>
                  </View>
                </View>
              )}
              
              {/* Footer */}
              <View style={styles.sharePremiumFooter}>
                <View style={[styles.sharePremiumFooterLine, { backgroundColor: '#8B5CF620' }]} />
                <Text style={[styles.sharePremiumFooterBrand, { color: '#8B5CF6' }]}>MYTRACKER</Text>
                <View style={[styles.sharePremiumFooterLine, { backgroundColor: '#8B5CF620' }]} />
              </View>
            </View>
            
            <View style={{ height: 80 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

// Yearly Stats Modal (end of year summary)
const YearlyStatsModal = ({ visible, onClose, habits, colors }) => {
  const viewRef = useRef();
  const [isCapturing, setIsCapturing] = useState(false);
  const now = new Date();
  const currentYear = now.getFullYear();
  const dayOfYear = Math.floor((now - new Date(currentYear, 0, 0)) / (1000 * 60 * 60 * 24));
  
  // Calculer les statistiques globales de l'année
  const yearStats = habits.map(habit => {
    const stats = getYearlyStats(habit.history, habit.frequency, habit.habitType);
    const streak = calculateStreak(habit.history);
    const bestStreak = calculateBestStreak(habit.history);
    const category = CATEGORIES.find(c => c.id === habit.category) || CATEGORIES[0];
    return { habit, stats, streak, bestStreak, category };
  });
  
  const totalPercentage = yearStats.length > 0 
    ? Math.round(yearStats.reduce((acc, h) => acc + h.stats.percentage, 0) / yearStats.length)
    : 0;
  
  const bestHabit = yearStats.reduce((best, current) => 
    current.stats.percentage > (best?.stats.percentage || 0) ? current : best
  , null);
  
  const mostConsistent = yearStats.reduce((best, current) => 
    current.bestStreak > (best?.bestStreak || 0) ? current : best
  , null);
  
  const totalCompleted = yearStats.reduce((acc, h) => acc + h.stats.completed, 0);
  const totalPossible = yearStats.reduce((acc, h) => acc + h.stats.total, 0);
  
  const handleShare = async () => {
    try {
      setIsCapturing(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      const uri = await captureRef(viewRef, { format: 'png', quality: 1 });
      if (Platform.OS === 'android' || Platform.OS === 'ios') {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Partager mon bilan annuel' });
      }
      setIsCapturing(false);
    } catch (e) {
      console.log('Erreur partage:', e);
      setIsCapturing(false);
    }
  };
  
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={[styles.statsModalContainer, { backgroundColor: colors.surface }]}>
          <View style={styles.statsModalHeader}>
            <TouchableOpacity onPress={onClose} style={styles.statsModalClose}>
              <Text style={[styles.statsModalCloseText, { color: colors.textSecondary }]}>×</Text>
            </TouchableOpacity>
            <Text style={[styles.statsModalTitle, { color: colors.text }]}>Bilan de l'année</Text>
            <TouchableOpacity onPress={handleShare} style={styles.statsModalAction} disabled={isCapturing}>
              <Text style={[styles.statsModalActionText, { color: isCapturing ? colors.textMuted : colors.primary }]}>
                {isCapturing ? '...' : 'Partager'}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.statsModalBody} showsVerticalScrollIndicator={false}>
            {/* Template avec cercles Garmin */}
            <View ref={viewRef} collapsable={false} style={styles.sharePremiumCard}>
              {/* Header */}
              <View style={styles.sharePremiumHeader}>
                <View style={[styles.sharePremiumAccent, { backgroundColor: '#F59E0B' }]} />
                <View style={styles.sharePremiumHeaderContent}>
                  <Text style={styles.sharePremiumTitle}>Bilan Annuel {currentYear}</Text>
                  <Text style={styles.sharePremiumSubtitle}>Jour {dayOfYear} / 365 · {yearStats.length} habitudes</Text>
                </View>
              </View>
              
              {/* Cercle principal */}
              <View style={styles.sharePremiumCircleSection}>
                <View style={styles.sharePremiumMainCircle}>
                  <View style={[styles.sharePremiumCircleRing, { borderColor: '#F59E0B30' }]}>
                    <View style={[styles.sharePremiumCircleProgress, { 
                      borderColor: '#F59E0B',
                      borderTopColor: 'transparent',
                      borderRightColor: totalPercentage > 25 ? '#F59E0B' : 'transparent',
                      borderBottomColor: totalPercentage > 50 ? '#F59E0B' : 'transparent',
                      borderLeftColor: totalPercentage > 75 ? '#F59E0B' : 'transparent',
                    }]} />
                    <View style={styles.sharePremiumCircleInner}>
                      <Text style={[styles.sharePremiumCircleValue, { color: '#F59E0B' }]}>{totalPercentage}</Text>
                      <Text style={styles.sharePremiumCirclePercent}>%</Text>
                    </View>
                  </View>
                  <Text style={styles.sharePremiumCircleLabel}>Score annuel</Text>
                </View>
                
                {/* Mini cercles */}
                <View style={styles.sharePremiumSideCircles}>
                  <View style={styles.sharePremiumSideCircle}>
                    <View style={[styles.sharePremiumSmallRing, { borderColor: '#00D364' }]}>
                      <Text style={styles.sharePremiumSmallValue}>{totalCompleted}</Text>
                    </View>
                    <Text style={styles.sharePremiumSmallLabel}>Jours</Text>
                  </View>
                  <View style={styles.sharePremiumSideCircle}>
                    <View style={[styles.sharePremiumSmallRing, { borderColor: '#FFB800' }]}>
                      <Text style={styles.sharePremiumSmallValue}>{mostConsistent?.bestStreak || 0}</Text>
                    </View>
                    <Text style={styles.sharePremiumSmallLabel}>Record</Text>
                  </View>
                </View>
              </View>
              
              {/* Stats détaillées */}
              <View style={styles.sharePremiumStats}>
                {bestHabit && (
                  <>
                    <View style={[styles.sharePremiumStatItem, { flex: 2 }]}>
                      <Text style={[styles.sharePremiumStatValue, { fontSize: 14 }]}>{bestHabit.habit.title}</Text>
                      <Text style={styles.sharePremiumStatLabel}>Top habitude</Text>
                    </View>
                    <View style={[styles.sharePremiumStatDivider, { backgroundColor: '#F59E0B30' }]} />
                    <View style={styles.sharePremiumStatItem}>
                      <Text style={[styles.sharePremiumStatValue, { color: '#00D364' }]}>{bestHabit.stats.percentage}%</Text>
                      <Text style={styles.sharePremiumStatLabel}>Score</Text>
                    </View>
                  </>
                )}
              </View>
              
              {/* Footer */}
              <View style={styles.sharePremiumFooter}>
                <View style={[styles.sharePremiumFooterLine, { backgroundColor: '#F59E0B20' }]} />
                <Text style={[styles.sharePremiumFooterBrand, { color: '#F59E0B' }]}>MYTRACKER</Text>
                <View style={[styles.sharePremiumFooterLine, { backgroundColor: '#F59E0B20' }]} />
              </View>
            </View>
            
            <View style={{ height: 80 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

// Confirm Modal (for delete confirmation)
const ConfirmModal = ({ visible, onClose, onConfirm, title, message, confirmText, cancelText, colors }) => {
  if (!visible) return null;
  
  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.confirmOverlay}>
        <View style={[styles.confirmModal, { backgroundColor: colors.surface }]}>
          <Text style={[styles.confirmTitle, { color: colors.text }]}>{title || 'Confirmer'}</Text>
          <Text style={[styles.confirmMessage, { color: colors.textMuted }]}>{message || 'Êtes-vous sûr ?'}</Text>
          <View style={styles.confirmButtons}>
            <TouchableOpacity 
              style={[styles.confirmBtn, styles.confirmBtnCancel, { backgroundColor: colors.surfaceLight }]} 
              onPress={onClose}
            >
              <Text style={[styles.confirmBtnText, { color: colors.text }]}>{cancelText || 'Annuler'}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.confirmBtn, styles.confirmBtnConfirm, { backgroundColor: colors.danger }]} 
              onPress={onConfirm}
            >
              <Text style={[styles.confirmBtnText, { color: '#fff' }]}>{confirmText || 'Supprimer'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

// Modal ajout/edition habitude
const HabitModal = ({ visible, onClose, onSave, editHabit, colors }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('health');
  const [selectedDays, setSelectedDays] = useState([0, 1, 2, 3, 4, 5, 6]);
  const [frequencyType, setFrequencyType] = useState('daily');
  const [frequencyTarget, setFrequencyTarget] = useState(3);
  const [habitType, setHabitType] = useState('positive'); // 'positive' ou 'limit'

  useEffect(() => {
    if (editHabit) {
      setTitle(editHabit.title);
      setCategory(editHabit.category || 'health');
      setSelectedDays(editHabit.activeDays || [0, 1, 2, 3, 4, 5, 6]);
      setFrequencyType(editHabit.frequency?.type || 'daily');
      setFrequencyTarget(editHabit.frequency?.target || 3);
      setHabitType(editHabit.habitType || 'positive');
    } else {
      setTitle('');
      setCategory('health');
      setSelectedDays([0, 1, 2, 3, 4, 5, 6]);
      setFrequencyType('daily');
      setFrequencyTarget(3);
      setHabitType('positive');
    }
  }, [editHabit, visible]);

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('Erreur', 'Donne un nom a ton habitude');
      return;
    }
    const frequency = { type: frequencyType, target: frequencyTarget };
    onSave({ title: title.trim(), category, activeDays: selectedDays, frequency, habitType });
    onClose();
  };

  const toggleDay = (day) => {
    if (selectedDays.includes(day)) {
      if (selectedDays.length > 1) {
        setSelectedDays(selectedDays.filter(d => d !== day));
      }
    } else {
      setSelectedDays([...selectedDays, day].sort());
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalFullScreen}>
        <TouchableOpacity style={styles.modalBackdropArea} activeOpacity={1} onPress={onClose} />
        <View style={[styles.modalContainerModern, { backgroundColor: colors.surface }]}>
          {/* Clean Header */}
          <View style={styles.modalHeaderClean}>
            <TouchableOpacity onPress={onClose} style={styles.modalCloseClean}>
              <Text style={[styles.modalCloseTextClean, { color: colors.textSecondary }]}>×</Text>
            </TouchableOpacity>
            <View style={styles.modalHeaderCenter}>
              <Text style={[styles.modalTitleClean, { color: colors.text }]}>
                {editHabit ? 'Modifier l\'habitude' : 'Nouvelle habitude'}
              </Text>
            </View>
            <View style={{ width: 40 }} />
          </View>

          <>
            <ScrollView style={styles.modalBodyClean} showsVerticalScrollIndicator={false}>
            {/* Title Input - Full width, no card */}
            <View style={styles.modalGroup}>
              <Text style={[styles.labelClean, { color: colors.textMuted }]}>Nom</Text>
              <TextInput
                style={[styles.inputClean, { backgroundColor: colors.surfaceLight, color: colors.text, borderColor: colors.border }]}
                value={title}
                onChangeText={setTitle}
                placeholder="Ex: Méditer 10 minutes"
                placeholderTextColor={colors.textMuted}
                autoFocus={!editHabit}
              />
            </View>

            {/* Habit Type - Simplified */}
            <View style={styles.modalGroup}>
              <Text style={[styles.labelClean, { color: colors.textMuted }]}>Type</Text>
              <View style={styles.habitTypeRowClean}>
                <TouchableOpacity
                  style={[
                    styles.habitTypeBtnClean,
                    { backgroundColor: colors.surfaceLight, borderColor: colors.border },
                    habitType === 'positive' && { backgroundColor: colors.success + '20', borderColor: colors.success }
                  ]}
                  onPress={() => setHabitType('positive')}
                  activeOpacity={0.7}
                >
                  <View style={[styles.radioOuter, { borderColor: habitType === 'positive' ? colors.success : colors.border }]}>
                    {habitType === 'positive' && <View style={[styles.radioInner, { backgroundColor: colors.success }]} />}
                  </View>
                  <Text style={[styles.habitTypeTextClean, { color: habitType === 'positive' ? colors.success : colors.text }]}>Objectif</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.habitTypeBtnClean,
                    { backgroundColor: colors.surfaceLight, borderColor: colors.border },
                    habitType === 'limit' && { backgroundColor: colors.danger + '20', borderColor: colors.danger }
                  ]}
                  onPress={() => setHabitType('limit')}
                  activeOpacity={0.7}
                >
                  <View style={[styles.radioOuter, { borderColor: habitType === 'limit' ? colors.danger : colors.border }]}>
                    {habitType === 'limit' && <View style={[styles.radioInner, { backgroundColor: colors.danger }]} />}
                  </View>
                  <Text style={[styles.habitTypeTextClean, { color: habitType === 'limit' ? colors.danger : colors.text }]}>Limite</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Category - Compact grid */}
            <View style={styles.modalGroup}>
              <Text style={[styles.labelClean, { color: colors.textMuted }]}>Catégorie</Text>
              <View style={styles.categoryGridClean}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.categoryBtnClean,
                      { backgroundColor: colors.surfaceLight, borderColor: colors.border },
                      category === cat.id && { backgroundColor: cat.color + '20', borderColor: cat.color }
                    ]}
                    onPress={() => setCategory(cat.id)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.categoryIconClean, { color: cat.color }]}>{cat.icon}</Text>
                    <Text style={[styles.categoryTextClean, { color: category === cat.id ? cat.color : colors.text }]} numberOfLines={1}>{cat.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Frequency - Streamlined */}
            <View style={styles.modalGroup}>
              <Text style={[styles.labelClean, { color: colors.textMuted }]}>Fréquence</Text>
              <View style={styles.frequencyGrid}>
                <TouchableOpacity
                  style={[
                    styles.frequencyBtnClean,
                    { backgroundColor: colors.surfaceLight, borderColor: colors.border },
                    frequencyType === 'daily' && selectedDays.length === 7 && { backgroundColor: colors.primary + '20', borderColor: colors.primary }
                  ]}
                  onPress={() => { setFrequencyType('daily'); setSelectedDays([0,1,2,3,4,5,6]); }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.frequencyTextClean, { color: frequencyType === 'daily' && selectedDays.length === 7 ? colors.primary : colors.text }]}>Quotidien</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.frequencyBtnClean,
                    { backgroundColor: colors.surfaceLight, borderColor: colors.border },
                    frequencyType === 'daily' && selectedDays.length === 5 && !selectedDays.includes(0) && { backgroundColor: colors.primary + '20', borderColor: colors.primary }
                  ]}
                  onPress={() => { setFrequencyType('daily'); setSelectedDays([1,2,3,4,5]); }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.frequencyTextClean, { color: frequencyType === 'daily' && selectedDays.length === 5 && !selectedDays.includes(0) ? colors.primary : colors.text }]}>Semaine</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.frequencyBtnClean,
                    { backgroundColor: colors.surfaceLight, borderColor: colors.border },
                    frequencyType === 'weekly' && { backgroundColor: colors.primary + '20', borderColor: colors.primary }
                  ]}
                  onPress={() => { setFrequencyType('weekly'); setSelectedDays([0,1,2,3,4,5,6]); }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.frequencyTextClean, { color: frequencyType === 'weekly' ? colors.primary : colors.text }]}>{frequencyTarget}x/sem</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.frequencyBtnClean,
                    { backgroundColor: colors.surfaceLight, borderColor: colors.border },
                    frequencyType === 'monthly' && { backgroundColor: colors.primary + '20', borderColor: colors.primary }
                  ]}
                  onPress={() => { setFrequencyType('monthly'); setFrequencyTarget(1); setSelectedDays([0,1,2,3,4,5,6]); }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.frequencyTextClean, { color: frequencyType === 'monthly' ? colors.primary : colors.text }]}>{frequencyType === 'monthly' ? frequencyTarget : 1}x/mois</Text>
                </TouchableOpacity>
              </View>

              {/* Days selector - Inline, clean */}
              {frequencyType === 'daily' && (
                <View style={styles.daysRow}>
                  {WEEKDAYS.map((day, index) => (
                    <TouchableOpacity
                      key={'wd-' + index}
                      style={[
                        styles.dayBtnClean,
                        { backgroundColor: selectedDays.includes(index) ? colors.primary : colors.surfaceLight, borderColor: colors.border }
                      ]}
                      onPress={() => toggleDay(index)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.dayTextClean, { color: selectedDays.includes(index) ? '#fff' : colors.textMuted }]}>{day}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Target selector - Inline */}
              {frequencyType === 'weekly' && (
                <View style={styles.targetRowClean}>
                  {[1, 2, 3, 4, 5, 6].map(n => (
                    <TouchableOpacity
                      key={n}
                      style={[
                        styles.targetBtnClean,
                        { backgroundColor: frequencyTarget === n ? colors.primary : colors.surfaceLight, borderColor: colors.border }
                      ]}
                      onPress={() => setFrequencyTarget(n)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.targetTextClean, { color: frequencyTarget === n ? '#fff' : colors.text }]}>{n}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {frequencyType === 'monthly' && (
                <View style={styles.targetRowClean}>
                  {[1, 2, 3, 4].map(n => (
                    <TouchableOpacity
                      key={n}
                      style={[
                        styles.targetBtnClean,
                        { backgroundColor: frequencyTarget === n ? colors.primary : colors.surfaceLight, borderColor: colors.border }
                      ]}
                      onPress={() => setFrequencyTarget(n)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.targetTextClean, { color: frequencyTarget === n ? '#fff' : colors.text }]}>{n}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            <View style={{ height: 120 }} />
          </ScrollView>

          {/* Fixed Footer */}
          <View style={[styles.modalFooterClean, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
            <TouchableOpacity 
              onPress={handleSave} 
              style={[styles.saveButtonClean, { backgroundColor: colors.primary }]}
              activeOpacity={0.8}
            >
              <Text style={styles.saveButtonTextClean}>{editHabit ? 'Enregistrer' : 'Créer'}</Text>
            </TouchableOpacity>
          </View>
          </>
        </View>
      </View>
    </Modal>
  );
};

// Modal Parametres (kept as a sub-modal from settings screen)
const SettingsModal = ({ visible, onClose, settings, onUpdate, colors }) => {
  // This is now handled by SettingsScreen
  return null;
};

// ============================================
// APP PRINCIPALE
// ============================================
export default function App() {
  const [habits, setHabits] = useState([]);
  const [settings, setSettings] = useState({ theme: 'night', showMood: true, reminderEnabled: false, globalReminder: '20:00', userName: 'Julien' });
  const [moodData, setMoodData] = useState({});
  const [archives, setArchives] = useState([]);
  const [unlockedBadges, setUnlockedBadges] = useState([]);
  const [activeTab, setActiveTab] = useState('home');
  const [showHabitModal, setShowHabitModal] = useState(false);
  const [showWeeklyReport, setShowWeeklyReport] = useState(false);
  const [showBadges, setShowBadges] = useState(false);
  const [showData, setShowData] = useState(false);
  const [showMonthlyStats, setShowMonthlyStats] = useState(false);
  const [showYearlyStats, setShowYearlyStats] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [habitToShare, setHabitToShare] = useState(null);
  const [editingHabit, setEditingHabit] = useState(null);
  const [selectedHabit, setSelectedHabit] = useState(null);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  const [isReorderMode, setIsReorderMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newBadge, setNewBadge] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ visible: false, habitId: null });

  const colors = THEMES[settings.theme] || THEMES.night;
  const today = getToday();
  const todayMood = moodData[today];
  const globalStats = calculateGlobalStats(habits, moodData);

  useEffect(() => { loadData(); }, []);
  useEffect(() => { if (!loading) saveData(); }, [habits, settings, moodData, archives, unlockedBadges]);
  
  // Gestion des notifications
  useEffect(() => {
    if (loading) return;
    if (settings.reminderEnabled) {
      scheduleNotification(settings.globalReminder);
    } else {
      cancelAllNotifications();
    }
  }, [settings.reminderEnabled, settings.globalReminder, loading]);
  
  // Demander les permissions au démarrage
  useEffect(() => {
    registerForPushNotificationsAsync();
  }, []);
  
  const registerForPushNotificationsAsync = async () => {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }
    
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.log('Permission de notification refusée');
      return;
    }
  };
  
  const scheduleNotification = async (time) => {
    try {
      // ⚠️ IMPORTANT: Les notifications locales fonctionnent uniquement dans les builds standalone (APK/IPA)
      // Elles ne fonctionnent PAS dans Expo Go depuis SDK 53+ (limitation Expo Go)
      // Pour tester : créer un build avec `eas build` ou `expo build`
      
      await Notifications.cancelAllScheduledNotificationsAsync();
      
      const [hours, minutes] = time.split(':').map(Number);
      
      // Utiliser le trigger 'daily' natif Android
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🎯 MyTracker - Rappel quotidien',
          body: 'Il est temps de compléter tes habitudes du jour !',
          sound: true,
        },
        trigger: {
          type: 'daily',
          hour: hours,
          minute: minutes,
          channelId: 'default',
        },
      });
      
      // Notification de test dans 5 secondes
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '✅ Test notification',
          body: 'Super ! Les notifications fonctionnent.',
          sound: true,
        },
        trigger: {
          type: 'timeInterval',
          seconds: 5,
          channelId: 'default',
        },
      });
      
      console.log(`Notification planifiée à ${time}`);
      showToast(`✅ Notification activée à ${time}`, 'success');
    } catch (error) {
      console.error('Erreur planification notification:', error);
      showToast(`❌ Erreur: ${error.message}`, 'error');
    }
  };
  
  const cancelAllNotifications = async () => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('Notifications annulées');
    } catch (error) {
      console.error('Erreur annulation notifications:', error);
    }
  };
  
  // Check badges
  useEffect(() => {
    if (loading) return;
    BADGES.forEach(badge => {
      if (!unlockedBadges.includes(badge.id) && badge.condition(globalStats)) {
        setUnlockedBadges(prev => [...prev, badge.id]);
        setNewBadge(badge);
        setTimeout(() => setNewBadge(null), 3000);
      }
    });
  }, [habits, moodData]);

  const loadData = async () => {
    try {
      const [habitsData, settingsData, moodDataStored, archivesData, badgesData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEY),
        AsyncStorage.getItem(SETTINGS_KEY),
        AsyncStorage.getItem(MOOD_KEY),
        AsyncStorage.getItem(ARCHIVES_KEY),
        AsyncStorage.getItem(BADGES_KEY),
      ]);
      if (habitsData) setHabits(JSON.parse(habitsData));
      if (settingsData) setSettings(s => ({ ...s, ...JSON.parse(settingsData) }));
      if (moodDataStored) setMoodData(JSON.parse(moodDataStored));
      if (archivesData) setArchives(JSON.parse(archivesData));
      if (badgesData) setUnlockedBadges(JSON.parse(badgesData));
    } catch (e) {
      console.log('Erreur chargement:', e);
    } finally {
      setLoading(false);
    }
  };

  const saveData = async () => {
    try {
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(habits)),
        AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)),
        AsyncStorage.setItem(MOOD_KEY, JSON.stringify(moodData)),
        AsyncStorage.setItem(ARCHIVES_KEY, JSON.stringify(archives)),
        AsyncStorage.setItem(BADGES_KEY, JSON.stringify(unlockedBadges)),
      ]);
    } catch (e) {
      console.log('Erreur sauvegarde:', e);
    }
  };

  const addHabit = useCallback((data) => {
    const newHabit = { id: generateId(), ...data, history: {}, createdAt: new Date().toISOString() };
    setHabits(prev => [...prev, newHabit]);
  }, []);

  const updateHabit = useCallback((data) => {
    setHabits(prev => prev.map(h => h.id === editingHabit.id ? { ...h, ...data } : h));
    setEditingHabit(null);
  }, [editingHabit]);

  const deleteHabit = useCallback((id) => {
    setDeleteConfirm({ visible: true, habitId: id });
  }, []);

  const confirmDeleteHabit = useCallback(() => {
    if (deleteConfirm.habitId) {
      setHabits(prev => prev.filter(h => h.id !== deleteConfirm.habitId));
    }
    setDeleteConfirm({ visible: false, habitId: null });
  }, [deleteConfirm.habitId]);

  const toggleHabit = useCallback((id, date) => {
    const targetDate = date || today;
    setHabits(prev => prev.map(h => {
      if (h.id !== id) return h;
      const newHistory = { ...h.history };
      newHistory[targetDate] = !newHistory[targetDate];
      return { ...h, history: newHistory };
    }));
  }, [today]);

  const setMood = useCallback((moodId) => {
    setMoodData(prev => ({ ...prev, [today]: moodId }));
  }, [today]);

  const handleEdit = (habit) => {
    setEditingHabit(habit);
    setShowHabitModal(true);
  };

  const handleSaveHabit = (data) => {
    if (editingHabit) {
      updateHabit(data);
    } else {
      addHabit(data);
    }
    setEditingHabit(null);
  };

  const showToast = useCallback((message, type = 'success') => {
    setToast({ visible: true, message, type });
  }, []);
  
  const hideToast = useCallback(() => {
    setToast({ visible: false, message: '', type: 'success' });
  }, []);
  
  const shareHabit = (habit) => {
    setHabitToShare(habit);
    setShowShareModal(true);
  };

  const handleReorder = (newOrder) => {
    setHabits(newOrder);
  };

  const handleExport = async () => {
    const csvData = exportDataAsCSV(habits);
    try {
      if (Platform.OS === 'web') {
        // For web, download the file
        const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `habits_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        Alert.alert('Succès', 'Fichier téléchargé !');
      } else {
        // For mobile, use file system and sharing
        const fileName = `habits_${new Date().toISOString().split('T')[0]}.csv`;
        const filePath = FileSystem.documentDirectory + fileName;
        await FileSystem.writeAsStringAsync(filePath, csvData, { encoding: FileSystem.EncodingType.UTF8 });
        await Sharing.shareAsync(filePath, { mimeType: 'text/csv', dialogTitle: 'Exporter mes habitudes' });
      }
    } catch (e) {
      console.log('Export error:', e);
      // Fallback: share as text
      await Share.share({ message: csvData });
    }
  };

  const handleImport = (data) => {
    if (data.habits) setHabits(data.habits);
    if (data.settings) setSettings(s => ({ ...s, ...data.settings }));
    if (data.moodData) setMoodData(data.moodData);
    if (data.archives) setArchives(data.archives);
  };

  const handleReset = () => {
    Alert.alert(
      'Reset du mois',
      'Archiver les habitudes actuelles et recommencer a zero ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Archiver & Reset',
          style: 'destructive',
          onPress: () => {
            const archive = {
              id: generateId(),
              date: new Date().toISOString(),
              month: new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
              habits: habits.map(h => ({
                title: h.title,
                stats: getMonthlyStats(h.history),
                streak: calculateBestStreak(h.history),
              })),
            };
            setArchives(prev => [...prev, archive]);
            setHabits(prev => prev.map(h => ({ ...h, history: {} })));
            Alert.alert('Fait !', 'Historique archive, nouveau mois commence !');
          }
        }
      ]
    );
  };

  const todayStats = habits.reduce((acc, h) => {
    const done = h.history && h.history[today];
    return { done: acc.done + (done ? 1 : 0), total: acc.total + 1 };
  }, { done: 0, total: 0 });

  const todayPercentage = todayStats.total > 0 ? Math.round((todayStats.done / todayStats.total) * 100) : 0;

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.loadingText, { color: colors.text }]}>Chargement...</Text>
      </View>
    );
  }

  const renderHomeScreen = () => (
    <>
      {/* Minimalist Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={[styles.greeting, { color: colors.text }]}>
            {getGreeting()}, {settings.userName || 'Julien'}
          </Text>
          <Text style={[styles.dateText, { color: colors.textMuted }]}>
            {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </Text>
        </View>
        {habits.length > 0 && (
          <View style={styles.headerRight}>
            <Text style={[
              styles.progressText,
              { color: todayPercentage === 100 ? colors.success : colors.textSecondary }
            ]}>
              {todayStats.done}/{todayStats.total}
            </Text>
          </View>
        )}
      </View>

      {/* Thin Progress Bar */}
      {habits.length > 0 && (
        <View style={styles.globalProgressContainer}>
          <ProgressBar percentage={todayPercentage} colors={colors} height={3} showGlow={todayPercentage === 100} />
        </View>
      )}

      {/* Compact Mood Selector */}
      {settings.showMood && (
        <CompactMoodSelector selectedMood={todayMood} onSelect={setMood} colors={colors} />
      )}

      {/* Habits List */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Reorder toggle */}
        {habits.length > 1 && (
          <TouchableOpacity 
            style={[styles.reorderToggle, { backgroundColor: isReorderMode ? colors.primary : colors.surface }]}
            onPress={() => setIsReorderMode(!isReorderMode)}
          >
            <Text style={[styles.reorderToggleText, { color: isReorderMode ? '#fff' : colors.textSecondary }]}>
              {isReorderMode ? '✓ Terminé' : '↕ Réorganiser'}
            </Text>
          </TouchableOpacity>
        )}

        {habits.length === 0 ? (
          <TouchableOpacity style={styles.emptyState} onPress={() => { setEditingHabit(null); setShowHabitModal(true); }} activeOpacity={0.7}>
            <View style={[styles.emptyIconContainer, { backgroundColor: colors.surface }]}>
              <Text style={[styles.emptyIconText, { color: colors.primary }]}>+</Text>
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>Aucune habitude</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
              Appuie ici pour créer ta première habitude
            </Text>
          </TouchableOpacity>
        ) : (
          <HabitList 
            habits={habits}
            onReorder={handleReorder}
            onToggle={toggleHabit}
            onPress={(h) => setSelectedHabit(h)}
            colors={colors}
            isReordering={isReorderMode}
          />
        )}
        <View style={{ height: 180 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: colors.primary }]} 
        onPress={() => { setEditingHabit(null); setShowHabitModal(true); }}
        activeOpacity={0.8}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </>
  );

  const renderStatsScreen = () => (
    <ScrollView style={styles.statsScreen} showsVerticalScrollIndicator={false}>
      <Text style={[styles.statsScreenTitle, { color: colors.text }]}>Statistiques</Text>
      
      {/* Yearly Stats Card */}
      <TouchableOpacity 
        style={[styles.yearlyOverviewCard, { backgroundColor: colors.primary }]}
        onPress={() => setShowYearlyStats(true)}
      >
        <Text style={[styles.yearlyOverviewTitle, { color: 'rgba(255,255,255,0.9)' }]}>Bilan de l'année</Text>
        <View style={styles.weeklyOverviewContent}>
          <Text style={[styles.yearlyOverviewValue, { color: '#fff' }]}>
            {new Date().getFullYear()}
          </Text>
        </View>
        <Text style={[styles.weeklyOverviewArrow, { color: 'rgba(255,255,255,0.8)' }]}>Voir le bilan complet ›</Text>
      </TouchableOpacity>
      
      {/* Monthly Stats Card */}
      <TouchableOpacity 
        style={[styles.weeklyOverviewCard, { backgroundColor: colors.surface }]}
        onPress={() => setShowMonthlyStats(true)}
      >
        <Text style={[styles.weeklyOverviewTitle, { color: colors.textSecondary }]}>Récap du mois</Text>
        <View style={styles.weeklyOverviewContent}>
          <Text style={[styles.weeklyOverviewValue, { color: colors.text }]}>
            {new Date().toLocaleDateString('fr-FR', { month: 'long' })}
          </Text>
        </View>
        <Text style={[styles.weeklyOverviewArrow, { color: colors.textMuted }]}>Voir statistiques ›</Text>
      </TouchableOpacity>
      
      {/* Weekly Overview */}
      <TouchableOpacity 
        style={[styles.weeklyOverviewCard, { backgroundColor: colors.surface }]}
        onPress={() => setShowWeeklyReport(true)}
      >
        <Text style={[styles.weeklyOverviewTitle, { color: colors.textSecondary }]}>Rapport hebdomadaire</Text>
        <View style={styles.weeklyOverviewContent}>
          <Text style={[styles.weeklyOverviewValue, { color: colors.text }]}>
            {getWeeklyStats(habits).percentage}%
          </Text>
          <Text style={[styles.weeklyOverviewSubtext, { color: colors.textMuted }]}>
            cette semaine
          </Text>
        </View>
        <Text style={[styles.weeklyOverviewArrow, { color: colors.textMuted }]}>Voir détails ›</Text>
      </TouchableOpacity>

      {/* Stats humeur */}
      <View style={[styles.weeklyOverviewCard, { backgroundColor: colors.surface }]}>
        <Text style={[styles.weeklyOverviewTitle, { color: colors.textSecondary }]}>Humeur générale</Text>
        {(() => {
          const last30Days = [];
          const now = new Date();
          for (let i = 0; i < 30; i++) {
            const d = new Date(now);
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            if (moodData[dateStr]) last30Days.push(moodData[dateStr]);
          }
          
          if (last30Days.length === 0) {
            return <Text style={[styles.weeklyOverviewSubtext, { color: colors.textMuted }]}>Aucune humeur enregistrée</Text>;
          }
          
          const moodCounts = {};
          last30Days.forEach(m => { moodCounts[m] = (moodCounts[m] || 0) + 1; });
          const dominantMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];
          const moodInfo = MOODS.find(m => m.id === dominantMood[0]);
          const percentage = Math.round((dominantMood[1] / last30Days.length) * 100);
          
          return (
            <View>
              <View style={styles.moodStatsRow}>
                <View style={[styles.moodStatsDot, { backgroundColor: moodInfo.color }]} />
                <Text style={[styles.moodStatsLabel, { color: colors.text }]}>{moodInfo.label}</Text>
                <Text style={[styles.moodStatsPercentage, { color: moodInfo.color }]}>{percentage}%</Text>
              </View>
              <Text style={[styles.weeklyOverviewSubtext, { color: colors.textMuted, marginTop: 4 }]}>
                {dominantMood[1]} jours sur {last30Days.length} derniers
              </Text>
            </View>
          );
        })()}
      </View>

      {habits.length === 0 ? (
        <View style={styles.emptyStats}>
          <Text style={[styles.emptyStatsText, { color: colors.textMuted }]}>
            Ajoute des habitudes pour voir tes statistiques
          </Text>
        </View>
      ) : (
        habits.map((habit) => (
          <StatsCard key={habit.id} habit={habit} colors={colors} onShare={shareHabit} onToggle={toggleHabit} />
        ))
      )}
      <View style={{ height: 120 }} />
    </ScrollView>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />

      {/* Toast notification */}
      <Toast 
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={hideToast}
        colors={colors}
      />
      
      {/* Badge notification */}
      {newBadge && (
        <Animated.View style={[styles.badgeNotif, { backgroundColor: colors.primary }]}>
          <View style={styles.badgeNotifIconBox}>
            <Text style={styles.badgeNotifIconText}>{newBadge.icon}</Text>
          </View>
          <View>
            <Text style={styles.badgeNotifTitle}>Badge débloqué</Text>
            <Text style={styles.badgeNotifName}>{newBadge.name}</Text>
          </View>
        </Animated.View>
      )}

      {/* Content based on active tab */}
      {activeTab === 'home' && renderHomeScreen()}
      {activeTab === 'stats' && renderStatsScreen()}
      {activeTab === 'settings' && (
        <SettingsScreen
          settings={settings}
          onUpdate={setSettings}
          onShowData={() => setShowData(true)}
          onShowBadges={() => setShowBadges(true)}
          colors={colors}
        />
      )}

      {/* Bottom Tab Bar */}
      <BottomTabBar 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        colors={colors} 
      />

      {/* Modals */}
      <HabitModal visible={showHabitModal} onClose={() => { setShowHabitModal(false); setEditingHabit(null); }} onSave={handleSaveHabit} editHabit={editingHabit} colors={colors} />
      <HabitDetailModal 
        visible={!!selectedHabit} 
        habit={selectedHabit ? habits.find(h => h.id === selectedHabit.id) : null} 
        onClose={() => setSelectedHabit(null)}
        onEdit={handleEdit}
        onDelete={deleteHabit}
        onToggle={toggleHabit}
        colors={colors}
      />
      {showWeeklyReport && <WeeklyReport habits={habits} moodData={moodData} colors={colors} onClose={() => setShowWeeklyReport(false)} />}
      {showBadges && <BadgesModal visible={showBadges} onClose={() => setShowBadges(false)} unlockedBadges={unlockedBadges} globalStats={globalStats} colors={colors} />}
      {showData && <DataModal visible={showData} onClose={() => setShowData(false)} onExport={handleExport} onImport={handleImport} onReset={handleReset} colors={colors} />}
      {showMonthlyStats && <MonthlyStatsModal visible={showMonthlyStats} onClose={() => setShowMonthlyStats(false)} habits={habits} colors={colors} />}
      {showYearlyStats && <YearlyStatsModal visible={showYearlyStats} onClose={() => setShowYearlyStats(false)} habits={habits} colors={colors} />}
      {showShareModal && <ShareModal visible={showShareModal} habit={habitToShare} onClose={() => { setShowShareModal(false); setHabitToShare(null); }} colors={colors} />}
      <ConfirmModal 
        visible={deleteConfirm.visible}
        onClose={() => setDeleteConfirm({ visible: false, habitId: null })}
        onConfirm={confirmDeleteHabit}
        title="Supprimer l'habitude"
        message="Cette action est irréversible. Toutes les données de cette habitude seront perdues."
        confirmText="Supprimer"
        cancelText="Annuler"
        colors={colors}
      />
    </SafeAreaView>
  );
}

// ============================================
// STYLES - MINIMALIST GLASSMORPHISM
// ============================================
const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { fontSize: 16 },

  // Header - Minimalist
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'flex-start', 
    paddingHorizontal: '6%', 
    paddingTop: Platform.OS === 'android' ? 50 : 16, 
    paddingBottom: 16 
  },
  headerLeft: { flex: 1 },
  headerRight: { alignItems: 'flex-end' },
  greeting: { 
    fontSize: 28, 
    fontWeight: '700', 
    letterSpacing: -0.5 
  },
  dateText: { 
    fontSize: 14, 
    marginTop: 4,
    textTransform: 'capitalize'
  },
  progressText: {
    fontSize: 18,
    fontWeight: '600',
  },

  // Global Progress Bar
  globalProgressContainer: {
    paddingHorizontal: '6%',
    marginBottom: 16,
  },

  // Compact Mood Selector
  compactMoodContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: '6%',
    marginBottom: 20,
    gap: 12,
  },
  compactMoodLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginRight: 8,
  },
  compactMoodRow: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'flex-end',
    gap: 8,
  },
  compactMoodBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  compactMoodIcon: {
    fontSize: 14,
    fontWeight: '700',
  },

  // Badge notification
  badgeNotif: { 
    position: 'absolute', 
    top: Platform.OS === 'android' ? 100 : 60, 
    left: 24, 
    right: 24, 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 16, 
    borderRadius: 12, 
    zIndex: 100, 
    gap: 12 
  },
  badgeNotifIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeNotifIconText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  badgeNotifTitle: { color: '#fff', fontSize: 12, opacity: 0.8 },
  badgeNotifName: { color: '#fff', fontSize: 16, fontWeight: '600' },

  // Content
  content: { flex: 1, paddingHorizontal: '6%' },

  // Empty State
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyIconText: {
    fontSize: 28,
    fontWeight: '300',
  },
  emptyTitle: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, textAlign: 'center', lineHeight: 20, paddingHorizontal: 40 },

  // Progress Bar
  progressTrack: { flex: 1, borderRadius: 4, overflow: 'hidden' },
  progressBar: { borderRadius: 4 },

  // Week View
  weekView: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16, paddingHorizontal: 8 },
  weekDay: { alignItems: 'center' },
  weekDayLabel: { fontSize: 11, marginBottom: 6, fontWeight: '500' },
  weekDayDot: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  weekDayCheck: { color: '#fff', fontSize: 12, fontWeight: '700' },

  // Habit Card - Compact
  habitCardWrapper: { marginBottom: 10 },
  habitCard: { 
    flexDirection: 'row', 
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  habitIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  habitIcon: { fontSize: 16, fontWeight: '700' },
  habitContent: { flex: 1 },
  habitTitle: { fontSize: 15, fontWeight: '600', marginBottom: 3 },
  habitTitleDone: { opacity: 0.5, textDecorationLine: 'line-through' },
  habitMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  habitFrequency: { fontSize: 12 },
  streakContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  streakText: { fontSize: 12, fontWeight: '600' },
  
  // Reorder controls
  reorderControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
    paddingVertical: 8,
  },
  reorderBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reorderBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  
  // Reorder toggle button
  reorderToggle: {
    alignSelf: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 12,
  },
  reorderToggleText: {
    fontSize: 12,
    fontWeight: '600',
  },
  
  // Inline reorder buttons
  reorderButtonsInline: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    gap: 4,
  },
  reorderBtnSmall: {
    width: 28,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reorderBtnSmallText: {
    fontSize: 16,
    fontWeight: '700',
  },
  
  habitCardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },

  // Checkbox
  checkbox: { 
    width: 26, 
    height: 26, 
    borderRadius: 8, 
    borderWidth: 2, 
    justifyContent: 'center', 
    alignItems: 'center',
  },
  checkIcon: { color: '#fff', fontSize: 14, fontWeight: '700' },

  // Habit Detail Modal
  detailModal: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  detailCloseBtn: { paddingVertical: 4 },
  detailCloseBtnText: { fontSize: 15 },
  detailActions: { flexDirection: 'row', gap: 16 },
  detailActionBtn: { padding: 4 },
  detailActionText: { fontSize: 14, fontWeight: '500' },
  detailBody: { padding: 16 },
  detailTitleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  detailCategoryBadge: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  detailCategoryIcon: { fontSize: 24 },
  detailTitle: { fontSize: 22, fontWeight: '700', flex: 1 },
  detailToggleBtn: { padding: 18, borderRadius: 14, alignItems: 'center', marginBottom: 24 },
  detailToggleBtnContent: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  detailToggleIcon: { 
    width: 32, 
    height: 32, 
    borderRadius: 16, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  detailToggleIconText: { fontSize: 18, fontWeight: '700' },
  detailToggleText: { fontSize: 16, fontWeight: '600' },
  detailSectionTitle: { fontSize: 13, fontWeight: '600', marginBottom: 12, marginTop: 8, letterSpacing: 0.5 },
  detailStatsGrid: { flexDirection: 'row', gap: 10, marginTop: 20, marginBottom: 24 },
  detailStatCard: { flex: 1, padding: 14, borderRadius: 12, alignItems: 'center' },
  detailStatValue: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  detailStatLabel: { fontSize: 11 },
  detailProgressText: { fontSize: 13, marginTop: 8, textAlign: 'center' },
  monthGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    marginTop: 8,
  },
  monthDay: { 
    width: `${100/7}%`,
    aspectRatio: 1.2, 
    padding: 1,
  },
  monthDayInner: {
    flex: 1,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthDayDay: { 
    fontSize: 8, 
    fontWeight: '500',
    marginBottom: 1,
    textTransform: 'uppercase',
  },
  monthDayText: { fontSize: 9, fontWeight: '700' },
  
  // Monthly Stats Modal
  monthStatsTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  monthStatsSectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  monthStatsHabitCard: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  monthStatsHabitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  monthStatsHabitIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  monthStatsHabitIconText: {
    fontSize: 14,
    fontWeight: '700',
  },
  monthStatsHabitTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  monthStatsHabitMeta: {
    flexDirection: 'row',
    gap: 12,
  },
  monthStatsHabitMetaText: {
    fontSize: 12,
    fontWeight: '500',
  },
  bestHabitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bestHabitIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bestHabitIconText: {
    fontSize: 20,
    fontWeight: '700',
  },

  // FAB
  fab: { 
    position: 'absolute', 
    bottom: Platform.OS === 'ios' ? 110 : 130, 
    right: 24, 
    width: 56, 
    height: 56, 
    borderRadius: 28, 
    justifyContent: 'center', 
    alignItems: 'center', 
    elevation: 8 
  },
  fabIcon: { color: '#fff', fontSize: 28, fontWeight: '300' },

  // Bottom Tab Bar
  bottomTabBar: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingBottom: Platform.OS === 'ios' ? 28 : 48,
    borderTopWidth: 1,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  bottomTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
  },
  bottomTabIconContainer: {
    width: 40,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  bottomTabIcon: {
    fontSize: 18,
    fontWeight: '400',
  },
  bottomTabLabel: {
    fontSize: 10,
    fontWeight: '500',
  },

  // Stats Screen
  statsScreen: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 50 : 16,
  },
  statsScreenTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 20,
    letterSpacing: -0.5,
  },
  weeklyOverviewCard: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  weeklyOverviewTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  weeklyOverviewContent: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginBottom: 6,
  },
  weeklyOverviewValue: {
    fontSize: 28,
    fontWeight: '700',
  },
  weeklyOverviewSubtext: {
    fontSize: 12,
  },
  weeklyOverviewArrow: {
    fontSize: 12,
    marginTop: 6,
  },
  moodStatsRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 8, 
    marginBottom: 4 
  },
  moodStatsDot: { 
    width: 12, 
    height: 12, 
    borderRadius: 6 
  },
  moodStatsLabel: { 
    fontSize: 16, 
    fontWeight: '600', 
    flex: 1 
  },
  moodStatsPercentage: { 
    fontSize: 18, 
    fontWeight: '700' 
  },
  
  // Yearly overview card
  yearlyOverviewCard: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  yearlyOverviewTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  yearlyOverviewValue: {
    fontSize: 28,
    fontWeight: '700',
  },
  
  // Yearly stats modal
  yearStatsTitle: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 4,
    textAlign: 'center',
  },
  yearStatsSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  
  emptyStats: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyStatsText: {
    fontSize: 14,
    textAlign: 'center',
  },

  // Settings Screen
  settingsScreen: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 50 : 16,
  },
  settingsTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 24,
    letterSpacing: -0.5,
  },
  settingsSectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 12,
    marginTop: 24,
    letterSpacing: 0.5,
  },
  settingsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    marginBottom: 10,
  },
  settingsCardIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingsCardIconText: {
    fontSize: 14,
    fontWeight: '700',
  },
  settingsCardContent: {
    flex: 1,
  },
  settingsCardTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  settingsCardSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  settingsCardArrow: {
    fontSize: 24,
    fontWeight: '300',
  },

  // Clean Settings Styles
  settingsScreenClean: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 50 : 20,
  },
  settingsTitleClean: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 32,
    letterSpacing: -0.5,
  },
  settingsSection: {
    marginBottom: 32,
  },
  settingsLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  settingsItemClean: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  settingsItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingsIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingsIconDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  settingsItemContent: {
    flex: 1,
  },
  settingsItemText: {
    fontSize: 15,
    fontWeight: '600',
  },
  settingsItemSubtext: {
    fontSize: 12,
    marginTop: 2,
  },
  settingsArrowClean: {
    fontSize: 22,
    fontWeight: '300',
  },
  settingsValueClean: {
    fontSize: 14,
    fontWeight: '600',
  },
  themeGridClean: {
    gap: 10,
  },
  themeOptionClean: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  themeColorPreview: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: 12,
  },
  themeOptionTextClean: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  themeCheckmark: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  themeCheckmarkText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  toggleSwitchClean: {
    width: 44,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    padding: 2,
  },
  toggleThumbClean: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#fff',
  },
  timePickerClean: {
    marginTop: 8,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  timeEditRowClean: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  timeInputClean: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    textAlign: 'center',
  },
  timeActionBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeActionBtnText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  timeDisplayClean: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeLabelClean: {
    fontSize: 13,
    fontWeight: '600',
  },
  timeValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timeValueClean: {
    fontSize: 18,
    fontWeight: '700',
  },
  timeEditIconClean: {
    fontSize: 18,
    fontWeight: '600',
  },

  // Stats Modal Styles
  statsModalContainer: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '90%',
    paddingBottom: Platform.OS === 'ios' ? 34 : 0,
  },
  statsModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  statsModalClose: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsModalCloseText: {
    fontSize: 36,
    fontWeight: '300',
    lineHeight: 40,
  },
  statsModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
  },
  statsModalAction: {
    width: 70,
    alignItems: 'flex-end',
  },
  statsModalActionText: {
    fontSize: 15,
    fontWeight: '600',
  },
  statsModalBody: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },

  // Modal styles
  modalBackdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)' },
  modalFullScreen: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  modalBackdropArea: { flex: 1 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalContainer: { borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  modalCloseBtn: { width: 60 },
  modalCloseBtnText: { fontSize: 15 },
  modalTitle: { fontSize: 17, fontWeight: '600' },
  modalSaveBtn: { width: 60, alignItems: 'flex-end' },
  modalSaveBtnText: { fontSize: 15, fontWeight: '600' },
  modalBody: { padding: 20 },

  // Confirm Modal
  confirmOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  confirmModal: {
    width: '100%',
    maxWidth: 320,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  confirmMessage: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  confirmButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmBtnCancel: {},
  confirmBtnConfirm: {},
  confirmBtnText: {
    fontSize: 15,
    fontWeight: '600',
  },

  // Form inputs
  inputLabel: { fontSize: 13, fontWeight: '600', marginBottom: 10, letterSpacing: 0.5 },
  textInput: { borderRadius: 12, padding: 16, fontSize: 16, borderWidth: 1, marginBottom: 24 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  categoryOption: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, borderWidth: 1 },
  categoryOptionIcon: { fontSize: 16, marginRight: 6 },
  categoryOptionText: { fontSize: 13, fontWeight: '500' },
  
  // Type d'habitude
  habitTypeRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  habitTypeBtn: { flex: 1, padding: 16, borderRadius: 12, borderWidth: 2, alignItems: 'center' },
  habitTypeIcon: { fontSize: 28, marginBottom: 8 },
  habitTypeTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  habitTypeDesc: { fontSize: 11, textAlign: 'center' },
  
  daysRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  dayBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
  dayBtnText: { fontSize: 13, fontWeight: '600' },

  // Frequency
  frequencySelector: { flexDirection: 'column', gap: 10, marginBottom: 24 },
  frequencyOption: { padding: 14, borderRadius: 10, borderWidth: 1 },
  frequencyLabel: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  frequencyDesc: { fontSize: 11 },
  frequencyTargetRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 24, gap: 12 },
  frequencyTargetLabel: { fontSize: 13, fontWeight: '600' },
  frequencyTargetInput: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  frequencyBtn: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  frequencyBtnText: { fontSize: 20, fontWeight: '600' },
  frequencyTargetValue: { fontSize: 24, fontWeight: '700', minWidth: 40, textAlign: 'center' },
  frequencyTargetUnit: { fontSize: 13 },

  // Theme options
  themeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  themeOption: { width: (SCREEN_WIDTH - 72) / 2, padding: 16, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  themePreviewDot: { width: 24, height: 24, borderRadius: 12, marginBottom: 8 },
  themeOptionText: { fontSize: 13, fontWeight: '500' },
  
  // Settings
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderRadius: 12, marginBottom: 8 },
  settingLabel: { fontSize: 15 },
  settingValue: { fontSize: 14, fontWeight: '600' },

  // Reminder - Redesigned for mobile
  reminderCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
  },
  reminderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reminderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  reminderEmoji: {
    fontSize: 28,
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  reminderDesc: {
    fontSize: 13,
    marginTop: 2,
  },
  toggleSwitch: {
    width: 50,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  timePickerSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  timePickerLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  timeEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timeInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
  },
  timeSaveBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeSaveBtnText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  timeCancelBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeCancelBtnText: {
    fontSize: 18,
    fontWeight: '600',
  },
  timeDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
  },
  timeText: {
    fontSize: 28,
    fontWeight: '700',
  },
  timeEditIcon: {
    fontSize: 18,
  },

  // Rhythm card for habit modal
  rhythmCard: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    marginBottom: 24,
  },
  quickFreqRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickFreqBtn: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
  },
  quickFreqText: {
    fontSize: 13,
    fontWeight: '600',
  },
  miniDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  miniDayBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniDayText: {
    fontSize: 13,
    fontWeight: '600',
  },
  targetRow: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  targetLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 10,
  },
  targetBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  targetNumBtn: {
    width: 42,
    height: 42,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  targetNumText: {
    fontSize: 16,
    fontWeight: '700',
  },

  // Clean Modal Styles - Simplified & Streamlined
  modalContainerModern: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: Platform.OS === 'ios' ? 34 : 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 16,
  },
  modalHeaderClean: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 20,
    paddingBottom: 16,
    paddingHorizontal: 24,
  },
  modalCloseClean: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseTextClean: {
    fontSize: 36,
    fontWeight: '300',
    lineHeight: 40,
  },
  modalHeaderCenter: {
    flex: 1,
    alignItems: 'center',
  },
  modalTitleClean: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  modalBodyClean: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  modalGroup: {
    marginBottom: 28,
  },
  labelClean: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  inputClean: {
    fontSize: 16,
    fontWeight: '500',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  habitTypeRowClean: {
    flexDirection: 'row',
    gap: 10,
  },
  habitTypeBtnClean: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  habitTypeTextClean: {
    fontSize: 15,
    fontWeight: '600',
  },
  categoryGridClean: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryBtnClean: {
    width: '31.5%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  categoryIconClean: {
    fontSize: 18,
  },
  categoryTextClean: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  frequencyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  frequencyBtnClean: {
    width: '48.5%',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  frequencyTextClean: {
    fontSize: 15,
    fontWeight: '600',
  },
  daysRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 12,
  },
  dayBtnClean: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
  },
  dayTextClean: {
    fontSize: 13,
    fontWeight: '700',
  },
  targetRowClean: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  targetBtnClean: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
  },
  targetTextClean: {
    fontSize: 16,
    fontWeight: '700',
  },
  modalFooterClean: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 20,
    borderTopWidth: 1,
  },
  saveButtonClean: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonTextClean: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },

  // Stats Card
  statsCard: { borderRadius: 12, padding: 12, marginBottom: 12 },
  statsHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  statsCategoryBadge: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  statsCategoryIcon: { fontSize: 14, fontWeight: '700' },
  statsTitle: { fontSize: 15, fontWeight: '600', flex: 1 },
  limitBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  limitBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  shareBtn: { padding: 6 },
  shareBtnText: { fontSize: 11, fontWeight: '500' },
  statsGrid: { flexDirection: 'row', marginBottom: 12 },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 16, fontWeight: '700' },
  statLabel: { fontSize: 10, marginTop: 2 },
  monthComparison: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 8, borderRadius: 8, marginBottom: 10, gap: 6 },
  monthComparisonLabel: { fontSize: 11 },
  monthComparisonValue: { fontSize: 14, fontWeight: '700' },
  monthComparisonPrev: { fontSize: 11 },

  // Mood card (legacy)
  moodCard: { marginHorizontal: 20, marginBottom: 12, padding: 16, borderRadius: 16 },
  moodTitle: { fontSize: 14, fontWeight: '600', marginBottom: 12 },
  moodRow: { flexDirection: 'row', justifyContent: 'space-between' },
  moodBtn: { alignItems: 'center', padding: 10, borderRadius: 12, flex: 1, marginHorizontal: 3 },
  moodIcon: { fontSize: 24, marginBottom: 4 },
  moodLabel: { fontSize: 10, fontWeight: '500' },

  // Report
  reportCard: { padding: 20, borderRadius: 16, marginBottom: 16 },
  reportLabel: { fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  reportValue: { fontSize: 48, fontWeight: '700' },
  reportSubtext: { fontSize: 14, marginTop: 4, marginBottom: 12 },
  reportMoodRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  reportMoodIcon: { fontSize: 40 },
  reportMoodText: { fontSize: 24, fontWeight: '600' },
  reportHabitName: { fontSize: 20, fontWeight: '600' },
  reportTip: { fontSize: 16, fontWeight: '500', textAlign: 'center' },
  reportCloseBtn: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  reportCloseBtnText: {
    fontSize: 15,
    fontWeight: '600',
  },

  // Badges
  badgesSummary: { padding: 16, borderRadius: 12, marginBottom: 16 },
  badgesSummaryText: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  badgesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  badgeItem: { width: (SCREEN_WIDTH - 72) / 2, padding: 16, borderRadius: 12, alignItems: 'center' },
  badgeLocked: { opacity: 0.5 },
  badgeIcon: { fontSize: 36, marginBottom: 8 },
  badgeIconLocked: { filter: 'grayscale(1)' },
  badgeName: { fontSize: 14, fontWeight: '600', marginBottom: 4, textAlign: 'center' },
  badgeDesc: { fontSize: 11, textAlign: 'center' },
  badgeUnlockedMark: { position: 'absolute', top: 8, right: 8, width: 12, height: 12, borderRadius: 6 },

  // Reorder
  reorderItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, marginBottom: 8 },
  reorderBtns: { flexDirection: 'column', marginRight: 12 },
  reorderBtn: { padding: 4 },
  reorderBtnDisabled: { opacity: 0.3 },
  reorderBtnText: { fontSize: 18 },
  reorderItemText: { flex: 1, fontSize: 15, fontWeight: '500' },
  reorderIndex: { fontSize: 13 },

  // Data modal
  dataBtn: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 12, marginBottom: 12, gap: 12 },
  dataBtnIconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dataBtnIconText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  dataBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  dataBtnSubtext: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },
  dataDivider: { height: 1, marginVertical: 12 },
  importSection: { marginBottom: 12 },
  importInput: { borderRadius: 12, padding: 12, fontSize: 13, borderWidth: 1, minHeight: 100, textAlignVertical: 'top', marginBottom: 8 },
  importBtn: { padding: 12, borderRadius: 8, alignItems: 'center' },
  importBtnText: { color: '#fff', fontWeight: '600' },
  
  // Toast styles
  toast: {
    position: 'absolute',
    top: Platform.OS === 'android' ? 50 : 60,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    zIndex: 9999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  toastIcon: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
    marginRight: 12,
    width: 24,
    textAlign: 'center',
  },
  toastMessage: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  
  // Share page Garmin-style
  shareFullScreen: {
    flex: 1,
  },
  shareHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 50 : 60,
    paddingBottom: 16,
  },
  shareBackBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  shareBackText: {
    fontSize: 24,
    fontWeight: '300',
  },
  shareHeaderTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  shareNextBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  shareNextText: {
    fontSize: 14,
    fontWeight: '600',
  },
  shareContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  shareCard: {
    borderRadius: 20,
    padding: 24,
    marginTop: 20,
  },
  shareCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
  },
  shareCategoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  shareCategoryIconText: {
    fontSize: 18,
    fontWeight: '700',
  },
  shareCardTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  shareCardDate: {
    fontSize: 13,
    marginTop: 2,
  },
  shareCirclesContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  shareMainCircle: {
    alignItems: 'center',
    marginBottom: 24,
  },
  shareCircleBorder: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareCircleValue: {
    fontSize: 42,
    fontWeight: '700',
  },
  shareCircleLabel: {
    fontSize: 14,
    marginTop: 4,
  },
  shareSideCircles: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 40,
  },
  shareSideCircle: {
    alignItems: 'center',
  },
  shareSmallCircleBorder: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareSmallCircleValue: {
    fontSize: 28,
    fontWeight: '700',
  },
  shareSmallCircleLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  shareDetailsSection: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    paddingTop: 20,
  },
  shareDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  shareDetailLabel: {
    fontSize: 14,
  },
  shareDetailValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  shareFooter: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
  },
  shareFooterText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  
  // Share Template Styles (pour weekly, monthly, yearly)
  shareTemplateCard: {
    borderRadius: 20,
    padding: 0,
    marginTop: 16,
    marginBottom: 16,
    overflow: 'hidden',
  },
  shareTemplateHeaderBar: {
    height: 4,
    width: '100%',
  },
  shareTemplateHeader: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 20,
  },
  shareTemplateTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  shareTemplateSubtitle: {
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  shareTemplateStatsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 16,
  },
  shareTemplateStatBox: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  shareTemplateStatValue: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 4,
  },
  shareTemplateStatLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  shareTemplateInfoRow: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 12,
  },
  shareTemplateInfoLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  shareTemplateInfoValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  shareTemplateInfoText: {
    fontSize: 16,
    fontWeight: '600',
  },
  shareTemplateInfoSubtext: {
    fontSize: 12,
    marginTop: 2,
  },
  shareTemplateInfoBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: '700',
  },
  shareTemplateMoodDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  shareTemplateCategoryDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  shareTemplateFooter: {
    marginTop: 20,
    paddingTop: 16,
    paddingBottom: 20,
    borderTopWidth: 1,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  shareTemplateFooterText: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  shareTemplateFooterDate: {
    fontSize: 10,
    marginTop: 4,
  },
  
  // Deprecated styles (keeping for compatibility)
  shareTemplateCircles: { display: 'none' },
  shareTemplateMainCircle: { display: 'none' },
  shareTemplateCircleBorder: { display: 'none' },
  shareTemplateCircleValue: { display: 'none' },
  shareTemplateCircleLabel: { display: 'none' },
  shareTemplateSideCircles: { display: 'none' },
  shareTemplateSideCircle: { display: 'none' },
  shareTemplateSmallCircleBorder: { display: 'none' },
  shareTemplateSmallValue: { display: 'none' },
  shareTemplateSmallLabel: { display: 'none' },
  shareTemplateSection: { display: 'none' },
  shareTemplateSectionLabel: { display: 'none' },
  shareTemplateMoodRow: { display: 'none' },
  shareTemplateMoodIcon: { display: 'none' },
  shareTemplateMoodText: { display: 'none' },
  shareTemplateHabitName: { display: 'none' },
  shareTemplateHabitStat: { display: 'none' },
  shareTemplateBestRow: { display: 'none' },
  shareTemplateBestIcon: { display: 'none' },
  shareTemplateBestIconText: { display: 'none' },
  
  // Styles Premium pour ShareModal (Garmin style avec cercles)
  sharePremiumCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 24,
    marginTop: 20,
    overflow: 'hidden',
  },
  sharePremiumHeader: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  sharePremiumAccent: {
    width: 4,
  },
  sharePremiumHeaderContent: {
    flex: 1,
    padding: 20,
  },
  sharePremiumTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  sharePremiumSubtitle: {
    fontSize: 13,
    color: '#888',
    fontWeight: '500',
  },
  sharePremiumCircleSection: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
  },
  sharePremiumMainCircle: {
    alignItems: 'center',
    marginBottom: 28,
  },
  sharePremiumCircleRing: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 8,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  sharePremiumCircleProgress: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 8,
    transform: [{ rotate: '-45deg' }],
  },
  sharePremiumCircleInner: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  sharePremiumCircleValue: {
    fontSize: 52,
    fontWeight: '800',
    letterSpacing: -2,
  },
  sharePremiumCirclePercent: {
    fontSize: 24,
    fontWeight: '700',
    color: '#666',
    marginBottom: 8,
    marginLeft: 2,
  },
  sharePremiumCircleLabel: {
    fontSize: 12,
    color: '#888',
    fontWeight: '600',
    marginTop: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  sharePremiumSideCircles: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 40,
  },
  sharePremiumSideCircle: {
    alignItems: 'center',
  },
  sharePremiumSmallRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sharePremiumSmallValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
  },
  sharePremiumSmallLabel: {
    fontSize: 11,
    color: '#888',
    fontWeight: '600',
    marginTop: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sharePremiumStats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#333',
    marginHorizontal: 20,
    paddingVertical: 16,
  },
  sharePremiumStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  sharePremiumStatDivider: {
    width: 1,
    marginHorizontal: 12,
  },
  sharePremiumStatValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  sharePremiumStatLabel: {
    fontSize: 10,
    color: '#888',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sharePremiumMoodDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginBottom: 6,
  },
  sharePremiumFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 16,
    marginHorizontal: 20,
  },
  sharePremiumFooterLine: {
    flex: 1,
    height: 1,
  },
  sharePremiumFooterBrand: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
  },
  
  // Anciens styles (compatibilité)
  shareCardModern: {
    backgroundColor: '#fff',
    borderRadius: 24,
    marginTop: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  shareGradientHeader: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 28,
  },
  shareHeaderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  shareCategoryIconModern: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareCategoryIconTextModern: {
    fontSize: 24,
  },
  shareHeaderTopRight: {
    alignItems: 'flex-end',
  },
  shareDateText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: 'rgba(255,255,255,0.85)',
  },
  shareCardTitleModern: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  shareCardCategoryText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.75)',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  shareBodyWhite: {
    backgroundColor: '#fff',
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
  },
  shareMainStatContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  shareMainStatValue: {
    fontSize: 64,
    fontWeight: '900',
    letterSpacing: -2,
  },
  shareMainStatLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#999',
    letterSpacing: 1.5,
    marginTop: 4,
    marginBottom: 16,
  },
  shareProgressBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  shareProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  shareStatsGrid: {
    flexDirection: 'row',
    backgroundColor: '#f8f8f8',
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
  },
  shareStatBox: {
    flex: 1,
    alignItems: 'center',
  },
  shareStatBoxDivider: {
    width: 1,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 16,
  },
  shareStatIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  shareStatIcon: {
    fontSize: 20,
  },
  shareStatBoxValue: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  shareStatBoxLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#666',
  },
  shareDetailBox: {
    flexDirection: 'row',
    backgroundColor: '#f8f8f8',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  shareDetailItem: {
    flex: 1,
    alignItems: 'center',
  },
  shareDetailItemDivider: {
    width: 1,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 12,
  },
  shareDetailItemLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#999',
    marginBottom: 6,
  },
  shareDetailItemValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  shareFooterModern: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  shareFooterLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e0e0e0',
  },
  shareFooterBrand: {
    fontSize: 11,
    fontWeight: '700',
    color: '#999',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  
  // Habit toggle button (remplace checkbox)
  habitToggleBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  habitToggleBtnText: {
    fontSize: 20,
    fontWeight: '700',
  },
  
  // Share Modal styles (anciens - à supprimer si besoin)
  shareModalContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
  },
  shareModalBody: {
    padding: 20,
  },
  sharePreviewCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  sharePreviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  sharePreviewIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sharePreviewIconText: {
    fontSize: 20,
    fontWeight: '700',
  },
  sharePreviewTitle: {
    fontSize: 20,
    fontWeight: '700',
    flex: 1,
  },
  shareStatsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  shareStatItem: {
    alignItems: 'center',
  },
  shareStatValue: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  shareStatLabel: {
    fontSize: 11,
  },
  shareProgressSection: {
    marginBottom: 16,
  },
  shareProgressText: {
    fontSize: 13,
    marginBottom: 8,
    textAlign: 'center',
  },
  shareFooter: {
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 8,
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
  },
  shareBtnSecondary: {},
  shareBtnIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  shareBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
