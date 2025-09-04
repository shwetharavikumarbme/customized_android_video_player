

import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Modal, ToastAndroid,
  StyleSheet, Keyboard, Alert
} from 'react-native';

import api from '../apiClient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FastImage from 'react-native-fast-image';
import RNRestart from 'react-native-restart';
import { useTheme } from '../screens/ThemeContext';
import Ionicons from 'react-native-vector-icons/Ionicons';
const OtpDeleteModal = ({
  isVisible,
  onClose,
  phoneNumber,

}) => {
  const [otp, setOTP] = useState(Array(6).fill(''));
  const [otpSent, setOtpSent] = useState(false);
  const [isOTPVerified, setIsOTPVerified] = useState(false);
  const [hasAutoVerified, setHasAutoVerified] = useState(false);
  const [isButtonDisabled1, setIsButtonDisabled1] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isResendEnabled, setIsResendEnabled] = useState(false);
  const [resendToastShown, setResendToastShown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(true); // initial confirm prompt

  const otpInputs = useRef([]);

  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);

  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => setTimer(prev => prev - 1), 1000);
    } else {
      setIsResendEnabled(true);
    }
    return () => clearInterval(interval);
  }, [timer]);

  useEffect(() => {
    const enteredOTP = otp.join('');
    if (enteredOTP.length === 6 && /^\d+$/.test(enteredOTP) && !hasAutoVerified) {
      setHasAutoVerified(true);
      handleVerifyOTP();
    }
  }, [otp]);

  const handleVerifyOTP = () => {
    if (isButtonDisabled1) return;
    setIsButtonDisabled1(true);

    const enteredOTP = otp.join('');
    if (enteredOTP.length !== 6 || !/^\d+$/.test(enteredOTP)) {
      ToastAndroid.show("Please enter a valid 6-digit OTP.", ToastAndroid.SHORT);
      setIsButtonDisabled1(false);
      return;
    }

    api.post('/verifyOtpMsg91', {
      command: 'verifyOtpMsg91',
      otp: enteredOTP,
      user_phone_number: phoneNumber,
    }).then((res) => {
      setIsButtonDisabled1(false);
      if (res.data.type === "success") {
        setIsOTPVerified(true);
        ToastAndroid.show("OTP verified.", ToastAndroid.SHORT);
        handleDeleteAccount(); // ✅ Call delete account here
      } else {
        setHasAutoVerified(false);
        ToastAndroid.show("OTP mismatch.", ToastAndroid.SHORT);
      }
    }).catch(() => {
      setIsButtonDisabled1(false);
      setHasAutoVerified(false);
      ToastAndroid.show("Network error", ToastAndroid.SHORT);
    });
  };

  const resendHandle = async () => {
    if (resendToastShown) return;
    setResendToastShown(true);
    setTimeout(() => setResendToastShown(false), 5000);
    setLoading(true);
    try {
      const res = await api.post('/sendOtpVerificationMsg91', {
        command: 'sendOtpVerificationMsg91',
        user_phone_number:phoneNumber,
      });
      setLoading(false);
      if (res.data.type === 'success') {
        ToastAndroid.show("OTP sent.", ToastAndroid.SHORT);
        setTimer(30);
        setIsResendEnabled(false);
        setHasAutoVerified(false);
        setOTP(Array(6).fill(''));
        if (otpInputs.current[0]) otpInputs.current[0].focus();
      }
    } catch {
      setLoading(false);
      ToastAndroid.show("Network error", ToastAndroid.SHORT);
    }
  };

  const sendOTPHandle = async () => {
    try {
      const res = await api.post('/sendOtpVerificationMsg91', {
        command: 'sendOtpVerificationMsg91',
        user_phone_number: phoneNumber,
      });
      if (res.data.type === 'success') {
        ToastAndroid.show("OTP sent.", ToastAndroid.SHORT);
        setOtpSent(true);
        setIsOTPVerified(false);
        setTimer(30);
        setIsResendEnabled(false);
        setHasAutoVerified(false);
        setOTP(Array(6).fill(''));
        setTimeout(() => otpInputs.current[0]?.focus(), 100);
      }
    } catch {
      ToastAndroid.show("No internet connection", ToastAndroid.SHORT);
    }
  };

  const handleDeleteAccount = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      const res = await api.post('/deleteAccount', {
        command: 'deleteAccount',
        user_phone_number: phoneNumber,
      });

      if (res.data.status === 'success') {
        ToastAndroid.show("Account deleted", ToastAndroid.SHORT);
        await AsyncStorage.clear();
        await AsyncStorage.removeItem('normalUserData');
        await AsyncStorage.removeItem('NormalUserlogintimeData');
        FastImage.clearDiskCache();
        FastImage.clearMemoryCache();
        RNRestart.Restart();
      } else {
        ToastAndroid.show("Account deletion failed", ToastAndroid.SHORT);
      }
    } catch {
      ToastAndroid.show("No internet connection", ToastAndroid.SHORT);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleOTPChange = (index, value) => {
    setOTP((prevOTP) => {
      const otpCopy = [...prevOTP];
      if (value === '') {
        otpCopy[index] = '';
        if (index > 0) otpInputs.current[index - 1]?.focus();
        setHasAutoVerified(false);
      } else if (/^\d$/.test(value)) {
        otpCopy[index] = value;
        if (index < otp.length - 1) otpInputs.current[index + 1]?.focus();
        else Keyboard.dismiss();
      }
      return otpCopy;
    });
  };

  const handleKeyPress = ({ nativeEvent }, index) => {
    if (nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
      const newOTP = [...otp];
      newOTP[index - 1] = '';
      setOTP(newOTP);
      otpInputs.current[index - 1]?.focus();
    }
  };

  const handleClose = () => {
    setOtpSent(false);
    setIsOTPVerified(false);
    setTimer(0);
    setOTP(Array(6).fill(''));
    setLoading(false);
    setHasAutoVerified(false);
    setShowConfirm(true);
    onClose();
    
  };

  useEffect(() => {
  if (isVisible) {
    setShowConfirm(true);
    setOtpSent(false);
    setIsOTPVerified(false);
    setTimer(0);
    setOTP(Array(6).fill(''));
    setLoading(false);
    setHasAutoVerified(false);
  }
}, [isVisible]);


  return (
    <Modal visible={isVisible} transparent animationType="slide" onRequestClose={handleClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
             <TouchableOpacity onPress={onClose} style={styles.closeIconContainer}>
            <Ionicons name="close" size={24} color={isDark ? 'white' : 'black'} />
          </TouchableOpacity>

          {showConfirm ? (
            <>
         



                            <View style={styles.warningContainer}>
                <Ionicons name="warning" size={30} color={isDark ? 'white' : 'orange'} />
                <Text style={styles.modalTitle}>Confirm Deletion</Text>
              </View>
     

              <Text style={styles.deletionText}>
              Are you sure you want to delete your account?{'\n\n'}By
                  confirming, you will permanently lose all data associated with
                  this account, including your  posts in the
                  article and forum sections, comments, uploaded files (images,
                  videos, documents), and transaction details. Along with all associated data, within 5 business days. This action is
                  irreversible. {'\n\n'}
                <Text style={styles.deletionText1}>Do you wish to proceed?</Text>
              </Text>
              <View style={styles.buttonContainer}>
                <TouchableOpacity style={styles.confirmButton} onPress={() => {
                  setShowConfirm(false);
                  sendOTPHandle();
                }}>
                  <Text style={styles.confirmButtonText}>Yes</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
                  <Text style={styles.cancelButtonText}>No</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
                    <Text style={styles.modalTitle}>Enter the OTP sent to:{phoneNumber}</Text>
              <View style={styles.otpContainer}>
                {otp.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={(ref) => otpInputs.current[index] = ref}
                    style={styles.otpBox}
                    value={digit}
                    onChangeText={(value) => handleOTPChange(index, value)}
                    onKeyPress={(event) => handleKeyPress(event, index)}
                    maxLength={1}
                    keyboardType="numeric"
                    placeholder="•"
                    placeholderTextColor="gray"
                  />
                ))}
              </View>
              <TouchableOpacity
                onPress={handleVerifyOTP}
                disabled={isButtonDisabled1 || hasAutoVerified}
                style={[
                  styles.verifyButton,
                  (isButtonDisabled1 || hasAutoVerified) && styles.buttonDisabled
                ]}
              >
                <Text style={styles.verifyButtonText}>
                  {isButtonDisabled1 ? 'Verifying...' : 'Verify OTP'}
                </Text>
              </TouchableOpacity>
              {!isResendEnabled ? (
                <Text style={styles.timerText}>Resend OTP in {timer} seconds</Text>
              ) : (
                <TouchableOpacity onPress={resendHandle} style={styles.resendButton}>
                  <Text style={styles.resendButtonText}>Resend OTP</Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>
      </View>
    </Modal>
  );
};

const getStyles = (isDark) => StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
      },
      modalContainer: {
        backgroundColor: isDark ? '#1e1e1e' : '#ffffff',
        borderRadius: 12,
        padding: 20,
        width: '95%',
        elevation: 5,
      },
closeIconContainer: {
  alignSelf: 'flex-end',
//   marginBottom: 30,
  backgroundColor: isDark ? '#333' : '#f0f0f0',
  borderRadius: 20,
  padding: 2,
  elevation: 4,
  shadowColor: '#000',
  shadowOpacity: 0.2,
  shadowOffset: { width: 0, height: 2 },
  shadowRadius: 4,
},


      warningContainer: {
        alignItems: 'center',
        marginBottom: 15,
      },
      modalTitle: {
        fontSize: 18,
        fontWeight: '400',
        color: isDark ? '#ffffff' : '#000000',
        textAlign: 'center',
     
      },
      deletionText: {
        fontSize: 16,
        color: isDark ? 'white' : '#333' ,
        textAlign: 'center', // Centered message
        lineHeight: 22,
        marginBottom: 25,
      },
      deletionText1: {
        fontWeight: 'bold',
        color: isDark ? '#ff6666' : '#cc0000',
      },
      buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
  
      },
   
      otpContainer: {
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        marginTop: 25,
        marginBottom: 20,
},
otpBox: {
    width: 45,
    height: 50,
    borderRadius: 10,
    borderWidth: 1.5,
    textAlign: 'center',
    fontSize: 18,
    color: isDark ? '#fff' : '#000',
    backgroundColor: isDark ? '#2a2a2a' : '#f5f5f5',
    borderColor: isDark ? '#555' : '#ccc',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 4,
    elevation: 1,
},
confirmButton: {
  flex: 1,
  backgroundColor: isDark ? '#ff4d4d' : '#ffe6e6',
  paddingVertical: 10,
  marginRight: 10,
  borderRadius: 8,
  alignItems: 'center',
},

cancelButton: {
  flex: 1,
  backgroundColor: isDark ? '#444' : '#e0e0e0',
  paddingVertical: 10,
  marginLeft: 10,
  borderRadius: 8,
  alignItems: 'center',
},

confirmButtonText: {
  color: isDark ? '#fff' : '#ff0000',
  fontWeight: 'bold',
  fontSize: 18,
},

cancelButtonText: {
  color: isDark ? '#ddd' : '#555',
  fontWeight: 'bold',
  fontSize: 18,
},

verifyButton: {
    alignSelf: 'center', // Centers the button horizontally
    width: 120, // Adjusted width for a more prominent button
    paddingVertical: 6, // Vertical padding inside the button

    borderRadius: 15, // Slightly rounded corners for a modern look
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#075cab', // Border color for the button
    borderColor:isDark?"#2c2c2e":"#075cab",
    borderWidth: 1, // Increased border width for better visibility
    marginVertical: 20, // Vertical margin for spacing
backgroundColor:isDark?"#2c2c2e":"white",
    elevation: 2, // More pronounced shadow on Android
    shadowColor: '#000', // Shadow color for iOS and Android
    shadowOpacity: 0.12,
    shadowRadius: 10, 
    shadowOffset: { width: 0, height: 4 },
},

resendButton: {
    alignSelf: 'center', // Centers the button horizontally
    width: 120, // Adjusted width for a more prominent button
    paddingVertical: 6, // Vertical padding inside the button
    paddingHorizontal: 10, // Increased horizontal padding for better touch target
    borderRadius: 15, // Slightly rounded corners for a modern look
    alignItems: 'center',
    justifyContent: 'center',

    borderColor:isDark?"#2c2c2e":"#FF0000",
    borderWidth: 1, // Increased border width for better visibility
 
backgroundColor:isDark?"#2c2c2e":"white",
    elevation: 2, // More pronounced shadow on Android
    shadowColor: '#000', // Shadow color for iOS and Android
    shadowOpacity: 0.12,
    shadowRadius: 10, 
    shadowOffset: { width: 0, height: 4 },
},



verifyButtonText: {
  color: isDark?'#fff':'#075cab',
  fontSize: 14,
  fontWeight: '400',
  letterSpacing: 1,
},
      resendContainer: {
        alignItems: 'center',
        marginTop: 15,
      },
     
      resendButtonText: {
  
        color:isDark?"#fff":"#FF0000",
        fontWeight: 'bold',
      },
      timerText: {
        color: isDark ? '#cccccc' : '#555555',
        textAlign:'center'
      },
    });

export default OtpDeleteModal;
