// components/UploadProgressToast.js
import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

const UploadProgressToast = ({progress, visible, currentStyles, label}) => {
  if (!visible) return null;

  return (
    <View
      style={[
        styles.toastContainer,
        {
          backgroundColor: currentStyles.textColor,
        },
      ]}>
      <Text style={[styles.text, {color: currentStyles.backgroundColor}]}>
        {label} {progress}%
      </Text>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, {width: `${progress}%`}]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    padding: 12,
    borderRadius: 12,
    zIndex: 999,
    elevation: 4,
  },
  text: {
    color: '#fff',
    fontWeight: '500',
    marginBottom: 8,
    textAlign: 'center',
  },
  progressBar: {
    width: '100%',
    height: 10,
    backgroundColor: '#555',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
  },
});

export default UploadProgressToast;
