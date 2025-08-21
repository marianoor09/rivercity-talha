import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Image,
} from 'react-native';
import {width} from '../../utils';

const MultiSelectDropdown = ({
  data,
  onSelect,
  darkMode,
  alreadySelected,
  padding = 10,
  fontSize = 15,
}) => {
  const [selectedItem, setSelectedItem] = useState(alreadySelected || []);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [dropdownData, setDropdownData] = useState(data);

  const handleSelect = item => {
    setSelectedItem(prev => [...prev, item]);
    setDropdownData(dropdownData.filter(elem => elem.label !== item.label));
    setIsDropdownOpen(false);
    onSelect([...selectedItem, item]); // Callback to pass the selected item
  };
  const sliceSelectedItem = item => {
    setSelectedItem(selectedItem.filter(elem => elem.label !== item.label));
    setDropdownData(prev => [...prev, item]);
    onSelect(selectedItem.filter(elem => elem.label !== item.label)); // Callback to pass the selected item
  };
  const dropdownStyles = {
    backgroundColor: darkMode ? '#181D33' : '#fff',
    color: darkMode ? '#fff' : '#000',
  };
  useEffect(() => {
    if (alreadySelected) {
      onSelect(selectedItem);
      setDropdownData(prev =>
        prev.filter(
          elem => !alreadySelected.some(item => item.label === elem.label),
        ),
      );
    }
  }, []);
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.dropdown,
          {backgroundColor: dropdownStyles.backgroundColor, padding},
        ]}
        onPress={() => setIsDropdownOpen(!isDropdownOpen)}>
        <View
          style={[
            styles.selectedText,
            {color: dropdownStyles.color, fontSize},
          ]}>
          {selectedItem.length > 0 ? (
            selectedItem.map((elem, index) => (
              <View
                style={{
                  backgroundColor: '#ddd',
                  height: '100%',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingHorizontal: width * 0.02,
                  borderRadius: 3,
                  gap: width * 0.02,
                }}
                key={index}>
                <Text style={{fontSize: 13, color: '#000'}}>{elem.label}</Text>
                <Text
                  style={{color: '#000', bottom: 0.5}}
                  onPress={() => sliceSelectedItem(elem)}>
                  x
                </Text>
              </View>
            ))
          ) : (
            <Text style={{color: dropdownStyles.color, fontSize}}>
              Select...
            </Text>
          )}
        </View>
        <View
          style={{
            flexDirection: 'row',
            gap: width * 0.03,
            alignItems: 'center',
          }}>
          <Image
            source={
              isDropdownOpen
                ? require('../assets/uparrow.png')
                : require('../assets/downarrow.png')
            } // Use your custom image paths
            style={[
              styles.arrowIcon,
              {
                tintColor: darkMode ? '#fff' : '#000',
              },
            ]}
          />
        </View>
      </TouchableOpacity>

      {isDropdownOpen && (
        <View
          style={[
            styles.dropdownList,
            {backgroundColor: dropdownStyles.backgroundColor},
          ]}>
          <FlatList
            data={dropdownData}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({item, index}) => (
              <TouchableOpacity
                style={styles.dropdownItem}
                onPress={() => handleSelect(item)}
                key={index}>
                <Text
                  style={[
                    styles.itemText,
                    {color: dropdownStyles.color, fontSize},
                  ]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            )}
            keyboardShouldPersistTaps="handled"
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
    width: '100%',
    zIndex: 1,
  },
  selectedText: {
    fontSize: 16,
    color: '#fff',
    flexDirection: 'row',
    gap: width * 0.03,
    width: '85%',
    flexWrap: 'wrap',
  },
  dropdownList: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    marginTop: 5,
    backgroundColor: '#181D33',
    maxHeight: 150,
    // position: 'absolute',
    paddingVertical: 0,
    // top: 40,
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

export default MultiSelectDropdown;
