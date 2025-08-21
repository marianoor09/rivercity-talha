import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Text, Image, TouchableOpacity, TextInput, Alert } from 'react-native';
import Toast from 'react-native-toast-message';

const OTPVerification = ({ route, navigation }) => {
    const [otp, setOtp] = useState(['', '', '', '',]);
    const [timer, setTimer] = useState(10);
    const [isExpired, setIsExpired] = useState(false);
    const [email, setEmail] = useState('');
    const inputRefs = useRef([]);

    const handleArrow = () => {
        navigation.goBack();
    };

    const handleOtpChange = (index, value) => {
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        if (value && index < otp.length - 1) {
            inputRefs.current[index + 1].focus();
        }
    };

    useEffect(() => {
        if (timer > 0) {
            const countdown = setInterval(() => {
                setTimer((prevTimer) => prevTimer - 2);
            }, 1000);
            return () => clearInterval(countdown);
        } else {
            setIsExpired(true);
        }
    }, [timer]);

    const verifyOtp = async () => {
        const otpString = otp.join('').trim();
        // if (isExpired) {
        //     showToast('error', 'OTP has expired. Please request a new one.');
        //     return;
        // }
        const { email } = route.params;
        try {
            const response = await fetch('https://rivercitygutters.instantsolutionslab.site/api/password/verify-otp', {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    otp: otpString,
                    email: email,
                }),
            });

            const data = await response.json();
            console.log('API Response:', data);


            if (data.status === "OTP verified. You can now reset your password.") {
                Toast.show({
                    type: 'success',
                    text1: 'OTP verified successfully!',
                });
                setTimeout(() => {
                    navigation.navigate('ResetPassword', { email: email });
                }, 1000);
            } else {
                Toast.show({
                    type: 'error',
                    text1: 'Invalid OTP. Please try again.',
                });
            }
        } catch (error) {
            console.error('Error verifying OTP:', error);
            Toast.show({
                type: 'error',
                text1: 'An error occurred. Please try again.',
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
                <Text style={styles.title}>OTP Verification</Text>
                <Text style={styles.ForgetText}>Enter OTP, You received the verification code at your email address.</Text>

                <View style={styles.otpContainer}>
                    {otp.map((digit, index) => (
                        <TextInput
                            key={index}
                            style={styles.otpInput}
                            value={digit}
                            onChangeText={(value) => handleOtpChange(index, value)}
                            keyboardType="numeric"
                            maxLength={1}
                            ref={(ref) => (inputRefs.current[index] = ref)} // Store the ref for each input
                        />
                    ))}
                </View>
                {!isExpired ? (
                    <Text style={styles.timerText}>00:0{timer}</Text>
                ) : (
                    <Text style={styles.expiredText}>OTP expired! Request a new one.</Text>
                )}
                <TouchableOpacity onPress={verifyOtp} style={styles.loginButton}>
                    <Text style={styles.loginButtonText}>Verify</Text>
                </TouchableOpacity>
            </View>
            <Toast />
        </View>
    );
}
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
        padding: 20
    },
    image: {
        marginTop: 15,
        width: 70,
        height: 70,
    },

    loginButton: {
        backgroundColor: '#00133F',
        paddingVertical: 12,
        borderRadius: 45,
        alignItems: 'center',
        width: '90%',
        marginTop: 20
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
        color: '#FFF'
    },
    ForgetText: {
        color: '#fff',
        textAlign: "left",
        fontWeight: '400'
    },
    arrowback: {
        position: "absolute",
        top: 15,
        width: 30,
        height: 30,
        left: 8
    },
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '60%',
        marginBottom: 20,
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
    otpInput: {
        width: 40,
        height: 40,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        textAlign: 'center',
        fontSize: 18,
        marginHorizontal: 5,
        color: '#fff',
        marginTop: 30
    },
    expiredText: {
        color: '#FFF'
    },
    timerText: {
        color: '#FFF'
    },
});
export default OTPVerification