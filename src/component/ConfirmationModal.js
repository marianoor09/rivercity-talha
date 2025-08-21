import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React from 'react';
import {width} from '../../utils';
const ConfirmationModal = ({onClose, text, onConfirm, loading, isDarkMode}) => {
  const lightModeStyles = {
    backgroundColor: '#fff',
    textColor: '#000',
  };

  const darkModeStyles = {
    backgroundColor: '#181D33',
    textColor: '#fff',
  };

  const currentStyles = isDarkMode ? darkModeStyles : lightModeStyles;
  const {textColor, backgroundColor} = currentStyles;
  return (
    <TouchableOpacity
      disabled={loading}
      onPress={onClose}
      style={styles.vettedModal}
      activeOpacity={1}>
      <TouchableOpacity
        style={[
          {
            padding: 15,
            borderRadius: 10,
            backgroundColor: backgroundColor,
            borderColor: textColor,
            width: width * 0.9,
          },
        ]}
        activeOpacity={1}>
        <Text style={{color: textColor}}>{text}</Text>
        <View style={styles.AddFileContainer}>
          <TouchableOpacity
            onPress={onConfirm}
            style={styles.Addfile}
            disabled={loading}>
            {loading ? (
              <ActivityIndicator size={10} color={'#fff'} />
            ) : (
              <Text style={styles.AddfileText}>Yes</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.Addfile}
            disabled={loading}
            onPress={onClose}>
            <Text style={styles.AddfileText}>No</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};
export default React.memo(ConfirmationModal);
const styles = StyleSheet.create({
  vettedModal: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  AddFileContainer: {
    width: '90%',
    justifyContent: 'flex-end',
    flexDirection: 'row',
    padding: 10,
    gap: 10,
  },
  Addfile: {
    backgroundColor: '#00133F',
    width: 100,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
  },
  AddfileText: {
    color: '#fff',
    fontSize: 12,
    textAlign: 'center',
  },
});
