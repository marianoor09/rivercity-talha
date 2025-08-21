import React from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Navbar from '../component/Navbar';
import { useEffect, useState } from 'react';
import {
  createBoardTicket,
  getAllFields,
  getCardFields,
  getCustomFields,
  getTicketColumnForCard,
  fetchRooferContractors,
  fetchAllMembers
} from '../redux/main/mainThunk';
import DatePicker from '../component/DatePicker';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import Toast from 'react-native-toast-message';
import { pick, types } from '@react-native-documents/picker';
import Dropdown from '../component/Dropdown';
import GoogleAutocomplete from '../component/GoogleAutocomplete';
import { ActionSheetIOS } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

const CustomForm = () => {
  const { darkMode, allMembers, userData } = useSelector(state => state.auth);
  const [dates, setDates] = useState({});
  const [formData, setFormData] = useState([]);
  const [customFields, setCustomFields] = useState([]);
  const [textFields, setTextFields] = useState({});
  const [showDatePicker, setShowDatePicker] = useState();
  const [activeDateField, setActiveDateField] = useState(null);
  const [requiredFields, setRequiredFields] = useState([]);
  const [loading, setLoading] = useState(false);
  const [creatingTicket, setCreatingTicket] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [salesPerson, setSalesperson] = useState([]);
  const [location, setLocation] = useState('');
  const [locationData, setLocationData] = useState({ address: '', lat: null, lng: null });
  const [rooferContractor, setRooferContractor] = useState([]);
  const [estimator, setEstimator] = useState([]);
  const [emailInputs, setEmailInputs] = useState({});
  const [emailLists, setEmailLists] = useState({});
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const rooferContractorList = useSelector(state => state.auth.rooferContractors);

  const salespersonList =
    rooferContractor.length > 0
      ? rooferContractor[0].salesman.map(s => ({
        ...s,
        label: s.name,
      }))
      : [];

  useEffect(() => {
    dispatch(fetchRooferContractors()).then(res => {
      console.log('Fetched roofer contractors:', res);
    });
  }, []);

  const estimatorList = allMembers.filter(elem =>
    elem.roles.some(role => role.id == 2),
  );
  const lightModeStyles = {
    backgroundColor: '#fff',
    textColor: '#000',
  };

  const darkModeStyles = {
    backgroundColor: '#181D33',
    textColor: '#fff',
  };
  // const getFields = async () => {
  //   try {
  //     const [response1, response2, response3] = await Promise.all([
  //       dispatch(getCustomFields()).unwrap(),
  //       dispatch(getCardFields()).unwrap(),
  //       dispatch(getTicketColumnForCard()).unwrap(),
  //     ]);

  //     setRequiredFields(response2.required_fields);

  //     const api1Data = response1.data;
  //     setCustomFields(api1Data);
  //     const api2Data = response2.data.filter(column => column !== 'ticket_no');
  //     const api3Columns = response3.columns;
  //     const api3ColumnTypes = response3.columns_type;

  //     // Map API 1 and API 3 column types
  //     const api1Map = api1Data.reduce((acc, item) => {
  //       acc[item.column_name] = {label: item.label, type: item.type};
  //       return acc;
  //     }, {});

  //     const api3TypeMap = api3ColumnTypes.reduce((acc, item) => {
  //       const key = item.name.toLowerCase().replace(/\s+/g, '_');
  //       acc[key] = item.type;
  //       return acc;
  //     }, {});

  //     const finalFields = api2Data.map(column_name => {
  //       let label = column_name;
  //       let type = 'text';

  //       if (api1Map[column_name]) {
  //         label = api1Map[column_name].label;
  //         type = api1Map[column_name].type;
  //       } else {
  //         // Try to find label from api3Columns
  //         const matchedLabel = api3Columns.find(
  //           col => col.toLowerCase().replace(/\s+/g, '_') === column_name,
  //         );
  //         if (matchedLabel) label = matchedLabel;

  //         // Try to get type from api3 column_type
  //         if (api3TypeMap[column_name]) {
  //           type = api3TypeMap[column_name];
  //         }
  //       }

  //       return {column_name, label, type};
  //     });

  //     setFormData(finalFields);
  //   } catch (error) {
  //     console.error('Error fetching data:', error);
  //   }
  // };

  const getFields = async () => {
    try {
      const { selectedFields, toggleFields, allFields } = await dispatch(
        getAllFields(),
      ).unwrap();

      setFormData(selectedFields);

      setRequiredFields(
        selectedFields.filter(f => f.required).map(f => f.column_name),
      );

      setCustomFields(selectedFields.filter(f => f.is_custom));
    } catch (err) {
      console.error('Error fetching ticket fields:', err);
    }
  };
  const onDelete = index => {
    const newAttachments = [...attachments];
    newAttachments.splice(index, 1);
    setAttachments(newAttachments);
  };
  const createTicket = async () => {
    let result = { custom_fields: {} };
    let missingFields = [];

    console.log('👉 Starting ticket creation...');
    console.log('📦 Initial formData:', formData);

    formData.forEach(field => {
      const match = customFields.find(
        custom => custom.column_name === field.column_name,
      );

      let value = null;
      if (field.column_name === 'email') {
        value = textFields[field.column_name] || [];
      } else if (field.type === 'text' || field.type === 'number') {
        value = textFields[field.column_name] || null;
      } else if (field.type === 'date') {
        const selectedDate = dates[field.column_name];
        value = selectedDate ? selectedDate.toISOString().split('T')[0] : null;
      }

      const isRequired = requiredFields?.includes(field.column_name);
      if (
        isRequired &&
        (value === null || value === '' || (Array.isArray(value) && value.length === 0))
      ) {
        missingFields.push(field.label || field.column_name);
      }

      if (match) {
        result.custom_fields[field.column_name] = value;
      } else {
        result[field.column_name] = value;
      }

      console.log(`📌 Field [${field.column_name}] =>`, value);
    });

    result['coming_from'] = 'custom_form';

    if (missingFields.length > 0) {
      console.warn('⚠️ Missing Required Fields:', missingFields);
      Toast.show({
        type: 'error',
        text1: 'Missing Required Fields',
        text2: `${missingFields.join(', ')}`,
      });
      return;
    }

    // ✅ Convert to FormData
    const formDataPayload = new FormData();

    for (const key in result) {
      if (key === 'custom_fields') continue;
      const value = result[key];

      if (value !== null && value !== undefined) {
        if (Array.isArray(value)) {
          console.log(`📥 Appending array field [${key}]`, value);
          value.forEach(item => {
            formDataPayload.append(`${key}[]`, item);
          });
        } else {
          console.log(`📥 Appending field [${key}]:`, value);
          formDataPayload.append(key, value);
        }
      }
    }

    // Add latitude and longitude from location data
    if (locationData.lat !== null && locationData.lng !== null) {
      console.log(`📥 Appending lat:`, locationData.lat);
      console.log(`📥 Appending lng:`, locationData.lng);
      formDataPayload.append('lat', locationData.lat.toString());
      formDataPayload.append('lng', locationData.lng.toString());
    }

    console.log('📥 Appending custom_fields JSON:', result.custom_fields);
    formDataPayload.append('custom_fields', JSON.stringify(result.custom_fields));

    if (attachments && attachments.length > 0) {
      attachments.forEach(file => {
        console.log('📎 Appending attachment:', file);
        formDataPayload.append('attachments[]', {
          uri: file.uri,
          type: file.type,
          name: file.name,
        });
      });
    }

    try {
      setCreatingTicket(true);
      console.log('🚀 Dispatching createBoardTicket...', formDataPayload);
      const res = await dispatch(createBoardTicket(formDataPayload)).unwrap();

      console.log('✅ Ticket Created Successfully:', res);
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: res?.message,
      });
      setTextFields({});
      setDates({});
      setAttachments([]);
      setEmailInputs({});
      setEmailLists({});
      setSalesperson([]);
      setEstimator([]);
      setRooferContractor([]);
      setLocation('');
      setLocationData({ address: '', lat: null, lng: null });
    } catch (err) {
      console.log('❌ Full Error Object:', JSON.stringify(err, null, 2));
      let errorMsg = 'An unexpected error occurred';
      if (err?.response?.data?.message) {
        errorMsg = err.response.data.message;
      } else if (err?.message) {
        errorMsg = err.message;
      }
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: errorMsg,
      });
    } finally {
      setCreatingTicket(false);
    }
  };


  const handleTextChange = (key, value) => {
    setTextFields(prev => ({ ...prev, [key]: value }));
  };
  const activateDatePicker = field => {
    setActiveDateField(field);
    setShowDatePicker(true);
  };
  useEffect(() => {
    console.log('Logged-in user details:', userData);
    getFields();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      dispatch(fetchAllMembers());
      getFields();
    }, [])
  );

  // const getFields = async () => {
  //   try {
  //     const res = await dispatch(getCustomFields()).unwrap();
  //     console.log(res);
  //     setCustomFields(res.data);
  //   } catch (err) {
  //     console.log('err', err);
  //   }
  // };
  // const  getCardFields= ()=>{
  //   try {
  //     const res = await dispatch(getCustomFields()).unwrap();
  //     console.log(res);
  //     setCustomFields(res.data);
  //   } catch (err) {
  //     console.log('err', err);
  //   }
  // }
  const currentStyles = darkMode ? darkModeStyles : lightModeStyles;
  if (!userData?.role_permissions?.includes('Submission Form')) {
    return (
      <>
        <Navbar title={'Custom Form'} />
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: currentStyles.backgroundColor,
          }}>
          <Text style={{ color: currentStyles.textColor, fontSize: 16 }}>
            You do not have access to this page.
          </Text>
        </View>
      </>
    );
  }
  const showAttachmentOptions = () => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Pick from Gallery', 'Pick from Files', 'Cancel'],
          cancelButtonIndex: 2,
        },
        buttonIndex => {
          if (buttonIndex === 0) {
            pickFromGallery();
          } else if (buttonIndex === 1) {
            pickFromFiles();
          }
        }
      );
    } else {
      Alert.alert(
        'Add Attachment',
        'Choose an option',
        [
          { text: 'Pick from Gallery', onPress: pickFromGallery },
          { text: 'Pick from Files', onPress: pickFromFiles },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    }
  };

  const pickFromGallery = async () => {
    launchImageLibrary(
      { mediaType: 'photo', selectionLimit: 0 }, // 0 = unlimited
      response => {
        if (!response.didCancel && !response.errorCode && response.assets) {
          setAttachments(prev => [
            ...prev,
            ...response.assets.map(asset => ({
              name: asset.fileName,
              uri: asset.uri,
              type: asset.type,
            })),
          ]);
        }
      }
    );
  };

  const pickFromFiles = async () => {
    const pickedFile = await pick({
      type: [
        types.pdf,
        types.plainText,
        types.doc,
        types.docx,
        types.xls,
        types.xlsx,
        types.ppt,
        types.pptx,
        types.allFiles,
      ],
      mode: 'open',
      allowMultiSelection: true,
      copyTo: 'cachesDirectory',
    });
    if (pickedFile) {
      pickedFile.map(elem =>
        setAttachments(prev => [
          ...prev,
          { name: elem.name, uri: elem.uri, type: elem.type },
        ]),
      );
    }
  };
  return (
    <View
      style={[styles.root, { backgroundColor: currentStyles.backgroundColor }]}>
      <Navbar title={'Custom Form'} />
      <KeyboardAwareScrollView contentContainerStyle={{ padding: 10 }}>
        {formData.map(field => {
          const label =
            field?.label
              .replace(/__/g, '/')
              .replace(/_/g, ' ')
              .split(' ')
              .map(word => word.charAt(0).toUpperCase() + word.slice(1))
              .map(word => word.charAt(0).toUpperCase() + word.slice(1))
              .join(' ') +
            (requiredFields.some(
              req => req.toLowerCase() === field.column_name.toLowerCase(),
            )
              ? ' *'
              : '');
          if (field.column_name === 'roofer__contractor') {
            return (
              <View style={{ marginVertical: 5 }} key={field.column_name}>
                {/* <Text style={[styles.label, { color: currentStyles.textColor }]}>
                  {label}:
                </Text> */}
                <Dropdown
                  data={rooferContractorList}
                  selectedItems={rooferContractor}
                  toggleSelection={elem => {
                    setRooferContractor([elem]);
                    handleTextChange(field.column_name, elem.id);
                    setSalesperson([]);
                  }}
                  title="name"
                  placeholder="Roofer/contractor"
                  padding={7}
                  primaryColor={currentStyles.backgroundColor}
                  textColor={darkMode ? '#fff' : '#333'}
                  borderColor="#ccc"
                />
              </View>
            );
          }
          if (field.column_name === 'estimator') {
            return (
              <View style={{ marginVertical: 5 }} key={field.column_name}>
                {/* <Text style={[styles.label, { color: currentStyles.textColor }]}>
                  {label}:
                </Text> */}
                <Dropdown
                  padding={7}
                  data={estimatorList}
                  selectedItems={estimator}
                  toggleSelection={elem => {
                    setEstimator([elem]);
                    handleTextChange(field.column_name, elem.id);
                  }}
                  primaryColor={currentStyles.backgroundColor}
                  textColor={darkMode ? '#fff' : '#333'}
                  borderColor="#ccc"
                  placeholder={'Estimator'}
                  title={'name'}
                />
              </View>
            );
          }

          if (field.column_name === 'salesman') {
            return (
              <View style={{ marginVertical: 5 }} key={field.column_name}>
               
                <Dropdown
                  padding={7}
                  data={salespersonList}
                  selectedItems={salesPerson}
                  toggleSelection={elem => {
                    setSalesperson([elem]);
                    handleTextChange(field.column_name, elem.id);
                   
                    console.log('Selected Salesman:', elem);
                    if (elem.email) {
                      handleTextChange('salesman_email', elem.email);
                    }
                    if (elem.phone_no) {
                      handleTextChange('salesman_phone_#', elem.phone_no);
                    }
                  }}
                  placeholder={'Salesman'}
                  title={'name'}
                  primaryColor={currentStyles.backgroundColor}
                  textColor={darkMode ? '#fff' : '#333'}
                  borderColor="#ccc"
                  noDataText="No Salesman Found"
                />
              </View>
            );
          }
          if (field.column_name === 'email') {
            return (
              <View style={{ marginVertical: 5 }} key={field.column_name}>
                <Text style={[styles.label, { color: currentStyles.textColor }]}>
                  {label}:
                </Text>

                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <TextInput
                    style={[styles.input, { flex: 1, color: currentStyles.textColor }]}
                    placeholder="Enter email"
                    placeholderTextColor={currentStyles.textColor}
                    value={emailInputs[field.column_name] || ''}
                    onChangeText={text =>
                      setEmailInputs(prev => ({ ...prev, [field.column_name]: text }))
                    }
                  />
                  <TouchableOpacity
                    onPress={() => {
                      const trimmed = (emailInputs[field.column_name] || '').trim();
                      const isValid =
                        trimmed &&
                        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) &&
                        !(emailLists[field.column_name] || []).includes(trimmed);

                      if (isValid) {
                        const updatedList = [
                          ...(emailLists[field.column_name] || []),
                          trimmed,
                        ];
                        setEmailLists(prev => ({
                          ...prev,
                          [field.column_name]: updatedList,
                        }));
                        setEmailInputs(prev => ({
                          ...prev,
                          [field.column_name]: '',
                        }));
                        handleTextChange(field.column_name, updatedList);
                      } else {
                        Alert.alert(
                          'Invalid Email',
                          'Please enter a valid and unique email.',
                        );
                      }
                    }}
                    style={{
                      marginLeft: 8,
                      backgroundColor: '# ',
                      padding: 8,
                      borderRadius: 4,
                    }}>
                    <Text style={{ color: '#fff', fontWeight: 'bold' }}>Add</Text>
                  </TouchableOpacity>
                </View>

                {/* Email Chip List */}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 }}>
                  {(emailLists[field.column_name] || []).map((email, index) => (
                    <View
                      key={index}
                      style={{
                        backgroundColor: '#fff',
                        borderRadius: 6,
                        paddingHorizontal: 10,
                        paddingVertical: 4,
                        flexDirection: 'row',
                        alignItems: 'center',
                        margin: 4,
                      }}>
                      <Text style={{ color: '#000' }}>{email}</Text>
                      <TouchableOpacity
                        onPress={() => {
                          const updatedList = emailLists[field.column_name].filter(
                            e => e !== email,
                          );
                          setEmailLists(prev => ({
                            ...prev,
                            [field.column_name]: updatedList,
                          }));
                          handleTextChange(field.column_name, updatedList);
                        }}
                        style={{ marginLeft: 6 }}>
                        <Text style={{ color: '#000', fontWeight: 'bold' }}>×</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
            );
          }

          if (field.column_name === 'address') {
            return (
              <View style={{ marginVertical: 5 }} key={field.column_name}>
                {/* <Text style={[styles.label, { color: currentStyles.textColor }]}>
                  {label}:
                </Text> */}
                <GoogleAutocomplete
                  onSelect={locationInfo => {
                    setLocation(locationInfo.address);
                    setLocationData(locationInfo);
                    handleTextChange(field.column_name, locationInfo.address);
                    // Auto-fill city if city field exists
                    const cityField = formData.find(f => f.column_name === 'city');
                    if (cityField && locationInfo.city) {
                      handleTextChange('city', locationInfo.city);
                    }
                  }}
                  location={location}
                  darkMode={darkMode}
                  setLocation={setLocation}
                  currentStyles={currentStyles}
                />
              </View>
            );
          }
          if (field.type === 'text' || field.type === 'number') {
            return (
              <View style={{ marginVertical: 5 }} key={field.column_name}>
                {/* <Text style={[styles.label, { color: currentStyles.textColor }]}>
                  {label}:
                </Text> */}
                <TextInput
                  style={[styles.input, { color: currentStyles.textColor }]}
                  placeholder={`${label.replace('*', '')}`}
                  placeholderTextColor={currentStyles.textColor}
                  value={textFields[field.column_name] || ''}
                  keyboardType={field.type === 'number' ? 'numeric' : 'default'}
                  onChangeText={text =>
                    handleTextChange(field.column_name, text)
                  }
                />
              </View>
            );
          } else if (field.type === 'date') {
            return (
              <View key={field.column_name} style={{ marginVertical: 5 }}>
                {/* <Text style={[styles.label, { color: currentStyles.textColor }]}>
                  {label}:
                </Text> */}
                <TouchableOpacity
                  style={styles.DateTimePicker}
                  onPress={() => activateDatePicker(field.column_name)}>
                  <TextInput
                    value={
                      dates[field.column_name]
                        ? dates[field.column_name].toLocaleDateString('en-US')
                        : ''
                    }
                    placeholder={label}
                    placeholderTextColor={currentStyles.textColor}
                    editable={false}
                    style={{
                      color: currentStyles.textColor,
                      fontWeight: '300',
                    }}
                  />
                  {dates[field.column_name] ? (
                    <Pressable
                      onPress={() =>
                        setDates(prevDates => ({
                          ...prevDates,
                          [field.column_name]: null,
                        }))
                      }>
                      <Image
                        source={require('../assets/cancel.png')}
                        style={[
                          styles.contactimg,
                          { tintColor: darkMode ? '#fff' : '#000' },
                        ]}
                      />
                    </Pressable>
                  ) : (
                    <Image
                      source={require('../assets/Calendar.png')}
                      style={[
                        styles.contactimg,
                        { tintColor: darkMode ? '#fff' : '#000' },
                      ]}
                    />
                  )}
                </TouchableOpacity>
              </View>
            );
          }
        })}

        {formData.length > 0 && (
          <>
            <View style={[styles.AttachmentCantainer, { marginTop: 10 }]}>
              <View style={styles.buttonCantainer}>
                <Image
                  source={require('../assets/attach_file2.png')}
                  style={[
                    styles.attachimg,
                    {
                      tintColor: darkMode ? '#fff' : '#000',
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.Descriptiontitle,
                    { color: currentStyles.textColor },
                  ]}>
                  Add Attachments
                </Text>
              </View>

              <View style={styles.feedbackCantainer}>
                <TouchableOpacity
                  style={[
                    styles.Watchbox,
                    { marginTop: 0, padding: 3, width: 55 },
                  ]}
                  onPress={showAttachmentOptions}
                  disabled={loading}>
                  {loading ? (
                    <ActivityIndicator
                      color={currentStyles.textColor}
                      size={20}
                    />
                  ) : (
                    <Text
                      style={[
                        styles.WatchboxText,
                        { color: currentStyles.textColor },
                      ]}>
                      Add
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
            {attachments.length > 0 &&
              attachments.map((elem, index) => (
                <View style={styles.FilesCantainer} key={index}>
                  <View
                    style={{
                      flexDirection: 'row',
                      gap: 14,
                      alignItems: 'center',
                      flexShrink: 1,
                    }}>
                    <TouchableOpacity
                      style={[
                        styles.FilesBox,
                        { backgroundColor: currentStyles.backgroundColor },
                      ]}
                      activeOpacity={1}>
                      {(() => {
                        const isImage =
                          (elem.type && elem.type.startsWith('image/')) ||
                          (elem.name && /\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(elem.name));
                        if (isImage) {
                          return (
                            <Image
                              source={{ uri: elem.uri }}
                              style={{ width: 40, height: 40, borderRadius: 4 }}
                            />
                          );
                        } else {
                          return (
                            <Image
                              source={require('../assets/uploadicon.png')}
                              style={[styles.FilesBoxImg]}
                            />
                          );
                        }
                      })()}
                      <View style={{ gap: 5, flexShrink: 1 }}>
                        <Text
                          style={[
                            styles.FilesBoxText,
                            { color: currentStyles.textColor },
                          ]}>
                          {elem.name}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => onDelete(index)}
                    style={[
                      styles.Watchbox,
                      { marginTop: 0, padding: 4, width: 55 },
                    ]}>
                    <Image
                      source={require('../assets/trash-2.png')}
                      style={[
                        styles.optionsimg,
                        {
                          tintColor: darkMode ? '#fff' : '#000',
                        },
                      ]}
                    />
                  </TouchableOpacity>
                </View>
              ))}

            <View style={styles.addFileBtnContainer}>
              <TouchableOpacity onPress={createTicket} style={styles.Addfile} disabled={creatingTicket}>
                {creatingTicket ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.AddfileText}>Create Ticket</Text>
                )}
              </TouchableOpacity>
            </View>
          </>
        )}
      </KeyboardAwareScrollView>

      {showDatePicker && (
        <DatePicker
          mode="date"
          dates={dates}
          activeDateField={activeDateField}
          setShowDatePicker={setShowDatePicker}
          setDates={setDates}
        />
      )}
      <Toast />
    </View>
  );
};
export default CustomForm;
const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  label: {
    color: '#fff',
    fontSize: 14,
    marginBottom: 5,
    fontWeight: '300',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 8,
    color: '#fff',
    borderRadius: 6,
    fontWeight: '300',
  },
  DateTimePicker: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    color: '#fff',
    height: Platform.OS === 'ios' ? 35 : 'auto',
    borderColor: '#ccc',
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
  addFileBtnContainer: {
    width: '100%',
    justifyContent: 'flex-end',
    flexDirection: 'row',
    marginTop: 10,
    gap: 20,
  },
  Addfile: {
    backgroundColor: '#00133F',
    width: 150,
    padding: 10,
    borderRadius: 10,
  },
  AddfileText: {
    color: '#fff',
    fontSize: 13,
    textAlign: 'center',
  },
  AttachmentCantainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    justifyContent: 'space-between',
  },
  buttonCantainer: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  attachimg: {
    width: 20,
    height: 30,
  },
  Descriptiontitle: {
    fontSize: 16,
    color: '#fff',
  },
  Watchbox: {
    width: 75,
    borderWidth: 1,
    borderColor: '#ccc',
    flexDirection: 'row',
    gap: 6,
    padding: 8,
    borderRadius: 6,
    justifyContent: 'center',
  },
  WatchboxText: {
    color: '#fff',
    fontSize: 12,
  },
  FilesCantainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    justifyContent: 'space-between',
    marginTop: 12,
  },
  FilesBox: {
    backgroundColor: '#00133F',
    padding: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
    // width: 100,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  FilesBoxText: {
    fontSize: 12,
    color: '#fff',
    flexShrink: 1,
  },
  FilesBoxImg: {
    width: 20,
    height: 20,
  },
});
