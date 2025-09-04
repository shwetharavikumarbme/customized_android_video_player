import React, { useEffect, useState } from 'react';
import { View, Text, useWindowDimensions, SafeAreaView, ToastAndroid, TouchableOpacity, ScrollView, Modal, StyleSheet, FlatList, TextInput, StatusBar, Image, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ActivityIndicator } from 'react-native';
import MerticalIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import AntDesign from 'react-native-vector-icons/AntDesign';

import logo_png from '../../images/homepage/logo.jpeg';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { CountryCodes } from '../../assets/Constants';
import axios from 'axios';

import { Dimensions } from 'react-native';
import FastImage from 'react-native-fast-image';
import api from '../../apiClient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const EnterPhoneScreen = () => {
      const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  const { selectedCategory, selectedProfile, userType } = route.params;
  // console.log(userType)
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');
  const [phoneVerify, setPhoneVerify] = useState(false);
  const [countryCode, setCountryCode] = useState('+91'); // Default country code
  const [selectedCountry, setSelectedCountry] = useState('IN'); // Default country
  const [modalVisible, setModalVisible] = useState(null); // null | 'country'
  const [countryVerify, setCountryVerify] = useState(true);
  const [isChecked, setIsChecked] = useState(false); // Checkbox state
  const [phoneNumber, setPhoneNumber] = useState(""); // Phone number state
  const { width } = Dimensions.get('window');
  //   // Alert states
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('info');

  const handleCountrySelection = (country) => {
    setCountryCode(country.value); // Update country code
    setSelectedCountry(country.label);
    setCountryVerify(country.value !== '');
    setModalVisible(null); // Close modal after selection
  };




  const companyProfiles = [
    "Biomedical Engineering Company Manufacturer",
    "Dealer/Distributor",
    "Biomedical Engineering Company - Service Provider",
    "Healthcare Provider - Biomedical",
    "Academic Institution - Biomedical",
    "Regulatory Body",
    "Investor/Venture Capitalist",
    "Patient Advocate",
    "Healthcare IT Developer"
  ];

  const handlePhone = (phoneVar) => {
    setPhone(phoneVar);
    setPhoneVerify(/^[1-9]\d{9}$/.test(phoneVar));

    // Dismiss keyboard when 10 digits are entered
    if (phoneVar.length === 10) {
      Keyboard.dismiss();
    }
  };



 const [resendToastShown1, setResendToastShown1] = useState(false);

  const sendOTPHandle = () => {

    if (resendToastShown1) return; // prevent repeated messages

    setResendToastShown1(true);
    setTimeout(() => setResendToastShown1(false), 5000); // allow next toast after 5 sec
    setLoading(true); // Start loader
    const fullPhoneNumber = `${countryCode}${phone}`;

    // Validate phone number and country code
    if (!phoneVerify || !countryVerify) {


  
      ToastAndroid.show("Please enter a valid phone number and select a country.", ToastAndroid.SHORT)

      setLoading(false); // Stop loader on invalid input
      return;
    }

    // Check if the phone number already exists
    api
      .post('/loginUser', {
        command: 'loginUser',
        user_phone_number: fullPhoneNumber,
      })
      .then((res) => {
        if (res.data.status === 'success') {
   
          ToastAndroid.show("This user already exists. Login.", ToastAndroid.SHORT)


          setLoading(false); // Stop loader after showing message
        } else {
          // If user does not exist, send OTP
          api
            .post('/sendVerifyOtpMsg91', {
              command: 'sendVerifyOtpMsg91',
              user_phone_number: fullPhoneNumber,
            })
            .then((otpRes) => {
              if (otpRes.status === 200) {
                // Navigate to OTP verification page
                navigation.navigate('VerifyOTP', {
                  fullPhoneNumber,
                  selectedProfile,
                  selectedCategory,
                  userType,
                });
              } else {

          
                ToastAndroid.show("Failed to send OTP. Please try again.", ToastAndroid.SHORT)


                setLoading(false); // Stop loader if OTP fails
              }
            })
            .catch(() => {
          
              ToastAndroid.show("Network error.", ToastAndroid.SHORT)

              setLoading(false); // Stop loader if there's an error sending OTP
            });
        }
      })
      .catch(() => {

    
        ToastAndroid.show("You don't have an internet connection.", ToastAndroid.SHORT)


        setLoading(false); // Stop loader if there's a network error
      });
  };

  const renderInstructionText = () => {
    if (selectedProfile && selectedCategory) {
      return companyProfiles.includes(selectedProfile) ? 'Enter your business phone number' : 'Enter your phone number';
    }
    return 'Enter phone number';
  };

  return (
    <View style={{backgroundColor:'white',flex:1}}  >
    
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Icon name="arrow-back" size={24} color="#075cab" />
      </TouchableOpacity>
<View style={styles.dividerMain} />
      <ScrollView  style={{backgroundColor:'white',padding:40}} showsVerticalScrollIndicator={false}>
        <View style={{ alignSelf: 'center' }}>
          <FastImage
            source={logo_png}
            style={styles.logo}
            resizeMode={FastImage.resizeMode.contain}
          />
        </View>
        <View style={{ paddingTop: 20, }}>
          <Text style={styles.welcomeText}>
            Welcome to <Text style={styles.highlightedText}>BME Bharat..!</Text>
          </Text>
          <View style={{ marginVertical: 10 }} />
          <Text style={styles.instructionText}>
            {/* Replace with your instruction rendering function */}
            {renderInstructionText()}
          </Text>
          <View style={styles.phoneInputContainer}>
            <View style={styles.countrySelector}>
              <TouchableOpacity
                style={styles.countryButton}
                onPress={() => setModalVisible('country')}
              >
                <Text style={{ fontSize: 16, color: 'black' }}>
                  {selectedCountry} <AntDesign name="down" size={20} color="black" />
                </Text>
              </TouchableOpacity>
              <Modal
                transparent
                visible={modalVisible === 'country'}
                animationType="slide"
                onRequestClose={() => setModalVisible(null)}
              >
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                  <View style={{ flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
                    <View style={{ backgroundColor: 'white', height: 400, padding: 20, borderRadius: 10, marginHorizontal: 30 }}>
                      <FlatList
                        data={CountryCodes}
                        showsVerticalScrollIndicator={false}
                        keyExtractor={(item, index) => item.value + index}
                        renderItem={({ item }) => (
                          <TouchableOpacity
              style={{
                borderBottomWidth: 1, // Add bottom border
                borderBottomColor: '#ccc', // Set border color
                paddingVertical: 10, // Add vertical padding for spacing
                marginBottom: 10, // Add margin bottom for spacing
              }}
              onPress={() => handleCountrySelection(item)}
            >
              <Text style={{ color: 'black',fontSize: 16,
        color: 'black', }}>
                {item.label} ({item.value})
              </Text>
            </TouchableOpacity>
                        )}
                      />
                    </View>
                  </View>
                </TouchableWithoutFeedback>
              </Modal>
              <View style={styles.phoneInput}>
                <MerticalIcon name="phone" size={25} color="black" style={styles.phoneIcon} />
                <TextInput
                  style={styles.phoneInputText}
                  placeholder="Enter number"
                  onChangeText={(text) => {
                    setPhoneNumber(text); // Update phoneNumber directly
                    handlePhone(text);    // Validate the phone number
                  }}
                  keyboardType="phone-pad"
                  placeholderTextColor="gray"
                  maxLength={10}
                />
                {phone.length < 1 ? null : phoneVerify ? (
                  <AntDesign name="checkcircle" color="green" size={17} />
                ) : (
                  <AntDesign name="closecircleo" color="red" size={17} />
                )}
              </View>

            </View>
            {!countryVerify && selectedCountry !== 'Country' && (
              <Text style={styles.errorText}>Please select a valid country</Text>
            )}
            {phone.length < 1 ? null : !phoneVerify && (
              <Text style={styles.errorText}>Phone number should start with 1-9 and be exactly 10 digits SHORT</Text>
            )}


          </View>
          <TouchableOpacity
            onPress={async () => {
              setLoading(true); // Start loading
              await sendOTPHandle(); // Execute the OTP sending logic
              setTimeout(() => {
                setLoading(false); // Stop loading after 1 second
              }, 5000); // Delay for 1 second
            }}
            disabled={loading || !isChecked}
            style={styles.submitButton}
          >
            <Text style={[styles.buttonText, (loading || !isChecked) && { opacity: 0.5 }]}>
              {loading ? 'Sending...' : 'Send OTP'}
            </Text>
          </TouchableOpacity>

        </View>
        <View style={styles.checkboxContainer} >
          <TouchableOpacity onPress={() => setIsChecked(!isChecked)} style={styles.checkbox}>
            {isChecked && <AntDesign name="check" size={14} color="green" style={{ fontWeight: " 500" }} />}
          </TouchableOpacity>
          <Text style={styles.checkboxText}> Accept </Text>
          <TouchableOpacity onPress={() => navigation.navigate('PrivacyPolicy')}>
            <Text style={styles.linkText}> Privacy Policy </Text>
          </TouchableOpacity>
          <Text style={styles.checkboxText}> & </Text>
          <TouchableOpacity onPress={() => navigation.navigate('TermsAndConditions')}>
            <Text style={styles.linkText}> Terms and Conditions </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>

  );
};
const styles = StyleSheet.create({

  outerContainer: {
    flex: 1,
    backgroundColor: '#075cab',
    // padding: 20,
  },
  backButton: {
    alignSelf: 'flex-start',
    padding:10
    
  },
  scrollViewContent: {
    flex: 1,
    padding: 30,
    // paddingHorizontal: 40,
  },
  logo: {
    width: 200,
    height: 200,
    resizeMode: 'contain',
  },
  welcomeText: {
    color: '#000',
    fontSize: 19,
    fontWeight: 'bold',
  },
     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
backgroundColor: '#ccc',           // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},



  highlightedText: {
    color: '#075cab',
    fontSize: 19,
    fontWeight: 'bold',
  },
  instructionText: {
    color: '#000',
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 12,
  },
  countrySelector: {
    flexDirection: 'row',
    borderRadius: 10,
    paddingHorizontal: 5,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#075cab',
  },
  countryButton: {
    backgroundColor: 'white',
    paddingHorizontal: 12,
  },
  phoneInputContainer: {
    // width: '80%',
    marginTop: 10,
  },
  phoneInput: {
    // flexDirection: 'row',
    // alignItems: 'center',
    borderLeftWidth: 1,
    borderColor: '#075cab',
    // paddingLeft: 20,
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 5,
  },
  phoneIcon: {
    marginHorizontal: 10,
  },
  phoneInputText: {
    flex: 1,
    fontSize: 16,
    color: "black",
    fontWeight: '500',
    // marginRight:30,
    paddingHorizontal: 10,
    // width: '70%',
  },
  errorText: {
    marginLeft: 20,
    color: 'red',
    textAlign: 'center',
    top: 10,
  },
  submitButton: {
    // backgroundColor: '#075cab',
    color: '#075cab',
    paddingVertical: 10, // 2% vertical padding
    borderRadius: 10,
    marginVertical: 10, // 1% vertical margin
    alignSelf: 'center',
  },
  buttonText: {
    color: '#075cab',
    fontSize: 20, // Responsive font size
    fontWeight: '500',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10, // 2% vertical margin
    flexWrap: 'wrap',
  },
  checkbox: {
    width: 15,
    height: 15,
    borderWidth: 1,
    borderColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 5, // 2% right margin
  },
  checkboxText: {
    fontSize: 12, // Responsive font size
    color: '#333',
    fontWeight: '400',
  },
  linkText: {
    fontSize: 12, // Responsive font size
    fontWeight: '400',
    color: '#075cab',
    // textDecorationLine: 'underline',
  },
});



export default EnterPhoneScreen;






