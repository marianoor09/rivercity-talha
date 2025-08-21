import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
  Pressable,
} from 'react-native';
import Navbar from '../component/Navbar';
import {launchImageLibrary} from 'react-native-image-picker';
import ContactSelect from '../component/ContactSelect';
import DateTimePicker from '@react-native-community/datetimepicker';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useDispatch, useSelector} from 'react-redux';
import {fetchAllMembers, getDetails, updateUser} from '../redux/main/mainThunk';
import {height} from '../../utils';
import DatePicker from '../component/DatePicker';
import RoleManagementModal from '../component/RoleManagementModal';
const UserDetails = ({navigation, route}) => {
  const {darkMode, roles} = useSelector(state => state.auth);
  const [userData, setUserData] = useState();
  const {elem} = route.params;
  const dispatch = useDispatch();
  useEffect(() => {
    getUserDetails();
  }, []);
  const handleCloseRoleModal = () => {
    setRoleManagementModal(false);
  };
  useEffect(() => {
    if (userData) {
      userData?.name && setName(userData?.name);
      userData?.email && setEmail(userData?.email);
      userData?.phone_number && setPhoneNumber(userData?.phone_number);
      userData?.country && setCountry(userData?.country);
      userData?.gender && setSelectedGender({name: userData?.gender});
      userData?.date_of_birth &&
        setDates(prevDates => ({
          ...prevDates,
          ['mainDate']: new Date(userData?.date_of_birth),
        }));
      // userData?.img && setSelectedImage(userData.img);
    }
  }, [userData]);
  const getUserDetails = async () => {
    try {
      const result = await dispatch(getDetails(elem.id));
      console.log(result);
      setUserData(result.payload.user);
    } catch (err) {
      console.log(err);
    }
  };
  const [selectedImage, setSelectedImage] = useState(null);
  const [name, setName] = useState(userData?.name || '');
  const [email, setEmail] = useState(userData?.email || '');
  const [selectedGender, setSelectedGender] = useState(null);
  const [date, setDate] = useState(new Date());
  const [show, setShow] = useState(false);
  const [formattedDate, setFormattedDate] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [country, setCountry] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [isCurrentPasswordVisible, setCurrentPasswordVisible] = useState(false);

  const handleImagePick = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        includeBase64: false,
      },
      response => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
        } else if (response.errorCode) {
          console.log('ImagePicker Error: ', response.errorMessage);
        } else {
          setSelectedImage(response.assets[0].uri);
        }
      },
    );
  };

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  const togglePasswordVisibility1 = () => {
    setConfirmPasswordVisible(!isConfirmPasswordVisible);
  };

  const togglePasswordVisibility2 = () => {
    setCurrentPasswordVisible(!isCurrentPasswordVisible);
  };

  const onChange = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShow(false);
    setDate(currentDate);

    // Format the date to 'YYYY-MM-DD'
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const day = String(currentDate.getDate()).padStart(2, '0');

    const formattedDate = `${year}-${month}-${day}`;
    setFormattedDate(formattedDate);
  };

  const showDatepicker = () => {
    setShow(true);
  };

  const validatePasswords = () => {
    if (!password || !confirmPassword) {
      Toast.show({
        type: 'error',
        text1: 'Password Required',
        text2: 'Please fill both password fields.',
      });
      return false;
    }

    if (password !== confirmPassword) {
      Toast.show({
        type: 'error',
        text1: 'Passwords Do Not Match',
        text2: 'Please ensure the passwords match.',
      });
      return false;
    }

    return true;
  };
  const getAllMembers = async () => {
    try {
      const result = await dispatch(fetchAllMembers());
    } catch (err) {
      console.log(err);
    }
  };
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [activeDateField, setActiveDateField] = useState(null);
  const [roleManagementModal, setRoleManagementModal] = useState(false);
  const [dates, setDates] = useState({
    mainDate: null,
  });
  const activateDatePicker = field => {
    setActiveDateField(field);
    setShowDatePicker(true);
  };
  const handleSubmit = async () => {
    try {
      const formData = new FormData();
      if (dates['mainDate']) {
        const year = dates['mainDate'].getFullYear();
        const month = String(dates['mainDate'].getMonth() + 1).padStart(2, '0'); // Months are 0-based
        const day = String(dates['mainDate'].getDate()).padStart(2, '0');

        var formattedDate = `${year}-${month}-${day}`;
      }

      const gender = selectedGender?.name
        ? selectedGender.name.toLowerCase()
        : '';
      const fileName = selectedImage?.split('/').pop();
      const fileExtension = selectedImage?.split('.').pop();
      formData.append('title', 'Mr');
      formData.append('name', name);
      formData.append('current_password', currentPassword);
      formData.append('new_password', password);
      formData.append('new_password_confirmation', confirmPassword);
      formData.append('country', country);
      formData.append('phone_number', phoneNumber);
      formData.append('gender', gender);
      formData.append('date_of_birth', dates['mainDate'] ? formattedDate : '');
      formData.append('marital_status', 'single');
      formData.append('address', '123 Main St, Anytown, Pakistan');
      formData.append(
        'about',
        'Software developer with a passion for open-source projects.',
      );
      if (selectedImage) {
        formData.append('img', {
          uri: selectedImage,
          name: fileName,
          type: `image/${fileExtension}`,
        });
      }
      const response = await dispatch(
        updateUser({formData, id: userData.id}),
      ).unwrap();

      // Handle response data...
      //   console.log(result);
      Toast.show({
        type: 'success',
        text1: 'Update Successful',
        text2: response?.message,
      });
      getAllMembers();
      getUserDetails();
    } catch (error) {
      console.error('Fetch error:', error);
      Toast.show({
        type: 'error',
        text1: 'Update Error',
        text2: 'There was a problem updating your settings. Please try again.',
      });
    }
  };

  const handleRoleManagement = () => {
    setRoleManagementModal(true);
  };

  const labelOptions = [
    {name: 'male', id: 1},
    {name: 'female', id: 2},
    {name: 'transgender', id: 3},
  ];

  const lightModeStyles = {
    backgroundColor: '#fff',
    textColor: '#000',
  };

  const darkModeStyles = {
    backgroundColor: '#181D33',
    textColor: '#fff',
  };

  const currentStyles = darkMode ? darkModeStyles : lightModeStyles;

  return (
    <>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          {backgroundColor: currentStyles.backgroundColor},
        ]}>
        <View
          style={{
            paddingHorizontal: 10,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={{
              paddingHorizontal: 5,
            }}>
            <Image
              source={require('../assets/arrow_back.png')}
              style={[
                styles.nav,
                {
                  tintColor: darkMode ? '#fff' : '#000',
                },
              ]}
            />
          </TouchableOpacity>
          <Text
            style={{
              textAlign: 'center',
              fontSize: 18,
              right: 15,
              color: currentStyles.textColor,
            }}>
            User Details
          </Text>
          <View />
        </View>
        <View style={{padding: 15}}>
          <Text style={[styles.title, {color: currentStyles.textColor}]}>
            Profile Settings
          </Text>
          <View style={styles.uploadSection}>
            <TouchableOpacity onPress={handleImagePick}>
              <Image
                source={
                  selectedImage
                    ? {uri: selectedImage}
                    : require('../assets/profilesetting.png')
                }
                style={styles.image}
              />
            </TouchableOpacity>
          </View>
          <View>
            <View style={{marginTop: 15}}>
              <Text style={[styles.label, {color: currentStyles.textColor}]}>
                Name
              </Text>
              <TextInput
                style={[styles.input, {color: currentStyles.textColor}]}
                placeholder="Enter your name"
                placeholderTextColor={currentStyles.textColor}
                value={name}
                onChangeText={setName}
              />
            </View>
            <View style={{marginTop: 15}}>
              <Text style={[styles.label, {color: currentStyles.textColor}]}>
                Email
              </Text>
              <TextInput
                style={[styles.input, {color: currentStyles.textColor}]}
                placeholder="Enter your email"
                placeholderTextColor={currentStyles.textColor}
                value={email}
                editable={false}
              />
            </View>
            <View style={{marginTop: 15}}>
              <Text style={[styles.label, {color: currentStyles.textColor}]}>
                Current Password
              </Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={[
                    styles.input,
                    {width: '100%', color: currentStyles.textColor},
                  ]}
                  placeholder="Current Password"
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  secureTextEntry={!isCurrentPasswordVisible}
                  placeholderTextColor={currentStyles.textColor}
                />
                <TouchableOpacity onPress={togglePasswordVisibility2}>
                  <Image
                    source={
                      isCurrentPasswordVisible
                        ? require('../assets/eye-open.png')
                        : require('../assets/eye-closed.png')
                    }
                    style={[
                      styles.eyeIcon,
                      {
                        tintColor: darkMode ? '#fff' : '#000',
                      },
                    ]}
                  />
                </TouchableOpacity>
              </View>
            </View>
            <View style={{marginTop: 15}}>
              <Text style={[styles.label, {color: currentStyles.textColor}]}>
                New Password
              </Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={[
                    styles.input,
                    {width: '100%', color: currentStyles.textColor},
                  ]}
                  placeholder="Password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!isPasswordVisible}
                  placeholderTextColor={currentStyles.textColor}
                />
                <TouchableOpacity onPress={togglePasswordVisibility}>
                  <Image
                    source={
                      isPasswordVisible
                        ? require('../assets/eye-open.png')
                        : require('../assets/eye-closed.png')
                    }
                    style={[
                      styles.eyeIcon,
                      {
                        tintColor: darkMode ? '#fff' : '#000',
                      },
                    ]}
                  />
                </TouchableOpacity>
              </View>
            </View>
            <View style={{marginTop: 15}}>
              <Text style={[styles.label, {color: currentStyles.textColor}]}>
                Confirm Password
              </Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={[
                    styles.input,
                    {width: '100%', color: currentStyles.textColor},
                  ]}
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!isConfirmPasswordVisible}
                  placeholderTextColor={currentStyles.textColor}
                />
                <TouchableOpacity onPress={togglePasswordVisibility1}>
                  <Image
                    source={
                      isConfirmPasswordVisible
                        ? require('../assets/eye-open.png')
                        : require('../assets/eye-closed.png')
                    }
                    style={[
                      styles.eyeIcon,
                      {
                        tintColor: darkMode ? '#fff' : '#000',
                      },
                    ]}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={{marginTop: 15}}>
              <Text style={[styles.label, {color: currentStyles.textColor}]}>
                Gender
              </Text>
              <ContactSelect
                isDarkMode={darkMode}
                options={labelOptions}
                selectedValue={selectedGender}
                setSelectedValue={setSelectedGender}
                placeholder="Select Gender"
                placeholderTextColor={currentStyles.textColor}
              />
            </View>
            <View style={{marginTop: 15}}>
              <Text style={[styles.label, {color: currentStyles.textColor}]}>
                Date of Birth
              </Text>
              <TouchableOpacity
                style={styles.DateTimePicker}
                onPress={() => activateDatePicker('mainDate')}>
                <TextInput
                  value={dates['mainDate']?.toLocaleDateString('en-US')}
                  placeholder="Select Date"
                  placeholderTextColor={currentStyles.textColor}
                  editable={false}
                  style={{color: currentStyles.textColor, width: '90%'}}
                />
                {dates['mainDate'] ? (
                  <Pressable
                    onPress={() =>
                      setDates(prevDates => ({
                        ...prevDates,
                        ['mainDate']: null,
                      }))
                    }>
                    <Image
                      source={require('../assets/cancel.png')}
                      style={[
                        styles.contactimg,
                        {tintColor: darkMode ? '#fff' : '#000'},
                      ]}
                    />
                  </Pressable>
                ) : (
                  <Image
                    source={require('../assets/Calendar.png')}
                    style={[
                      styles.contactimg,
                      {tintColor: darkMode ? '#fff' : '#000'},
                    ]}
                  />
                )}
              </TouchableOpacity>
              {/* {show && (
                <DateTimePicker
                  testID="dateTimePicker"
                  value={date}
                  mode="date"
                  is24Hour={true}
                  display="default"
                  onChange={onChange}
                />
              )} */}
            </View>
            <View style={{marginTop: 15}}>
              <Text style={[styles.label, {color: currentStyles.textColor}]}>
                Phone Number
              </Text>
              <TextInput
                style={[styles.input, {color: currentStyles.textColor}]}
                placeholder="Enter phone number"
                placeholderTextColor={currentStyles.textColor}
                keyboardType="phone-pad"
                maxLength={15}
                value={phoneNumber}
                onChangeText={setPhoneNumber}
              />
            </View>

            <View style={{marginTop: 15}}>
              <Text style={[styles.label, {color: currentStyles.textColor}]}>
                Country
              </Text>
              <TextInput
                style={[styles.input, {color: currentStyles.textColor}]}
                placeholder="Enter your country"
                placeholderTextColor={currentStyles.textColor}
                value={country}
                onChangeText={setCountry}
              />
            </View>
          </View>
          <View
            style={{
              width: '100%',
              justifyContent: 'flex-end',
              flexDirection: 'row',
              marginTop: 10,
              gap: 10,
              paddingBottom: 10,
            }}>
            <TouchableOpacity
              style={styles.Addfile}
              onPress={handleRoleManagement}>
              <Text style={styles.AddfileText}>Role Management</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.Addfile} onPress={handleSubmit}>
              <Text style={styles.AddfileText}>Submit</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      <Toast />
      {showDatePicker && (
        <DatePicker
          dates={dates}
          mode={'date'}
          activeDateField={activeDateField}
          setShowDatePicker={setShowDatePicker}
          setDates={setDates}
        />
      )}
      <RoleManagementModal
        visible={roleManagementModal}
        onClose={handleCloseRoleModal}
        userId={userData?.id}
        getUserDetails={getUserDetails}
        getAllMembers={getAllMembers}
        currentUserRoles={userData?.roles || []}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#181D33',
    // padding: 15,
    paddingTop: Platform.OS === 'ios' ? height * 0.07 : height * 0.01,
  },
  nav: {
    width: 20,
    height: 20,
    borderColor: '#000',
  },
  title: {
    color: '#fff',
    fontSize: 20,
  },
  uploadSection: {
    marginTop: 15,
    height: 120,
    backgroundColor: '#29314B',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  image: {
    width: 105,
    height: 105,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#fff',
  },
  label: {
    color: '#fff',
    fontSize: 14,
    // marginTop: 12,
    marginBottom: 8,
    fontWeight: '300',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 8,
    // marginBottom: 10,
    color: '#fff',
    borderRadius: 6,
    fontWeight: '300',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',

    // paddingHorizontal: 10,
  },
  eyeIcon: {
    width: 20,
    height: 15,
    marginLeft: 10,
    position: 'absolute',
    right: 12,
    top: -7,
  },
  DateTimePicker: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    color: '#fff',
    height: Platform.OS === 'ios' ? 35 : 'auto',

    borderColor: '#ccc',
    // marginTop: 12,
    borderRadius: 6,
    justifyContent: 'space-between',
    paddingLeft: 10,
    paddingRight: 10,
  },
  contactimg: {
    width: 14,
    height: 18,
    marginRight: 10,
  },
  Addfile: {
    backgroundColor: '#00133F',
    width: '40%',
    justifyContent: 'center',
    padding: 10,
    borderRadius: 10,
  },
  AddfileText: {
    color: '#fff',
    fontSize: 12,
    textAlign: 'center',
  },
});

export default UserDetails;
