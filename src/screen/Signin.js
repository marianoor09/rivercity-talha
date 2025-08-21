import React, {useState, useEffect} from 'react';
import {
  View,
  StyleSheet,
  Text,
  Image,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import CheckBox from '@react-native-community/checkbox';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useDispatch} from 'react-redux';
import {loginUser} from '../redux/main/mainThunk';

const Signin = ({navigation}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  useEffect(() => {
    const checkLoginStatus = async () => {
      const userToken = await AsyncStorage.getItem('userToken');
      if (userToken) {
        navigation.navigate('BottomScreen', {userEmail: email});
      }
    };

    checkLoginStatus();
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    try {
      const result = await dispatch(loginUser({email, password}));
      console.log(result);
      if (loginUser.fulfilled.match(result)) {
        Toast.show({
          type: 'success',
          text1: 'Login Successful',
          text2: 'You have successfully logged in!',
        });
        setTimeout(() => {
          navigation.reset({
            index: 0,
            routes: [{name: 'BottomScreen', params: {userEmail: email}}],
          });
        }, 1000);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Login Failed',
          text2: 'Invalid email or password',
        });
      }
    } catch (error) {
      setLoading(false);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'An error occurred. Please try again later.',
      });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.maincontainer}>
        <Image
          source={require('../assets/splashscreen.png')}
          style={styles.image}
        />
        <Text style={styles.title}>Welcome Back</Text>
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholderTextColor="#fff"
        />
        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#fff"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!isPasswordVisible}
            autoCapitalize="none"
          />
          <TouchableOpacity onPress={togglePasswordVisibility}>
            <Image
              source={
                isPasswordVisible
                  ? require('../assets/eye-open.png')
                  : require('../assets/eye-closed.png')
              }
              style={styles.eyeIcon}
            />
          </TouchableOpacity>
        </View>
        <View style={styles.CheckboxArea}>
          <View style={styles.rememberMeContainer}>
            <CheckBox
              disabled={false}
              value={rememberMe}
              onValueChange={setRememberMe}
              style={{
                transform: [{scale: Platform.OS === 'ios' ? 0.8 : 1}],
                top: Platform.OS === 'ios' ? 3 : 0,
              }}
              tintColors={{true: '#fff', false: '#ccc'}}
            />
            <Text style={styles.rememberMeText}>Remember me</Text>
          </View>
          <Text
            onPress={() => navigation.navigate('ForgetPassword')}
            style={styles.rememberMeText}>
            Forget Password
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleLogin}
          style={styles.loginButton}
          disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.loginButtonText}>Login</Text>
          )}
        </TouchableOpacity>
        <Text style={styles.createText}>
          Don’t have an account yet?{' '}
          <Text
            onPress={() => navigation.navigate('Signup')}
            style={[
              styles.createText,
              {fontWeight: 'bold', textDecorationLine: 'underline'},
            ]}>
            Create account
          </Text>
        </Text>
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
    // marginTop: 20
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
    marginBottom: 30,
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
    fontSize: 14,
    // marginLeft: 5,
    color: '#fff',
  },
  CheckboxArea: {
    width: '90%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    marginBottom: 60,
  },
});
export default Signin;
