import { BackHandler, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, ToastAndroid, TouchableOpacity, View } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useNavigation, useRoute } from '@react-navigation/native'
import axios from 'axios'
import Icon from 'react-native-vector-icons/MaterialIcons'
import api2 from '../../../apiclient2'



const AdminCreateBmeTeamScreen = () => {
  const navigation = useNavigation()


  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [userEmail, setUserEmail] = useState('')
  const [userPhoneNumber, setUserPhoneNumber] = useState('')



  const handleTeamCreate = () => {
    api2
      .post('/createBmeTeamUser', {
        command: "createBmeTeamUser",
        creator_email_id: "bmebharat@gmail.com",
        first_name: firstName,
        last_name: lastName,
        user_email_id: userEmail,
        user_phone_number: userPhoneNumber,
      })
      .then(response => {
      

        if (response.data.status === "success") {
          // Show success toast for Android
          navigation.goBack()
          ToastAndroid.show(response.data.status_message, ToastAndroid.LONG); // Display the message for longer duration
        } else {

          ToastAndroid.show(response.data.errorMessage, ToastAndroid.LONG); 
        }
      })
      .catch(error => {
        // console.error(error);
        // Show error toast for Android on failure
        ToastAndroid.show('Failed to create team member. Please try again.', ToastAndroid.LONG);
      });
  };

  return (

<SafeAreaView style={{flex:1,backgroundColor:"white"}}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Icon name="arrow-back" size={24} color="#075cab" />
      </TouchableOpacity>

    <ScrollView style={styles.container}>
      <Text style={styles.header}>Create BME Team User</Text>

      <TextInput
        style={styles.input}
        placeholder="First Name"
        value={firstName}
          placeholderTextColor="gray"
        onChangeText={setFirstName}
      />
      <TextInput
        style={styles.input}
        placeholder="Last Name"
        value={lastName}
        onChangeText={setLastName}
          placeholderTextColor="gray"
      />
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={userEmail}
        onChangeText={setUserEmail}
        keyboardType="email-address"
          placeholderTextColor="gray"
      />
      <TextInput
        style={styles.input}
        placeholder="Phone Number"
        value={userPhoneNumber}
        onChangeText={setUserPhoneNumber}
        placeholderTextColor="gray"
        keyboardType="phone-pad"
      />

<TouchableOpacity
  style={[styles.button, (!firstName || !lastName || !userEmail || !userPhoneNumber) && { opacity: 0.5 }]}
  onPress={handleTeamCreate}
  disabled={!firstName || !lastName || !userEmail || !userPhoneNumber}
>
  <Text style={styles.buttonText}>Create Team</Text>
</TouchableOpacity>

    </ScrollView>

    </SafeAreaView>
  )
  
}

export default AdminCreateBmeTeamScreen

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
backgroundColor:"white"
    // justifyContent: 'center',
  },

  backButton:{
padding:10,
alignSelf:'flex-start',
backgroundColor:"white"
  },
  header: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#075cab',
    textAlign: 'center',
marginVertical:10
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#d1d1d1',
    borderRadius: 10,
    paddingHorizontal: 15,
    backgroundColor: '#f9f9f9',
    fontSize: 16,
    marginBottom: 18,
    color: 'black',
  },
  button: {
    backgroundColor: '#075cab',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3, // for Android shadow
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: 'bold',
  },
});

// import { 
//   Keyboard, 
//   StyleSheet, 
//   Text, 
//   View, 
//   Alert, 
//   PermissionsAndroid, 
//   Platform,
//   TouchableOpacity,
//   Image,
//   SafeAreaView,
//   ScrollView,
//   StatusBar,
//   ActivityIndicator
// } from 'react-native';
// import React, { useEffect, useState } from 'react';
// import { TextInput } from 'react-native-gesture-handler';
// import { useNavigation } from '@react-navigation/native';
// import {
//   getHash,
//   startOtpListener,
//   removeListener
// } from 'react-native-otp-verify';
// import Icon from 'react-native-vector-icons/MaterialIcons';

// const CompanyjobDetailsScreen = () => {
//   const navigation = useNavigation();
//   const [otp, setOtp] = useState('');
//   const [appHash, setAppHash] = useState('');
//   const [hasSmsPermission, setHasSmsPermission] = useState(false);
//   const [timer, setTimer] = useState(30);
//   const [resendEnabled, setResendEnabled] = useState(false);
//   const [isVerifying, setIsVerifying] = useState(false);

//   // Auto-verify when OTP matches "123456"
//   useEffect(() => {
//     if (otp === '123456') {
//       handleVerifyOTP();
//     }
//   }, [otp]);

//   // Countdown timer
//   useEffect(() => {
//     let interval;
//     if (timer > 0 && !resendEnabled) {
//       interval = setInterval(() => {
//         setTimer(prev => prev - 1);
//       }, 1000);
//     } else if (timer === 0) {
//       setResendEnabled(true);
//     }
//     return () => clearInterval(interval);
//   }, [timer, resendEnabled]);

//   const requestSMSPermission = async () => {
//     if (Platform.OS === 'android') {
//       try {
//         const granted = await PermissionsAndroid.requestMultiple([
//           PermissionsAndroid.PERMISSIONS.RECEIVE_SMS,
//           PermissionsAndroid.PERMISSIONS.READ_SMS,
//         ]);
//         const isGranted = 
//           granted[PermissionsAndroid.PERMISSIONS.RECEIVE_SMS] === PermissionsAndroid.RESULTS.GRANTED &&
//           granted[PermissionsAndroid.PERMISSIONS.READ_SMS] === PermissionsAndroid.RESULTS.GRANTED;
//         setHasSmsPermission(isGranted);
//         return isGranted;
//       } catch (err) {
//         console.warn(err);
//         return false;
//       }
//     }
//     return true;
//   };

//   const otpHandler = (message) => {
//     try {
//       const otpMatch = message.match(/(\d{4,6})/);
//       if (otpMatch && otpMatch[1]) {
//         setOtp(otpMatch[1]);
//         Keyboard.dismiss();
//       }
//     } catch (error) {
//       console.error('Error processing OTP:', error);
//     }
//   };

//   const handleResendOTP = async () => {
//     setTimer(30);
//     setResendEnabled(false);
//     setOtp('');
//     Alert.alert('OTP Resent', 'A new OTP has been sent to your mobile number');
//   };

//   const handleVerifyOTP = async () => {
//     setIsVerifying(true);
//     try {
//       // Simulate API call - replace with actual OTP verification
//       await new Promise(resolve => setTimeout(resolve, 500));
      
//       // On successful verification
//       navigation.reset({
//         index: 0,
//         routes: [{ name: 'Home' }],
//       });
      
//     } catch (error) {
//       Alert.alert('Error', 'Failed to verify OTP. Please try again.');
//     } finally {
//       setIsVerifying(false);
//     }
//   };

//   useEffect(() => {
//     const initOtpListener = async () => {
//       const hasPermission = await requestSMSPermission();
//       if (!hasPermission) {
//         Alert.alert(
//           'Permission required', 
//           'Please enable SMS permissions in settings to automatically detect OTP',
//           [
//             { text: 'OK', onPress: () =>  }
//           ]
//         );
//         return;
//       }

//       try {
//         const hash = await getHash();
//         setAppHash(hash[0]);
     
//         startOtpListener(otpHandler);
//       } catch (error) {
//    
//       }
//     };

//     initOtpListener();

//     return () => {
//       removeListener();
//     };
//   }, []);

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
//       {/* Back Button at Top */}
//       <TouchableOpacity 
//         style={styles.backButton}
//         onPress={() => navigation.goBack()}
//       >
//         <Icon name="arrow-back" size={24} color="#075cab" />
//       </TouchableOpacity>

//       <ScrollView 
//         contentContainerStyle={styles.scrollContainer}
//         keyboardShouldPersistTaps="handled"
//       >
//         <View style={styles.header}>
//           <Image
//             source={require('../../../images/homepage/logo.jpeg')}
//             style={styles.logo}
//             resizeMode="contain"
//           />
//           <Text style={styles.title}>OTP Verification</Text>
//           <Text style={styles.subtitle}>
//             We've sent a verification code to your mobile number
//           </Text>
//         </View>

//         <View style={styles.otpContainer}>
//           <TextInput
//             value={otp}
//             onChangeText={setOtp}
//             keyboardType="numeric"
//             placeholder="Enter OTP"
//             placeholderTextColor="#999"
//             style={styles.otpInput}
//             maxLength={6}
//             autoFocus={true}
//           />
          
//           {otp.length > 0 && (
//             <TouchableOpacity 
//               onPress={() => setOtp('')}
//               style={styles.clearButton}
//             >
//               <Icon name="close" size={20} color="#666" />
//             </TouchableOpacity>
//           )}
//         </View>

//         <TouchableOpacity 
//           style={[
//             styles.verifyButton,
//             { 
//               backgroundColor: otp.length >= 4 && !isVerifying ? '#075cab' : '#ccc',
//               opacity: otp.length >= 4 && !isVerifying ? 1 : 0.7
//             }
//           ]}
//           disabled={otp.length < 4 || isVerifying}
//           onPress={handleVerifyOTP}
//         >
//           {isVerifying ? (
//             <ActivityIndicator color="#fff" />
//           ) : (
//             <Text style={styles.verifyButtonText}>Verify OTP</Text>
//           )}
//         </TouchableOpacity>

//         <View style={styles.resendContainer}>
//           <Text style={styles.resendText}>
//             Didn't receive the code?{' '}
//             {resendEnabled ? (
//               <Text 
//                 style={styles.resendLink}
//                 onPress={handleResendOTP}
//               >
//                 Resend
//               </Text>
//             ) : (
//               <Text style={styles.timerText}>
//                 Resend in 00:{timer < 10 ? `0${timer}` : timer}
//               </Text>
//             )}
//           </Text>
//         </View>

//         <View style={styles.debugInfo}>
//           <Text style={styles.debugText}>App Hash: {appHash || 'Loading...'}</Text>
//           <Text style={styles.debugText}>
//             SMS Permission: {hasSmsPermission ? 'Granted' : 'Not Granted'}
//           </Text>
//         </View> 

//       </ScrollView>
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//   },
//   backButton: {
  


//     padding: 10,
//   },
//   debugInfo:{
//     justifyContent: 'center',
//     alignItems:'center'
//   },


//   debugText:{
// color:"black"
//   },
//   scrollContainer: {
//     flexGrow: 1,
//     padding: 14,
//     justifyContent: 'center',
//     paddingTop: 60, // Added padding to account for back button
//   },
//   header: {
//     alignItems: 'center',
//     marginBottom: 40,
//   },
//   logo: {
//     width: 80,
//     height: 80,
//     marginBottom: 20,
//   },
//   title: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#333',
//     marginBottom: 8,
//   },
//   subtitle: {
//     fontSize: 16,
//     color: '#666',
//     textAlign: 'center',
//     paddingHorizontal: 20,
//   },
//   otpContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginBottom: 30,
//     position: 'relative',
//   },
//   otpInput: {
//     flex: 1,
//     height: 50,
//     borderWidth: 1,
//     borderColor: '#ddd',
//     borderRadius: 8,
//     paddingHorizontal: 16,
//     fontSize: 18,
//     color: '#333',
//     backgroundColor: '#f9f9f9',
//   },
//   clearButton: {
//     position: 'absolute',
//     right: 15,
//     padding: 5,
//   },
//   verifyButton: {
//     height: 50,
//     borderRadius: 8,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 20,
//     elevation: 2,
//   },
//   verifyButtonText: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
//   resendContainer: {
//     alignItems: 'center',
//     marginBottom: 30,
//   },
//   resendText: {
//     color: '#666',
//     fontSize: 14,
//   },
//   resendLink: {
//     color: '#075cab',
//     fontWeight: 'bold',
//   },
//   timerText: {
//     color: '#666',
//   },
// });

// export default CompanyjobDetailsScreen;