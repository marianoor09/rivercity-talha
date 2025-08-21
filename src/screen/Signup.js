import React, {useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  Text,
  Image,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import Toast from 'react-native-toast-message';
import RoleDropdown from '../component/RoleDropdown';
import {useDispatch} from 'react-redux';
import {getAllRoles, registerUser} from '../redux/main/mainThunk';

const Signup = ({navigation}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);
  const [loading, setLoading] = useState(false);
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState('');
  const dispatch = useDispatch();
  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  const toggleConfirmPasswordVisibility = () => {
    setIsConfirmPasswordVisible(!isConfirmPasswordVisible);
  };

  const handleRegister = async () => {
    if (!fullName || !email || !password || !confirmPassword) {
      Toast.show({
        type: 'error',
        text1: 'Missing Fields',
        text2: 'Please fill out all fields.',
      });
      return;
    }

    if (password !== confirmPassword) {
      Toast.show({
        type: 'error',
        text1: 'Passwords Do Not Match',
        text2: 'Please ensure your passwords match.',
      });
      return;
    }

    try {
      const result = await dispatch(
        registerUser({name: fullName, email, password, role_id: selectedRole}),
      );

      if (registerUser.fulfilled?.match(result)) {
        Toast.show({
          type: 'success',
          text1: 'Registration Successful',
          text2: 'You have successfully registered!',
        });

        setTimeout(() => {
          navigation.navigate('Signin');
        }, 1000);
      } else {
        console.error('Registration Error:', result.payload);
        Toast.show({
          type: 'error',
          text1: 'Registration Failed',
          text2: result.payload?.message || 'An error occurred.',
        });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'An unexpected error occurred. Please try again later.',
      });
    }
  };

  const handleSelect = selectedItem => {
    setSelectedRole(selectedItem.id);
  };

  const Filteritems = [
    {label: 'Id', value: 1},
    {label: 'Date', value: 2},
    {label: 'Name', value: 3},
  ];
  const getRoles = async () => {
    try {
      const response = await dispatch(getAllRoles()).unwrap();
      setRoles(response.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    getRoles();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.maincontainer}>
        <Image
          source={require('../assets/splashscreen.png')}
          style={styles.image}
        />
        <Text style={styles.title}>Hi, Get Started Now </Text>

        <TextInput
          style={styles.input}
          placeholder="Full Name"
          value={fullName}
          onChangeText={setFullName}
          autoCapitalize="none"
          placeholderTextColor="#fff"
        />

        <RoleDropdown data={roles} onSelect={handleSelect} />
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

        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.input}
            placeholder="Confirm Password"
            placeholderTextColor="#fff"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!isConfirmPasswordVisible}
            autoCapitalize="none"
          />
          <TouchableOpacity onPress={toggleConfirmPasswordVisibility}>
            <Image
              source={
                isConfirmPasswordVisible
                  ? require('../assets/eye-open.png')
                  : require('../assets/eye-closed.png')
              }
              style={styles.eyeIcon}
            />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          onPress={handleRegister}
          style={styles.loginButton}
          disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.loginButtonText}>Register</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.createText}>
          Already have an account?{' '}
          <Text
            onPress={() => navigation.navigate('Signin')}
            style={[
              styles.createText,
              {fontWeight: 'bold', textDecorationLine: 'underline'},
            ]}>
            Sign in to account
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
    marginTop: 50,
    // marginBottom:30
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
  CheckboxArea: {
    width: '80%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    marginBottom: 60,
  },
});
export default Signup;
