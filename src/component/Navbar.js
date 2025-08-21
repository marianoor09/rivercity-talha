import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  Modal,
  TouchableOpacity,
  StyleSheet,
  TouchableWithoutFeedback,
  Animated,
  Switch,
  Platform,
  TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { changeTheme, resetBoardDetails } from '../redux/main/mainSlice';
import { height, width } from '../../utils';
import { fetchAllBoards, fetchBoardDetails, switchRole, fetchUserDetails } from '../redux/main/mainThunk';
import axios from 'axios';
import { api } from '../api/ApiServer';
import Dropdownboardlist from './Dropdownboardlist';
import SwitchIcon from './SwitchIcon';

const Navbar = ({
  gobak,
  showBack,
  title,
  detail,
  hideLogo,
  showSettings,
  rowRepository,
  showSearch,
  handleOnChangeSearch,
  iconStyle = {
    width: 25,
    height: 25,
  },
  handleSetting,
  setBoardBackgroundColor,
}) => {
  const [showNotificationPopup, setShowNotificationPopup] = useState(false);
  const slideAnim = useRef(new Animated.Value(-300)).current;
  const [showProfilePopup, setShowProfilePopup] = useState(false);
  const slideAnimProfile = useRef(new Animated.Value(0)).current;
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const store = useStore();
  const fontSize = showBack ? (title?.length > 10 ? 15 : 18) : 18;
  const [showSearchInput, setShowSearchInput] = useState(false);
  const [searchAnim] = useState(new Animated.Value(width));
  const [searchVal, setSearchVal] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const { darkMode, userData, boards, boardDetails, currentRole } = useSelector(state => state.auth);
  const searchDebounceTimer = useRef(null); // <-- Add debounce timer ref
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedBoard, setSelectedBoard] = useState([]);

  console.log('Navbar boardDetails', boardDetails);
  const abortControllerRef = useRef(new AbortController());
  const toggleSwitch = async () => {
    const newMode = !darkMode;

    const theme = newMode ? 'dark' : 'light';
    try {
      dispatch(changeTheme(newMode));
      await AsyncStorage.setItem('theme', theme);
      console.log(`Theme saved to local storage: ${theme}`); // Log to console
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('theme');
        if (savedTheme === 'dark') {
          dispatch(changeTheme(true));
        } else {
          dispatch(changeTheme(false));
        }
        console.log(`Theme loaded from local storage: ${savedTheme}`); // Log to console
      } catch (error) {
        console.log(error);
      }
    };
    loadTheme();
  }, []);

  useEffect(()=>{
    console.log('userData testing', userData)
  },[userData])

  const lightModeStyles = {
    backgroundColor: '#fff',
    textColor: '#000',
    borderColor: '#ddd',
  };

  const darkModeStyles = {
    backgroundColor: '#181D33',
    textColor: '#fff',
    borderColor: '#333',
  };

  const currentStyles = darkMode ? darkModeStyles : lightModeStyles;
  const openModal = () => {
    setShowNotificationPopup(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300, // Duration of the animation
      useNativeDriver: true,
    }).start();
  };
  const handleSearchIcon = () => {
    setShowSearchInput(true);
    Animated.timing(searchAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };
  const handleCloseSearch = () => {
    Animated.timing(searchAnim, {
      toValue: width,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowSearchInput(false);
      setSearchVal('');
      setSearchResults([]);
    });
  };
  const handleSearchChange = (val) => {
    setSearchVal(val);
    if (searchDebounceTimer.current) {
      clearTimeout(searchDebounceTimer.current);
    }
    if (!val) {
      setSearchResults([]);
      return;
    }
    setLoading(true);
    searchDebounceTimer.current = setTimeout(async () => {
      try {
        const results = await api.masterSearch(store.getState, val);
        console.log(results);
        setSearchResults(results);
      } catch (err) {
        setSearchResults([]);
      }
      setLoading(false);
      if (handleOnChangeSearch) handleOnChangeSearch(val);
    }, 400); // 400ms debounce
  };
  const closeModal = () => {
    Animated.timing(slideAnim, {
      toValue: 300,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setShowNotificationPopup(false));
  };

  const openProfileModal = () => {
    setShowProfilePopup(true);
    Animated.timing(slideAnimProfile, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const closeProfileModal = () => {
    Animated.timing(slideAnimProfile, {
      toValue: 300,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setShowProfilePopup(false));
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('userToken');
      console.log('User logged out successfully');
      closeProfileModal();
      // Navigate back to the Signin screen
      navigation.navigate('Signin');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const handleRoleSwitch = async (roleId) => {
    try {
      const result = await dispatch(switchRole(roleId)).unwrap();
      console.log('Role switched successfully:', result);
      
      // Close the profile modal
      closeProfileModal();
      
      // Reload the app by resetting navigation to main screen
      navigation.reset({
        index: 0,
        routes: [{ name: 'BottomScreen' }],
      });
      
      // Force a complete app refresh by clearing and reloading user data
      setTimeout(() => {
        // This will trigger a re-fetch of user data with new role
        dispatch(fetchUserDetails());
      }, 100);
      
    } catch (error) {
      console.error('Error switching role:', error);
      // You can add a toast notification here if needed
    }
  };

  const toggleSelection = async item => {
    console.log('Selected item:', item);
    setSelectedBoard([item]);
  };

  const onDonePress = async (item) => {
    console.log('onDonePress called with:', item);
    setShowDropdown(false);
    setSelectedBoard([item]);

    if (item?.id) {
      console.log('Selected board to fetch:', item.id);
      abortControllerRef.current = new AbortController();

      try {
        dispatch(resetBoardDetails());
        rowRepository.registry.reset();

        const result = await dispatch(
          fetchBoardDetails({
            id: item.id,
            signal: abortControllerRef.current.signal,
          })
        ).unwrap();

        console.log('Fetch successful');
        console.log('Fetched columns:', result);
        setBoardBackgroundColor(result?.data?.color || '#fff');
        rowRepository.updateData(result?.columns);
        console.log(`Board color set to: ${result?.color || defaultColor}`);
      } catch (err) {
        console.log('Fetch error:', err);
      }
    }
  };


  return (
    <View
      style={[styles.header, { backgroundColor: darkMode ? '#29314B' : '#fff' }]}>
      <View style={[styles.iconContainer, { width: '45%' }]}>
        {/* Show back icon if gobak is true and search input is not active */}
        {gobak && !showSearchInput && (
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 10 }}>
            <Image
              source={require('../assets/arrow_back.png')}
              style={{ width: 22, height: 22, tintColor: darkMode ? '#fff' : '#000' }}
            />

          </TouchableOpacity>
        )}
        {showSearchInput ? (
          <Animated.View style={{
            flexDirection: 'row',
            alignItems: 'center',
            width: width * 0.7,
            transform: [{ translateX: searchAnim }],
          }}>
            <Image
              source={require('../assets/search.png')}
              style={{ width: 18, height: 18, tintColor: currentStyles.textColor, marginRight: 5 }}
            />
            <TextInput
              style={[styles.searchInput, { color: currentStyles.textColor, flex: 1 }]}
              placeholder="Search ticket number"
              placeholderTextColor={currentStyles.textColor}
              value={searchVal}
              onChangeText={handleSearchChange}
              autoFocus
            />
            {gobak ? (
              <TouchableOpacity onPress={() => { setShowSearchInput(false); setSearchVal(''); setSearchResults([]); }}>
                <Image
                  source={require('../assets/arrow_back.png')}
                  style={{ width: 22, height: 22, tintColor: darkMode ? '#fff' : '#000' }}
                />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={handleCloseSearch}>
                <Image
                  source={require('../assets/cancel.png')}
                  style={{ width: 22, height: 22, tintColor: darkMode ? '#fff' : '#000' }}
                />
              </TouchableOpacity>
            )}
          </Animated.View>
        ) : (
          <Text style={[styles.title, { color: currentStyles.textColor, fontSize }]}>{title}</Text>
        )}
      </View>

      {/* Hide logo when search is active */}
      {!hideLogo && !showSearchInput && (
        <View style={{ position: 'absolute', left: '49%', bottom: '30%' }}>
          <Image source={require('../assets/splashscreen.png')} style={styles.nav} />
        </View>
      )}

      <View style={styles.iconContainer}>
        {showSettings && (
          <TouchableOpacity onPress={() => setShowDropdown(prev => !prev)}>
            <Image
              source={require('../assets/downarrow.png')}
              style={[
                iconStyle,
                {
                  tintColor: darkMode ? '#fff' : '#000',
                  width: 15,
                  height: 15,
                  marginLeft: 10,
                },
              ]}
            />
          </TouchableOpacity>
        )}
        {showDropdown && (
          <Dropdownboardlist
            show={showDropdown}
            onClose={() => setShowDropdown(false)}
            data={boards}
            selectedItems={selectedBoard}
            toggleSelection={toggleSelection}
            primaryColor={currentStyles.backgroundColor}
            textColor={currentStyles.textColor}
            title="name"
            selectionKey="id"
            fontSize={15}
            borderWidth={0.5}
            onDonePress={onDonePress}
            borderColor={darkMode ? '#fff' : 'grey'}
          />
        )}

        {/* Search Icon */}
        {!showSearchInput && (
          <TouchableOpacity onPress={handleSearchIcon}>
            <Image
              source={require('../assets/search.png')}
              style={[iconStyle, { tintColor: darkMode ? '#fff' : '#000' }]}
            />
          </TouchableOpacity>
        )}
        {userData?.role_permissions?.some(
          (perm) => perm.toLowerCase() === 'Notifications'.toLowerCase()
        ) &&
          (
            <TouchableOpacity onPress={openModal}>
              <Image
                source={require('../assets/notifications.png')}
                style={[
                  iconStyle,
                  {
                    tintColor: darkMode ? '#fff' : '#000',
                  },
                ]}
              />
            </TouchableOpacity>

          )}

        {/* Notifications Popup */}
        <Modal
          visible={showNotificationPopup}
          transparent={true}
          animationType="none"
          onRequestClose={closeModal}>
          <TouchableWithoutFeedback onPress={closeModal}>
            <View style={styles.modalContainer}>
              <TouchableWithoutFeedback onPress={() => { }}>
                <Animated.View
                  style={[
                    styles.NotificationmodalContent,
                    {
                      transform: [{ translateX: slideAnim }],
                      backgroundColor: darkMode ? '#181D33' : '#fff',
                    }, // Dark or light background
                  ]}>
                  <View
                    style={{
                      borderBottomWidth: 1,
                      borderColor: darkMode ? '#ccc' : '#f2f4f7', // Dark or light border color
                      padding: 15,
                    }}>
                    <Text
                      style={[
                        styles.profilePopupText,
                        { color: darkMode ? '#fff' : '#000' }, // Dark or light text color
                      ]}>
                      Notification
                    </Text>
                  </View>

                  {/* Notification Item */}
                  <View
                    style={{
                      flexDirection: 'row',
                      gap: 8,
                      alignItems: 'center',
                      padding: 10,
                      borderBottomWidth: 1,
                      borderColor: darkMode ? '#ccc' : '#f2f4f7', // Dark or light border color
                    }}>
                    <Image
                      source={require('../assets/Notification.png')}
                      style={styles.Notificationimg}
                    />
                    <View style={{ width: '80%' }}>
                      <Text
                        style={[
                          styles.NotificationPopupP,
                          { color: darkMode ? '#fff' : '#000' }, // Dark or light text color
                        ]}>
                        Task Assignment: A New Task has been Assigned to You
                      </Text>
                      <Text
                        style={[
                          styles.NotificationPopupP,
                          { color: darkMode ? '#fff' : '#000' }, // Dark or light text color
                        ]}>
                        Scope Document for Design layout for Vietlist
                      </Text>
                      <Text style={{ color: '#B1B1B1', fontSize: 8 }}>
                        5 days ago
                      </Text>
                    </View>
                  </View>

                  {/* Repeat the notification item for each one */}

                  <View style={{ padding: 10 }}>
                    <Text
                      style={[
                        styles.NotificationPopupP,
                        {
                          textAlign: 'center',
                          color: darkMode ? '#fff' : '#000',
                        }, // Dark or light text color
                      ]}>
                      Show All
                    </Text>
                  </View>
                </Animated.View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>

        {/* Profile */}
        {!detail &&
          (userData?.img ? (
            <TouchableOpacity onPress={openProfileModal}>
              <Image source={{ uri: userData.img }} style={styles.Profileimg} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={openProfileModal}>
              <View style={styles.profile}>
                <Text style={styles.profileText}>{userData?.name[0]}</Text>
              </View>
            </TouchableOpacity>
          ))}

        {showSettings && (
          <TouchableOpacity onPress={handleSetting}>
            <Image
              source={require('../assets/settingIcon.png')}
              style={[
                iconStyle,
                {
                  tintColor: darkMode ? '#fff' : '#000',
                },
              ]}
            />
          </TouchableOpacity>
        )}

        {/* Profile Popup */}
        <Modal
          visible={showProfilePopup}
          transparent={true}
          animationType="none"
          onRequestClose={closeProfileModal}>
          <TouchableWithoutFeedback onPress={closeProfileModal}>
            <View style={styles.modalContainer}>
              <Animated.View
                style={[
                  styles.modalContent,
                  { transform: [{ translateX: slideAnimProfile }] },
                ]}>
                {/* Account section */}
                <View
                  style={{
                    borderBottomWidth: 1,
                    borderColor: currentStyles.borderColor,
                    padding: 15,
                    backgroundColor: currentStyles.backgroundColor,
                    borderTopLeftRadius: 10,
                    borderTopRightRadius: 10,
                  }}>
                  <Text
                    style={[
                      styles.profilePopupText,
                      { color: currentStyles.textColor },
                    ]}>
                    ACCOUNT
                  </Text>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginTop: 16,
                      gap: 8,
                    }}>
                    {userData?.img ? (
                      <Image
                        source={{ uri: userData.img }}
                        style={{ height: 50, width: 50, borderRadius: 50 }}
                      />
                    ) : (
                      <View style={styles.profilePopup}>
                        <Text style={[styles.profilePopupText]}>
                          {userData?.name[0]}
                        </Text>
                      </View>
                    )}

                    <View>
                      <Text
                        style={[
                          styles.profilePopupP,
                          { color: currentStyles.textColor },
                        ]}>
                        {userData?.name}
                      </Text>
                      <Text
                        style={[
                          styles.profilePopupP,
                          { color: currentStyles.textColor },
                        ]}>
                        {userData?.email}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Roles section */}
                {userData?.roles && userData.roles.length > 0 && (
                  <View
                    style={{
                      borderBottomWidth: 1,
                      borderColor: currentStyles.borderColor,
                      padding: 15,
                      backgroundColor: currentStyles.backgroundColor,
                    }}>
                    <Text
                      style={[
                        styles.profilePopupText,
                        { color: currentStyles.textColor, marginBottom: 10 },
                      ]}>
                      SWITCH ROLE
                    </Text>
                    <View style={{ gap: 8 }}>
                      {userData.roles
                        .filter(role => role.name !== userData.role) // Filter out current role by name
                        .map((role, index) => (
                          <View
                            key={role.id}
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              // paddingVertical: 4,
                            }}>
                            <View
                              style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: 10,
                                flex: 1,
                              }}>
                              <View
                                style={{
                                  width: 20,
                                  height: 20,
                                  borderRadius: 10,
                                  backgroundColor: darkMode ? '#34C759' : '#007AFF',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                }}>
                                <Text
                                  style={{
                                    color: '#fff',
                                    fontSize: 10,
                                    fontWeight: 'bold',
                                  }}>
                                  {role.name.charAt(0)}
                                </Text>
                              </View>
                              <View style={{ flex: 1 }}>
                                <Text
                                  style={[
                                    styles.profilePopupP,
                                    { 
                                      color: currentStyles.textColor,
                                    },
                                  ]}>
                                  {role.name}
                                </Text>
                              </View>
                            </View>
                            <TouchableOpacity
                              onPress={() => handleRoleSwitch(role.id)}
                              style={{
                                padding: 8,
                                borderRadius: 6,
                                backgroundColor: darkMode ? '#29314B' : '#f0f0f0',
                              }}>
                              <SwitchIcon
                                size={15}
                                color={darkMode ? '#fff' : '#000'}
                              />
                            </TouchableOpacity>
                          </View>
                        ))}
                    </View>
                  </View>
                )}

                {/* Settings, Dark Mode, Logout */}
                <View
                  style={{
                    padding: 15,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: currentStyles.backgroundColor,
                    borderBottomLeftRadius: 10,
                    borderBottomRightRadius: 10,
                  }}>
                  <View>
                    {userData?.role_permissions?.some(
                      (perm) => perm.toLowerCase() === 'settings page access'.toLowerCase()
                    ) && (
                        <TouchableOpacity
                          onPress={() => {
                            navigation.navigate('BottomScreen', {
                              screen: 'Setting',
                            });
                            closeProfileModal();
                          }}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 10,
                          }}>
                          <Image
                            source={require('../assets/Settings.png')}
                            style={[
                              iconStyle,
                              {
                                tintColor: darkMode ? '#fff' : '#000',
                              },
                            ]}
                          />
                          <Text
                            style={[
                              styles.profilePopupP,
                              { color: currentStyles.textColor },
                            ]}>
                            Settings
                          </Text>
                        </TouchableOpacity>
                      )}


                    {/* Dark Mode Label */}
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                        gap: 10,
                        marginTop: 8,
                      }}>
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 10,
                        }}>
                        <Image
                          source={require('../assets/dark_mode.png')}
                          style={[
                            iconStyle,
                            {
                              tintColor: darkMode ? '#fff' : '#000',
                            },
                          ]}
                        />
                        <Text
                          style={[
                            styles.profilePopupP,
                            { color: currentStyles.textColor },
                          ]}>
                          Dark mode
                        </Text>
                      </View>

                      <Switch
                        trackColor={{ false: '#767577', true: '#34C759' }}
                        thumbColor={darkMode ? '#fff' : '#f4f3f4'}
                        ios_backgroundColor="#3e3e3e"
                        onValueChange={toggleSwitch}
                        style={{ flexShrink: 1, transform: [{ scale: 0.8 }] }}
                        shouldRasterizeIOS={true}
                        value={darkMode}
                      />
                    </View>

                    {/* Logout Button */}
                    {userData?.role_permissions?.some(
                      (perm) => perm.toLowerCase() === 'Add/Edit Users'.toLowerCase()
                    ) && (
                        <TouchableOpacity
                          onPress={() => {
                            navigation.navigate('User');
                            closeProfileModal();
                          }}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 10,
                            marginTop: 8,
                          }}>
                          <Image
                            source={require('../assets/userIcon4.png')}
                            style={[
                              iconStyle,
                              {
                                borderRadius: 30,
                              },
                            ]}
                          />
                          <Text
                            style={[
                              styles.profilePopupP,
                              { color: currentStyles.textColor },
                            ]}>
                            User Management
                          </Text>
                        </TouchableOpacity>
                      )}
                    {userData?.role_permissions?.some(
                      (perm) => perm.toLowerCase() === 'View Archived Items'.toLowerCase()
                    ) && (
                        <TouchableOpacity
                          onPress={async () => {
                            navigation.navigate('BottomScreen', {
                              screen: 'ArchiveBoards',
                            });
                            closeProfileModal();
                            await dispatch(fetchAllBoards({ archive: 1 })).unwrap();
                          }}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 10,
                            marginTop: 8,
                          }}>
                          <Image
                            source={require('../assets/detail.png')}
                            style={[
                              iconStyle,
                              {
                                tintColor: darkMode ? '#fff' : '#000',
                              },
                            ]}
                          />
                          <Text
                            style={[
                              styles.profilePopupP,
                              { color: currentStyles.textColor },
                            ]}>
                            Archive Boards
                          </Text>
                        </TouchableOpacity>
                      )}
                    <TouchableOpacity
                      onPress={async () => {
                        navigation.navigate('BottomScreen', {
                          screen: 'CustomForm',
                        });
                        closeProfileModal();
                      }}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 10,
                        marginTop: 8,
                      }}>
                      <Image
                        source={require('../assets/formIcon.png')}
                        style={[
                          iconStyle,
                          {
                            tintColor: darkMode ? '#fff' : '#000',
                          },
                        ]}
                      />
                      <Text
                        style={[
                          styles.profilePopupP,
                          { color: currentStyles.textColor },
                        ]}>
                        Custom Form
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={handleLogout}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 10,
                        marginTop: 8,
                      }}>
                      <Image
                        source={require('../assets/Logout.png')}
                        style={[
                          iconStyle,
                          {
                            tintColor: darkMode ? '#fff' : '#000',
                          },
                        ]}
                      />
                      <Text
                        style={[
                          styles.profilePopupP,
                          { color: currentStyles.textColor },
                        ]}>
                        Log out
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* Switch to toggle between dark and light mode */}
                </View>
              </Animated.View>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      </View>
      {/* Search Results Dropdown */}
      {showSearchInput && searchVal.length > 0 && (
        <View style={{
          position: 'absolute',
          top: Platform.OS === 'ios' ? height * 0.07 + 50 : height * 0.01 + 50,
          left: 0,
          width: width,
          height: height - (Platform.OS === 'ios' ? height * 0.07 + 50 : height * 0.01 + 50),
          backgroundColor: darkMode ? '#181D33' : '#fff',
          borderRadius: 0,
          zIndex: 1000,
          // maxHeight: 300,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 4,
          elevation: 5,
          zIndex: 9999999,
        }}>
          {loading ? (
            <Text style={{ color: currentStyles.textColor, padding: 20, textAlign: 'center' }}>Loading...</Text>
          ) : (!searchResults.boards?.length && !searchResults.tickets?.length) ? (
            <Text style={{ color: currentStyles.textColor, padding: 20, textAlign: 'center' }}>No results found</Text>
          ) : (
            <>
              {/* Boards Section */}
              {searchResults.boards && searchResults.boards.length > 0 && (
                <>
                  <Text style={{ color: currentStyles.textColor, fontWeight: 'bold', padding: 10 }}>Boards</Text>
                  {searchResults.boards.map((board) => (
                    <View key={`board-${board.id}`} style={{ flexDirection: 'row', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderColor: darkMode ? '#333' : '#eee' }}>
                      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                        <View style={{ width: 24, height: 24, borderRadius: 4, backgroundColor: board.color || '#720000', marginRight: 10 }} />
                        <Text style={{ color: currentStyles.textColor, fontWeight: 'bold' }}>{board.name}</Text>
                      </View>
                      <TouchableOpacity
                        style={{ marginLeft: 10, paddingVertical: 4, paddingHorizontal: 12, backgroundColor: darkMode ? '#29314B' : '#eee', borderRadius: 6 }}
                        onPress={() => {
                          navigation.navigate('BoardDetails', { board });
                          setShowSearchInput(false);
                          setSearchVal('');
                          setSearchResults([]);
                        }}
                      >
                        <Text style={{ color: currentStyles.textColor, fontWeight: 'bold' }}>View</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </>
              )}
              {/* Tickets Section */}
              {searchResults.tickets && searchResults.tickets.length > 0 && (
                <>
                  <Text style={{ color: currentStyles.textColor, fontWeight: 'bold', padding: 10 }}>Tickets</Text>
                  {searchResults.tickets.map((ticket) => (
                    <View key={`ticket-${ticket.id}`} style={{ flexDirection: 'row', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderColor: darkMode ? '#333' : '#eee' }}>
                      <Image source={require('../assets/ticketicon.png')} style={{ width: 24, height: 24, marginRight: 10 }} />
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{ color: currentStyles.textColor, fontWeight: 'bold' }}
                          numberOfLines={2}
                          ellipsizeMode="tail"
                        >
                          {ticket.name || ticket.ticket_no}
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={{ marginLeft: 10, paddingVertical: 4, paddingHorizontal: 12, backgroundColor: darkMode ? '#29314B' : '#eee', borderRadius: 6 }}
                        onPress={() => {
                          navigation.navigate('TicketDetails', { selectedTicket: ticket });
                          setShowSearchInput(false);
                          setSearchVal('');
                          setSearchResults([]);
                        }}
                      >
                        <Text style={{ color: currentStyles.textColor, fontWeight: 'bold' }}>View</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </>
              )}
            </>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    // height: 50,
    paddingTop: Platform.OS === 'ios' ? height * 0.07 : height * 0.01,
    paddingHorizontal: 10,
    paddingBottom: 10,
    backgroundColor: '#29314B',
    alignItems: 'center',
    // borderWidth: 1,
    // borderColor: '#000',
    borderBottomWidth: 0.3,
  },
  title: {
    fontSize: 18,
    color: '#ffffff',
    flexShrink: 1,
  },
  item: {
    width: 25,
    height: 25,
  },

  iconContainer: {
    flexDirection: 'row',
    // width: 60,
    gap: 5,
    // marginRight: 30,
    alignItems: 'center',
  },
  profile: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 28,
    width: 28,
    backgroundColor: '#181D33',
    borderRadius: 15,
  },
  searchBox: {
    borderBottomWidth: 1,
    height: 30,
    borderRadius: 5,
    width: width * 0.5,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 10,
  },
  searchInput: { paddingVertical: 2, paddingRight: 10, paddingLeft: 2 },
  profilePopup: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 50,
    width: 50,
    backgroundColor: '#051B5D',
    borderRadius: 50,
  },
  profileText: {
    textAlign: 'center',
    color: '#ffffff',
  },
  nav: {
    width: 30,
    height: 30,
    borderColor: '#000',
  },
  modalContainer: {
    flex: 1,
    // justifyContent: 'center',
    alignItems: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    width: 300,
    // padding: 20,
    backgroundColor: '#181D33',
    borderRadius: 10,
    marginTop: 50,
    marginRight: 20,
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
  Profileimg: {
    width: 28,
    height: 28,
    borderRadius: 37,
  },
  Profileimg: {
    width: 28,
    height: 28,
    borderRadius: 37,
  },
});
export default Navbar;
