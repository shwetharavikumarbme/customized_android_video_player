import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ToastAndroid, StyleSheet, SafeAreaView, ScrollView, Keyboard } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

import Icon from 'react-native-vector-icons/MaterialIcons';  // Add this
import Ionicons from 'react-native-vector-icons/Ionicons';
import api from '../../apiClient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
const VerifyOTPScreen = () => {
      const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  const { selectedCategory, selectedProfile, userType, fullPhoneNumber } = route.params;

  const [otp, setOTP] = useState(['', '', '', '', '', '']);
  const otpInputs = useRef([]);
  const [resendVisible, setResendVisible] = useState(false);
  const [timer, setTimer] = useState(30);
  const [loading, setLoading] = useState(false);
  const [isResendEnabled, setIsResendEnabled] = useState(false);


  useEffect(() => {
    if (timer > 0) {
      const countdown = setInterval(() => setTimer((prev) => prev - 1), 1000);
      return () => clearInterval(countdown);
    } else {
      setResendVisible(true);
      setIsResendEnabled(true);
    }
  }, [timer]);

 
  const handleOTPChange = (index, value) => {
    setOTP((prevOTP) => {
      const otpCopy = [...prevOTP];
  
      if (value === '') {
      
        otpCopy[index] = ''; // Clear digit
  
        if (index > 0) {
         
          requestAnimationFrame(() => otpInputs.current[index - 1]?.focus()); // Ensure focus moves correctly
        }
             setHasAutoVerified(false); // Reset when deleting digits
      } else if (/^\d$/.test(value)) {
        otpCopy[index] = value;
  
        if (index < otp.length - 1 && otpCopy[index + 1] === '') {
        
          requestAnimationFrame(() => otpInputs.current[index + 1]?.focus()); // Ensure focus moves correctly
        }
           else if (otpCopy.every((digit) => digit !== '')) {
     
                  Keyboard.dismiss(); // ✅ Dismiss keyboard when all 6 digits are entered
                }
      }
  
      return otpCopy;
    });
  };
  
  const handleKeyPress = ({ nativeEvent }, index) => {

  
    if (nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
      setOTP((prevOTP) => {
        const otpCopy = [...prevOTP];
        otpCopy[index - 1] = ''; // Clear the previous digit
  

        requestAnimationFrame(() => otpInputs.current[index - 1]?.focus()); // Ensure smooth focus transition
  
        return otpCopy;
      });
    }
  };

  const [resendToastShown, setResendToastShown] = useState(false);
  const [resendToastShown1, setResendToastShown1] = useState(false);

    const [hasAutoVerified, setHasAutoVerified] = useState(false);
    useEffect(() => {
      const enteredOTP = otp.join('');
      if (enteredOTP.length === 6 && /^\d+$/.test(enteredOTP) && !hasAutoVerified) {
        setHasAutoVerified(true); // Mark as auto-verified
        handleVerifyOTP();
      }
    }, [otp]);
  
  const handleVerifyOTP = () => {

    if (resendToastShown) return; // prevent repeated messages

    setResendToastShown(true);
    setTimeout(() => setResendToastShown(false), 5000); // allow next toast after 5 sec
  
    const enteredOTP = otp.join('');

    if (enteredOTP.length !== 6 || !/^\d+$/.test(enteredOTP)) {

      ToastAndroid.show("Please enter a valid 6-digit OTP.", ToastAndroid.LONG)

      return;
    }

    api.post('verifyOtpMsg91', {
      command: 'verifyOtpMsg91',
      otp: enteredOTP,
      user_phone_number: fullPhoneNumber,
    })
      .then((res) => {
        if (res.data.type === "success") {
          navigation.navigate(userType === 'Business' ? "CompanyUserSignup" : "UserSignup", { fullPhoneNumber, selectedProfile, selectedCategory, userType });
        } else {
         
          ToastAndroid.show("Otp mismatch.", ToastAndroid.LONG)

        }
      })
      .catch((error) => {
     
        ToastAndroid.show("Error!" || error.message, ToastAndroid.LONG)

      });
  };

  const resendHandle = async () => {
    if (resendToastShown1) return; // prevent repeated messages

    setResendToastShown1(true);
    setTimeout(() => setResendToastShown1(false), 5000); // allow next toast after 5 sec
  
    setLoading(true);
    try {
      const response = await api.post(
        '/resendOtpMsg91',
        { command: 'resendOtpMsg91', user_phone_number: fullPhoneNumber }
      
      );
      setLoading(false);

      if (response.data.type === 'success') {
   
        ToastAndroid.show("A new otp has been sent to your phone number.", ToastAndroid.LONG)

        setTimer(30); // Reset the timer
        setResendVisible(false); // Hide the resend button while timer runs
        setIsResendEnabled(false);
      } else {
   
       ToastAndroid.show(response.data.message, ToastAndroid.SHORT)

      }
    } catch (error) {
      setLoading(false);

  
      ToastAndroid.show("Failed to resend otp. check your connection and try again.", ToastAndroid.LONG)

    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Icon name="arrow-back" size={24} color="#075cab" />
      </TouchableOpacity>

<View style={styles.dividerMain} />
      <ScrollView contentContainerStyle={styles.scrollViewContainer}  style={{backgroundColor:'white'}} showsVerticalScrollIndicator={false}>
        <View style={styles.marginVertical} />
        <Text style={styles.infoText}>
          Enter the OTP sent to: {fullPhoneNumber}
        </Text>
    <View style={styles.inputContainer}>
          {otp.map((_, index) => (
            <TextInput
              key={index}
              style={styles.input}
              // placeholder="•"
              placeholderTextColor="gray"
              keyboardType="numeric"
              onChangeText={(text) => handleOTPChange(index, text)}
              value={otp[index]}
              maxLength={1}
              ref={(ref) => {
                if (ref) otpInputs.current[index] = ref;
              }}
              onKeyPress={(event) => handleKeyPress(event, index)}
              blurOnSubmit={false}
            />
          ))}
        </View>

   
           <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', alignContent: 'center' }}>
             <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', alignContent: 'center' }}>
   
               {isResendEnabled ? (
                 <TouchableOpacity onPress={resendHandle} >
                   <Text style={styles.resendButtonText}>Resend OTP</Text>
                 </TouchableOpacity>
               ) : (
                 <Text style={styles.timerText}>Resend OTP in {timer} seconds</Text>
               )}
   
             </View>
   
             <View>
             <TouchableOpacity onPress={handleVerifyOTP}   style={[styles.loginbutton, resendToastShown && { opacity: 0.5 }]}   disabled={resendToastShown}>
         
                       <Ionicons name="arrow-forward-circle-outline" size={40} color="#075cab" alignSelf='flex-end' />
         
                     </TouchableOpacity>
             </View>
           </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    flex: 1,
  },
  scrollViewContainer: {
    paddingTop: 50,
    paddingHorizontal: 25,
  },
       dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
backgroundColor: '#ccc',           // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},


  marginVertical: {
    marginVertical: 50,
  },
  loginbutton:{
    // backgroundColor: "#075cab",
           // width: '100%',
           justifyContent: 'center',
           alignItems: 'center',
           borderRadius: 20,
           alignSelf: 'flex-end'
},
  resendButtonText: {
    fontSize: 18,
    fontWeight: '500',
    color: "#075cab",
    marginBottom: 10,
    textAlign: 'center',
    marginTop: 20

  },


  infoText: {
    color: 'black',
    fontSize: 15,
    fontWeight: 'bold',
    marginVertical: 30,
    textAlign: 'center', // Center align the text
  },
  backButton: {
    padding: 10,
    alignSelf: 'flex-start'
  },
  btn: {
    fontSize: 18,
    fontWeight: '500',
    color: "#075cab",
    marginBottom: 10,
  },

  inputContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    width: '100%',
    alignSelf: 'center',
    marginBottom: 20,
  },

  input: {
    width: 50,
    height: 50,
    borderColor: '#075cab',
    borderWidth: 1,
    borderRadius: 10, // More rounded edges
    fontSize: 24,
    
    color: '#075cab', // Darker text for better readability
    textAlign: 'center',
    backgroundColor: '#ffffff', // White background for inputs
    elevation: 3, // Slightly more elevation for depth
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  timerText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 20,
  },
});
export default VerifyOTPScreen;
