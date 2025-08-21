import React, { act, useDebugValue, useEffect, useState } from 'react';

/**
 * Appointment Component - Timezone Independent
 * 
 * This component handles appointments with timezone-independent date and time handling.
 * Key features:
 * - Dates are handled using UTC to ensure consistency worldwide
 * - Times are handled as local times without timezone conversion
 * - When you set 10:00 AM in Pakistan, it shows as 10:00 AM in Texas
 * - No more date/time shifting between different timezones
 */
import {
  Text,
  View,
  StyleSheet,
  Image,
  TouchableOpacity,
  Pressable,
  TextInput,
  ScrollView,
  TouchableWithoutFeedback,
  ActivityIndicator,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Calendar } from 'react-native-big-calendar';
import { RNSVGImage } from 'react-native-svg';
import Navbar from '../component/Navbar';
import DateTimePicker from '@react-native-community/datetimepicker';
import CustomDropdown from '../component/CustomDropdown';
import Dropdown from '../component/Dropdown';
import {
  createAppointment,
  deleteAppointment,
  editAppointment,
  fetchAllBoards,
  fetchAllMembers,
  fetchAllSalesMembers,
  fetchAllVehicles,
  fetchBouncieToken,
  getAppointments,
  getAllVehicles,
  getAllInOneAppointmentFields,
  getAppointmentTypes
} from '../redux/main/mainThunk';
import Toast from 'react-native-toast-message';
import DatePicker from '../component/DatePicker';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import TicketDetails from './TicketDetails';
import MonthlyCalendar from '../component/MonthlyCalender';
import { useFocusEffect } from '@react-navigation/native';
import { height, width } from '../../utils';

// Utility function to get timezone-independent date string
const getTimezoneIndependentDate = (date) => {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Utility function to get timezone-independent time string
const getTimezoneIndependentTime = (date) => {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};

const darkTheme = {
  palette: {
    primary: {
      main: '#52B2BF',
      contrastText: '#000',
    },
    gray: {
      100: '#333',
      200: '#666',
      300: '#888',
      500: '#aaa',
      800: '#ccc',
    },
  },
};
const lightTheme = {
  palette: {
    primary: {
      main: '#52B2BF', // A bright blue for primary elements
      contrastText: '#fff', // White text for contrast
    },
    gray: {
      100: '#f2f2f2', // Lightest gray for backgrounds
      200: '#e6e6e6', // Slightly darker for cards or borders
      300: '#cccccc', // Neutral gray for dividers
      500: '#999999', // Medium gray for text or icons
      800: '#666666', // Darker gray for contrast
    },
  },
};

function Appointment({ navigation }) {
  const { darkMode, allMembers, userData } = useSelector(state => state.auth);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [eventModal, setShowEventModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState();
  const [appointmentModal, showAppointmentModal] = useState(false);
  const [showStartDatepicker, setStartShowDatePicker] = useState(false);
  const [endShowDatePicker, setEndShowDatePicker] = useState(false);
  const [time, setTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [date, setDate] = useState(new Date());
  const [salesPerson, setSalesperson] = useState([]);
  const [selectedBouncieItems, setSelectedBouncie] = useState([]);
  const [clientName, setClientName] = useState('');
  const [address, setAddress] = useState('');
  const [ticketNumber, setTickerNumber] = useState('');
  const [appointmentName, setAppointmentName] = useState('');
  const [appointmentDescription, setAppointmentDescription] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [bouncieVehicles, setBouncieVehicles] = useState('');
  const [events, setEvents] = useState([]);
  const [activeDateField, setActiveDateField] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTicketDetails, setShowTicketDetails] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState();
  const [calendarView, setCalendarView] = useState('month');
  const [selectedFields, setSelectedFields] = useState([]);
  const [items, setItems] = useState([]);
  const [appointmentTypes, setAppointmentTypes] = useState([]);
  const [selectedAppointmentType, setSelectedAppointmentType] = useState([])
  const [dates, setDates] = useState({
    date: null,
    time: null,
    end_time: null,
  });
  // Loading states
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const dateFields = [
    { key: 'time', placeholder: 'Select start time', mode: 'time' },
    { key: 'end_time', placeholder: 'Select end time', mode: 'time' },
  ];
  const dispatch = useDispatch();
  const getAllMembers = async () => {
    try {
      const result = await dispatch(fetchAllSalesMembers());

      console.log('All fetched members:', result?.payload);

      if (result?.payload?.data) {
        setItems(result.payload.data);
      }
    } catch (err) {
      console.log('Error fetching members:', err);
    }
  };
  const getAllBoards = async params => {
    try {
      await dispatch(fetchAllBoards(params)).unwrap();
    } catch (err) {
      console.log('errrrr', err);
    }
  };
  const getAllVehiclesAppointment = async () => {
    try {
      const res = await dispatch(getAllVehicles()).unwrap();
      if (res?.data) {
        // const result2 = await dispatch(
        //   fetchAllVehicles(res.access_token),
        // ).unwrap();
        setBouncieVehicles(res?.data);
        console.log('all vehicles', res?.data)
      } else {
        Toast.show({
          type: 'error',
          text1: 'Failed',
          text2: 'Failed to fetch vehicles',
        });
      }
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Failed to fetch vehicles',
      });
      console.log('errr', err);
    }
  };

  // Function to refresh all data
  const refreshAllData = async () => {
    try {
      setIsRefreshing(true);
      await Promise.all([
        getAllBoards(),
        getAllMembers(),
        getAllVehiclesAppointment(),
        getAllAppointmentFields(),
        getAllAppointments()
      ]);
    } catch (error) {
      console.log('Error refreshing data:', error);
    } finally {
      setIsRefreshing(false);
      setIsInitialLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    // Log current timezone information
    console.log('=== TIMEZONE DEBUG INFO ===');
    console.log('Current timezone:', Intl.DateTimeFormat().resolvedOptions().timeZone);
    console.log('Current date:', new Date().toString());
    console.log('Current date (ISO):', new Date().toISOString());
    console.log('Current date (local):', new Date().toLocaleString());
    console.log('Timezone-independent date:', getTimezoneIndependentDate(new Date()));
    
    refreshAllData();
  }, [userData, navigation]);
  
  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      if (!isInitialLoading) {
        refreshAllData();
      }
    }, [])
  );
  
  useEffect(() => {
    getAllAppointments();
  }, [selectedFields]);

  useEffect(() => {
    if (dates.date) {
      // Use timezone-independent date formatting
      const formatted = getTimezoneIndependentDate(dates.date);
      setAppointmentDate(formatted);
    }
  }, [dates.date]);

  const getAllAppointmentFields = async () => {
    try {
      const res = await dispatch(getAllInOneAppointmentFields()).unwrap();
      console.log('All-in-one appointment fields:', res);

      if (res?.selectedFields) {
        setSelectedFields(res.selectedFields);
      }
    } catch (err) {
      console.log('Error fetching appointment fields:', err);
    }
  };

  const toggleBouncieSelection = item => {
    setSelectedBouncie([item]);
  };

  const getAllAppointments = async () => {
    try {
      if (!isInitialLoading) {
        setIsLoading(true);
      }
      const res = await dispatch(getAppointments());
      console.log('all appointment', res);

      const updatedArray = res.payload.data.map(item => {
        const { time, end_time, date } = item;

        // Parse time
        const [startHours, startMinutes] = time.split(':').map(Number);
        const [endHours, endMinutes] = end_time.split(':').map(Number);

        console.log('=== TIME DEBUG ===');
        console.log('Original time from server:', time);
        console.log('Original end_time from server:', end_time);
        console.log('Parsed start hours/minutes:', startHours, startMinutes);
        console.log('Parsed end hours/minutes:', endHours, endMinutes);

        // Create dates using the exact time from server without timezone conversion
        // This ensures 10:00 AM stays 10:00 AM regardless of timezone
        const startDate = new Date();
        const endDate = new Date();
        
        // Set the date
        const [year, month, day] = date.split('-').map(Number);
        startDate.setFullYear(year, month - 1, day);
        endDate.setFullYear(year, month - 1, day);
        
        // Set the time (local time, no timezone conversion)
        startDate.setHours(startHours, startMinutes, 0, 0);
        endDate.setHours(endHours, endMinutes, 0, 0);

        console.log('Created startDate:', startDate.toString());
        console.log('Created endDate:', endDate.toString());
        console.log('Start time (local):', startDate.toLocaleTimeString());
        console.log('End time (local):', endDate.toLocaleTimeString());
        console.log('Expected time from server:', time);
        console.log('Expected end_time from server:', end_time);
        console.log('Time matches server?', startDate.toLocaleTimeString('en-US', {hour: '2-digit', minute: '2-digit', hour12: false}) === time);
        console.log('End time matches server?', endDate.toLocaleTimeString('en-US', {hour: '2-digit', minute: '2-digit', hour12: false}) === end_time);

        // ✅ Dynamic title from selectedFields
        const dynamicTitle = selectedFields
          .map(field => {
            const value = field.column_name === 'salesman' || field.column_name === 'bouncie_car' || field.column_name === 'appointment_type'
              ? item?.[field.column_name + '_name']
              : item?.[field.column_name];

            return value ? `${field.label}: ${value}` : null;
          })
          .filter(Boolean)
          .join('\n'); 

        return {
          ...item,
          title: dynamicTitle || 'No Title',
          start: startDate,
          end: endDate,
          color: item.color || '#000000'
        };
      });

      setEvents(updatedArray);
    } catch (err) {
      console.log(err);
    } finally {
      if (!isInitialLoading) {
        setIsLoading(false);
      }
    }
  };

  const lightModeStyles = {
    backgroundColor: '#fff',
    textColor: '#666666',
  };
  const handleCellPress = val => {
    const date = new Date(val);
    // Use timezone-independent date formatting
    const formattedDate = getTimezoneIndependentDate(date);
    console.log(formattedDate);
    setAppointmentDate(formattedDate);
    showAppointmentModal(true);
  };
  const onEventPress = val => {
    setSelectedEvent(val);
    setShowEventModal(true);
  };

  const goToPreviousMonth = () => {
    const previousMonth = new Date(currentDate);
    previousMonth.setMonth(currentDate.getMonth() - 1);
    setCurrentDate(previousMonth);
  };

  const goToNextMonth = () => {
    const nextMonth = new Date(currentDate);
    nextMonth.setMonth(currentDate.getMonth() + 1);
    setCurrentDate(nextMonth);
  };
  const activateDatePicker = field => {
    setActiveDateField(field);
    setShowDatePicker(true);
  };

  const handleDateChange = range => {
    setCurrentDate(range);
  };

  const handleDayPress = date => {
    setCurrentDate(date);
    setCalendarView('3days'); // Switch to 3-day view when a day is selected
  };

  const switchToMonthView = () => {
    setCalendarView('month');
  };

  const darkModeStyles = {
    backgroundColor: '#181D33',
    textColor: '#fff',
  };
  const onChangeStart = (event, selectedDate) => {
    setStartShowDatePicker(false);
    setDate(selectedDate);
    if (selectedDate) {
      const hours = String(selectedDate.getHours()).padStart(2, '0');
      const minutes = String(selectedDate.getMinutes()).padStart(2, '0');
      const timeString = `${hours}:${minutes}`;
      setTime(timeString);
    }
  };
  const onChangeEnd = (event, selectedDate) => {
    setEndShowDatePicker(false);
    setDate(selectedDate);
    if (selectedDate) {
      const hours = String(selectedDate.getHours()).padStart(2, '0');
      const minutes = String(selectedDate.getMinutes()).padStart(2, '0');
      const timeString = `${hours}:${minutes}`;
      setEndTime(timeString);
    }
  };
  const onEditPress = () => {
    setAppointmentName(selectedEvent.name);
    setAppointmentDescription(selectedEvent.description);
    setAppointmentDate(selectedEvent.date);
    setTickerNumber(selectedEvent.ticketNumber);
    setDates(prevDates => ({
      ...prevDates,
      ['date']: selectedEvent.date ? new Date(selectedEvent.date) : null,
      ['time']: new Date(`1970-01-01T${selectedEvent.time}:00`),
      ['end_time']: new Date(`1970-01-01T${selectedEvent.end_time}:00`),
    }));
    setSalesperson(allMembers.filter(member => member.id == selectedEvent.salesman));
    setSelectedBouncie(bouncieVehicles.filter(veh => veh.nick_name == selectedEvent.bouncie_car_name));
    setClientName(selectedEvent.client);
    setAddress(selectedEvent.address);
    showAppointmentModal(true);
    setShowEventModal(false);
  };
  const onSubmit = async () => {
    try {
      if (
        !appointmentDate ||
        !salesPerson.length ||
        !selectedAppointmentType.length ||
        !dates['time'] ||
        !dates['end_time']
      ) {
        return Toast.show({
          type: 'error',
          text1: 'Missing Fields',
          text2: 'Please fill in all required fields.',
        });
      }

      setIsSubmitting(true);

      const startTime = dates['time']?.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      });
      const endTime = dates['end_time']?.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      });

      console.log('=== SUBMISSION TIME DEBUG ===');
      console.log('Original dates.time:', dates['time']);
      console.log('Original dates.end_time:', dates['end_time']);
      console.log('Formatted start_time:', startTime);
      console.log('Formatted end_time:', endTime);

      const data = {
        id: selectedEvent?.id,
        date: appointmentDate,
        start_time: startTime,
        end_time: endTime,
        salesman: salesPerson[0]?.id || '',
        ticketNumber,
        bouncie_car: selectedBouncieItems[0]?.id || '',
        appointment_type: selectedAppointmentType[0]?.id || '',
        duration: 60,
        // Remove timezone to make it timezone-independent
      };

      console.log('submit data', data);

      const res = selectedEvent
        ? await dispatch(editAppointment(data)).unwrap()
        : await dispatch(createAppointment(data)).unwrap();

      console.log('submit data res', res);

      await Toast.show({
        type: 'success',
        text1: 'Success',
        text2: res?.message || 'Successfully created appointment',
      });

      getAllAppointments(); 
      handleAppointModalClose(); 
    } catch (err) {
      console.log('Submit Error:', err);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: err?.message || 'Failed to create appointment',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAppointModalClose = () => {
    setAppointmentName('');
    setAppointmentDescription('');
    setAppointmentDate('');
    setTickerNumber('');
    setDates(prevDates => ({
      ...prevDates,
      ['time']: null,
      ['end_time']: null,
    }));

    setSalesperson([]);
    setSelectedBouncie([]);
    setClientName('');
    setAddress('');
    setSelectedEvent('');
    showAppointmentModal(false);
  };
  const onDltAppointment = async () => {
    console.log('selectedEvent', selectedEvent.id);
    try {
      setIsDeleting(true);
      const res = await dispatch(deleteAppointment(selectedEvent.id)).unwrap();
      console.log(res);
      await Toast.show({
        type: 'success',
        text1: 'Success',
        text2: res?.message ? res.message : 'Successfully deleted appointment',
      });
      getAllAppointments();
      setShowEventModal(false);
    } catch (err) {
      console.log(err);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Failed to delete appointment',
      });
      setShowEventModal(false);
    } finally {
      setIsDeleting(false);
    }
    setSelectedEvent('');
  };

  const toggleSelection = item => {
    // for multiple
    // setSalesperson(prevSelected => {
    //   if (prevSelected.includes(item)) {
    //     return prevSelected.filter(i => i !== item);
    //   } else {
    //     return [...prevSelected, item];
    //   }
    // });

    // for single
    setSalesperson([item]);
  };



  useEffect(() => {
    const fetchTypes = async () => {
      try {
        const res = await dispatch(getAppointmentTypes());
        if (res?.payload?.data) {
          const formattedTypes = res.payload.data.map(item => ({
            ...item,
            label: item.name,
          }));
          setAppointmentTypes(formattedTypes);
        }
      } catch (error) {
        console.log('Failed to fetch appointment types:', error);
      }
    };

    fetchTypes();
  }, []);


  const currentStyles = darkMode ? darkModeStyles : lightModeStyles;
  const calenderStyle = darkMode ? darkTheme : lightTheme;
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: currentStyles.backgroundColor },
      ]}>
      <Navbar title="Appointments" />
      
      {/* Initial loading overlay */}
      {isInitialLoading && (
        <View style={styles.fullScreenLoader}>
          <ActivityIndicator size="large" color="#fff" />
        </View>
      )}
      
      {/* Loading overlay for data refresh */}
      {isRefreshing && !isInitialLoading && (
        <View style={styles.fullScreenLoader}>
          <ActivityIndicator size="large" color="#fff" />
        </View>
      )}
      
      <KeyboardAwareScrollView>
        {/* {calendarView === 'month' ? ( */}
        <MonthlyCalendar
          currentDate={currentDate}
          setCurrentDate={setCurrentDate}
          events={events}
          darkMode={darkMode}
          onDayPress={handleDayPress}
        />
        {/* ) : ( */}
        <>
          <View
            style={[
              styles.header,
              { backgroundColor: currentStyles.backgroundColor },
            ]}>
            <TouchableOpacity
              onPress={goToPreviousMonth}
              style={styles.iconButton}>
              <Text style={[styles.iconText, { color: currentStyles.textColor }]}>
                ◀
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={switchToMonthView}>
              <Text
                style={[styles.headerText, { color: currentStyles.textColor }]}>
                {currentDate.toLocaleString('default', { month: 'long' })}{' '}
                {currentDate.getFullYear()}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={goToNextMonth} style={styles.iconButton}>
              <Text style={[styles.iconText, { color: currentStyles.textColor }]}>
                ▶
              </Text>
            </TouchableOpacity>
          </View>

          {isLoading && !isInitialLoading ? (
            null
          ) : (
            <Calendar
              events={events}
              height={600}
              theme={calenderStyle}
              date={currentDate}
              onPressCell={handleCellPress}
              mode="3days"
              onSwipeEnd={handleDateChange}
              onPressEvent={onEventPress}
              eventCellTextColor="#fff"
              eventCellStyle={(event) => {
                console.log('Rendering event color:', event.color);
                return {
                  backgroundColor: event.color || '#3174AD',
                  borderRadius: 6,
                };
              }}
            />
          )}
        </>
        {/* )} */}
      </KeyboardAwareScrollView>

      {appointmentModal && (
        <View style={styles.eventRoot}>
          <TouchableWithoutFeedback onPress={handleAppointModalClose}>
            <View style={styles.background} />
          </TouchableWithoutFeedback>
          <View style={styles.appointmentContainer}>
            <KeyboardAwareScrollView
              contentContainerStyle={{ gap: 15 }}
              showsVerticalScrollIndicator={false}>
              <View style={{ gap: 5 }}>
                <Text style={styles.label}>Ticket Number:</Text>
                <TextInput
                  placeholder="Enter ticket number"
                  placeholderTextColor={'#fff'}
                  style={styles.input}
                  value={ticketNumber}
                  onChangeText={setTickerNumber}
                />
              </View>
              {/* Date Field */}
              <View style={{ gap: 5 }}>
                <Text style={styles.label}>Date:</Text>
                <TouchableOpacity
                  style={styles.input}
                  onPress={() => {
                    setActiveDateField('date');
                    setShowDatePicker(true);
                  }}>
                  <TextInput
                    value={appointmentDate}
                    placeholder="Select date"
                    placeholderTextColor={'#fff'}
                    editable={false}
                    pointerEvents="none"
                    style={{ padding: 0, color: '#fff' }}
                  />
                </TouchableOpacity>
              </View>
              <View style={{ gap: 5 }}>
                <Text style={styles.label}>Start Time:</Text>
                <TouchableOpacity
                  style={styles.input}
                  onPress={() => activateDatePicker('time')}>
                  <TextInput
                    value={dates['time']?.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      hourCycle: 'h23',
                    })}
                    placeholder={dateFields[0].placeholder}
                    placeholderTextColor={'#fff'}
                    editable={false}
                    pointerEvents="none"
                    style={{ padding: 0, color: '#fff' }}
                  />
                </TouchableOpacity>
              </View>
              <View style={{ gap: 5 }}>
                <Text style={styles.label}>End Time:</Text>
                <TouchableOpacity
                  style={styles.input}
                  onPress={() => activateDatePicker('end_time')}>
                  <TextInput
                    value={dates['end_time']?.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      hourCycle: 'h23',
                    })}
                    placeholder={dateFields[1].placeholder}
                    placeholderTextColor={'#fff'}
                    editable={false}
                    pointerEvents="none"
                    style={{ padding: 0, color: '#fff' }}
                  />
                </TouchableOpacity>
              </View>
              <View style={{ gap: 5 }}>
                <Text style={styles.label}>Sales person</Text>

                <Dropdown
                  padding={7}
                  data={items}
                  selectedItems={salesPerson}
                  toggleSelection={toggleSelection}
                  primaryColor={'#52B2BF'}
                  placeholder={'Select salesperson'}
                  textColor={'#fff'}
                  title={'name'}
                />
              </View>
              <View style={{ gap: 5 }}>
                <Text style={styles.label}>Bouncie Vehicle</Text>

                <Dropdown
                  padding={7}
                  data={bouncieVehicles}
                  selectedItems={selectedBouncieItems}
                  toggleSelection={toggleBouncieSelection}
                  primaryColor={'#52B2BF'}
                  title={'nick_name'}
                  placeholder={'Select Bouncie vehicle'}
                  textColor={'#fff'}
                />
              </View>
              <View style={{ gap: 5 }}>
                <Text style={styles.label}>Appointment Type</Text>
                <Dropdown
                  padding={7}
                  data={appointmentTypes}
                  selectedItems={selectedAppointmentType}
                  toggleSelection={elem => setSelectedAppointmentType([elem])}
                  primaryColor={'#52B2BF'}
                  title={'name'}
                  placeholder={'Select appointment type'}
                  textColor={'#fff'}
                />
              </View>
            </KeyboardAwareScrollView>
            <TouchableOpacity style={styles.eventBtn} onPress={onSubmit} disabled={isSubmitting}>
              {isSubmitting ? (
                <View style={styles.buttonLoadingContainer}>
                  <ActivityIndicator size="small" color="#000" />
                  <Text style={{ color: '#000', marginLeft: 8 }}>
                    {selectedEvent ? 'Updating...' : 'Creating...'}
                  </Text>
                </View>
              ) : (
                <Text style={{ color: '#000' }}>
                  {selectedEvent ? 'Update' : 'Submit'}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* DatePicker for date and time fields */}
          {/* {showDatePicker && (
            <DatePicker
              dates={dates}
              mode={activeDateField === 'date' ? 'date' : dateFields?.find(elem => elem.key === activeDateField)?.mode}
              activeDateField={activeDateField}
              setShowDatePicker={setShowDatePicker}
              setDates={setDates}
            />
          )} */}
          {/* Native pickers for time fields (if still needed) */}
          {showStartDatepicker && (
            <View style={{ zIndex: 9999, position: 'absolute' }}>
              <DateTimePicker
                value={date}
                mode="time"
                is24Hour={true}
                onChange={onChangeStart}
              />
            </View>
          )}

          {endShowDatePicker && (
            <View style={{ zIndex: 9999, position: 'absolute' }}>
              <DateTimePicker
                testID="dateTimePicker"
                value={date}
                mode="time"
                is24Hour={true}
                onChange={onChangeEnd}
              />
            </View>
          )}
          <Toast />
        </View>
      )}

      {eventModal && (
        <Pressable
          style={styles.eventRoot}
          onPress={() => {
            setShowEventModal(false);
            setSelectedEvent('');
          }}>
          <Pressable style={styles.eventContainer}>
            {selectedFields.map((field, index) => (
              selectedEvent?.[field?.column_name] && <Text style={{ color: '#fff', fontSize: 14 }} key={index}>{field.label}
                : {(field?.column_name == 'salesman' || field.column_name === 'bouncie_car' || field.column_name === 'appointment_type') ? selectedEvent?.[field?.column_name + '_name'] : selectedEvent?.[field?.column_name]}</Text>
            ))}
            <View style={styles.eventBtnContainer}>
              <TouchableOpacity style={styles.eventBtn} onPress={onEditPress}>
                <Text style={{ color: '#000' }}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.eventBtn}
                onPress={() => {
                  navigation.navigate('TicketDetails', {
                    isDarkMode: darkMode,
                    selectedTicket: selectedEvent.board_ticket,
                  });
                  console.log(selectedEvent);
                }}>
                <Text style={{ color: '#000' }}>View Ticket</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.eventBtn}
                onPress={() => {
                  console.log('selectedEvent:', selectedEvent);
                  onDltAppointment();
                }}
                disabled={isDeleting}>
                {isDeleting ? (
                  <View style={styles.buttonLoadingContainer}>
                    <ActivityIndicator size="small" color="#000" />
                    <Text style={{ color: '#000', marginLeft: 8 }}>
                      Deleting...
                    </Text>
                  </View>
                ) : (
                  <Text style={{ color: '#000' }}>Delete</Text>
                )}
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      )}
      <Toast />
      {showDatePicker && (
        <DatePicker
          dates={dates}
          mode={dateFields?.find(elem => elem.key === activeDateField)?.mode}
          activeDateField={activeDateField}
          setShowDatePicker={setShowDatePicker}
          setDates={setDates}
        />
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  label: {
    color: '#fff',
  },
  eventRoot: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eventContainer: {
    // height: height * 0.2,
    height: 'auto',
    width: width * 0.8,
    backgroundColor: '#52B2BF',
    borderColor: '#000',
    borderRadius: 20,
    padding: width * 0.04,
    paddingTop: '8%',
    gap: 10,
  },
  appointmentContainer: {
    maxHeight: '60%',
    width: width * 0.8,
    backgroundColor: '#52B2BF',
    borderColor: '#000',
    borderRadius: 10,
    padding: width * 0.04,
    paddingTop: '8%',
    gap: 10,
  },
  eventText: { color: '#fff', fontSize: 14 },
  eventBtnContainer: {
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    flexDirection: 'row',
    gap: 15,
  },
  eventBtn: {
    backgroundColor: '#fff',
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  header: {
    padding: 5,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headerText: {
    fontSize: 18,
    color: '#ffffff',
    fontWeight: 'bold',
  },
  iconButton: {
    padding: 10,
  },
  iconText: {
    fontSize: 18,
    color: '#ffffff',
  },
  image: {
    marginTop: 15,
    width: 80,
    height: 80,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 10,
    color: '#FFF',
  },
  input: {
    borderWidth: 1,
    borderColor: '#fff',
    padding: 2,
    height: 30,
    justifyContent: 'center',
    borderRadius: 5,
    paddingHorizontal: 10,
    color: '#fff',
  },
  DateTimePicker: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    color: '#fff',
    borderColor: '#ccc',
    borderRadius: 6,
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 1000,
  },
  loadingContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  buttonLoadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialLoadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 1000,
  },
  initialLoadingContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  initialLoadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  initialLoadingSubText: {
    marginTop: 5,
    fontSize: 14,
  },
  calendarLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#52B2BF',
    borderRadius: 10,
    padding: 20,
  },
  calendarLoadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  fullScreenLoader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
});
export default Appointment;
