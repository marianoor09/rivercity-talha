import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Image,
} from 'react-native';

const CustomDropdown = ({
  data,
  onSelect,
  darkMode,
  padding = 10,
  fontSize = 15,
  dropdownListStyle,
  dropdownInputStyle,
}) => {
  const [selectedItem, setSelectedItem] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const handleSelect = item => {
    setSelectedItem(item);
    setIsDropdownOpen(false);
    onSelect(item); // Callback to pass the selected item
  };
  const dropdownStyles = {
    backgroundColor: darkMode ? '#181D33' : '#fff',
    color: darkMode ? '#fff' : '#000',
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          dropdownInputStyle ? dropdownInputStyle : styles.dropdown,
          {
            backgroundColor: dropdownInputStyle
              ? dropdownInputStyle.backgroundColor
              : dropdownStyles.backgroundColor,
            padding,
          },
        ]}
        onPress={() => setIsDropdownOpen(!isDropdownOpen)}>
        <Text
          style={[
            styles.selectedText,
            {
              color: dropdownInputStyle
                ? dropdownInputStyle.color
                : dropdownStyles.color,
              fontSize,
            },
          ]}>
          {selectedItem ? selectedItem.label : 'Select an item'}
        </Text>
        <Image
          source={
            isDropdownOpen
              ? require('../assets/uparrow.png')
              : require('../assets/downarrow.png')
          } // Use your custom image paths
          style={[
            styles.arrowIcon,
            {
              tintColor: dropdownInputStyle
                ? dropdownInputStyle.color
                : darkMode
                ? '#fff'
                : '#000',
            },
          ]}
        />
      </TouchableOpacity>

      {isDropdownOpen && (
        <View
          style={[
            dropdownListStyle ? dropdownListStyle : styles.dropdownList,
            {
              backgroundColor: dropdownListStyle
                ? dropdownListStyle.backgroundColor
                : dropdownStyles.backgroundColor,
            },
          ]}>
          <FlatList
            data={data}
            keyExtractor={(item, index) => index.toString()}
            contentContainerStyle={{
              margin: 5,
            }}
            renderItem={({item}) => (
              <TouchableOpacity
                style={styles.dropdownItem}
                onPress={() => handleSelect(item)}>
                <Text
                  style={[
                    styles.itemText,
                    {
                      color: dropdownListStyle
                        ? dropdownListStyle.color
                        : dropdownStyles.color,
                      fontSize,
                    },
                  ]}>
                  {item.label || item.name}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  dropdown: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    // backgroundColor: 'transparent',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    color: '#fff',
    zIndex: 1000,
  },
  selectedText: {
    fontSize: 16,
    color: '#fff',
  },
  dropdownList: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    marginTop: 5,
    backgroundColor: '#181D33',
    maxHeight: 150,
    position: 'absolute',
    top: 40,
    // width: 170,
    width: '100%',
    zIndex: 100000,
  },
  dropdownItem: {
    padding: 10,
  },
  itemText: {
    fontSize: 16,
    color: '#fff',
  },
  arrowIcon: {
    width: 10,
    height: 10,
  },
});

export default CustomDropdown;
