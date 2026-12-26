import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { DateKey } from '../types';
import {
  getMonthGrid,
  getTodayKey,
  MONTH_NAMES,
  parseDateKey,
  WEEKDAY_SHORT,
} from '../utils/date';

interface CalendarWidgetProps {
  selectedDate: DateKey;
  onSelectDate: (date: DateKey) => void;
  markedDates: Set<DateKey>;
}

export const CalendarWidget: React.FC<CalendarWidgetProps> = ({
  selectedDate,
  onSelectDate,
  markedDates,
}) => {
  const todayKey = getTodayKey();
  const initial = parseDateKey(selectedDate);
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());

  useEffect(() => {
    const parsed = parseDateKey(selectedDate);
    setViewYear(parsed.getFullYear());
    setViewMonth(parsed.getMonth());
  }, [selectedDate]);

  const cells = getMonthGrid(viewYear, viewMonth);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleGoToday = () => {
    const t = parseDateKey(todayKey);
    setViewYear(t.getFullYear());
    setViewMonth(t.getMonth());
    onSelectDate(todayKey);
  };

  const isViewingToday =
    selectedDate === todayKey &&
    viewYear === parseDateKey(todayKey).getFullYear() &&
    viewMonth === parseDateKey(todayKey).getMonth();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.monthInfo}>
          <Text style={styles.monthTitle}>
            {MONTH_NAMES[viewMonth]} <Text style={styles.yearText}>{viewYear}</Text>
          </Text>
        </View>

        <View style={styles.controls}>
          {!isViewingToday && (
            <TouchableOpacity onPress={handleGoToday} style={styles.todayBtn} activeOpacity={0.7}>
              <Text style={styles.todayText}>Hoje</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={handlePrevMonth} style={styles.navBtn} activeOpacity={0.7}>
            <Text style={styles.navText}>‹</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleNextMonth} style={styles.navBtn} activeOpacity={0.7}>
            <Text style={styles.navText}>›</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.weekRow}>
        {WEEKDAY_SHORT.map((label, idx) => (
          <View key={idx} style={styles.weekCell}>
            <Text style={styles.weekText}>{label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((dateKey, idx) => {
          if (!dateKey) {
            return <View key={`empty_${idx}`} style={styles.dayCell} />;
          }

          const dayNum = Number(dateKey.split('-')[2]);
          const isSelected = dateKey === selectedDate;
          const isToday = dateKey === todayKey;
          const hasActivity = markedDates.has(dateKey);

          return (
            <TouchableOpacity
              key={dateKey}
              style={styles.dayCell}
              onPress={() => onSelectDate(dateKey)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.dayPill,
                  isToday && !isSelected && styles.dayToday,
                  isSelected && styles.daySelected,
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    isToday && !isSelected && styles.dayTodayText,
                    isSelected && styles.daySelectedText,
                  ]}
                >
                  {dayNum}
                </Text>
              </View>
              <View
                style={[
                  styles.dot,
                  hasActivity
                    ? isSelected
                      ? styles.dotSelected
                      : styles.dotVisible
                    : styles.dotHidden,
                ]}
              />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderColor: colors.surfaceBorder,
    borderWidth: 1.5,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  monthInfo: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.2,
  },
  yearText: {
    fontWeight: '500',
    color: colors.textSecondary,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  todayBtn: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  todayText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.accent,
  },
  navBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    lineHeight: 18,
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  weekCell: {
    width: '14.285%',
    alignItems: 'center',
    paddingVertical: 2,
  },
  weekText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.285%',
    alignItems: 'center',
    paddingVertical: 2,
  },
  dayPill: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayToday: {
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
  daySelected: {
    backgroundColor: colors.primary,
  },
  dayText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  dayTodayText: {
    color: colors.accent,
    fontWeight: '800',
  },
  daySelectedText: {
    color: colors.background,
    fontWeight: '800',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 2,
  },
  dotVisible: {
    backgroundColor: colors.accent,
  },
  dotSelected: {
    backgroundColor: colors.text,
  },
  dotHidden: {
    backgroundColor: 'transparent',
  },
});
