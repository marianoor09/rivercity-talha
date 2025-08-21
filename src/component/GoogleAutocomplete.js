import React, {useEffect, useState} from 'react';
import {
  View,
  TextInput,
  FlatList,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
} from 'react-native';
import axios from 'axios';
const GOOGLE_API_KEY = 'AIzaSyBHEMZs4Oyzs2617F5qZQmYzGcAoedfOFM';
const GoogleAutocomplete = ({
  onSelect,
  location,
  setLocation,
  currentStyles,
  darkMode,
}) => {
  const [places, setPlaces] = useState([]);
  const [isLocationSelected, setIsLocationSelected] = useState(false);
  
  const onLocationSelect = async item => {
    const address = item.placePrediction.text.text;
    const placeId = item.placePrediction.placeId;
    
    setIsLocationSelected(true);
    
    try {
      // Fetch place details to get coordinates and address components
      const response = await axios.get(
        `https://places.googleapis.com/v1/places/${placeId}?fields=location,addressComponents`,
        {
          headers: {
            'X-Goog-Api-Key': GOOGLE_API_KEY,
          },
        },
      );
      
      const locationData = response.data.location;
      const addressComponents = response.data.addressComponents || [];
      const lat = locationData.latitude;
      const lng = locationData.longitude;

      // Extract city from address components
      let city = '';
      for (const comp of addressComponents) {
        if (comp.types.includes('locality')) {
          city = comp.longText;
          break;
        }
      }
      if (!city) {
        // fallback: try administrative_area_level_2
        for (const comp of addressComponents) {
          if (comp.types.includes('administrative_area_level_2')) {
            city = comp.longText;
            break;
          }
        }
      }
      if (!city) {
        // fallback: try administrative_area_level_1
        for (const comp of addressComponents) {
          if (comp.types.includes('administrative_area_level_1')) {
            city = comp.longText;
            break;
          }
        }
      }
      
      // Pass complete location data including coordinates, city, and full address
      await onSelect({
        address: address,
        lat: lat,
        lng: lng,
        city: city,
      });
      
      setPlaces([]);
    } catch (error) {
      console.error('Error fetching place details:', error);
      // Fallback to just address if coordinates fetch fails
      await onSelect({
        address: address,
        lat: null,
        lng: null,
        city: '',
      });
      setPlaces([]);
    }
  };
  
  const fetchPlaces = async text => {
    if (isLocationSelected) {
      setIsLocationSelected(false);
      return;
    }
    setLocation(text);
    if (!text) {
      setPlaces([]);
      return;
    }
    try {
      const response = await axios.post(
        'https://places.googleapis.com/v1/places:autocomplete',
        {
          input: text,
          locationRestriction: {
            rectangle: {
              low: {
                latitude: 24.396308,
                longitude: -125.0,
              },
              high: {
                latitude: 49.384358,
                longitude: -66.93457,
              },
            },
          },
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': GOOGLE_API_KEY,
          },
        },
      );
      setPlaces(response.data.suggestions || []);
    } catch (error) {
      console.error('Error fetching places:', error.response);
    }
  };

  return (
    <View style={{flex: 1}}>
      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Address *"
          value={location}
          onChangeText={text => {
            fetchPlaces(text);
            // Also update the location state for manual typing
            setLocation(text);
          }}
          multiline
          style={[styles.textInput, {color: darkMode ? '#F5F5F5' : '#333'}]}
          placeholderTextColor={darkMode ? '#F5F5F5' : '#333'}
        />
        {location?.length > 0 && (
          <Pressable
            onPress={() => {
              setLocation('');
              setPlaces([]);
            }}>
            <Text style={[styles.clearText, {color: currentStyles.textColor}]}>
              ✕
            </Text>
          </Pressable>
        )}
      </View>

      <FlatList
        data={places}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <TouchableOpacity
            onPress={() => onLocationSelect(item)}
            key={item.placePrediction.placeId}>
            <Text
              style={{
                padding: 10,
                borderBottomWidth: 1,
                borderBottomColor: '#ddd',
                color: '#999',
              }}>
              {item.placePrediction?.text?.text}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

export default GoogleAutocomplete;
const styles = StyleSheet.create({
  searchInputContainer: {
    flexDirection: 'row',
    marginVertical: 26,
  },
  inputContainer: {
    flex: 1,
    borderWidth: 1,
    flexDirection: 'row',
    borderColor: '#ccc',
    padding: 8,
    borderRadius: 6,
    fontWeight: '300',
  },
  textInput: {
    flex: 1,
    width: '100%',
    padding: 0,
    fontFamily: 'Comfortaa-Regular',
  },
  clearText: {
    color: '#888',
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
});
