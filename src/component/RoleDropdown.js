import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Image } from 'react-native';

const RoleDropdown = ({ data, onSelect, darkMode }) => {
    const [selectedItem, setSelectedItem] = useState(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const handleSelect = (item) => {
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
                style={[styles.dropdown]}
                onPress={() => setIsDropdownOpen(!isDropdownOpen)}
            >
                <Text style={[styles.selectedText]}>
                    {selectedItem ? selectedItem.name : 'Please Select Role'}
                </Text>
                <Image
                    source={isDropdownOpen ? require('../assets/uparrow.png') : require('../assets/downarrow.png')} // Use your custom image paths

                    style={[
                        styles.arrowIcon,
                    ]}
                />
            </TouchableOpacity>

            {isDropdownOpen && (
                <View style={[styles.dropdownList]}>
                    <FlatList
                        data={data}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={styles.dropdownItem}
                                onPress={() => handleSelect(item)}
                            >
                                <Text style={[styles.itemText]}>{item.name}</Text>
                            </TouchableOpacity>
                        )}
                    />
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginTop: 20,
    },
    dropdown: {
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
        padding: 10,
        borderRadius: 5,
        backgroundColor: 'transparent',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        color: '#fff',
        zIndex: 1000,
        width: "90%"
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
        // maxHeight: 150,
        position: "absolute",
        top: 40,
        width: "87%",
        zIndex: 100000
    },
    dropdownItem: {
        padding: 10,
    },
    itemText: {
        fontSize: 16,
        color: '#fff',
    },
    arrowIcon: {
        width: 12,
        height: 12,
    },
});

export default RoleDropdown;
