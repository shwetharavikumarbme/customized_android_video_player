// EmailOTPModal.js (updated)
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, ToastAndroid, StyleSheet, Keyboard } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import api from '../apiClient';

const EmailOTPModal = ({
  modalVisibleemail,
  setModalVisibleemail,
  postData,
  setPostData,
  isDark,
  verifiedEmail,
  setVerifiedEmail,
  handleInputChange
}) => {
  const [otp, setOTP] = useState(Array(6).fill(''));
  const otpInputs = useRef([]);
  const [otpTimer, setOtpTimer] = useState(0);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const [resendToastShown, setResendToastShown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasAutoVerified, setHasAutoVerified] = useState(false);
  const [intervalId, setIntervalId] = useState(null);

  // Auto-verify when OTP is complete
  useEffect(() => {
    const enteredOTP = otp.join('');
    if (enteredOTP.length === 6 && /^\d+$/.test(enteredOTP) && !hasAutoVerified) {
      setHasAutoVerified(true);
      handleOtpVerification();
    }
  }, [otp]);

  // Timer effect
  useEffect(() => {
    let interval;
    if (otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpTimer]);

  const handleOTPChange = (index, value) => {
    setOTP((prevOTP) => {
      const otpCopy = [...prevOTP];
      
      if (value === '') {
        otpCopy[index] = '';
        if (index > 0) {
          requestAnimationFrame(() => otpInputs.current[index - 1]?.focus());
        }
        setHasAutoVerified(false);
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

    useEffect(() => {
    if (modalVisibleemail) {
      setOtpTimer(30); // Reset timer to 30 seconds when modal opens
      setOTP(Array(6).fill('')); // Reset OTP fields
      setHasAutoVerified(false); // Reset auto-verify flag
      
      // Focus first OTP input when modal opens
      if (otpInputs.current[0]) {
        setTimeout(() => otpInputs.current[0].focus(), 100);
      }
    } else {
      // Clean up when modal closes
      setOtpTimer(0);
    }
  }, [modalVisibleemail]);
const handleOtpVerification = async () => {
  if (isButtonDisabled) return;
  setIsButtonDisabled(true);
  setTimeout(() => setIsButtonDisabled(false), 5000);

  try {
    const response = await api.post(
      '/verifyEmailOtp',
      {
        command: "verifyEmailOtp",
        email: postData.company_email_id || postData.user_email_id,
        otp: otp.join(''),
      }
    );

    if (response.data.status === "success") {
      setPostData(prevState => ({
        ...prevState,
        is_email_verified: true,
      }));
      setVerifiedEmail(postData.company_email_id || postData.user_email_id);
      Keyboard.dismiss();
      ToastAndroid.show("Email verified successfully.", ToastAndroid.SHORT);
      setModalVisibleemail(false);
      return true; // Return success status
    } else {
      ToastAndroid.show("Otp mismatch.", ToastAndroid.SHORT);
      setHasAutoVerified(false);
      return false;
    }
  } catch (error) {
    ToastAndroid.show("Error verifying otp. Please try again.", ToastAndroid.SHORT);
    setHasAutoVerified(false);
    return false;
  }
};

  const handleResendOtp = async () => {
    if (resendToastShown) return;
    setResendToastShown(true);
    setTimeout(() => setResendToastShown(false), 5000);

    try {
      const response = await api.post(
        '/resendEmailOtp',
        {
          command: "resendEmailOtp",
          email: postData.company_email_id || postData.user_email_id,
        }
      );

      if (response.data.status === "success") {
        ToastAndroid.show("Otp resent successfully.", ToastAndroid.SHORT);
        setOtpTimer(30);
        setHasAutoVerified(false);
        setOTP(Array(6).fill(''));
        if (otpInputs.current[0]) {
          otpInputs.current[0].focus();
        }
      } else {
        ToastAndroid.show(response.data.errorMessage, ToastAndroid.SHORT);
      }
    } catch (error) {

      ToastAndroid.show("Error resending OTP. Please try again.", ToastAndroid.SHORT);
    }
  };

  return (
    <Modal
      visible={modalVisibleemail}
      animationType="slide"
      onRequestClose={() => {
        setModalVisibleemail(false);
        setOTP(Array(6).fill(''));
        setHasAutoVerified(false);
      }}
      transparent={true}
    >
      <View style={[styles.modalContaineremail, { backgroundColor: isDark ? 'rgba(0,0,0,0.8)' : 'rgba(0,0,0,0.5)' }]}>
        <View style={[styles.modalContentemail, { backgroundColor: isDark ? '#1c1c1e' : '#fff' }]}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => {
              setModalVisibleemail(false);
              setOTP(Array(6).fill(''));
              setHasAutoVerified(false);
            }}
          >
            <Ionicons name="close" size={24} color={isDark ? 'white' : 'black'} />
          </TouchableOpacity>

          <Text style={[styles.modalTitleemail, { color: isDark ? 'white' : 'black' }]}>
            Enter OTP sent to {postData.company_email_id || postData.user_email_id}
          </Text>

          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => (otpInputs.current[index] = ref)}
                style={[styles.otpInput, { 
                  borderColor: isDark ? '#444' : '#ddd',
                  color: isDark ? 'white' : 'black',
                  backgroundColor: isDark ? '#2c2c2e' : '#f9f9f9'
                }]}
                value={digit}
                onChangeText={(value) => handleOTPChange(index, value)}
                onKeyPress={(event) => handleKeyPress(event, index)}
                keyboardType="numeric"
                maxLength={1}
                placeholder="•"
                placeholderTextColor="gray"
                blurOnSubmit={false}
              />
            ))}
          </View>

          <TouchableOpacity
            onPress={handleOtpVerification}
            disabled={isButtonDisabled || hasAutoVerified}
            style={[
              styles.verifyButton,
              { backgroundColor: isDark ? '#1976D2' : '#075cab' },
              (isButtonDisabled || hasAutoVerified) && { opacity: 0.6 }
            ]}
          >
            <Text style={styles.buttonText}>
              {hasAutoVerified ? 'Verifying...' : 'Verify OTP'}
            </Text>
          </TouchableOpacity>

          {otpTimer === 0 ? (
            <TouchableOpacity onPress={handleResendOtp}>
              <Text style={[styles.resendText, { color: isDark ? '#4DA8DA' : '#1976D2' }]}>
                Resend OTP
              </Text>
            </TouchableOpacity>
          ) : (
            <Text style={[styles.timerText, { color: isDark ? '#aaa' : '#666' }]}>
              Resend OTP in {otpTimer}s
            </Text>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContaineremail: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContentemail: {
    width: '90%',
    padding: 20,
    borderRadius: 10,
    elevation: 5,
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: 5,
  },
  modalTitleemail: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 20,
    textAlign: 'center',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  otpInput: {
    width: 45,
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 18,
  },
  verifyButton: {
  padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
    alignSelf: 'center', // Center the button horizontally
    width: '100%', // Make button full width of parent
    maxWidth: 120, // But limit maximum width
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  resendText: {
    textAlign: 'center',
    textDecorationLine: 'underline',
    fontWeight: 'bold',
  },
  timerText: {
    textAlign: 'center',
  },
});

export default EmailOTPModal;