


import React, { useEffect, useState } from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, ScrollView, Modal, FlatList, TextInput, StatusBar, StyleSheet, Image, TouchableWithoutFeedback, ToastAndroid } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { COLORS, CountryCodes } from '../../assets/Constants';

import MerticalIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import logo_png from '../../images/homepage/logo.jpeg';


import { Keyboard } from 'react-native';

import FastImage from 'react-native-fast-image';
import api from '../../apiClient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const LoginPhoneScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);

  const [phoneVerify, setPhoneVerify] = useState(false);
  const [countryCode, setCountryCode] = useState('+91');
  const [selectedCountry, setSelectedCountry] = useState('IN');
  const [modalVisible, setModalVisible] = useState(false);
  const [countryVerify, setCountryVerify] = useState(true);
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [isPhoneLogin, setIsPhoneLogin] = useState(true);
  const [isPhone, setIsPhone] = useState(true);  // Default is phone
  const [phone, setPhone] = useState('');




  // Handle Phone Input
  const handlePhone = (input) => {
    // console.log('Phone Input:', input);
    const sanitizedPhone = input.replace(/\D/g, ''); // Remove non-digit characters

    // Validate phone number format (exactly 10 digits)
    const isPhoneValid = /^[1-9]\d{9}$/.test(sanitizedPhone);
    // console.log('Is Phone Valid:', isPhoneValid);

    if (isPhoneValid) {
      setPhoneVerify(true);
      setPhone(sanitizedPhone);
      setPhoneError('');
   
      ToastAndroid.show("Valid phone number,phone number accepted successfully!",ToastAndroid.SHORT)
    } else {
      setPhoneVerify(false);
      setPhone(sanitizedPhone);
      setPhoneError('');
     

      ToastAndroid.show("Please enter a valid phone number",ToastAndroid.SHORT)
    }

    // Dismiss keyboard if phone is valid
    if (isPhoneValid) {
      Keyboard.dismiss();
    }
  };

  // Handle Email Input
  const handleEmail = (input) => {
    // console.log('Email Input:', input);

    // Check if the input is a valid email with full domain
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input); // Ensure at least two characters in the domain
    // console.log('Is Email:', isEmail);

    if (isEmail) {
      setPhoneVerify(true);
      setPhone(input);
      setEmailError('');
    
      ToastAndroid.show("Valid email,email accepted successfully",ToastAndroid.SHORT)
    } else {
      setPhoneVerify(false);
      setPhone(input);
      setEmailError('');
      setPhoneError('');
   
    ToastAndroid.show("Invalid email,please enter a valid email address",ToastAndroid.SHORT)
    }


    // Dismiss keyboard if email is valid
    if (isEmail) {
      Keyboard.dismiss();
    }
  };




  const handleCountrySelection = (country) => {
    setCountryCode(country.value);
    setSelectedCountry(country.label);
    setCountryVerify(country.value !== '');
    setModalVisible(false);
  };

  const validation = () => {
    return phoneVerify && countryVerify;
  };



const [isButtonDisabledupdate, setIsButtonDisabledupdate] = useState(false);
  const sendOTPHandle = async () => {

    if (isButtonDisabledupdate) return; // prevent click if already disabled

    setIsButtonDisabledupdate(true); // Disable button immediately
    setTimeout(() => setIsButtonDisabledupdate(false), 5000); // Re-enable after 5 seconds
    if (!phone) {
  
      ToastAndroid.show("Please enter a valid phone number or email",ToastAndroid.SHORT)
      return;
    }

    setLoading(true);

    try {
      let loginData, otpData;
     

      if (isPhoneLogin) {
        // Phone login
        const fullPhoneNumber = `${countryCode}${phone}`;

        // Check if the user exists with the phone number
        loginData = await api.post(
          'loginUser',
          {
            command: 'loginUser',
            user_phone_number: fullPhoneNumber,
          }
        );

        if (loginData.data.status === 'success') {
          const { user_id: userId } = loginData.data.login_user_details;


          // Send OTP to the phone number
          otpData = await api.post(
            '/sendVerifyOtpMsg91',
            {
              command: 'sendVerifyOtpMsg91',
              user_phone_number: fullPhoneNumber,
            }
          );

          if (otpData.data.type === 'success') {
        


    ToastAndroid.show("Otp has been sent to your phone number",ToastAndroid.SHORT)
            navigation.navigate('LoginVerifyOTP', { fullPhoneNumber, userid: userId });
          } else {
            throw new Error('Failed to send OTP to phone. Please try again.');
          }
        } else {
          throw new Error('User does not exist with this phone number.');
        }
      } else {
        // Email login
        loginData = await api.post(
          '/loginUser',
          {
            command: 'loginUser',
            email: phone, // Use email input for login
          }
        );

        if (loginData.data.status === 'success') {
          const { user_id: userId } = loginData.data.login_user_details;
       

          // Send OTP to the email
          otpData = await api.post(
            '/sendEmailOtp',
            {
              command: 'sendEmailOtp',
              email: phone, // Use email input for sending OTP
            }
          );

          if (otpData.data.status === 'success') {
           
            ToastAndroid.show("Otp has been sent to your email",ToastAndroid.SHORT)
            
            navigation.navigate('LoginVerifyOTP', { email:phone, userid: userId });
          } else {
            throw new Error('Failed to send OTP to email. Please try again.');
          }
        } else {
          throw new Error('User does not exist with this email.');
        }
      }
    } catch (error) {
  
      ToastAndroid.show(error.message || 'An error occurred. Please try again.',ToastAndroid.SHORT)
    } finally {
      setLoading(false);
      Keyboard.dismiss();
    }
  };


  const handleLoginMethodSwitch = () => {
    setIsPhoneLogin(!isPhoneLogin); // Toggle the login method
    setPhone(''); // Reset the phone/email input
    setPhoneError(''); // Reset any phone errors
    setEmailError(''); // Reset any email errors
  };




  return (
<SafeAreaView style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false} onScrollBeginDrag={() => { Keyboard.dismiss() }}>
        <View style={styles.logoContainer}>
          <FastImage source={logo_png} style={styles.logo} resizeMode="cover" />
        </View>
        <View style={styles.formContainer}>
          <Text style={styles.title}>Login</Text>

          <View style={styles.phoneInputContainer}>
            {isPhoneLogin && (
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
                      <View style={styles.modalContainer}>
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
            )}

            <View style={styles.phoneInputFlex}>
              {isPhoneLogin ? (
                <MerticalIcon name="phone" size={20} color="black" opacity={0.8} />
              ) : (
                <MerticalIcon name="email" size={20} color="black" opacity={0.8} />
              )}
              <TextInput
  style={styles.input}
  placeholder={isPhoneLogin ? "Phone number" : "Enter your email"}
  onChangeText={(text) => {
    if (isPhoneLogin) {
      // ✅ Remove non-numeric characters & limit input to 10 digits
      const formattedText = text.replace(/\D/g, "").slice(0, 10);
      setPhone(formattedText);

      // ✅ Dismiss keyboard when 10 digits are entered
      if (formattedText.length === 10) {
        Keyboard.dismiss();
      }
    } else {
      setPhone(text.trim());
    }
  }}
  keyboardType={isPhoneLogin ? "numeric" : "email-address"}
  placeholderTextColor="gray"
  value={phone}
/>

            </View>
          </View>

          {isPhoneLogin ? (
            phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null
          ) : (
            emailError ? <Text style={styles.errorText}>{emailError}</Text> : null
          )}

          {/* <TouchableOpacity onPress={handleLoginMethodSwitch} style={{ alignSelf: 'center' }}>
            <Text style={styles.buttonText1}>
              {isPhoneLogin ? 'Login with Email instead' : 'Login with phone number'}
            </Text>
          </TouchableOpacity> */}

          <TouchableOpacity onPress={handleLoginMethodSwitch} style={{ alignSelf: 'center' }}>
  <Text style={styles.buttonText1}>
    {'Login with '}
    <Text style={styles.highlightText}>
      {isPhoneLogin ? 'Email' : 'phone number'}
    </Text>
    {' instead'}
  </Text>
</TouchableOpacity>


          <TouchableOpacity onPress={sendOTPHandle} disabled={isButtonDisabledupdate}   style={[styles.buttonUpadte, isButtonDisabledupdate && { opacity: 0.5 }]} >
            <Text style={[styles.buttonText, loading && { opacity: 0.5 }]}>
              {loading ? 'Sending...' : 'Send OTP'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.registerButton} activeOpacity={1}>
            <Text style={{ color: 'black', fontSize: 15 }}>
              Don't have an account? <Text style={styles.registerText} onPress={() => navigation.navigate('Register')}>Register</Text>
            </Text>
          </TouchableOpacity>



          <View style={styles.policyContainer}>
            <TouchableOpacity style={styles.policyButton} onPress={() => navigation.navigate('PrivacyPolicy')}>
              <Text style={styles.policyText}>Privacy Policy</Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity style={styles.policyButton} onPress={() => navigation.navigate('TermsAndConditions')}>
              <Text style={styles.policyText}>Terms And Conditions</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );

};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,

  },
  scrollContainer: {
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  highlightText: {
    color: '#075cab', // "Email" or "phone number" in blue
  },
  
  logoContainer: {
    alignItems: 'center',
  },
  policyContainer: {
    flexDirection: 'row', // Arrange children in a row
    justifyContent: 'center', // Center the buttons
    alignItems: 'center', // Align vertically
    marginVertical: 20, // Add vertical space
  },
  policyButton: {
    paddingVertical: 10, // Vertical padding for better height
    paddingHorizontal: 15, // Horizontal padding for balance
    borderRadius: 5,
    backgroundColor: 'transparent', // Use transparent for a cleaner look
    alignItems: 'center', // Center text inside button
  },
  policyText: {
    color: '#075cab', // Text color
    fontSize: 16,
    textAlign: 'center',
  },
  divider: {
    width: 1, // Width of the divider line
    height: 30, // Adjusted height for better alignment
    backgroundColor: '#075cab', // Divider color
    marginHorizontal: 10, // Horizontal space around the divider
  },
  verticalContainer: {
    flexDirection: 'column', // Stack children vertically
    alignItems: 'center', // Center children horizontally
    marginVertical: 20, // Add some vertical space around the buttons
  },
  registerButton1: {
    marginVertical: 5, // Space between buttons
    padding: 10,
    backgroundColor: '#075cab', // Your button color
    borderRadius: 10,
    width: '80%', // Button width
    alignItems: 'center', // Center text inside button
  },
  registerText1: {
    color: '#fff', // Text color
    fontSize: 16,
    textAlign: 'center',
  },
  logo: {
    width: 200, // Adjust size of the image
    height: 200, // Adjust size of the image
    resizeMode: 'contain',
  },
  formContainer: {
    paddingHorizontal: 26,
  },
  title: {
    color: '#075cab',
    fontSize: 23,
    fontWeight: '500',
    textAlign: "center",
    marginVertical: 10,
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#075cab',
    marginTop: 10,
    height: 50,
  },
  countryCodeContainer: {
    width: '20%', // Adjust width as necessary
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: '#075cab',
    height: '100%',
  },
  countryCodeText: {
    fontSize: 14,
    color: 'black',
    textAlign: 'center',
  },
  phoneInputFlex: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 10,
    height: '100%',
    fontSize: 14,
    fontWeight: '500',
    color: 'black'
  },
  errorText: {
    color: "red",
    textAlign: "center",
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: "500",
    color: '#075cab',
    padding: 14,
    borderRadius: 10,
    textAlign: 'center',
    marginVertical: 10,
    alignSelf: 'center'
  },
  buttonUpadte:{
    alignSelf:'center'
  },
  buttonText1: {
    color: '#fff',
  fontSize: 15,
   
    color: 'black',
    marginTop: 15,
    borderRadius: 10,
    textAlign: 'center',
    // marginVertical: 5,
    alignSelf: 'center'
  },
  registerButton: {
    alignItems: 'center',
    alignSelf: 'center'
  },
  registerText: {
    color: '#075cab',
    fontSize: 16,
  },
  countrySelector: {
    width: '100%', // Full width for country selector
    alignItems: 'center',
    justifyContent: 'center',

  },
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    height: 200
  },
  modalContainer: {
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

export default LoginPhoneScreen;