import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
} from 'react-native';

const ContactSelect = ({
  options,
  selectedValue,
  setSelectedValue,
  placeholder,
  isDarkMode,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const handleSelect = value => {
    setSelectedValue(value);
    setIsOpen(false);
  };
  const dropdownStyles = {
    backgroundColor: isDarkMode ? '#181D33' : '#fff',
    color: isDarkMode ? '#fff' : '#000',
  };

  return (
    <View style={[styles.container]}>
      <TouchableOpacity style={styles.dropdown} onPress={toggleDropdown}>
        <Image
          source={require('../assets/contactimg.png')}
          style={[
            styles.icon,
            {
              tintColor: isDarkMode ? '#fff' : '#000',
            },
          ]}
        />
        <Text style={[styles.selectedText, {color: dropdownStyles.color}]}>
          {selectedValue?.name || placeholder}
        </Text>
      </TouchableOpacity>
      {isOpen && (
        <FlatList
          data={options} // Limit to 3 options
          keyExtractor={item => item}
          renderItem={({item}) => (
            <TouchableOpacity
              style={styles.option}
              onPress={() => {
                handleSelect(item);
              }}>
              <Text style={[styles.optionText, {color: dropdownStyles.color}]}>
                {item.name}
              </Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
  },
  icon: {
    width: 14,
    height: 18,
    marginRight: 10,
  },
  selectedText: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '300',
  },
  option: {
    padding: 10,
    borderWidth: 0.5,
    borderColor: '#ccc',
    marginTop: 5,
    borderRadius: 6,
  },
  optionText: {
    color: '#fff',
    fontWeight: '300',
    fontSize: 13,
  },
});

export default ContactSelect;
