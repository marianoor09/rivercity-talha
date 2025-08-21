import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Text,
  View,
  StyleSheet,
  Image,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  Modal,
  Animated,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import Navbar from '../component/Navbar';
import { useDispatch, useSelector } from 'react-redux';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { DatePickerModal, ro } from 'react-native-paper-dates';
import closeIcon from '../assets/cancel.png';
import editIcon from '../assets/editing.png';
import { DefaultTheme, Provider as PaperProvider } from 'react-native-paper';
import checkIcon from '../assets/check.png';
import {
  createNewBoard,
  fetchAllBoards,
  fetchAllColumns,
  fetchAllMembers,
  updateBoardTicket,
} from '../redux/main/mainThunk';
import { height, width } from '../../utils';
import MultiSelectDropdown from '../component/MultiSelectDropdown';
import Toast from 'react-native-toast-message';
import { resetBoardDetails } from '../redux/main/mainSlice';
import ColorPicker from 'react-native-wheel-color-picker';

const Boards = ({ navigation }) => {
  const [name, setName] = useState('');
  const [range, setRange] = React.useState({
    startDate: undefined,
    endDate: undefined,
  });

  const [description, setDescription] = useState('');
  const [members, setMembers] = useState([]);
  const [columns, setColumns] = useState([]);
  const [showDate, setShowDate] = useState(false);
  const { boards, loading } = useSelector(state => state.auth);
  const [boardEdit, setBoardEdit] = useState(false);
  const [formattedDate, setFormattedDate] = useState('');
  const { darkMode, userData, allMembers } = useSelector(state => state.auth);
  const [filteredBoards, setFilteredBoards] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [selectedBoardToEdit, setSelectedBoardToEdit] = useState('');
  const popupSlide = useRef(new Animated.Value(0)).current;
  const [selectedColor, setSelectedColor] = useState();
  const columnss = [
    { value: 'DONE', label: 'DONE' },
    { value: 'READY FOR REVIEW REQUEST', label: 'READY FOR REVIEW REQUEST' },
    { value: 'PENDING REQUEST', label: 'PENDING REQUEST' },
    { value: 'READY FOR INVOICING', label: 'READY FOR INVOICING' },
  ];

  const onChangeDate = date => {
    console.log(date);
    if (!date.startDate || !date.endDate) {
      setShowDate(false);
      setFormattedDate('');
      getAllBoards({ archive: 0 });

      return;
    } else {
      setShowDate(false);
      const startYear = date.startDate.getFullYear();
      const startMonth = String(date.startDate.getMonth() + 1).padStart(2, '0'); // Months are 0-based
      const startDay = String(date.startDate.getDate()).padStart(2, '0');
      const endYear = date.endDate.getFullYear();
      const endMonth = String(date.endDate.getMonth() + 1).padStart(2, '0'); // Months are 0-based
      const endDay = String(date.endDate.getDate()).padStart(2, '0');

      const startDate = `${startYear}-${startMonth}-${startDay}`;
      const endDate = `${endYear}-${endMonth}-${endDay}`;
      const params = {
        from_date: startDate,
        to_date: endDate,
        archive: 0,
      };
      getAllBoards(params);
      setFormattedDate(
        `${date.startDate.toLocaleDateString(
          'en-US',
        )}-${date.endDate.toLocaleDateString('en-US')}`,
      );
    }

    // Format the date to 'YYYY-MM-DD'
  };

  const dispatch = useDispatch();
  useEffect(() => {
    setFilteredBoards(boards);
  }, [boards]);
  useEffect(() => {
    const unsubscribe = navigation.addListener('tabPress', () => {
      getAllBoards({ archive: 0 });
    });

    return unsubscribe;
  }, []);
  const getAllBoards = async params => {
    try {
      await dispatch(fetchAllBoards(params)).unwrap();
    } catch (err) {
      console.log('errrrr', err);
    }
  };

  const getColumns = async () => {
    try {
      const result = await dispatch(fetchAllColumns());
    } catch (err) {
      console.log(err);
    }
  };
  const closePopup = () => {
    Animated.timing(popupSlide, {
      toValue: 300,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setShowPopup(false));
  };
  const getAllMembers = async () => {
    try {
      const result = await dispatch(fetchAllMembers());
    } catch (err) {
      console.log(err);
    }
  };
  useEffect(() => {
    getAllMembers();
    getAllBoards({ archive: 0 });
    // getColumns();
  }, [userData]);

  const handleSelectMembers = selectedItem => {
    setMembers(selectedItem.map(elem => elem.id));
  };
  const handleSelectColumns = selectedItem => {
    setColumns(selectedItem.map(elem => elem.label));
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [isListVisible, setIsListVisible] = useState(false);

  const data = [
    { label: 'Apple', value: 1 },
    { label: 'Banana', value: 2 },
    { label: 'Orange', value: 3 },
  ];

  const filteredData = data.filter(item =>
    item.label.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const toggleListVisibility = () => {
    setIsListVisible(!isListVisible);
  };

  const handleRiver = async elem => {
    await dispatch(resetBoardDetails());

    navigation.navigate('BoardDetails', { board: elem });
  };

  const lightModeStyles = {
    backgroundColor: '#fff',
    textColor: '#000',
  };

  const darkModeStyles = {
    backgroundColor: '#181D33',
    textColor: '#fff',
  };
  const createBoard = async () => {
    const data = { name, description, columns, members };
    console.log(data);
    try {
      const result = await dispatch(createNewBoard(data)).unwrap();
      Toast.show({
        type: 'success',
        text1: 'Board Created',
        text2: 'board created successfully',
      });
      console.log(result);
      setShowPopup(false);
      await getAllBoards({ archive: 0 });
    } catch (err) {
      setShowPopup(false);

      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: err?.message,
      });

      console.log('Error creating board', err);
    }
  };
  function handleSearch(searchTerm) {
    // Filter tickets in the column based on searchTerm
    const filteredResults = boards?.filter(board => {
      return board.name.toLowerCase().includes(searchTerm.toLowerCase());
    });
    setFilteredBoards(filteredResults);
  }
  const handleEditIcon = elem => {
    setBoardEdit(true);
    setSelectedBoardToEdit(elem);
  };
  const editBoardName = async () => {
    try {
      const data = {
        name: selectedBoardToEdit.name,
        id: selectedBoardToEdit.id,
        color: selectedColor,
      };
      const res = await dispatch(updateBoardTicket(data)).unwrap();
      Toast.show({
        type: 'success',
        text1: 'Board Created',
        text2: res.message,
      });

      setBoardEdit(false);
      getAllBoards({ archive: 0 });
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Failed to edit name',
      });
    }
  };
  const currentStyles = darkMode ? darkModeStyles : lightModeStyles;

  return (
    <View
      style={[styles.root, { backgroundColor: currentStyles.backgroundColor }]}>
      <View
        style={[
          styles.header,
          { backgroundColor: currentStyles.backgroundColor },
        ]}>
        <Navbar title={'Boards'} />
        <View
          style={[
            styles.selectcontainer,
            { backgroundColor: currentStyles.backgroundColor },
          ]}>
          <SafeAreaView style={{ width: '50%' }}>
            <Text style={[styles.label, { color: currentStyles.textColor }]}>
              Filter by Date
            </Text>
            <TouchableOpacity
              style={styles.DateTimePicker}
              onPress={() => setShowDate(!showDate)}>
              <TextInput
                value={formattedDate}
                placeholder="Select Date"
                placeholderTextColor={currentStyles.textColor}
                editable={false}
                style={{ color: currentStyles.textColor, width: '90%' }}
              />
              <Image
                source={require('../assets/Calendar.png')}
                style={[
                  styles.contactimg,
                  {
                    tintColor: darkMode ? '#fff' : '#000',
                  },
                ]}
              />
            </TouchableOpacity>
          </SafeAreaView>
          <SafeAreaView style={{ width: '50%' }}>
            <Text style={[styles.label, { color: currentStyles.textColor }]}>
              Search by
            </Text>
            <View
              style={[
                styles.searchBox,
                { borderColor: darkMode ? '#fff' : 'grey', borderWidth: 0.5 },
              ]}>
              <Image
                source={require('../assets/search.png')}
                style={{
                  width: 18,
                  height: 18,
                  tintColor: currentStyles.textColor,
                }}
              />
              <TextInput
                style={[
                  styles.searchInput,
                  {
                    color: currentStyles.textColor,
                  },
                ]}
                placeholder="Search board name"
                numberOfLines={1}
                placeholderTextColor={currentStyles.textColor}
                // value={searchVal}
                onChangeText={val => handleSearch(val)}
              />
            </View>
          </SafeAreaView>
        </View>
        <Toast topOffset={50} />
      </View>
      <KeyboardAwareScrollView>
        {loading ? (
          <ActivityIndicator
            color={'#52B2BF'}
            size={20}
            style={{ marginTop: 20 }}
          />
        ) : (
          <>
            {filteredBoards?.length > 0 ? (
              filteredBoards?.map((elem, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleRiver(elem)}
                  style={[styles.buttons, { backgroundColor: elem?.color || '#720000' }]}>
                  <Text style={styles.buttonText}>{elem?.name}</Text>
                  <TouchableOpacity
                    style={{ paddingHorizontal: 10 }}
                    onPress={() => handleEditIcon(elem)}>
                    <Image
                      source={require('../assets/editing.png')}
                      style={{ width: 20, height: 20, tintColor: '#fff' }}
                    />
                  </TouchableOpacity>
                </TouchableOpacity>
              ))
            ) : (
              <Text style={{ margin: 20, color: currentStyles.textColor }}>
                No boards found
              </Text>
            )}
          </>
        )}

        {userData?.role_permissions?.some(
          (perm) => perm.toLowerCase() === 'Add/Archive Boards'.toLowerCase()
        ) && (
            <View
              style={{
                width: '90%',
                justifyContent: 'flex-end',
                flexDirection: 'row',
              }}>
              <TouchableOpacity
                style={styles.createBtn}
                onPress={() => setShowPopup(true)}>
                <Text style={{ color: '#fff', fontSize: 14 }}>
                  Create New Board
                </Text>
              </TouchableOpacity>
            </View>
          )}
      </KeyboardAwareScrollView>
      <Modal
        visible={showPopup}
        transparent={true}
        animationType="none"
        style={{}}
        onRequestClose={closePopup}>
        <Pressable
          activeOpacity={1}
          onPress={closePopup}
          style={styles.modalContainer}>
          <Animated.View
            style={[
              styles.modalContent,
              { backgroundColor: currentStyles.backgroundColor },
              // {transform: [{translateX: popupSlide}]},
            ]}>
            {/* Account section */}

            <Text
              style={[
                styles.profilePopupText,
                { color: currentStyles.textColor },
              ]}>
              Create a New Board
            </Text>
            <View style={{ gap: 10 }}>
              <View>
                <Text style={[styles.label, { color: currentStyles.textColor }]}>
                  Name
                </Text>
                <TextInput
                  style={[styles.input, { color: currentStyles.textColor }]}
                  placeholder="Enter your name"
                  placeholderTextColor={currentStyles.textColor}
                  value={name}
                  onChangeText={setName}
                />
              </View>
              <View>
                <Text style={[styles.label, { color: currentStyles.textColor }]}>
                  Description
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: currentStyles.textColor,
                      height: height * 0.08,
                      paddingVertical: width * 0.01,
                      textAlignVertical: 'top',
                    },
                  ]}
                  placeholder="Enter Description"
                  placeholderTextColor={currentStyles.textColor}
                  value={description}
                  multiline
                  onChangeText={setDescription}
                />
              </View>
              <View>
                <Text style={[styles.label, { color: currentStyles.textColor }]}>
                  Members
                </Text>
                <MultiSelectDropdown
                  darkMode={darkMode}
                  data={allMembers}
                  padding={5}
                  onSelect={handleSelectMembers}
                  fontSize={13}
                />
              </View>
              <View>
                <Text style={[styles.label, { color: currentStyles.textColor }]}>
                  Columns
                </Text>

                <MultiSelectDropdown
                  darkMode={darkMode}
                  data={columnss}
                  padding={5}
                  onSelect={handleSelectColumns}
                  fontSize={13}
                />
              </View>
              <View style={styles.modalBtnContainer}>
                <TouchableOpacity style={styles.modalBtn} onPress={createBoard}>
                  <Text style={{ color: '#fff', fontSize: 13 }}>Submit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalBtn}
                  onPress={() => setShowPopup(false)}>
                  <Text style={{ color: '#fff', fontSize: 13 }}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>
        </Pressable>
      </Modal>
      <Modal
        visible={boardEdit}
        transparent={true}
        animationType="none"
        style={{}}
        onRequestClose={() => setBoardEdit(false)}>
        <Pressable
          activeOpacity={1}
          onPress={() => setBoardEdit(false)}
          style={styles.modalContainer}>
          <Pressable
            style={[
              styles.modalContent,
              { backgroundColor: currentStyles.backgroundColor },
            ]}>
            <Text
              style={[
                styles.profilePopupText,
                { color: currentStyles.textColor },
              ]}>
              Edit Board Name
            </Text>
            <TextInput
              placeholder="Enter board name"
              value={selectedBoardToEdit.name}
              onChangeText={val => {
                setSelectedBoardToEdit(prev => {
                  return { ...prev, name: val };
                });
              }}
              placeholderTextColor={currentStyles.textColor}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 2,
                borderWidth: 1,
                borderRadius: 5,
                borderColor: currentStyles.textColor,
                color: currentStyles.textColor,
              }}
            />
            <View style={styles.ColorPicker}>
              <ColorPicker
                color={selectedColor}
                onColorChange={setSelectedColor}
                thumbSize={40}
                sliderSize={40}
                noSnap={true}
                row={false}
                wheelLodingIndicator={<ActivityIndicator size={40} />}
                sliderLodingIndicator={<ActivityIndicator size={20} />}
                useNativeDriver={false}
                useNativeLayout={false}
              />
            </View>
            <View
              style={{
                width: '100%',
                alignItems: 'flex-end',
              }}>
              <TouchableOpacity style={styles.editBtn} onPress={editBoardName}>
                <Text style={{ color: '#fff', fontSize: 14 }}>Edit</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
      <PaperProvider
        theme={{
          ...DefaultTheme,
          colors: {
            ...DefaultTheme.colors,
            primary: '#52B2BF',
            primaryContainer: '#52B2BF',
            surface: currentStyles.backgroundColor,
            onSurface: currentStyles.textColor,
            onSurfaceVariant: currentStyles.textColor,
          },
        }}>
        <DatePickerModal
          saveLabel={formattedDate ? 'Clear' : 'Ok'}
          animationType="fade"
          label="Select Range"
          closeIcon={closeIcon}
          calendarIcon={checkIcon}
          editIcon={editIcon}
          mode="range"
          visible={showDate}
          onDismiss={() => setShowDate(false)}
          startDate={range.startDate}
          endDate={range.endDate}
          onConfirm={onChangeDate}
          onChange={() => setFormattedDate('')}
        />
      </PaperProvider>
    </View>
  );
};
const styles = StyleSheet.create({
  root: { flex: 1 },
  ColorPicker: {
    height: 300,
    padding: 14,
    borderRadius: 6,
  },
  DateTimePicker: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    color: '#fff',
    borderColor: '#ccc',
    borderRadius: 5,
    justifyContent: 'space-between',
    paddingLeft: 5,
    height: 41,
    paddingRight: 10,
  },
  nav: {
    width: 30,
    height: 30,
  },
  item: {
    width: 25,
    height: 25,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    color: '#ffffff',
  },
  iconContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 60,
    gap: 5,
    marginRight: 30,
  },
  profile: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 30,
    width: 30,
    backgroundColor: '#181D33',
    borderRadius: 15,
  },
  profileText: {
    textAlign: 'center',
    color: '#ffffff',
  },
  header: {
    backgroundColor: '#181D33',
    zIndex: 1,
  },
  selectcontainer: {
    backgroundColor: '#181D33',
    paddingHorizontal: width * 0.02,
    flexDirection: 'row',
    gap: width * 0.01,
    paddingTop: height * 0.01,
    alignItems: 'center',
    width: width,
    justifyContent: 'space-between',
  },
  label: {
    color: '#fff',
    fontSize: 15,
    marginBottom: 5,
  },
  searchContainer: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 3,
    paddingLeft: 10,
    height: 45,
    borderRadius: 5,
    backgroundColor: '#181D33',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    color: '#fff',
    width: '50%',
    zIndex: 999,
  },
  searchIcon: {
    width: 20,
    height: 20,
    top: 3,
    marginRight: 10,
  },
  searchInput: {
    paddingVertical: 0,
    paddingHorizontal: 2,
    width: '100%',
    flexShrink: 1,
    height: '100%',
  },
  searchBox: {
    borderWidth: 1,
    borderColor: '#ccc',
    height: 41,
    borderRadius: 5,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  itemText: {
    fontSize: 16,
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    color: '#fff',
  },
  searchlist: {
    width: 170,
    zIndex: 999,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    marginTop: 5,
    backgroundColor: '#181D33',
    zIndex: -1,
  },
  arrowIcon: {
    width: 15,
    height: 15,
    marginRight: 9,
  },
  buttons: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 13,
    width: '95%',
    marginLeft: 'auto',
    marginRight: 'auto',
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    // zIndex: -2,
  },

  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
  contactimg: {
    width: 15,
    height: 18,
    marginRight: 5,
  },
  createBtn: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 40,
    padding: 16,
    marginVertical: 20,
    width: '50%',
    alignItems: 'center',
    backgroundColor: '#29314B',
  },
  modalBtnContainer: {
    justifyContent: 'space-around',
    alignItems: 'center',
    flexDirection: 'row',
    width: '100%',
    marginTop: 5,
  },
  modalBtn: {
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#29314B',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    width: width * 0.9,
    padding: width * 0.04,
    borderRadius: 10,
    // marginTop: 50,
    // marginRight: 20,
    borderWidth: 1,
    borderColor: '#fff',
  },
  NotificationmodalContent: {
    width: '90%',
    // padding: 20,
    backgroundColor: '#181D33',
    borderRadius: 10,
    marginTop: 50,
    marginRight: 20,
    borderWidth: 1,
    borderColor: '#fff',
  },

  profilePopupText: {
    color: '#fff',
    fontSize: 18,
    marginBottom: height * 0.01,
    textTransform: 'capitalize',
  },
  profilePopupP: {
    color: '#fff',
    fontSize: 14,
  },
  Notificationimg: {
    width: 41,
    height: 41,
  },
  NotificationPopupP: {
    color: '#fff',
    fontSize: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 4,
    paddingHorizontal: width * 0.02,
    color: '#fff',
    borderRadius: 6,
    fontWeight: '300',
    fontSize: 13,
  },
  editBtn: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 40,
    paddingHorizontal: 15,
    paddingVertical: 5,
    marginTop: 15,
    alignItems: 'center',
    backgroundColor: '#29314B',
  },
});
export default Boards;
