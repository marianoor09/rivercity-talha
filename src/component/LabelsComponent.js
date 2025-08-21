import React, {useRef} from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Pressable,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import {useDispatch} from 'react-redux';
import {deleteTicketLabel, toggleTicketLabel} from '../redux/main/mainThunk';

const LabelsComponent = ({
  data,
  ticketid,
  getBoardLabels,
  getBoardDetails,
  currentStyles,
}) => {
  const labels = data;
  const dispatch = useDispatch();
  const toggleLabel = async id => {
    try {
      const data = {
        ticket_id: ticketid,
        board_label_id: id,
      };
      const res = await dispatch(toggleTicketLabel(data)).unwrap();
      getBoardLabels();
      getBoardDetails();
    } catch (err) {
      console.log(err);
    }
  };
  const deleteLabel = async id => {
    try {
      const data = {
        board_label_id: id,
      };
      const res = await dispatch(deleteTicketLabel(data)).unwrap();
      getBoardLabels();
      getBoardDetails();
    } catch (err) {
      console.log(err);
    }
  };
  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {labels.map((item, index) => (
          <View key={index} style={styles.colorMainBox}>
            <View style={[styles.colorBox, {backgroundColor: item.hex_color}]}>
              <Text
                style={[
                  styles.colorBoxText,
                  {color: item.hex_color === '#fffff'},
                ]}>
                {item.name}
              </Text>
            </View>
            <TouchableOpacity onPress={() => toggleLabel(item.id)}>
              {item?.ticket_label.length > 0 &&
              item.id === item.ticket_label[0].board_label_id ? (
                <Image
                  source={require('../assets/Checksquare.png')}
                  style={[
                    styles.colorselection,
                    {
                      tintColor: currentStyles.textColor,
                    },
                  ]}
                />
              ) : (
                <View
                  style={{
                    borderWidth: 3,
                    borderRadius: 2,
                    marginRight: 3,
                    borderColor: currentStyles.textColor,
                    padding: 10,
                  }}
                />
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => deleteLabel(item.id)}>
              <Image
                source={require('../assets/trash-2.png')}
                style={[
                  styles.colorselection,
                  {tintColor: currentStyles.textColor},
                ]}
              />
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexShrink: 1,
    marginTop: 8,
  },
  colorMainBox: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  colorBox: {
    padding: 10,
    borderWidth: 1,
    width: '79%',
    borderTopEndRadius: 6,
    borderTopStartRadius: 6,
    borderStartEndRadius: 6,
  },
  colorBoxText: {
    color: '#fff',
    textTransform: 'capitalize',
  },
  colorselection: {
    width: 30,
    height: 30,
  },
});

export default LabelsComponent;
