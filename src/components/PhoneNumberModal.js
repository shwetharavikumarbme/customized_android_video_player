import React, { useState, useRef, useEffect, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, ToastAndroid, StyleSheet, Keyboard } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import api from '../apiClient';
import AntDesign from 'react-native-vector-icons/AntDesign'
import { CountryCodes } from '../assets/Constants';
import { useTheme } from '../screens/ThemeContext';
import { Picker } from '@react-native-picker/picker';
import { TouchableWithoutFeedback } from 'react-native';
import { FlatList } from 'react-native';
const PhoneNumberModal = ({
  visible,
  onClose,
  onPhoneUpdate,
}) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [isOTPVerified, setIsOTPVerified] = useState(false);
  const [otp, setOTP] = useState(Array(6).fill(''));
  const otpInputs = useRef([]);
  const [otpSent, setOtpSent] = useState(false);
  const [isResendEnabled, setIsResendEnabled] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const [isButtonDisabled1, setIsButtonDisabled1] = useState(false);
  const [resendToastShown, setResendToastShown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasAutoVerified, setHasAutoVerified] = useState(false); // Track auto-verification
  const [countryVerify, setCountryVerify] = useState(true);
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const styles = useMemo(() => getStyles(isDark), [isDark]);

  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      setIsResendEnabled(true);
    }
    return () => clearInterval(interval);
  }, [timer]);

  // Auto-verify when OTP is complete
  useEffect(() => {
    const enteredOTP = otp.join('');
    if (enteredOTP.length === 6 && /^\d+$/.test(enteredOTP) && !hasAutoVerified) {
      setHasAutoVerified(true);
      handleVerifyOTP();
    }
  }, [otp]);

  const validation = () => {
    if (!phoneNumber || phoneNumber.length < 10) {
      ToastAndroid.show("Enter a valid phone number", ToastAndroid.SHORT);
      return false;
    }
    return true;
  };

  const handleOTPChange = (index, value) => {
    setOTP((prevOTP) => {
      const otpCopy = [...prevOTP];
      
      if (value === '') {
        otpCopy[index] = '';
        if (index > 0) {
          requestAnimationFrame(() => otpInputs.current[index - 1]?.focus());
        }
        setHasAutoVerified(false); // Reset when deleting digits
      } else if (/^\d$/.test(value)) {
        otpCopy[index] = value;

        if (index < otp.length - 1 && otpCopy[index + 1] === '') {
          requestAnimationFrame(() => otpInputs.current[index + 1]?.focus());
        }
        else if (otpCopy.every((digit) => digit !== '')) {
          Keyboard.dismiss();
        }
      }

      return otpCopy;
    });
  };

  const handleKeyPress = ({ nativeEvent }, index) => {
    if (nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
      setOTP((prevOTP) => {
        const otpCopy = [...prevOTP];
        otpCopy[index - 1] = '';
        requestAnimationFrame(() => otpInputs.current[index - 1]?.focus());
        return otpCopy;
      });
    }
  };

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
    user_phone_number: `${countryCode}${phoneNumber}`,
  }).then((res) => {
    setIsButtonDisabled1(false);
    if (res.data.type === "success") {
      setIsOTPVerified(true);
      ToastAndroid.show("Otp verified.", ToastAndroid.SHORT);
    } else {
      setHasAutoVerified(false); // Reset auto-verify flag on failure
      ToastAndroid.show("Otp mismatch.", ToastAndroid.SHORT);
    }
  }).catch((error) => {
    setIsButtonDisabled1(false);
    setHasAutoVerified(false); // Reset auto-verify flag on error
    ToastAndroid.show(error.message, ToastAndroid.SHORT);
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
        user_phone_number: `${countryCode}${phoneNumber}`,
      });
      setLoading(false);
      if (res.data.type === 'success') {
        ToastAndroid.show("Otp sent.", ToastAndroid.SHORT);
        setTimer(30);
        setIsResendEnabled(false);
        setHasAutoVerified(false); // Reset auto-verify flag
        setOTP(Array(6).fill('')); // Clear OTP fields
        if (otpInputs.current[0]) {
          otpInputs.current[0].focus(); // Refocus first input
        }
      }
    } catch {
      setLoading(false);
      ToastAndroid.show("Network error.", ToastAndroid.SHORT);
    }
  };

  const handleCountrySelection = (country) => {
    setCountryCode(country.value);
    setSelectedCountry(country.label);
    setCountryVerify(country.value !== '');
    setModalVisible(false);
  };

  const [modalVisible, setModalVisible] = useState(false);
  const sendOTPHandle = () => {
    if (isButtonDisabled) return;
    setIsButtonDisabled(true);
    setTimeout(() => setIsButtonDisabled(false), 5000);

    api.post('/loginUser', {
      command: 'loginUser',
      user_phone_number: `${countryCode}${phoneNumber}`,
    }).then((res) => {
      if (res.data.status === 'success') {
        ToastAndroid.show("This phone number is already exists. Use a new number.", ToastAndroid.SHORT);
      } else if (validation()) {
        setLoading(true);
        api.post('/sendOtpVerificationMsg91', {
          command: 'sendOtpVerificationMsg91',
          user_phone_number: `${countryCode}${phoneNumber}`,
        }).then((otpRes) => {
          if (otpRes.data.type === 'success') {
            ToastAndroid.show("OTP Sent.", ToastAndroid.SHORT);
            setOtpSent(true);
            setIsOTPVerified(false);
            setTimer(30);
            setIsResendEnabled(false);
            setHasAutoVerified(false); // Reset auto-verify flag
            setOTP(Array(6).fill('')); // Clear OTP fields
            setTimeout(() => {
              if (otpInputs.current[0]) {
                otpInputs.current[0].focus();
              }
            }, 100);
          }
        }).catch(() => {
          ToastAndroid.show("No internet connection.", ToastAndroid.SHORT);
        }).finally(() => setLoading(false));
      }
    }).catch(() => {
      ToastAndroid.show("No internet connection.", ToastAndroid.SHORT);
    });
  };

  const handleUpdate = () => {
    onPhoneUpdate(`${countryCode}${phoneNumber}`);
    onClose();
  };

  const [selectedCountry, setSelectedCountry] = useState('IN');
  const handleClose = () => {
    setPhoneNumber('');
    setOtpSent(false);
    setIsOTPVerified(false);
    setTimer(0);
    setOTP(Array(6).fill(''));
    setLoading(false);
    setHasAutoVerified(false); // Reset auto-verify flag
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
            <Icon name="close" size={24} color={isDark?"#fff":"black"} />
          </TouchableOpacity>

          <View style={styles.phoneInputContainer}>
            <View style={styles.countryCodeContainer}>
               <TouchableOpacity style={styles.countrySelector} onPress={() => setModalVisible(true)}>
                              <Text style={styles.countryCodeText}>
                                {selectedCountry} <AntDesign name="down" size={16} color="black" />
                              </Text>
                            </TouchableOpacity>
     <Modal
                   transparent={true}
                   visible={modalVisible}
                   animationType="slide"
                   onRequestClose={() => setModalVisible(false)}
                 >
                   <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                     <View style={styles.modalBackground}>
                       <View style={styles.modalContainer1}>
                         <FlatList
                           data={CountryCodes}
                           keyExtractor={(item, index) => `${item.label}-${item.value}-${index}`}
                           renderItem={({ item }) => (
                             <TouchableOpacity
                               style={{ padding: 10, borderBottomWidth: 1, borderColor: '#ccc' }}
                               onPress={() => handleCountrySelection(item)}
                             >
                               <Text style={styles.countryItemText}>{item.label} ({item.value})</Text>
                             </TouchableOpacity>
                           )}
                         />
                       </View>
                     </View>
                   </TouchableWithoutFeedback>
                 </Modal>
            </View>
            <TextInput
              style={styles.phoneNumberInput}
              value={phoneNumber}
              onChangeText={(text) => {
                setPhoneNumber(text);
                if (text.length === 10) {
                  Keyboard.dismiss();
                }
              }}
              placeholder="Phone number"
              keyboardType="phone-pad"
              maxLength={10}
              editable={!otpSent}
              placeholderTextColor="#999"
            />
          </View>

          {otpSent && !isOTPVerified && (
            <View>
              <View style={styles.otpInputContainer}>
                {otp.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={(input) => otpInputs.current[index] = input}
                    style={styles.inputotp}
                    value={digit}
                    onChangeText={(value) => handleOTPChange(index, value)}
                    onKeyPress={(event) => handleKeyPress(event, index)}
                    maxLength={1}
                    keyboardType="numeric"
                    placeholder="•"
                    placeholderTextColor="gray"
                    blurOnSubmit={false}
                  />
                ))}
              </View>
              <TouchableOpacity 
                onPress={handleVerifyOTP} 
                disabled={isButtonDisabled1 || hasAutoVerified} 
                style={[
                  styles.buttonSmall, 
                  (isButtonDisabled1 || hasAutoVerified) && styles.buttonDisabled
                ]}>
                <Text style={styles.buttonTextSmall}>
                  {isButtonDisabled1 ? 'Verifying...' : 'Verify OTP'}
                </Text>
              </TouchableOpacity>
              {!isResendEnabled ? (
                <Text style={styles.timerText}>Resend OTP in {timer} seconds</Text>
              ) : (
                <TouchableOpacity onPress={resendHandle}>
                  <Text style={styles.resendText}>Resend OTP</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {!otpSent && (
            <TouchableOpacity 
              onPress={sendOTPHandle} 
              disabled={isButtonDisabled} 
              style={[
                styles.buttonSmall, 
                isButtonDisabled && styles.buttonDisabled
              ]}>
              <Text style={styles.buttonTextSmall}>Get verification code</Text>
            </TouchableOpacity>
          )}

          {isOTPVerified && (
            <TouchableOpacity 
              style={styles.buttonSmall}
              onPress={handleUpdate}>
              <Text style={styles.buttonTextSmall}>Update</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
};

const getStyles = (isDark) =>
  StyleSheet.create({
    modalOverlay: {
      flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    },
    modalContainer: {
      backgroundColor: isDark ? '#1c1c1e' : '#fff',
     width: '90%',
    padding: 20,
    borderRadius: 10,
    elevation: 5,
    },
    closeButton: {
      position: 'relative',
      alignSelf: 'flex-end',
      bottom: 20,
      left: 10,
    },
    phoneInputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: isDark ? '#444' : '#ddd',
      borderRadius: 8,
      marginBottom: 15,
      backgroundColor: isDark ? '#2c2c2e' : '#f9f9f9',
      overflow: 'hidden', // Ensures child components respect the border radius
    },
    countryCodeContainer: {
      width: '20%', // 30% width for country code
      borderRightWidth: 1,
      borderRightColor: isDark ? '#444' : '#ddd',
      height: 50,
      justifyContent: 'center',
    },

  countryCodeText: {
    fontSize: 14,
    color: 'black',
    textAlign: 'center',
  },
    countryCodeInput: {
      height: '100%',
      width: '100%',

      color: isDark ? '#fff' : '#000',
      backgroundColor: 'transparent',
    },
    phoneNumberInput: {
      width: '70%', // 70% width for phone number
      height: 50,
      paddingHorizontal: 12,
      fontSize: 16,
      color: isDark ? '#fff' : '#000',
    },
    // ... (keep all your other existing styles)
    inputotp: {
      width: 45,
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 18,
    },
    otpInputContainer: {
   flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    },
    timerText: {
      textAlign: 'center',
      marginTop: 5,
      color: '#FF0000',
    },
    buttonSmall: {
      backgroundColor: '#1976D2',
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: 20,
      marginVertical: 8,
      alignSelf: 'center',
      minWidth: 150,
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 2,
    },
    buttonTextSmall: {
      color: 'white',
      textAlign: 'center',
      fontSize: 14,
      fontWeight: '500',
    },
    buttonDisabled: {
      opacity: 0.6,
      backgroundColor: '#90CAF9',
    },
    resendText: {
      color: '#FF0000',
      textAlign: 'center',
      marginTop: 5,
      fontWeight: '500',
      textDecorationLine: 'underline',
    },

  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    height: 200
  },
  modalContainer1: {
    width: '70%',
    backgroundColor: 'white',
    borderRadius: 10,
    height: 300
  },
  countryItem: {
    paddingVertical: 10,
  },
  countryItemText: {
    fontSize: 16,
    color: "black",
    marginLeft: 5,
    fontWeight: "400"

  },
  });

export default PhoneNumberModal;