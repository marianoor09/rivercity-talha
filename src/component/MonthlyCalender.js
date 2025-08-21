import React, {useState, useEffect} from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';

const MonthlyCalendar = ({
  currentDate,
  setCurrentDate,
  events,
  darkMode,
  onDayPress,
}) => {
  const [calendarDays, setCalendarDays] = useState([]);

  // Generate days for the calendar grid
  useEffect(() => {
    const days = generateCalendarDays(currentDate);
    setCalendarDays(days);
  }, [currentDate]);

  // Generate the days for the month view including previous/next month padding days
  const generateCalendarDays = date => {
    const year = date.getFullYear();
    const month = date.getMonth();

    // First day of the month
    const firstDay = new Date(year, month, 1);
    // Last day of the month
    const lastDay = new Date(year, month + 1, 0);

    // Get the day of the week for the first day (0 = Sunday, 6 = Saturday)
    const firstDayOfWeek = firstDay.getDay();

    // Array to hold all calendar days
    const days = [];

    // Add days from previous month to fill the first row
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const prevMonth = month === 0 ? 11 : month - 1;
      const prevMonthYear = month === 0 ? year - 1 : year;
      days.push({
        date: new Date(prevMonthYear, prevMonth, prevMonthLastDay - i),
        isCurrentMonth: false,
      });
    }

    // Add days from current month
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push({
        date: new Date(year, month, i),
        isCurrentMonth: true,
        isToday: isToday(new Date(year, month, i)),
      });
    }

    // Calculate how many days we need from the next month to complete the grid
    const totalDaysNeeded = 42; // 6 rows × 7 days
    const remainingDays = totalDaysNeeded - days.length;

    // Add days from next month
    const nextMonth = month === 11 ? 0 : month + 1;
    const nextMonthYear = month === 11 ? year + 1 : year;

    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        date: new Date(nextMonthYear, nextMonth, i),
        isCurrentMonth: false,
      });
    }

    return days;
  };

  // Check if a date is today
  const isToday = date => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  // Check if there are events on a specific day
  const hasEvents = date => {
    return events.some(event => {
      const eventDate = new Date(event.start);
      return (
        eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear()
      );
    });
  };

  // Get the month name and year
  const monthYearString = currentDate.toLocaleString('default', {
    month: 'long',
    year: 'numeric',
  });

  // Go to previous month
  const goToPreviousMonth = () => {
    const previousMonth = new Date(currentDate);
    previousMonth.setMonth(currentDate.getMonth() - 1);
    setCurrentDate(previousMonth);
  };

  // Go to next month
  const goToNextMonth = () => {
    const nextMonth = new Date(currentDate);
    nextMonth.setMonth(currentDate.getMonth() + 1);
    setCurrentDate(nextMonth);
  };

  // Set today's date
  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Style variables based on dark mode
  const currentStyles = darkMode
    ? {backgroundColor: '#181D33', textColor: '#fff', highlightColor: '#52B2BF'}
    : {
        backgroundColor: '#fff',
        textColor: '#666666',
        highlightColor: '#52B2BF',
      };

  return (
    <View
      style={[
        styles.container,
        {backgroundColor: currentStyles.backgroundColor},
      ]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={goToPreviousMonth} style={styles.iconButton}>
          <Text style={[styles.iconText, {color: currentStyles.textColor}]}>
            ◀
          </Text>
        </TouchableOpacity>
        <Text style={[styles.headerText, {color: currentStyles.textColor}]}>
          {monthYearString}
        </Text>
        <TouchableOpacity onPress={goToNextMonth} style={styles.iconButton}>
          <Text style={[styles.iconText, {color: currentStyles.textColor}]}>
            ▶
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.weekdaysContainer}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
          <Text
            key={index}
            style={[styles.weekdayText, {color: currentStyles.textColor}]}>
            {day}
          </Text>
        ))}
      </View>

      <View style={styles.daysContainer}>
        {calendarDays.map((day, index) => {
          const isSelected =
            currentDate.getDate() === day.date.getDate() &&
            currentDate.getMonth() === day.date.getMonth() &&
            currentDate.getFullYear() === day.date.getFullYear();
          // const hasEventsOnDay = hasEvents(day.date);

          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.dayButton,
                day.isToday && styles.today,
                isSelected && {backgroundColor: currentStyles.highlightColor},
              ]}
              onPress={() => onDayPress(day.date)}>
              <Text
                style={[
                  styles.dayText,
                  !day.isCurrentMonth && styles.notCurrentMonth,
                  isSelected && styles.selectedDayText,
                  {
                    color: day.isCurrentMonth
                      ? currentStyles.textColor
                      : '#888',
                  },
                ]}>
                {day.date.getDate()}
              </Text>
              {/* {hasEventsOnDay && (
                <View
                  style={[
                    styles.eventDot,
                    {backgroundColor: currentStyles.highlightColor},
                  ]}
                />
              )} */}
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        style={[
          styles.todayButton,
          {backgroundColor: currentStyles.highlightColor},
        ]}
        onPress={goToToday}>
        <Text style={styles.todayButtonText}>Today</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  iconButton: {
    padding: 10,
  },
  iconText: {
    fontSize: 16,
  },
  weekdaysContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  weekdayText: {
    width: 36,
    textAlign: 'center',
    fontWeight: '600',
  },
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  dayButton: {
    width: '14.28%',
    // aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  dayText: {
    textAlign: 'center',
    fontSize: 14,
    marginVertical: 5,
  },
  notCurrentMonth: {
    opacity: 0.3,
  },
  today: {
    borderWidth: 1,
    borderColor: '#52B2BF',
  },
  selectedDayText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  eventDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 2,
  },
  todayButton: {
    marginTop: 10,
    padding: 10,
    alignSelf: 'center',
    borderRadius: 20,
  },
  todayButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default MonthlyCalendar;
