import React, {useEffect} from 'react';
import {View, Image, StyleSheet} from 'react-native';
import {useDispatch} from 'react-redux';
import {setToken} from '../redux/main/mainSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import {fetchUserDetails} from '../redux/main/mainThunk';

const SplashScreen = ({navigation}) => {
  const dispatch = useDispatch();

  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const token = await AsyncStorage.getItem('userToken');
        await new Promise(resolve => setTimeout(resolve, 3000)); // Simulate loading
        // Retrieve the userToken and email from AsyncStorage
        dispatch(setToken(token));
        if (token) {
          console.log(token);
          navigation.navigate('BottomScreen');
          await dispatch(fetchUserDetails()).unwrap();
        } else {
          navigation.navigate('Signin');
        }
      } catch (error) {
        console.error('Error checking login status:', error);
      }
    };

    checkLoginStatus();
  }, []);

  return (
    <View style={styles.container}>
      <Image
        source={require('../assets/splashscreen.png')}
        style={styles.image}
      />
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#181D33',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: 200,
    height: 200,
  },
});
export default SplashScreen;
