







import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, SafeAreaView, ScrollView, ToastAndroid, PermissionsAndroid } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { Keyboard } from 'react-native';
import Message1 from '../../components/Message1';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { getMessaging, getToken } from '@react-native-firebase/messaging';
import { getApp } from '@react-native-firebase/app';

import api from '../../apiClient';
import { useTheme } from '../ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DeviceInfo from 'react-native-device-info';
import { NetworkInfo } from 'react-native-network-info';
import Geolocation from 'react-native-geolocation-service';

const LoginVerifyOTPScreen = () => {
    const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  // const { fullPhoneNumber, userid } = route.params;
    const { fullPhoneNumber, userid ,email} = route.params;

const { refreshUserData } = useTheme();
  const [otp, setOTP] = useState(Array(6).fill('')); // Initialize OTP state with empty strings

  const otpInputs = useRef([]);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(30);
  const [isResendEnabled, setIsResendEnabled] = useState(false);
  const isProcessing = useRef(false);

  const [fcmToken, setFcmToken] = useState('');

  const [showAlert, setShowAlert] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');

  const [alertIconType, setAlertIconType] = useState('success');

  useEffect(() => {
    const fetchFcmToken = async () => {
      try {
        // Get the default app instance
        const app = getApp();
        
        // Get the messaging instance
        const messaging = getMessaging(app);

        // Get FCM token
        const token = await getToken(messaging);
        
        if (token && token !== fcmToken) {
          setFcmToken(token);
        }
      } catch (error) {
        console.error('Error getting FCM token:', error);
      }
    };

    fetchFcmToken();
  }, [fcmToken]);



  useEffect(() => {
    if (timer > 0) {
      const countdown = setTimeout(() => setTimer((prev) => prev - 1), 1000);
      return () => clearTimeout(countdown);
    } else {
      setIsResendEnabled(true); // Enable resend button when timer hits 0
    }
  }, [timer]);
  const [hasAutoVerified, setHasAutoVerified] = useState(false);
  useEffect(() => {
    const enteredOTP = otp.join('');
    if (enteredOTP.length === 6 && /^\d+$/.test(enteredOTP) && !hasAutoVerified) {
      setHasAutoVerified(true); // Mark as auto-verified
      handleVerifyOTP();
    }
  }, [otp]);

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



  const handleVerifyOTP = async () => {

    if (resendToastShown) return; // prevent repeated messages

    setResendToastShown(true);
    setTimeout(() => setResendToastShown(false), 5000); // allow next toast after 5 sec
  
    if (isProcessing.current) return;
    const enteredOTP = otp.join('');
  
    if (enteredOTP.length !== 6 || !/^\d+$/.test(enteredOTP)) {

  
      ToastAndroid.show("Please enter a valid 6-digit OTP.", ToastAndroid.SHORT)


      return;
    }
    isProcessing.current = true;
    setLoading(true);

    try {
      let response;
  
      if (fullPhoneNumber) {
        // Phone verification API call
        response = await api.post(
          '/verifyOtpMsg91',
          { command: 'verifyOtpMsg91', otp: enteredOTP, user_phone_number: fullPhoneNumber },
        
        );
      } else if (email) {
        // Email verification API call
        response = await api.post(
          '/sendEmailOtp',
          { command: 'verifyEmailOtp', otp: enteredOTP, email: email },
        
        );
      }
  
      setLoading(false);

      if (response.data.status === "success" || response.data.type === "success" ) {
        refreshUserData(); 
        await handleLoginSuccess(userid); // Handle login success
        await createUserSession(userid);  // Create user session after OTP verification

        ToastAndroid.show("Successfully logged in.", ToastAndroid.SHORT)


      } else {
        handleError(response.data);  // Handle error if OTP verification fails

      }
    } catch {
      setLoading(false);

 
      ToastAndroid.show("You don't have an internet connection.", ToastAndroid.SHORT)


    } finally {
      setLoading(false);
      isProcessing.current = false;
    }
  };


  const createUserSession = async (userId) => {
    try {

      if (!userId || !fcmToken) {
  
      ToastAndroid.show('Missing user data.', ToastAndroid.SHORT);
      return;
    }

  

    const [deviceId, deviceName, userAgent, ipAddress] = await Promise.all([
      DeviceInfo.getUniqueId(),
      DeviceInfo.getDeviceName(),
      DeviceInfo.getUserAgent(),
      NetworkInfo.getIPV4Address()
    ]);



    if (!deviceId || !deviceName || !userAgent || !ipAddress) {
     
      ToastAndroid.show('Device info error.', ToastAndroid.SHORT);
      return;
    }

    // Optional: Get location if permission granted
 
    const deviceInfo = {
   
      deviceName,
     
      osVersion: DeviceInfo.getSystemVersion(),
      appVersion: DeviceInfo.getVersion(),
      os: Platform.OS,
      userAgent,
      ipAddress,
    
    };

   

    // 🔐 Only proceed if all critical data is present
    if ( !deviceName || !ipAddress || !userAgent) {

      ToastAndroid.show('Device verification failed.', ToastAndroid.SHORT);
      return;
    }


      const response = await api.post('/createUserSession', {
        command: 'createUserSession',
        user_id: userId,
        fcm_token: fcmToken,
    deviceInfo:deviceInfo
      },
      );

      if (response.data.status === 'success') {
        const sessionId = response.data.data.session_id;
        await AsyncStorage.setItem('userSession', JSON.stringify({ sessionId }));

      } else {
        Alert.alert('Session Creation Failed', response.data.message || 'Something went wrong!');
      }
    } catch (error) {
  
      ToastAndroid.show("You don't have an internet connection", ToastAndroid.SHORT)
    }
  };




  const handleLoginSuccess = async (userid) => {
    try {
      const userResponse = await api.post(
        '/getUserDetails',
        { command: "getUserDetails", user_id: userid },
      );
  
      const fetchedUserData = userResponse.data.status_message;

  
      const currentTime = Math.floor(Date.now() / 1000);
  
      // Skip subscription check for BME_ADMIN and BME_EDITOR
      if (fetchedUserData.user_type !== "BME_ADMIN" && 
          fetchedUserData.user_type !== "BME_EDITOR" && 
          fetchedUserData.subscription_expires_on < currentTime) {
        // Get the formatted expiration date
        const formattedExpirationDate = formatTimestamp(fetchedUserData.subscription_expires_on);
    
        // Show alert before navigation
        Alert.alert(
          "Your subscription has expired!",
          `Your subscription expired on ${formattedExpirationDate}. Please renew your subscription.`,
          [
            {
              text: "OK",
              onPress: () => {
                if (fetchedUserData.user_type === "company") {
                  navigation.navigate('CompanySubscriptionLogin', { userId: userid, userDetails: fetchedUserData });
                } else {
                  navigation.navigate('UserSubscriptionLogin', { userId: userid, userDetails: fetchedUserData });
                }
              }
            }
          ]
        );
        return;
      }
  
      switch (fetchedUserData.user_type) {
        case 'users':
          await handleNormalUser(fetchedUserData);
          break;
        case 'company':
          await handleCompanyUser(userid);
          break;
        case 'BME_ADMIN':
        case 'BME_EDITOR':
          await AsyncStorage.setItem('AdminUserData', JSON.stringify(fetchedUserData));
          navigation.reset({
            index: 0,
            routes: [{ name: 'AdminBottom' }],
          });
          break;
        default:

      }
    } catch (error) {
    
    }
  };
  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp * 1000); // Convert to milliseconds
    const day = date.getDate();
    const month = date.getMonth() + 1; // Months are 0-indexed, so we add 1
    const year = date.getFullYear();

    // Return the formatted date as day/month/year
    return `${day}/${month}/${year}`;
  };


  const handleNormalUser = async (userData) => {
    try {
      await AsyncStorage.setItem('normalUserData', JSON.stringify(userData));
      // navigation.navigate('UserBottom');
      navigation.reset({
        index: 0,
        routes: [{ name: 'UserBottom' }],
      });


    } catch (error) {
  
      ToastAndroid.show("You don't have an internet connection", ToastAndroid.SHORT)
    }
  };

  const handleCompanyUser = async (userid) => {
    try {
      const companyResponse = await api.post(
        '/getCompanyDetails',
        { command: "getCompanyDetails", company_id: userid },
   
      );

      const companyData = companyResponse.data.status_message;

      const currentTime = Math.floor(Date.now() / 1000);
      if (companyData.subscription_expires_on < currentTime) {

        Alert.alert(
          "Your subscription has expired!",
          " renew your subscription."
        );
        navigation.navigate('CompanySubscriptionLogin', { userId: userid, companyDetails: companyData });
        return;
      }

      const adminApproval = companyData.admin_approval;
      if (adminApproval === "Approved") {
        await handleCompanyApproval(companyData);
      } else if (adminApproval === 'Approved') {
        await handleCompanyApproval(companyData);
      } else if (adminApproval === "Rejected") {
        Alert.alert("Your company has been rejected. Press OK to Delete Account");
      }
    } catch (error) {
  
    }
  };

  const handleCompanyApproval = async (companyData) => {
    try {
      // Save company data without any alert logic
      await AsyncStorage.setItem('CompanyUserData', JSON.stringify(companyData));

      // Navigate to the company dashboard
      // navigation.navigate('CompanyBottom');
      navigation.reset({
        index: 0,
        routes: [{ name: 'CompanyBottom' }],
      });


    } catch (error) {
      ToastAndroid.show("You don't have an internet connection", ToastAndroid.SHORT)
    }
  };



  const handleError = (data) => {
    const message = data.type === "error" ? data.message : "An error occurred.";
 
     ToastAndroid.show("Otp mismatch.", ToastAndroid.SHORT)
  };


  const [resendToastShown1, setResendToastShown1] = useState(false);
  const resendHandle = async () => {
    if (isProcessing.current) return;  // Prevent duplicate clicks
    if (resendToastShown1) return; // prevent repeated messages
    setHasAutoVerified(false); // Reset the auto-verify flag
    setOTP(Array(6).fill('')); // Clear OTP fields
    if (otpInputs.current[0]) {
      otpInputs.current[0].focus(); // Refocus first input
    }
    setResendToastShown1(true);
    setTimeout(() => setResendToastShown1(false), 5000); // allow next toast after 5 sec
  
    isProcessing.current = true;
    setLoading(true);
    try {
      let response;
  
      if (fullPhoneNumber) {
        // Phone resend OTP API call
        response = await api.post(
          '/resendOtpMsg91',
          { command: 'resendOtpMsg91', user_phone_number: fullPhoneNumber },
         
        );
      } else if (email) {
        // Email resend OTP API call
        response = await api.post(
          '/resendEmailOtp',
          { command: 'resendEmailOtp', email: email },
       
        );
      }

      setLoading(false);
      if (response.data.type === 'success' || response.data.status === "success") {


   
        ToastAndroid.show("A new otp has been sent to your phone.", ToastAndroid.SHORT)

        setTimer(30); // Restart the timer
        setIsResendEnabled(false); // Disable the resend button
      } else {


        ToastAndroid.show(response.data.message, ToastAndroid.SHORT)


      }
    } catch (error) {
      setLoading(false);
   
      ToastAndroid.show("Failed to resend otp. check your connection.", ToastAndroid.SHORT)


    } finally {
      setLoading(false);
      isProcessing.current = false;
    }
  };




  return (
<View style={[styles.container, { }]}>

      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Icon name="arrow-back" size={24} color="#075cab" />
      </TouchableOpacity>
<View style={styles.dividerMain} />

      <ScrollView contentContainerStyle={styles.scrollViewContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.marginVertical} />
        <Text style={styles.infoText}>
          Enter the OTP sent to: {fullPhoneNumber||email}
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
      <Message1
        visible={showAlert}
        title={alertTitle}
        iconType={alertIconType}
        onOk={() => {
          setShowAlert(false);

        }}
      />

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

  resendButtonText: {
    fontSize: 18,
    fontWeight: '500',
    color: "#075cab",

    textAlign: 'center',


  },

  loginbutton:{
       // backgroundColor: "#075cab",
              // width: '100%',
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: 20,
              alignSelf: 'flex-end'
  }
,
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

  },
});

export default LoginVerifyOTPScreen;







