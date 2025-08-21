import {useEffect, useState} from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {
  fetchAllMembers,
  getAllRoles,
  registerUser,
  assignVehiclesToUser,
  getAllVehicles,
  assignVehicle,
} from '../redux/main/mainThunk';
import {height, width} from '../../utils';
import Dropdown from '../component/Dropdown';
import Toast from 'react-native-toast-message';
import AssignVehiclesModal from '../component/AssignVehiclesModal';

const UserManagement = ({navigation}) => {
  const {darkMode, allMembers, userData} = useSelector(state => state.auth);
  const [filteredData, setFilteredData] = useState(allMembers);
  const [addUserModal, setAddUserModal] = useState(false);
  const [assignVehiclesModal, setAssignVehiclesModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [fullName, setFullName] = useState('');
  const [vehicles, setVehicles] = useState([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roles, setRoles] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState([]);

  useEffect(() => {
    setFilteredData(allMembers);
  }, [allMembers]);

  const dispatch = useDispatch();

  const getAllMembers = async () => {
    try {
      await dispatch(fetchAllMembers());
    } catch (err) {
      console.log(err);
    }
  };

  const fetchVehicles = async () => {
    try {
      const res = await dispatch(getAllVehicles()).unwrap();
      setVehicles(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const getRoles = async () => {
    try {
      const response = await dispatch(getAllRoles()).unwrap();
      setRoles(response.data);
    } catch (err) {
      console.log(err);
    }
  };

  const addUser = async () => {
    const data = {
      name: fullName,
      email,
      password,
      role_id: selectedRoles[0]?.id || null,
    };

    try {
      const response = await dispatch(registerUser(data)).unwrap();
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'User registration successful',
      });
      handleModalToggle();
      // Refresh members list after adding new user
      getAllMembers();
    } catch (err) {
      console.log(err);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: err?.message,
      });
    }
  };

  const handleAssignVehicles = async data => {
    if (!selectedUser) return;

    try {
      const response = await dispatch(assignVehicle(data)).unwrap();

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Vehicles assigned successfully',
      });

      const updatedUser = {
        ...selectedUser,
        assigned_vehicles: data.assigned_vehicles.map(vehicleId => {
          const vehicle = vehicles.find(v => v.id === vehicleId);
          return vehicle || {id: vehicleId};
        }),
        default_vehicle: data.default_vehicle?.toString() || '0',
      };

      setSelectedUser(updatedUser);
      setAssignVehiclesModal(false);

      const updatedFilteredData = filteredData.map(member =>
        member.id === selectedUser.id ? updatedUser : member,
      );

      setFilteredData(updatedFilteredData);
      getAllMembers();
    } catch (err) {
      console.log(err);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: err?.message || 'Failed to assign vehicles',
      });
    }
  };

  const handleSearch = val => {
    setFilteredData(
      allMembers.filter(elem =>
        elem.name.toLowerCase().includes(val.toLowerCase()),
      ),
    );
  };

  useEffect(() => {
    getAllMembers();
    getRoles();
    fetchVehicles();
  }, [userData]);

  const handleModalToggle = async () => {
    setEmail('');
    setPassword('');
    setSelectedRoles([]);
    setFullName('');
    setAddUserModal(!addUserModal);
  };

  const toggleSelection = item => {
    setSelectedRoles([item]);
  };

  const openAssignVehiclesModal = user => {
    setSelectedUser(user);
    setAssignVehiclesModal(true);
  };

  const closeAssignVehiclesModal = () => {
    setAssignVehiclesModal(false);
  };

  useEffect(() => {
    if (!assignVehiclesModal) {
      const timer = setTimeout(() => {
        setSelectedUser(null);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [assignVehiclesModal]);

  const toggleDetailModal = async elem => {
    navigation.navigate('UserDetail', {elem});
  };

  return (
    <View
      style={[
        styles.container,
        darkMode ? styles.containerDark : styles.containerLight,
      ]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}>
          <Image
            source={require('../assets/arrow_back.png')}
            style={[styles.nav, darkMode ? styles.navDark : styles.navLight]}
          />
        </TouchableOpacity>
        <Text
          style={[
            styles.headerTitle,
            darkMode ? styles.textDark : styles.textLight,
          ]}>
          Users
        </Text>
        <View />
      </View>

      <View
        style={[
          styles.searchBox,
          darkMode ? styles.searchBoxDark : styles.searchBoxLight,
        ]}>
        <Image
          source={require('../assets/search.png')}
          style={[
            styles.searchIcon,
            darkMode ? styles.iconDark : styles.iconLight,
          ]}
        />
        <TextInput
          style={[
            styles.searchInput,
            darkMode ? styles.textDark : styles.textLight,
          ]}
          placeholder="Search User"
          placeholderTextColor={darkMode ? '#fff' : '#000'}
          onChangeText={val => handleSearch(val)}
        />
      </View>

      <TouchableOpacity onPress={handleModalToggle} style={styles.addButton}>
        <Text style={styles.addButtonText}>Add User</Text>
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false}>
        {filteredData.map((elem, index) => (
          <View
            style={[
              styles.userCard,
              darkMode ? styles.userCardDark : styles.userCardLight,
            ]}
            key={index}>
            <View style={styles.userCardContent}>
              <View style={styles.userInfo}>
                <View style={styles.userInitial}>
                  <Text style={styles.userInitialText}>
                    {elem.name.slice(0, 2)}
                  </Text>
                </View>
                <View style={styles.userDetails}>
                  <Text
                    style={[
                      styles.userName,
                      darkMode ? styles.textDark : styles.textLight,
                    ]}>
                    {elem.name}
                  </Text>
                  <Text
                    style={[
                      styles.userEmail,
                      darkMode ? styles.textDark : styles.textLight,
                    ]}>
                    {elem.email}
                  </Text>
                  {/* Show assigned vehicles count */}
                  {elem.assigned_vehicles &&
                    elem.assigned_vehicles.length > 0 && (
                      <Text
                        style={[
                          styles.vehicleCount,
                          darkMode ? styles.textDark : styles.textLight,
                        ]}>
                        {elem.assigned_vehicles.length} vehicle(s) assigned
                      </Text>
                    )}
                </View>
              </View>
              <View style={styles.actionButtons}>
                {elem.roles.some(role => role.id === 2) && (
                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      darkMode
                        ? styles.actionButtonDark
                        : styles.actionButtonLight,
                    ]}
                    onPress={() => openAssignVehiclesModal(elem)}>
                    <Text
                      style={[
                        styles.actionButtonText,
                        darkMode ? styles.textDark : styles.textLight,
                      ]}>
                      Assign Vehicle
                    </Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    darkMode
                      ? styles.actionButtonDark
                      : styles.actionButtonLight,
                  ]}
                  onPress={() => toggleDetailModal(elem)}>
                  <Text
                    style={[
                      styles.actionButtonText,
                      darkMode ? styles.textDark : styles.textLight,
                    ]}>
                    View
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {addUserModal && (
        <Pressable style={styles.modalRoot} onPress={handleModalToggle}>
          <Pressable
            style={[
              styles.modalContainer,
              darkMode ? styles.modalContainerDark : styles.modalContainerLight,
            ]}>
            <ScrollView
              contentContainerStyle={styles.modalScrollContent}
              showsVerticalScrollIndicator={false}>
              <Text
                style={[
                  styles.modalHeading,
                  darkMode ? styles.textDark : styles.textLight,
                ]}>
                Add New User
              </Text>

              <TextInput
                placeholder="Full Name"
                value={fullName}
                onChangeText={setFullName}
                placeholderTextColor={darkMode ? '#fff' : '#000'}
                style={[
                  styles.modalInput,
                  darkMode ? styles.modalInputDark : styles.modalInputLight,
                ]}
              />
              <TextInput
                placeholder="Email Address"
                value={email}
                onChangeText={setEmail}
                placeholderTextColor={darkMode ? '#fff' : '#000'}
                style={[
                  styles.modalInput,
                  darkMode ? styles.modalInputDark : styles.modalInputLight,
                ]}
              />
              <TextInput
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                placeholderTextColor={darkMode ? '#fff' : '#000'}
                style={[
                  styles.modalInput,
                  darkMode ? styles.modalInputDark : styles.modalInputLight,
                ]}
                secureTextEntry={true}
              />

              <Dropdown
                padding={9}
                data={roles}
                selectedItems={selectedRoles}
                toggleSelection={toggleSelection}
                primaryColor={darkMode ? '#181D33' : '#fff'}
                placeholder={'Select Role'}
                textColor={darkMode ? '#fff' : '#000'}
                title={'name'}
              />
              <View style={styles.modalButtonContainer}>
                <TouchableOpacity
                  style={styles.modalAddButton}
                  onPress={addUser}>
                  <Text style={styles.modalAddButtonText}>Add User</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </Pressable>
        </Pressable>
      )}

      <AssignVehiclesModal
        visible={assignVehiclesModal}
        onClose={closeAssignVehiclesModal}
        onSave={handleAssignVehicles}
        vehicles={vehicles || []}
        darkMode={darkMode}
        userData={selectedUser}
      />

      <Toast />
    </View>
  );
};

export default UserManagement;

const styles = StyleSheet.create({
  // Container styles
  container: {
    flex: 1,
    paddingHorizontal: 10,
  },
  containerLight: {
    backgroundColor: '#fff',
  },
  containerDark: {
    backgroundColor: '#181D33',
  },

  // Header styles
  header: {
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? height * 0.07 : height * 0.01,
  },
  backButton: {
    padding: 5,
  },
  nav: {
    width: 20,
    height: 20,
  },
  navLight: {
    tintColor: '#000',
  },
  navDark: {
    tintColor: '#fff',
  },
  headerTitle: {
    textAlign: 'center',
    fontSize: 18,
    right: 15,
  },

  // Search box styles
  searchBox: {
    borderWidth: 0.5,
    marginVertical: 10,
    borderRadius: 5,
    height: 35,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  searchBoxLight: {
    borderColor: 'grey',
  },
  searchBoxDark: {
    borderColor: '#fff',
  },
  searchIcon: {
    width: 18,
    height: 18,
  },
  iconLight: {
    tintColor: '#000',
  },
  iconDark: {
    tintColor: '#fff',
  },
  searchInput: {
    paddingVertical: 2,
    paddingHorizontal: 10,
    flex: 1,
  },

  // Add button styles
  addButton: {
    backgroundColor: '#00133F',
    width: 120,
    padding: 10,
    alignSelf: 'flex-end',
    borderRadius: 10,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 12,
    textAlign: 'center',
  },

  // User card styles
  userCard: {
    borderWidth: 1,
    marginVertical: 10,
    padding: 10,
    borderRadius: 10,
  },
  userCardLight: {
    borderColor: '#000',
  },
  userCardDark: {
    borderColor: '#fff',
  },
  userCardContent: {
    justifyContent: 'space-between',
    alignItems: 'center',
    flexDirection: 'row',
  },
  userInfo: {
    flexDirection: 'row',
    gap: 10,
    flexShrink: 1,
    alignContent: 'center',
  },
  userInitial: {
    backgroundColor: '#00133F',
    height: 40,
    width: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 30,
  },
  userInitialText: {
    textTransform: 'capitalize',
    color: '#fff',
  },
  userDetails: {
    flexShrink: 1,
  },
  userName: {
    // Color handled by theme styles
  },
  userEmail: {
    // Color handled by theme styles
  },
  vehicleCount: {
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 2,
  },
  actionButtons: {
    flexDirection: 'row',
  },
  actionButton: {
    borderWidth: 1,
    padding: 10,
    borderRadius: 30,
    marginLeft: 5,
  },
  actionButtonLight: {
    borderColor: '#000',
  },
  actionButtonDark: {
    borderColor: '#fff',
  },
  actionButtonText: {
    // Color handled by theme styles
  },

  // Modal styles
  modalRoot: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: width * 0.95,
    padding: 20,
    borderRadius: 10,
  },
  modalContainerLight: {
    backgroundColor: '#fff',
  },
  modalContainerDark: {
    backgroundColor: '#181D33',
  },
  modalScrollContent: {
    gap: 20,
  },
  modalHeading: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
  modalInput: {
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderRadius: 10,
    padding: 6,
  },
  modalInputLight: {
    color: '#000',
    borderColor: '#000',
  },
  modalInputDark: {
    color: '#fff',
    borderColor: '#fff',
  },
  modalButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    justifyContent: 'space-around',
  },
  modalAddButton: {
    backgroundColor: '#00133F',
    width: '40%',
    padding: 10,
    borderRadius: 10,
  },
  modalAddButtonText: {
    color: '#fff',
    fontSize: 12,
    textAlign: 'center',
  },

  // Theme-based text styles
  textLight: {
    color: '#000',
  },
  textDark: {
    color: '#fff',
  },
});
