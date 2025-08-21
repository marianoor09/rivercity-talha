import {Platform, Pressable, StyleSheet, Text, View} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {useSelector} from 'react-redux';

const DatePicker = ({
  setShowDatePicker,
  dates,
  mode,
  activeDateField,
  setDates,
}) => {
  console.log(mode);
  const {darkMode} = useSelector(state => state.auth);
  const lightModeStyles = {
    backgroundColor: '#fff',
    textColor: '#000',
  };

  const darkModeStyles = {
    backgroundColor: '#181D33',
    textColor: '#fff',
  };
  const currentStyles = darkMode ? darkModeStyles : lightModeStyles;

  const handleDateChange = (event, selectedDate) => {
    Platform.OS === 'android' && setShowDatePicker(false);
    if (selectedDate && activeDateField) {
      setDates(prevDates => ({
        ...prevDates,
        [activeDateField]: selectedDate,
      }));
    }
  };
  const handleConfirm = () => {
    if (dates[activeDateField]) {
      setShowDatePicker(false);
    } else {
      setDates(prevDates => ({
        ...prevDates,
        [activeDateField]: new Date(),
      }));
      setShowDatePicker(false);
    }
  };
  return (
    <Pressable
      style={styles.datePickerRoot}
      onPress={() => setShowDatePicker(false)}>
      <Pressable
        style={{
          backgroundColor: currentStyles.backgroundColor,
          borderRadius: 10,
          // padding: 10,
        }}>
        <DateTimePicker
          testID="dateTimePicker"
          value={dates[activeDateField] || new Date()} // Use the active date field
          mode={mode}
          display={mode === 'date' ? 'inline' : 'spinner'}
          onTouchCancel={() => console.log('hello')}
          onChange={handleDateChange}
          is24Hour={true}
          themeVariant={darkMode ? 'dark' : 'light'}
        />
        {Platform.OS === 'ios' && (
          <Text
            style={[
              styles.dateConfirmBtn,
              {color: darkMode ? '#fff' : '#4285F4', fontWeight: '500'},
            ]}
            onPress={handleConfirm}>
            Ok
          </Text>
        )}
      </Pressable>
    </Pressable>
  );
};
export default DatePicker;
const styles = StyleSheet.create({
  datePickerRoot: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateConfirmBtn: {
    alignSelf: 'flex-end',
    width: 60,
    textAlign: 'center',
    fontSize: 20,
    paddingVertical: 10,
    marginTop: -20,
    color: '#181D33',
  },
});
