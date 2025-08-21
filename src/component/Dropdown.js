// import React, {useState} from 'react';
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   FlatList,
//   Modal,
//   StyleSheet,
//   Button,
//   Pressable,
// } from 'react-native';
// import {width} from '../../utils';
// const Dropdown = ({
//   data,
//   placeholder,
//   selectedItems,
//   toggleSelection,
//   primaryColor,
//   textColor,
//   padding,
//   title,
//   borderWidth = 1,
//   onDonePress,
//   selectionKey = title,
//   fontSize = 13,
//   borderColor = textColor,
// }) => {
//   const [modalVisible, setModalVisible] = useState(false);

//   const renderItem = ({item}) => {
//     const isSelected =
//       (selectedItems &&
//         selectedItems?.length > 0 &&
//         selectedItems?.some(
//           elem => elem[selectionKey] === item[selectionKey],
//         )) ||
//       null;
//     return (
//       <TouchableOpacity
//         style={[
//           styles.item,
//           {backgroundColor: isSelected ? textColor : primaryColor},
//         ]}
//         onPress={() => toggleSelection(item)}
//         activeOpacity={0.8}>
//         <Text
//           style={[
//             styles.itemText,
//             {color: isSelected ? primaryColor : textColor},
//           ]}>
//           {item[title]}
//         </Text>
//       </TouchableOpacity>
//     );
//   };

//   return (
//     <View style={styles.container}>
//       <TouchableOpacity
//         style={[styles.button, {padding, borderColor, borderWidth}]}
//         onPress={() => setModalVisible(true)}>
//         <Text style={[styles.buttonText, {color: textColor, fontSize}]}>
//           {selectedItems?.length > 0
//             ? selectedItems?.map(elem => elem[title]).join(', ')
//             : placeholder}
//         </Text>
//       </TouchableOpacity>

//       <Modal
//         animationType="fade"
//         transparent={true}
//         visible={modalVisible}
//         onRequestClose={() => setModalVisible(false)}>
//         <Pressable
//           style={styles.modalContainer}
//           onPress={() => setModalVisible(false)}>
//           <Pressable
//             style={[styles.modalContent, {backgroundColor: primaryColor}]}>
//             <FlatList
//               data={data}
//               renderItem={renderItem}
//               keyExtractor={(item, index) => index.toString()}
//               style={{marginVertical: 20}}
//             />
//             <TouchableOpacity
//               style={{
//                 backgroundColor: primaryColor,
//                 justifyContent: 'center',
//                 alignItems: 'center',
//                 elevation: 20,
//                 paddingVertical: 10,
//                 shadowColor: '#000',
//               }}
//               onPress={() => {
//                 setModalVisible(false);
//                 onDonePress && onDonePress();
//               }}>
//               <Text style={{color: textColor}}>Done</Text>
//             </TouchableOpacity>
//           </Pressable>
//         </Pressable>
//       </Modal>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     // flex: 1,
//   },
//   button: {
//     padding: 8,
//     borderWidth: 1,
//     borderColor: '#EEEEEE',
//     borderRadius: 5,
//   },
//   buttonText: {
//     color: '#ddd',
//     fontSize: 13,
//     fontFamily: 'Comfortaa-Regular',
//   },
//   modalContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: 'rgba(0,0,0,0.5)',
//   },
//   modalContent: {
//     width: width * 0.8,
//     maxHeight: 500,
//     padding: 20,
//     backgroundColor: '#fff',
//     borderRadius: 10,
//   },
//   item: {
//     padding: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: '#ccc',
//   },
//   selectedItem: {
//     backgroundColor: '#d3f9d8',
//   },
//   itemText: {
//     fontSize: 16,
//     color: 'grey',
//   },
// });

// export default Dropdown;
import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Modal,
  StyleSheet,
  Pressable,
} from 'react-native';
import {width} from '../../utils';

const Dropdown = ({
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
  onOpen,
  selectionKey = title,
  fontSize = 13,
  borderColor = textColor,
}) => {
  const [modalVisible, setModalVisible] = useState(false);

  // Validate props
  if (!Array.isArray(data)) {
    console.error('Dropdown Error: "data" prop must be an array');
    return null;
  }

  if (!title) {
    console.error('Dropdown Error: "title" prop is required');
    return null;
  }

  const renderItem = ({item}) => {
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
            {backgroundColor: isSelected ? textColor : primaryColor},
          ]}
          onPress={() => {
            if (typeof toggleSelection === 'function') {
              toggleSelection(item);
            } else {
              console.warn('toggleSelection is not a function');
            }
          }}
          activeOpacity={0.8}>
          <Text
            style={[
              styles.itemText,
              {color: isSelected ? primaryColor : textColor},
            ]}>
            {item?.[title] || 'N/A'}
          </Text>
        </TouchableOpacity>
      );
    } catch (error) {
      console.error('Dropdown renderItem Error:', error);
      return null;
    }
  };

  const handleDonePress = () => {
    try {
      setModalVisible(false);
      if (onDonePress && typeof onDonePress === 'function') {
        onDonePress();
      }
    } catch (error) {
      console.error('Dropdown onDonePress Error:', error);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, {padding, borderColor, borderWidth}]}
        onPress={() => {
          setModalVisible(true);
          if (onOpen && typeof onOpen === 'function') {
            onOpen();
          }
        }}>
        <Text style={[styles.buttonText, {color: textColor, fontSize}]}>
          {Array.isArray(selectedItems) && selectedItems.length > 0
            ? selectedItems.map(elem => elem?.[title] ?? 'Unknown').join(', ')
            : placeholder}
        </Text>
      </TouchableOpacity>

      <Modal
        animationType="fade"
        transparent
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}>
        <Pressable
          style={styles.modalContainer}
          onPress={() => setModalVisible(false)}>
          <Pressable
            style={[styles.modalContent, {backgroundColor: primaryColor}]}
            onPress={e => e.stopPropagation()}>
            <FlatList
              data={data}
              renderItem={renderItem}
              keyExtractor={(item, index) =>
                (item?.[selectionKey] || index).toString()
              }
              style={{marginVertical: 20}}
            />
            <TouchableOpacity
              style={styles.doneButton}
              onPress={handleDonePress}>
              <Text style={{color: textColor}}>Done</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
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

export default Dropdown;
