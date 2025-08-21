import React, {useState} from 'react';
import {
  View,
  StyleSheet,
  Text,
  Image,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import Toast from 'react-native-toast-message';
import {height} from '../../utils';
import {BASE_URL} from '../api/ApiServer';

const ForgetPassword = ({navigation}) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleArrow = () => {
    navigation.goBack();
  };

  const handleSubmit = async () => {
    if (!email) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    try {
      setLoading(true);
      console.log('Sending request to forgot password API with:', {email});

      const response = await fetch(`${BASE_URL}/api/password/email`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({email}),
      });

      console.log('this is my response', response);
      const result = await response.json();
      setLoading(false);
      console.log(result);
      if (response.ok) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'A verification code has been sent to your email',
        });
        setTimeout(() => {
          navigation.navigate('OTPVerification', {email});
        }, 1000);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Failed',
          text2: 'Failed to send verification code',
        });
      }
    } catch (error) {
      setLoading(false);
      console.error('Error sending request:', error);

      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'An error occurred. Please try again later.',
      });
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.arrowback} onPress={handleArrow}>
        <Image
          source={require('../assets/arrow_back.png')}
          style={styles.arrowback}
        />
      </TouchableOpacity>
      <View style={styles.maincontainer}>
        <Image
          source={require('../assets/splashscreen.png')}
          style={styles.image}
        />
        <Text style={styles.title}>Forget Password</Text>
        <Text style={styles.ForgetText}>
          Enter the email associated with your account and we'll send a
          verification code to reset your password
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Email Address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholderTextColor="#fff"
        />
        <TouchableOpacity
          onPress={handleSubmit}
          style={styles.loginButton}
          disabled={loading}>
          <Text style={styles.loginButtonText}>
            {loading ? 'Submitting...' : 'Submit'}
          </Text>
        </TouchableOpacity>
      </View>
      <Toast />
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
  maincontainer: {
    backgroundColor: '#29314B',
    // justifyContent: 'center',
    alignItems: 'center',
    width: '90%',
    // height: 500,
    borderRadius: 15,
    padding: 20,
  },
  image: {
    marginTop: 15,
    width: 70,
    height: 70,
  },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    // marginBottom: 15,
    fontSize: 16,
    width: '90%',
    color: '#fff',
    marginTop: 18,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    // paddingHorizontal: 10,
  },
  eyeIcon: {
    width: 20,
    height: 15,
    marginLeft: 10,
    position: 'absolute',
    right: 12,
    top: -1,
  },
  loginButton: {
    backgroundColor: '#00133F',
    paddingVertical: 12,
    borderRadius: 45,
    alignItems: 'center',
    width: '90%',
    marginTop: 20,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    marginTop: 20,
    color: '#FFF',
  },
  createText: {
    color: '#FFF',
    marginTop: 12,
    fontWeight: '400',
  },
  rememberMeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    // marginVertical: 10,
  },
  rememberMeText: {
    fontSize: 16,
    // marginLeft: 5,
    color: '#fff',
  },
  ForgetText: {
    color: '#fff',
    textAlign: 'left',
    fontWeight: '400',
  },
  arrowback: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? height * 0.04 : height * 0.01,
    width: 30,
    height: 30,
    padding: 5,
    left: 8,
  },
});
export default ForgetPassword;
