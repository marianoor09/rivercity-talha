import React, { useState } from 'react';
import { View, StyleSheet, Text, Image, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import Toast from 'react-native-toast-message';

const ResetPassword = ({ route, navigation }) => {
    const { email } = route.params;
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
    const [loading, setLoading] = useState(false);
    
    const togglePasswordVisibility = () => {
        setIsPasswordVisible(!isPasswordVisible);
    };

    const toggleConfirmPasswordVisibility = () => {
        setIsConfirmPasswordVisible(!isConfirmPasswordVisible);
    };

    const handleArrow = () => {
        navigation.goBack();
    };

    const handleResetPassword = async () => {
        if (password !== confirmPassword) {
            Toast.show({
                type: 'error',
                text1: 'Passwords do not match',
            });
            return;
        }

        setLoading(true);

        try {
            const response = await fetch('https://rivercitygutters.instantsolutionslab.site/api/password/reset', {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: email, // Include email in the request body
                    password: password,
                    password_confirmation: confirmPassword,
                }),
            });

            // Log response to console for debugging
            console.log('Response:', response);
            const data = await response.json();
            console.log('Response Data:', data);

            if (response.ok) {
                setLoading(false);
                Toast.show({
                    type: 'success',
                    text1: 'Password reset successfully',
                });
                setTimeout(() => {
                    navigation.navigate('Signin');
                }, 1000);
            } else {
                setLoading(false);
                Toast.show({
                    type: 'error',
                    text1: data.message || 'Error resetting password',
                });
            }
        } catch (error) {
            console.log('Error:', error);
            setLoading(false);
            Toast.show({
                type: 'error',
                text1: 'Network error, please try again later',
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
                <Text style={styles.title}>Reset Password</Text>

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
                <TouchableOpacity style={styles.loginButton} onPress={handleResetPassword} disabled={loading}>
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.loginButtonText}>Reset Password</Text>
                    )}
                </TouchableOpacity>

                <Text style={styles.createText}>
                    Already have an account?{' '}
                    <Text
                        onPress={() => navigation.navigate('Signin')}
                        style={[styles.createText, { fontWeight: 'bold', textDecorationLine: 'underline' }]}
                    >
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
        marginTop: 18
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
        top: -1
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
        color: '#FFF'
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
        color: '#fff'
    },
    CheckboxArea: {
        width: '80%',
        flexDirection: 'row',
        alignItems: "center",
        justifyContent: 'space-between',
        marginTop: 18,
        marginBottom: 60
    },
    arrowback: {
        position: "absolute",
        top: 15,
        width: 30,
        height: 30,
        left: 8
    }
});
export default ResetPassword