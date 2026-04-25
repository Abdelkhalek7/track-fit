import React, { useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { AppText } from '../common/AppText';
import { Colors } from '../../constants/colors';
import { CalendarDayInfo } from '../../types/planner.types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DAY_WIDTH = 54;
const DAY_MARGIN = 4;

interface CalendarStripProps {
  selectedDate: string;
  dayInfos: CalendarDayInfo[];
  onSelectDate: (date: string) => void;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarStrip: React.FC<CalendarStripProps> = ({
  selectedDate,
  dayInfos,
  onSelectDate,
}) => {
  const scrollRef = useRef<ScrollView>(null);

  // Generate 21 days (-10 to +10)
  const dates = React.useMemo(() => {
    const result: { date: string; dayName: string; dayNum: number; monthName: string; isToday: boolean }[] = [];
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    for (let i = -10; i <= 10; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      result.push({
        date: dateStr,
        dayName: DAYS[d.getDay()],
        dayNum: d.getDate(),
        monthName: MONTHS[d.getMonth()],
        isToday: dateStr === todayStr,
      });
    }
    return result;
  }, []);

  useEffect(() => {
    // Scroll to selected date
    const idx = dates.findIndex((d) => d.date === selectedDate);
    if (idx >= 0 && scrollRef.current) {
      const offset = idx * (DAY_WIDTH + DAY_MARGIN * 2) - SCREEN_WIDTH / 2 + DAY_WIDTH / 2;
      scrollRef.current.scrollTo({ x: Math.max(0, offset), animated: true });
    }
  }, [selectedDate]);

  const getDayInfo = (date: string): CalendarDayInfo | undefined => {
    return dayInfos.find((d) => d.date === date);
  };

  return (
    <View style={styles.container}>
      {/* Month label */}
      <View style={styles.monthRow}>
        <AppText variant="label" color={Colors.textSecondary}>
          {(() => {
            const d = new Date(selectedDate + 'T00:00:00');
            return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
          })()}
        </AppText>
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {dates.map((item) => {
          const isSelected = item.date === selectedDate;
          const info = getDayInfo(item.date);

          return (
            <TouchableOpacity
              key={item.date}
              onPress={() => onSelectDate(item.date)}
              style={[
                styles.dayCell,
                isSelected && styles.dayCellSelected,
                item.isToday && !isSelected && styles.dayCellToday,
              ]}
              activeOpacity={0.7}
            >
              <AppText
                variant="caption"
                color={isSelected ? Colors.onPrimary : Colors.textMuted}
                style={styles.dayName}
              >
                {item.dayName}
              </AppText>
              <AppText
                variant="heading2"
                color={isSelected ? Colors.onPrimary : Colors.textPrimary}
                style={styles.dayNum}
              >
                {item.dayNum}
              </AppText>

              {/* Activity dots */}
              <View style={styles.dotRow}>
                {info?.hasWorkout && (
                  <View
                    style={[
                      styles.activityDot,
                      { backgroundColor: isSelected ? Colors.onPrimary : Colors.primary },
                    ]}
                  />
                )}
                {info?.hasNutrition && (
                  <View
                    style={[
                      styles.activityDot,
                      { backgroundColor: isSelected ? Colors.onPrimary : Colors.tertiary },
                    ]}
                  />
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  monthRow: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  scrollContent: {
    paddingHorizontal: 12,
  },
  dayCell: {
    width: DAY_WIDTH,
    height: 80,
    marginHorizontal: DAY_MARGIN,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  dayCellSelected: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  dayCellToday: {
    borderWidth: 1,
    borderColor: 'rgba(77, 142, 255, 0.3)',
  },
  dayName: {
    fontSize: 10,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  dayNum: {
    fontSize: 18,
    fontWeight: '700',
  },
  dotRow: {
    flexDirection: 'row',
    gap: 3,
    marginTop: 6,
    height: 6,
  },
  activityDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
});
