import React from 'react';
import {View, TouchableOpacity, StyleSheet} from 'react-native';

const RadioBtn = ({selected, onPress}) => {
  return (
    <TouchableOpacity
      onPress={selected ? () => {} : onPress}
      style={[
        styles.container,
        {
          borderColor: selected ? 'purple' : 'gray',
        },
      ]}>
      {selected && <View style={styles.circle} />}
    </TouchableOpacity>
  );
};

export default RadioBtn;
const styles = StyleSheet.create({
  container: {
    width: 20,
    height: 20,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'purple',
  },
});
