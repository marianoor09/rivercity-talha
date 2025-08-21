import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TouchableOpacity,
  Switch,
  Platform,
} from 'react-native';
import {width, height} from '../../utils';
import {assignVehicle} from '../redux/main/mainThunk';
import {useDispatch} from 'react-redux';

const AssignVehiclesModal = ({
  visible,
  onClose,
  onSave,
  vehicles = [],
  darkMode,
  userData,
}) => {
  const [checkedVehicles, setCheckedVehicles] = useState([]);
  const [defaultVehicle, setDefaultVehicle] = useState(null);
  const dispatch = useDispatch();

  useEffect(() => {
    if (userData?.assigned_vehicles?.length) {
      const assignedVehicleIds = userData.assigned_vehicles.map(
        vehicle => vehicle.id,
      );
      setCheckedVehicles(assignedVehicleIds);

      if (userData.default_vehicle && userData.default_vehicle !== '0') {
        setDefaultVehicle(parseInt(userData.default_vehicle));
      } else {
        const defaultVehicleFromList = userData.assigned_vehicles.find(
          vehicle => vehicle.default_vehicle && vehicle.default_vehicle !== '0',
        );
        if (defaultVehicleFromList) {
          setDefaultVehicle(defaultVehicleFromList.id);
        } else {
          setDefaultVehicle(null);
        }
      }
    } else {
      setCheckedVehicles([]);
      setDefaultVehicle(null);
    }
  }, [userData]);

  useEffect(() => {
    if (!visible) {
      if (userData?.assigned_vehicles?.length) {
        const assignedVehicleIds = userData.assigned_vehicles.map(
          vehicle => vehicle.id,
        );
        setCheckedVehicles(assignedVehicleIds);

        if (userData.default_vehicle && userData.default_vehicle !== '0') {
          setDefaultVehicle(parseInt(userData.default_vehicle));
        } else {
          const defaultVehicleFromList = userData.assigned_vehicles.find(
            vehicle =>
              vehicle.default_vehicle && vehicle.default_vehicle !== '0',
          );
          if (defaultVehicleFromList) {
            setDefaultVehicle(defaultVehicleFromList.id);
          } else {
            setDefaultVehicle(null);
          }
        }
      } else {
        setCheckedVehicles([]);
        setDefaultVehicle(null);
      }
    }
  }, [visible, userData]);

  const toggleVehicleSelection = vehicleId => {
    if (checkedVehicles.includes(vehicleId)) {
      if (defaultVehicle === vehicleId) {
        setDefaultVehicle(null);
      }
      setCheckedVehicles(checkedVehicles.filter(id => id !== vehicleId));
    } else {
      setCheckedVehicles([...checkedVehicles, vehicleId]);
    }
  };

  const toggleDefaultVehicle = vehicleId => {
    if (checkedVehicles.includes(vehicleId)) {
      if (defaultVehicle === vehicleId) {
        return;
      }
      setDefaultVehicle(vehicleId);
    }
  };

  const handleSave = async () => {
    try {
      const res = await dispatch(
        assignVehicle({
          userId: userData.id,
          assigned_vehicles: checkedVehicles,
          default_vehicle: defaultVehicle,
        }),
      ).unwrap();
      console.log(res);
    } catch (err) {
      console.log(err);
    }
    onClose();
  };

  if (!visible) return null;

  return (
    <Pressable style={styles.modalRoot} onPress={onClose}>
      <Pressable
        style={[
          styles.modalContainer,
          darkMode ? styles.modalContainerDark : styles.modalContainerLight,
        ]}
        onPress={e => e.stopPropagation()}>
        <Text
          style={[
            styles.modalTitle,
            darkMode ? styles.textDark : styles.textLight,
          ]}>
          Assign Vehicles
        </Text>

        <ScrollView
          style={styles.vehicleList}
          showsVerticalScrollIndicator={false}>
          {vehicles.map(vehicle => (
            <View key={vehicle.id} style={styles.vehicleItem}>
              <TouchableOpacity
                style={styles.checkboxContainer}
                onPress={() => toggleVehicleSelection(vehicle.id)}>
                <View
                  style={[
                    styles.checkbox,
                    checkedVehicles.includes(vehicle.id) &&
                      styles.checkboxChecked,
                  ]}>
                  {checkedVehicles.includes(vehicle.id) && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </View>
                <Text
                  style={[
                    styles.vehicleName,
                    darkMode ? styles.textDark : styles.textLight,
                  ]}>
                  {vehicle.nick_name}
                </Text>
              </TouchableOpacity>

              <Switch
                trackColor={{false: '#767577', true: '#81b0ff'}}
                thumbColor={
                  defaultVehicle === vehicle.id ? '#00133F' : '#f4f3f4'
                }
                ios_backgroundColor="#3e3e3e"
                onValueChange={() => toggleDefaultVehicle(vehicle.id)}
                value={defaultVehicle === vehicle.id}
                style={{transform: [{scale: Platform.OS === 'ios' ? 0.8 : 1}]}}
                disabled={!checkedVehicles.includes(vehicle.id)}
              />
            </View>
          ))}
        </ScrollView>

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.saveButton}
            onPress={() =>
              onSave({
                userId: userData.id,
                assigned_vehicles: checkedVehicles,
                default_vehicle: defaultVehicle,
              })
            }>
            <Text style={styles.saveButtonText}>Save</Text>
          </TouchableOpacity>
        </View>
      </Pressable>
    </Pressable>
  );
};

const styles = StyleSheet.create({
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
    width: width * 0.9,
    maxHeight: height * 0.8,
    borderRadius: 10,
    padding: 20,
  },
  modalContainerLight: {
    backgroundColor: '#fff',
  },
  modalContainerDark: {
    backgroundColor: '#1E2243',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  vehicleList: {
    maxHeight: height * 0.6,
  },
  vehicleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(150, 150, 150, 0.2)',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#00133F',
    borderRadius: 4,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#00133F',
  },
  checkmark: {
    color: '#fff',
    fontSize: 13,
  },
  vehicleName: {
    fontSize: 14,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 5,
    backgroundColor: 'transparent',
  },
  cancelButtonText: {
    fontSize: 14,
    color: '#767577',
    fontWeight: 'bold',
  },
  saveButton: {
    paddingVertical: 8,
    paddingHorizontal: 30,
    borderRadius: 5,
    backgroundColor: '#00133F',
  },
  saveButtonText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: 'bold',
  },
  textLight: {
    color: '#000',
  },
  textDark: {
    color: '#fff',
  },
});

export default AssignVehiclesModal;
