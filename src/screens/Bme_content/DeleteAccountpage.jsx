import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ToastAndroid,
  StyleSheet,
  Keyboard,
  SafeAreaView,
} from 'react-native';

import RNRestart from 'react-native-restart';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import api from '../../apiClient';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DeleteAccountpage = ({ navigation }) => {

  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpInputs = useRef([]);
  const [otpSent, setOtpSent] = useState(false);
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [mobileNumber, setMobileNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [showMobileInput, setShowMobileInput] = useState(true);



  const handleDelete = async () => {
    if (resendToastShown) return; // prevent all toasts if already shown

    setResendToastShown(true);
   setTimeout(() => setResendToastShown(false), 5000); // reset after 5 sec
    const fullPhoneNumber = countryCode + mobileNumber;

    try {
      const res = await api.post('/deleteAccount', {
        command: 'deleteAccount',
        user_phone_number: fullPhoneNumber,
      });

      if (res.data.status === 'success') {
        ToastAndroid.show("Account deleted successfully", ToastAndroid.SHORT);
        navigation.goBack(); // Optional: go back after success
      } else {
        ToastAndroid.show(res.data.errorMessage, ToastAndroid.SHORT);
      }
    } catch (error) {
     
    }
  };

  const handleOTPChange = (index, value) => {
    if (/^[0-9a-zA-Z]$/.test(value) || value === '') {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      if (value && index < otp.length - 1) {
        otpInputs.current[index + 1]?.focus();
      }
    }
  };


    const [resendToastShown, setResendToastShown] = useState(false);
    // const [isButtonDisabled, setIsButtonDisabled] = useState(false); // optional
    

  const handleSendOtp = async () => {


    if (resendToastShown) return; // prevent all toasts if already shown

       setResendToastShown(true);
      setTimeout(() => setResendToastShown(false), 5000); // reset after 5 sec
    if (!mobileNumber) {
      return ToastAndroid.show("Please enter your mobile number", ToastAndroid.SHORT);
    } else if (mobileNumber.length < 10) {
      return ToastAndroid.show("Mobile number must be exactly 10 digits", ToastAndroid.SHORT);
    }

    try {
      setLoading(true);
      const res = await api.post('/sendOtpDeleteAccountMsg91', {
        command: 'sendOtpDeleteAccountMsg91',
        user_phone_number: countryCode + mobileNumber,
      });

      if (res.data?.type === 'success') {
        setOtpSent(true);
        setShowMobileInput(false);
        ToastAndroid.show("OTP sent successfully", ToastAndroid.SHORT);
      } else {
        ToastAndroid.show(res.data.errorMessage, ToastAndroid.SHORT);
      }
    } catch {

    } finally {
      setLoading(false);
    }
  };
  const [resendToastShown1, setResendToastShown1] = useState(false);
  const handleVerifyOtp = async () => {
    if (resendToastShown1) return; // prevent all toasts if already shown

    setResendToastShown1(true);
   setTimeout(() => setResendToastShown1(false), 5000); // reset after 5 sec
    const fullPhoneNumber = countryCode + mobileNumber;
    const enteredOTP = otp.join('');
  
    // Check if OTP is empty
    if (!enteredOTP || enteredOTP.length < 4) {
      ToastAndroid.show('Please enter the OTP', ToastAndroid.SHORT);
      return;
    }
  
    try {
      setLoading(true);
      const response = await api.post('/verifyOtpMsg91', {
        command: 'verifyOtpMsg91',
        otp: enteredOTP,
        user_phone_number: fullPhoneNumber,
      });
  
      if (response.data.type === 'success') {
        setIsOtpVerified(true);
        await handleDelete(); 

            
      await AsyncStorage.clear();

      RNRestart.Restart();
      } else {
        // OTP mismatch
        ToastAndroid.show('OTP mismatch', ToastAndroid.SHORT);
      }
    } catch {
      ToastAndroid.show('Error verifying OTP', ToastAndroid.SHORT);
    } finally {
      setLoading(false);
    }
  };
  const handleVerifyOtpAuto = async (enteredOTP) => {
  const fullPhoneNumber = countryCode + mobileNumber;

  try {
    setLoading(true);
    const response = await api.post('/verifyOtpMsg91', {
      command: 'verifyOtpMsg91',
      otp: enteredOTP,
      user_phone_number: fullPhoneNumber,
    });

    if (response.data.type === 'success') {
      setIsOtpVerified(true);
      ToastAndroid.show("OTP Verified!", ToastAndroid.SHORT);

      await handleDelete();
      await AsyncStorage.clear();
      RNRestart.Restart();
    } else {
      ToastAndroid.show('OTP mismatch. Try again.', ToastAndroid.SHORT);
      setOtp(['', '', '', '', '', '']); // clear OTP
      otpInputs.current[0]?.focus(); // focus on first box
    }
  } catch {
    ToastAndroid.show('Error verifying OTP', ToastAndroid.SHORT);
  } finally {
    setLoading(false);
  }
};

  
  return (


<SafeAreaView style={[styles.container1]}>
<TouchableOpacity
  onPress={() =>
    navigation.goBack()
  }
  style={styles.backButton}
>
  <Icon name="arrow-left" size={24} color="#075cab" />
  
</TouchableOpacity>


<View style={styles.dividerMain} />
<KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1,backgroundColor:'white' }}>
      <ScrollView contentContainerStyle={{ padding: 10,backgroundColor:'white',paddingBottom:'60%'}} showsVerticalScrollIndicator={false} onScrollBeginDrag={()=>Keyboard.dismiss()}>
        <View style={{ alignItems: 'center' }}>
          <Image source={require('../../images/homepage/logo.jpeg')} style={styles.logo} />
          <Text style={styles.title}>We’re Sorry to See You Go!</Text>
          <Text style={styles.text}>To delete your account, follow the steps below:</Text>
        </View>

        <View >
  <Text style={styles.label}>
    <Text style={styles.title}>1. Enter Your Phone Number:</Text> Provide the phone number associated with your account.
  </Text>
  <Text style={styles.label}>
    <Text style={styles.title}>2. Get OTP (One-Time Password):</Text> Click the "Send OTP" button to receive a verification code via SMS.
  </Text>
  <Text style={styles.label}>
    <Text style={styles.title}>3. Verify OTP:</Text> Enter the OTP you received to confirm your identity.
  </Text>
  <Text style={styles.label}>
    <Text style={styles.title}>4. Submit Account Deletion Request:</Text> Click "Delete My Account" to complete the process.
  </Text>
          <Text style={styles.title}>What Happens Next?</Text>
          <Text style={styles.text}>Your account will be permanently deleted, along with all associated data within 5 business days.</Text>
          <Text style={styles.text}>You will permanently lose all data associated with this account,
including your posts in the article and forum sections,
comments, uploaded files (images, videos, documents), and transaction details.</Text>
          <Text style={styles.linkText}>Once deleted, you will no longer have access to your account.</Text>
          <Text style={styles.title}>Changed Your Mind?</Text>
          <Text style={styles.text}>If you wish to return, you are always welcome! Simply sign up again to create a new account.</Text>
        </View>

        <Text style={[styles.title, { backgroundColor: 'whitesmoke', alignSelf: 'center' }]}>
          Request Account Deletion
        </Text>

        {showMobileInput && (
          <View >
            <Text style={styles.number}>Enter your Mobile Number :</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TextInput
                style={styles.countryInput}
                value={countryCode}
                onChangeText={setCountryCode}
                editable={false}
              />
              <TextInput
                style={styles.mobileInput}
                keyboardType="numeric"
                placeholder="Mobile number"
                value={mobileNumber}
                onChangeText={setMobileNumber}
                maxLength={10}
                placeholderTextColor={"gray"}
              />
            </View>
            <TouchableOpacity
              onPress={handleSendOtp}
              disabled={resendToastShown}
          
              style={[styles.primaryBtn, resendToastShown && { opacity: 0.5 }]} 
            >

              <Text style={styles.btnText}> Send OTP</Text>
            </TouchableOpacity>
          </View>
        )}

        {otpSent && !isOtpVerified && (
          <View style={{ marginTop: 0, alignItems: 'center' }}>
            <Text style={[styles.number,{textAlign:'flex-start'}]}>Enter OTP :</Text>
            <View style={{ flexDirection: 'row', marginVertical: 10 }}>
{otp.map((digit, index) => (
  <TextInput
    key={index}
    style={styles.otpBox}
    maxLength={1}
    keyboardType="numeric"
    value={digit}
    onChangeText={(value) => {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      if (value && index < otp.length - 1) {
        otpInputs.current[index + 1]?.focus();
      }

      // Auto verify when all boxes filled
      if (newOtp.every(d => d !== '') && newOtp.join('').length === 6) {
        Keyboard.dismiss();
        handleVerifyOtpAuto(newOtp.join(''));
      }
    }}
    onKeyPress={({ nativeEvent }) => {
      if (nativeEvent.key === 'Backspace') {
        if (otp[index] === '' && index > 0) {
          const newOtp = [...otp];
          newOtp[index - 1] = '';
          setOtp(newOtp);
          otpInputs.current[index - 1]?.focus();
        }
      }
    }}
    ref={(ref) => (otpInputs.current[index] = ref)}
  />
))}

            </View>

            <TouchableOpacity
              onPress={handleVerifyOtp}
              disabled={resendToastShown1}
           
              style={[styles.deleteBtn, resendToastShown1 && { opacity: 0.5 }]} 
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={[styles.btnText,{color:'#FF0000'}]}>Verify OTP </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={handleSendOtp}  style={styles.primaryBtn}>
            <Text style={styles.btnText}>Resend OTP</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

    </KeyboardAvoidingView>

    </SafeAreaView>
  
  );
};

const styles = StyleSheet.create({
  logo: {
    width: 150,
    height: 150,
    // marginBottom: 20,
    resizeMode: 'contain',
  },
  number:{
    fontSize: 14,
    fontWeight: '500',
    color: 'black',
    paddingVertical:10
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    marginVertical:5,
    color: "black",
  },
  text: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 10,
    // textAlign: 'justify',
    color: "black",
    fontWeight: '300',
  },
  label: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 10,
    // textAlign: 'justify',
    color: "black",
    fontWeight: '300',
  },
  backButton: {
    alignSelf: 'flex-start',
padding:10

  },
  linkText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 10,
    // textAlign: 'justify',
    color: "#075cab",
    fontWeight: '300',
  },
  countryInput: {
    borderWidth: 0.4,
    borderColor:'gray',
    padding: 10,
    width: 80,
    marginRight: 10,
    color:'black',
    borderRadius:10,
    textAlign:'center'
  },
  mobileInput: {
    borderWidth: 0.4,
    borderColor:'gray',
    color:'black',
    padding: 10,
    borderRadius:10,
    flex: 1,
  },
  otpBox: {
    borderWidth: 0.4,
    borderColor:'gray',
    color:'black',
    width: 40,
    height: 40,
    textAlign: 'center',
    marginHorizontal: 5,
    fontSize: 18,
  },
  primaryBtn: {
    marginTop: 20,
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
    alignSelf: 'center', 
    
  },
  deleteBtn: {
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 6,
    marginTop: 10,
  },
  btnText: {
    color: '#075cab',
    fontSize: 16,
    fontVariant:'400'
  },  
       dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
backgroundColor: '#ccc',           // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},


  container1: {
    flex: 1,
 
 backgroundColor:"white",
  },
});

export default DeleteAccountpage;
