import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    FlatList,
    Modal,
    StyleSheet,
    Pressable,
} from 'react-native';
import { width } from '../../utils';

const Dropdownboardlist = ({
    show = false,
    onClose = () => { },
    data,
    placeholder = 'Select an item',
    selectedItems = [],
    toggleSelection = () => console.warn('toggleSelection not provided'),
    primaryColor = '#fff',
    textColor = '#000',
    padding = 10,
    title,
    borderWidth = 1,
    onDonePress,
    selectionKey = title,
    fontSize = 13,
    borderColor = textColor,
}) => {
    // Validation
    if (!Array.isArray(data)) {
        console.error('Dropdown Error: "data" prop must be an array');
        return null;
    }

    if (!title) {
        console.error('Dropdown Error: "title" prop is required');
        return null;
    }

    const handleItemPress = async item => {
        try {
            toggleSelection?.(item);
            await onDonePress?.(item);
            onClose();
        } catch (error) {
            console.error('Dropdown item click error:', error);
        }
    };


    const renderItem = ({ item }) => {
        try {
            const isSelected =
                Array.isArray(selectedItems) &&
                selectedItems.some(
                    elem => elem?.[selectionKey] === item?.[selectionKey],
                );

            return (
                <TouchableOpacity
                    style={[
                        styles.item,
                        { backgroundColor: isSelected ? textColor : primaryColor },
                    ]}
                    onPress={() => handleItemPress(item)}
                    activeOpacity={0.8}
                >
                    <View style={{ height: 15, width: 15, borderColor: '#ccc', borderWidth: 1, backgroundColor: item.color}}></View>
                    <Text
                        style={[
                            styles.itemText,
                            { color: isSelected ? primaryColor : textColor },
                        ]}
                    >
                        {item?.[title] || 'N/A'}
                    </Text>
                </TouchableOpacity>
            );
        } catch (error) {
            console.error('Dropdown renderItem Error:', error);
            return null;
        }
    };


    // const handleDonePress = () => {
    //     try {
    //         if (onDonePress && typeof onDonePress === 'function') {
    //             onDonePress();
    //         }
    //         onClose();
    //     } catch (error) {
    //         console.error('Dropdown onDonePress Error:', error);
    //     }
    // };

    return (
        <Modal
            animationType="fade"
            transparent
            visible={show}
            onRequestClose={onClose}>
            <Pressable
                style={styles.modalContainer}
                onPress={onClose}>
                <Pressable
                    style={[styles.modalContent, { backgroundColor: primaryColor }]}
                    onPress={e => e.stopPropagation()}>

                    <FlatList
                        data={data}
                        renderItem={renderItem}
                        keyExtractor={(item, index) =>
                            (item?.[selectionKey] || index).toString()
                        }
                        style={{ marginVertical: 20 }}
                    />
                    {/* <TouchableOpacity
                        style={styles.doneButton}
                        onPress={handleDonePress}>
                        <Text style={{ color: textColor }}>Done</Text>
                    </TouchableOpacity> */}
                </Pressable>
            </Pressable>
        </Modal>
    );
};


const styles = StyleSheet.create({
    container: {},
    button: {
        padding: 8,
        borderWidth: 1,
        borderColor: '#EEEEEE',
        borderRadius: 5,
    },
    buttonText: {
        color: '#ddd',
        fontSize: 13,
        fontFamily: 'Comfortaa-Regular',
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        width: width * 0.8,
        maxHeight: 500,
        padding: 20,
        backgroundColor: '#fff',
        borderRadius: 10,
    },
    item: {
        padding: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
        flexDirection: 'row',
        alignItems: 'center',   
        gap: 10,
    },
    itemText: {
        fontSize: 16,
        color: 'grey',
    },
    doneButton: {
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        paddingVertical: 10,
        shadowColor: '#000',
    },
});


export default Dropdownboardlist;
