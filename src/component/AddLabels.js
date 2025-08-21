import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Button,
  TouchableOpacity,
} from 'react-native';
import Toast from 'react-native-toast-message';
import ColorPicker from 'react-native-wheel-color-picker';
import {useDispatch} from 'react-redux';
import {addTicketLabel} from '../redux/main/mainThunk';

const AddLabels = ({
  id,
  getTicketDetails,
  board_id,
  onClose,
  currentStyles,
}) => {
  const [currentColor, setCurrentColor] = useState('#ffffff'); // Initial color
  const [swatchesOnly, setSwatchesOnly] = useState(false);
  const [swatchesLast, setSwatchesLast] = useState(false);
  const [labelName, setLabelName] = useState('');
  const [swatchesEnabled, setSwatchesEnabled] = useState(true);
  const [disc, setDisc] = useState(false);
  const dispatch = useDispatch();
  const onColorChange = color => {
    setCurrentColor(color);
  };

  const onColorChangeComplete = color => {
    setCurrentColor(color);
  };
  const handleSubmit = async () => {
    if (!labelName) {
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Label name should not be empty',
      });
      return;
    }
    const data = {
      hex_color: currentColor,
      name: labelName,
      board_ticket_id: id,
      board_id: board_id,
    };
    try {
      const response = await dispatch(addTicketLabel(data)).unwrap();

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: response.message,
      });
      getTicketDetails();
      onClose();
    } catch (err) {
      console.log(err);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Failed to add label',
      });
    }
  };

  return (
    <View style={styles.container}>
      <View style={{marginTop: 15}}>
        <Text style={[styles.label, {color: currentStyles.textColor}]}>
          Label Name :
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              color: currentStyles.textColor,
              borderColor: currentStyles.textColor,
            },
          ]}
          placeholder=""
          value={labelName}
          onChangeText={setLabelName}
          placeholderTextColor={currentStyles.textColor}
          keyboardType="default"
        />
      </View>
      <View style={styles.ColorPicker}>
        <ColorPicker
          color={currentColor} // Use state for color
          swatchesOnly={swatchesOnly}
          onColorChange={onColorChange}
          onColorChangeComplete={onColorChangeComplete}
          thumbSize={40}
          sliderSize={40}
          noSnap={true}
          row={false}
          swatchesLast={swatchesLast}
          swatches={swatchesEnabled}
          discrete={disc}
          wheelLodingIndicator={<ActivityIndicator size={40} />}
          sliderLodingIndicator={<ActivityIndicator size={20} />}
          useNativeDriver={false}
          useNativeLayout={false}
        />
      </View>
      <TouchableOpacity style={styles.Addfile} onPress={handleSubmit}>
        <Text style={styles.AddfileText}>Submit</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
  },
  label: {
    color: '#fff',
    fontSize: 14,
    marginBottom: 5,
    fontWeight: '300',
  },
  Addfile: {
    backgroundColor: '#00133F',
    padding: 10,
    borderRadius: 20,
  },
  AddfileText: {
    color: '#fff',
    fontSize: 15,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#fff',
    padding: 8,
    color: '#fff',
    borderRadius: 6,
    fontWeight: '300',
  },
  ColorPicker: {
    // backgroundColor: '#181D33',
    height: 400,
    padding: 14,

    borderRadius: 6,
  },
});

export default AddLabels;
