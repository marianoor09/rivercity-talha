import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {userRoleManagement} from '../redux/main/mainThunk';
import Toast from 'react-native-toast-message';

const RoleManagementModal = ({
  visible,
  onClose,
  userId,
  getUserDetails,
  getAllMembers,
  currentUserRoles = [],
}) => {
  const {darkMode, roles} = useSelector(state => state.auth);
  const [selectedRoles, setSelectedRoles] = useState([]);
  const dispatch = useDispatch();
  useEffect(() => {
    // Initialize selected roles with current user roles
    if (currentUserRoles.length > 0) {
      setSelectedRoles(currentUserRoles.map(role => role.id));
    }
  }, [currentUserRoles, visible]);

  const toggleRole = roleId => {
    setSelectedRoles(prev => {
      if (prev.includes(roleId)) {
        return prev.filter(id => id !== roleId);
      } else {
        return [...prev, roleId];
      }
    });
  };

  const handleApply = async () => {
    try {
      const result = await dispatch(
        userRoleManagement({userId, roles: selectedRoles}),
      ).unwrap();
      Toast.show({
        type: 'success',
        text1: 'Update Successful',
        text2: result?.message,
      });
      getUserDetails();
      getAllMembers();
      onClose();
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Update Error',
        text2: 'There was a problem updating roles. Please try again.',
      });
      console.log(err);
    }
  };

  const handleCancel = () => {
    // Reset to original roles
    if (currentUserRoles.length > 0) {
      setSelectedRoles(currentUserRoles.map(role => role.id));
    } else {
      setSelectedRoles([]);
    }
    onClose();
  };

  const renderRoleItem = ({item}) => {
    const isSelected = selectedRoles.includes(item.id);

    return (
      <TouchableOpacity
        style={styles.roleItem}
        onPress={() => toggleRole(item.id)}>
        <Text style={[styles.roleText, {color: darkMode ? '#fff' : '#000'}]}>
          {item.name}
        </Text>
        <View style={[styles.checkbox, isSelected && styles.checkedBox]}>
          {isSelected && <Text style={styles.checkmark}>✓</Text>}
        </View>
      </TouchableOpacity>
    );
  };

  const currentStyles = {
    backgroundColor: darkMode ? '#181D33' : '#fff',
    textColor: darkMode ? '#fff' : '#000',
    modalBackground: darkMode ? '#29314B' : '#f5f5f5',
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View
          style={[
            styles.modalContainer,
            {backgroundColor: currentStyles.modalBackground},
          ]}>
          <View style={styles.header}>
            <Text style={[styles.headerText, {color: currentStyles.textColor}]}>
              Roles
            </Text>
            <Text style={[styles.headerText, {color: currentStyles.textColor}]}>
              Grant
            </Text>
          </View>

          <FlatList
            data={roles}
            renderItem={renderRoleItem}
            keyExtractor={item => item.id.toString()}
            style={styles.rolesList}
            showsVerticalScrollIndicator={false}
          />

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={handleCancel}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.applyButton]}
              onPress={handleApply}>
              <Text style={styles.applyButtonText}>Apply</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '90%',
    maxHeight: '80%',
    borderRadius: 15,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  rolesList: {
    maxHeight: 400,
    marginBottom: 20,
  },
  roleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 5,
    borderBottomWidth: 0.5,
    borderBottomColor: '#444',
  },
  roleText: {
    fontSize: 16,
    flex: 1,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#ccc',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkedBox: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  checkmark: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 15,
  },
  button: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#6c757d',
  },
  applyButton: {
    backgroundColor: '#00133F',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
});

export default RoleManagementModal;
