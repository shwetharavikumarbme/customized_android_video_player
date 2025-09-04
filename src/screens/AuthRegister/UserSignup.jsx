import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StyleSheet,
  Image,
  Alert,
  DatePickerAndroid,
  ToastAndroid,
  Keyboard,
  Modal,
  BackHandler,
} from 'react-native';
import MerticalIcon from 'react-native-vector-icons/MaterialCommunityIcons';

import { COLORS } from '../../assets/Constants';

import { NetworkInfo } from 'react-native-network-info';
import Icon from 'react-native-vector-icons/MaterialIcons';  // Add this
import Icon1 from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';

import ImagePicker from 'react-native-image-crop-picker';
import ImageResizer from 'react-native-image-resizer';
import { useNavigation, useRoute } from '@react-navigation/native';
import CustomDropdown from '../../components/CustomDropdown';
import { stateCityData } from '../../assets/Constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

import RNFS from 'react-native-fs';
import DateTimePicker from '@react-native-community/datetimepicker';
import {launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { getMessaging, getToken } from '@react-native-firebase/messaging';
import { getApp } from '@react-native-firebase/app';

import Message1 from '../../components/Message1';
import FastImage from 'react-native-fast-image';

import api from '../../apiClient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ImagePickerSheet from '../../components/ImagePickerSheet';
import DeviceInfo from 'react-native-device-info';
import EmailOTPModal from '../../components/EmailOtpModal';
import { checkCameraPermission } from '../../components/Utils';
const UserSignupScreen = () => {
      const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  const { selectedCategory, selectedProfile, fullPhoneNumber } = route.params;
  

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [collage, setCollage] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [gender, setGender] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [modalVisibleemail, setModalVisibleemail] = useState(false);
  const [otp1, setOtp1] = useState('');
  const [otpResendAllowed, setOtpResendAllowed] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);
  const [intervalId, setIntervalId] = useState(null); // To clear the timer if needed
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);



  const [showAlert, setShowAlert] = useState(false);
const [alertTitle, setAlertTitle] = useState('');
const [alertMessage, setAlertMessage] = useState('');
const [alertIconType, setAlertIconType] = useState('success');

const [isOtpSent, setIsOtpSent] = useState(false); // Track if OTP is sent
  // State verification
  const [firstNameVerify, setFirstNameVerify] = useState(false);
  const [lastNameVerify, setLastNameVerify] = useState(false);
  const [emailVerify, setEmailVerify] = useState(false);
  const [collageVerify, setCollageVerify] = useState(false);
  const [genderVerify, setGenderVerify] = useState(false);

  
  const states = Object.keys(stateCityData);
  const cities = selectedState ? stateCityData[selectedState] : [];
  const handleFirstname = (text = " ") => {
    // Ensure `text` is always a string (avoid undefined)
    if (text.startsWith(" ")) {
        ToastAndroid.show("Spaces are not allowed.", ToastAndroid.SHORT);
        return;
    }

    const firstNameVar = text.trimStart();

    // Regular expression to allow only letters and spaces (no numbers or special characters)
    const onlyTextRegex = /^[A-Za-z\s]+$/;

    if (onlyTextRegex.test(firstNameVar) || firstNameVar === "") {
        setFirstName(firstNameVar);
        setFirstNameVerify(firstNameVar.length > 3);
    } else {
        ToastAndroid.show("Only alphabets are allowed.", ToastAndroid.SHORT);
    }
};

const handleLastName = (text = " ") => {
  // Ensure `text` is always a string (avoid undefined)
  if (text.startsWith(" ")) {
      ToastAndroid.show("Spaces are not allowed.", ToastAndroid.SHORT);
      return;
  }

  const firstNameVar = text.trimStart();

  // Regular expression to allow only letters and spaces (no numbers or special characters)
  const onlyTextRegex = /^[A-Za-z\s]+$/;

  if (onlyTextRegex.test(firstNameVar) || firstNameVar === "") {
    setLastName(firstNameVar);
    setLastNameVerify(firstNameVar.length > 3);
  } else {
      ToastAndroid.show("Only alphabets are allowed.", ToastAndroid.SHORT);
  }
};


 useEffect(() => {
    const backAction = () => {
      navigation.navigate("ProfileType");
      return true; // prevent default back behavior
    };
  
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
  
    return () => backHandler.remove(); // clean up on unmount
  }, [navigation]);
  


const handleCollage = (text = "") => {
  if (text.startsWith(" ")) {
    ToastAndroid.show("Spaces are not allowed.", ToastAndroid.SHORT);
    return;
  }

  const collageVar = text.trimStart(); // Remove leading spaces

  setCollage(collageVar); // Update the collage state
  setCollageVerify(collageVar.length > 3); // Verify if input length is greater than 3
};





  const validateEmail = (input) => {
    const emailRegex = /^[\w.%+-]+@[\w.-]+\.com$/;
    return emailRegex.test(input);
  };

  // Handle Email Change
  const [verifiedEmail, setVerifiedEmail] = useState('');
 
   // Handle Email Change
   const handleEmail = (value) => {
     const trimmedValue = value.trimStart(); // Remove leading spaces
     setEmail(trimmedValue);
     setEmailVerify(validateEmail(trimmedValue));
     setPostData(prev => ({
       ...prev,
       company_email_id: trimmedValue,
       user_email_id: trimmedValue,
       is_email_verified: false
     }));
   
     if (value.startsWith(" ")) {
       ToastAndroid.show("Spaces are not allowed.", ToastAndroid.SHORT);
     }
   };

 
  
  const [postData, setPostData] = useState({})
  const handleGender = (item) => {
    setGender(item);
      handleInputChange('gender', item);
  };

  // Image
  const [imageUri, setImageUri] = useState(null);
  const [fileUri, setFileUri] = useState(null);
  const [fileType, setFileType] = useState('');
  const [fileKey, setFileKey] = useState(null);



  const [fcmToken, setFcmToken] = useState('');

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


  

  const createUserSession = async (userId) => {
    try {

    if (!userId || !fcmToken) {
      console.error('Missing userId or fcmToken');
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
      console.error('Missing critical device info. Aborting login.');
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

    console.log('Final Device Info:', deviceInfo);

    // 🔐 Only proceed if all critical data is present
    if ( !deviceName || !ipAddress || !userAgent) {
      console.error('Critical device info missing. Cannot continue login.');
      ToastAndroid.show('Device verification failed.', ToastAndroid.SHORT);
      return;
    }


        const response = await api.post('/createUserSession', {
            command: 'createUserSession',
            user_id: userId,
            deviceInfo: deviceInfo,
            fcm_token: fcmToken,
        });

        if (response.data.status === 'success') {
            // Extract session_id from the response data
            const sessionId = response.data.data.session_id;
            
            // Store session data or user info in AsyncStorage
            await AsyncStorage.setItem('userSession', JSON.stringify({ sessionId }));
            // console.log('User session created successfully:', response.data);
        } else {
            Alert.alert('Session Creation Failed', response.data.message || 'Something went wrong!');
        }
    } catch (error) {
   
      ToastAndroid.show("Check your connection.",ToastAndroid.SHORT)

    }
};

const handleImageSelection = () => {
  actionSheetRef.current?.show();
};


const handleDeleteImage = async () => {
  if (!imageUri) return;  // If no image is selected, do nothing

  try {
    // You can delete the file from S3 if necessary
    const fileKey = '';  // Add the actual fileKey for the image if available
    const deleteSuccess = await deleteFileFromS3(fileKey);

    if (deleteSuccess) {
      // Clear the local image state
      setImageUri(null);  // Clear the image
      setFileUri(null);   // Clear the fileUri
      setFileType(null);  // Optionally clear the file type
      // ToastAndroid.show("Image deleted successfully.", ToastAndroid.SHORT);
    }
  } catch (error) {
    ToastAndroid.show("Error deleting image.", ToastAndroid.SHORT);
  }
};
const deleteFileFromS3 = async (key) => {
  try {
    const response = await api.post(
      '/deleteFileFromS3',
      { command: 'deleteFileFromS3', key },

    );

    if (response.status === 200) {
      // ToastAndroid.show("File deleted successfully!", ToastAndroid.SHORT);
      return true;
    } else {
      // Alert.alert("Error", "Failed to delete the file.");
    }
  } catch (error) {
    // Alert.alert("Error", Delete Error: ${error.message});
  }
  return false;
};

const onCamera =async () => {

       const granted = await checkCameraPermission();
        if (!granted) {
          // ToastAndroid.show('Please grant camera permission to use this feature', ToastAndroid.LONG);
          return;
        }
  launchCamera(
    {
      mediaType: 'photo',
      cameraType: 'front', // or 'back' if preferred
      quality: 1,
      saveToPhotos: false,
    },
    async (response) => {
              if (response?.errorCode) {
                  // ToastAndroid.show('Please grant camera permission to use this feature', ToastAndroid.LONG);
                  return;
                }
      if (response.didCancel || response.errorCode) {
        return;
      }

      const uri = response.assets[0].uri;

      try {
        const croppedImage = await ImagePicker.openCropper({
          path: uri,
          width: 300,
          height: 300,
          cropperCircleOverlay: true,
          cropperToolbarTitle: 'Adjust Image',
              cropperStatusBarColor:"#075cab"
        });

        const compressedImage = await ImageResizer.createResizedImage(
          croppedImage.path,
          800,
          800,
          'JPEG',
          100,
          0
        );

        const compressedFileStat = await RNFS.stat(compressedImage.uri);
        const compressedFileSizeMB = compressedFileStat.size / (1024 * 1024);

        if (compressedFileStat.size > 5 * 1024 * 1024) {
          ToastAndroid.show("File size shouldn't exceed 5MB", ToastAndroid.SHORT);
          return;
        }

        setImageUri(compressedImage.uri);
        setFileUri(compressedImage.uri);
        setFileType('image/jpeg');
      } catch (err) {
        console.log('❌ Error:', err);
        ToastAndroid.show('Error processing image. Please try again.', ToastAndroid.SHORT);
      }
    }
  );
};

const openGallery = () => {
  launchImageLibrary({ mediaType: 'photo' }, async (response) => {
    if (response.didCancel || response.errorCode) {
      // Cancelled or error
      return;
    }

    const uri = response.assets[0].uri;

    try {
      // Log original size
      const originalFileStat = await RNFS.stat(uri);
      const originalFileSizeMB = originalFileStat.size / (1024 * 1024);
      // console.log('🟢 Original file size:', originalFileSizeMB.toFixed(2), 'MB');

      // Crop the image
      const croppedImage = await ImagePicker.openCropper({
        path: uri,
        width: 300,
        height: 300,
        cropperCircleOverlay: true,
        cropperToolbarTitle: 'Adjust Image',
            cropperStatusBarColor:"#075cab"
      });

      // Compress with 100% quality
      const compressedImage = await ImageResizer.createResizedImage(
        croppedImage.path,
        800,
        800,
        'JPEG',
        100, // ✅ Full quality
        0
      );

      // Log compressed size
      const compressedFileStat = await RNFS.stat(compressedImage.uri);
      const compressedFileSizeMB = compressedFileStat.size / (1024 * 1024);
      // console.log('🔵 Compressed file size:', compressedFileSizeMB.toFixed(2), 'MB');

      // Check size limit (5MB)
      if (compressedFileStat.size > 5 * 1024 * 1024) {
        ToastAndroid.show("File size shouldn't exceed 5MB", ToastAndroid.SHORT);
        return;
      }

      // Update state
      setImageUri(compressedImage.uri);
      setFileUri(compressedImage.uri);
      setFileType('image/jpeg');

    } catch (err) {
      console.log('❌ Error:', err);
      ToastAndroid.show('Error processing image. Please try again.', ToastAndroid.SHORT);
    }
  });
};




const actionSheetRef = useRef(null);

const sendEmailOtp = async () => {
  if (!emailVerify) {
      ToastAndroid.show('Enter a valid email.', ToastAndroid.SHORT);
      return;
  }

  try {
      setLoading(true);

      // Step 1: Check if the email is already registered
      const checkEmailResponse = await api.post(
          '/sendUpdateEmailOtp', // Assuming there's an endpoint that checks email existence
          {command: 'sendUpdateEmailOtp', email ,mode: "signup" }
      );

      if (checkEmailResponse.data.statusCode === 500 && checkEmailResponse.data.status === 'error') {

          ToastAndroid.show(checkEmailResponse.data.errorMessage, ToastAndroid.SHORT);
          setLoading(false);
          return; // Skip OTP sending if email exists
      }

      // Step 2: Send OTP if the email doesn't exist
      const response = await api.post(
          '/sendUpdateEmailOtp',
          { command: 'sendUpdateEmailOtp', email ,mode: "signup" }
      );
   
      if (response.data.statusCode === 200) {
 
          if (response.data.status === 'success') {
              setIsOtpSent(true);
              setEmailVerify(true);
              setModalVisibleemail(true);
              ToastAndroid.show(response.data.successMessage, ToastAndroid.SHORT);
          } else {
              ToastAndroid.show(response.data.successMessage || 'Failed to send OTP.', ToastAndroid.SHORT);
          }
      } else {

 
          ToastAndroid.show(response.data.errorMessage, ToastAndroid.SHORT);
      }
  } catch (error) {
      ToastAndroid.show('Error sending otp.', ToastAndroid.SHORT);
  } finally {
      setLoading(false);
  }
};





  

  const handleUploadImage = async () => {
    setLoading(true);
  
    if (!imageUri) {

      ToastAndroid.show("No image selected.",ToastAndroid.SHORT)

      setLoading(false);
      return null;
    }
  
    try {
      // Get the actual file size using RNFS.stat
      const fileStat = await RNFS.stat(fileUri);
      const fileSize = fileStat.size;
     
  
      // Check if file size exceeds the 5MB limit
      if (fileSize > FILE_SIZE_LIMIT_KB * 1024) {
      
      ToastAndroid.show("File size exceeds 5MB limit.",ToastAndroid.SHORT)

        setLoading(false);
        return null;
      }
  
      // Request upload URL from the backend
      const res = await api.post('/uploadFileToS3', {
        command: 'uploadFileToS3',
        headers: {
          'Content-Type': fileType,
          'Content-Length': fileSize,
        },
      });
  
      if (res.data.status === 'success') {
        const uploadUrl = res.data.url;
        const fileKey = res.data.fileKey;
  
        // Convert the file to a Blob
        const fileBlob = await uriToBlob(fileUri);
  
        // Upload the file to S3 using the PUT method (sending the Blob as body)
        const uploadRes = await fetch(uploadUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': fileType,
          },
          body: fileBlob,  // Pass the Blob object as the body
        });
  
        if (uploadRes.status === 200) {
      
          return fileKey;  // Return the file key for saving the post
        } else {
          throw new Error('Failed to upload file to S3');
        }
      } else {
        throw new Error(res.data.errorMessage || 'Failed to get upload URL');
      }
    } catch (error) {
     
      ToastAndroid.show("An error occurred during file upload.",ToastAndroid.SHORT)

 
      return null;
    } finally {
      setLoading(false);
    }
  };



  const handleCloseAlert = () => {
    setShowAlert(false); // Close the modal when the user clicks OK
  };

  async function uriToBlob(uri) {
    const response = await fetch(uri);
    const blob = await response.blob();
    return blob;
  }



  // Renamed function
  const openDatePicker = () => {
    setShowDatePicker(true);
  };

    // Format the date as dd/mm/yyyy
    const minimumDate = new Date(1990, 0, 1); // Jan 1, 1990
    const maximumDate = new Date(2012, 0, 1); // Jan 1, 2012
    const defaultDateOfBirth = new Date(1990, 0, 1);
  
    // Format date function
    const formatDate = (dateString) => {
      if (!dateString) return 'Select Date of Birth';
      const [year, month, day] = dateString.split('-'); // Format: YYYY-MM-DD
      return `${day}/${month}/${year}`;
    };
  
    // Handle date change
    const handleDateChange = (event, selectedDate) => {
      setShowDatePicker(false);
      if (event.type === 'dismissed') return; // If user cancels
  
      if (selectedDate) {
        setDateOfBirth(selectedDate);
      }
    };
  
  

    const [resendToastShown, setResendToastShown] = useState(false);

const UserSubmit = async () => {
  if (resendToastShown) return; // prevent repeated messages

  setResendToastShown(true);
  setTimeout(() => setResendToastShown(false), 5000); // allow next toast after 5 sec

    if (!firstNameVerify) {
   
      ToastAndroid.show("First name is required.",ToastAndroid.SHORT)

      return;
  }
  if (!emailVerify) {
   
      ToastAndroid.show("Email is required.",ToastAndroid.SHORT)

      return;
  }
  if (!gender) {
   
      ToastAndroid.show("Gender is required.",ToastAndroid.SHORT)

      return;
  }
  if (!dateOfBirth) {
 
      ToastAndroid.show("Date of birth is required.",ToastAndroid.SHORT)

      return;
  }
  if (!selectedState) {
   
      ToastAndroid.show("State is required.",ToastAndroid.SHORT)

      return;
  }
  if (!selectedCity) {
  
      ToastAndroid.show("City is required.",ToastAndroid.SHORT)

      return;
  }


  if (imageUri) {
    try {
        const fileStats = await RNFS.stat(fileUri);
        const fileSizeInKB = fileStats.size / 1024;  // Convert to KB
        if (fileSizeInKB > 5000) {  // Check if file size is greater than 5MB (5000KB)
           
        ToastAndroid.show("File size shouldn't exceed 5MB.",ToastAndroid.SHORT)

            return;
        }
    } catch (error) {
   
        ToastAndroid.show("Unable to check image size.",ToastAndroid.SHORT)

        return;
    }
}

  try {
      const imageFileKey = imageUri ? await handleUploadImage(fileUri, fileType) : null;

      const response = await api.post('/signUpUsers',
          {
              command: "signUpUsers",
              select_your_profile: selectedProfile,
              category: selectedCategory,
              first_name: firstName.trimStart().trimEnd(),
              last_name: lastName.trimStart().trimEnd(),
              user_email_id: email.trimStart().trimEnd(),
              user_phone_number: fullPhoneNumber.trimStart().trimEnd(),
              city: selectedCity,
              state: selectedState,
              college: collage.trimStart().trimEnd(),
              gender: gender,
              fileKey: imageFileKey,
              is_email_verified: postData.is_email_verified,
date_of_birth: dateOfBirth
  ? `${String(dateOfBirth.getDate()).padStart(2, '0')}/${String(dateOfBirth.getMonth() + 1).padStart(2, '0')}/${dateOfBirth.getFullYear()}`
  : '',


          }
      );

      if (response.data.status === 'success') {
          // Save user data to AsyncStorage
          await AsyncStorage.setItem('normalUserData', JSON.stringify(response.data.user_details));

          const userData = await AsyncStorage.getItem('normalUserData');
          if (userData) {
              const parsedUserData = JSON.parse(userData);
              const userId = parsedUserData.user_id;
           
             
              // Create user session
              await createUserSession(userId);

              // Retrieve session ID
              const sessionData = await AsyncStorage.getItem('userSession');
              if (sessionData) {
                  const parsedSessionData = JSON.parse(sessionData);
                  const sessionId = parsedSessionData.sessionId;
                  
              }
          }
              setAlertTitle('🎉 Enjoy Your 30-Days Free Trial 🎉');
setAlertMessage(
  'Experience all the premium features of our app at no cost for 30 days. Dive in and explore everything we have to offer.'
);

          setAlertIconType('congratulations');
          setShowAlert(true);
      } else {
      
          ToastAndroid.show("User already exists.",ToastAndroid.SHORT)

      }
  } catch (err) {
      if (err.response) {
  
          ToastAndroid.show(`Server Error: ${err.response.status} - ${err.response.data.message || 'An error occurred'}`,ToastAndroid.SHORT)

      } else if (err.request) {
     
          ToastAndroid.show("You don't have an internet connection.",ToastAndroid.SHORT)
      } else {
     
                ToastAndroid.show(`Error: ${err.message}`, ToastAndroid.SHORT)
          
      }
  }
};

  const handleStateSelect = (item) => {

    if (selectedState !== item) {
      setSelectedState(item);

      setSelectedCity('');
      handleInputChange('state', item);
    }
  };

  // Handle city selection
  const handleCitySelect = (item) => {

     setSelectedCity(item);
    handleInputChange('city', item);
  };

const handleInputChange = (key, value) => {
  // Allow clearing the input field
  if (value === "") {
    setPostData(prevState => ({
      ...prevState,
      [key]: "",
    }));
    return;
  }

  // Check for leading spaces
  if (value.startsWith(" ")) {
    ToastAndroid.show("Spaces are not allowed!", ToastAndroid.SHORT);
    return;
  }

  // Trim leading spaces but allow spaces within the text
  let trimmedValue = value.replace(/^\s+/, "");

  // If the input was only spaces initially, show a toast and return
  if (value.length > 0 && trimmedValue === "") {
    ToastAndroid.show("Spaces are not allowed!", ToastAndroid.SHORT);
    return;
  }



};



const FILE_SIZE_LIMIT_MB = 5;  // 5MB limit for the file size
const FILE_SIZE_LIMIT_KB = FILE_SIZE_LIMIT_MB * 1024; // C
  return (
    <View style={[styles.safeArea]}>

     {/* Back Button */}
     <TouchableOpacity onPress={() => navigation.navigate("ProfileType")} style={styles.backButton}>
        <Icon name="arrow-back" size={24} color="#075cab" />
      </TouchableOpacity>

<View style={styles.dividerMain} />


      <ScrollView contentContainerStyle={{ paddingBottom:"20%",padding:10,backgroundColor: "whitesmoke" }} showsVerticalScrollIndicator={false} onScrollBeginDrag={()=>Keyboard.dismiss()}  >
        {/* <Loader loading={loading} /> */}
       

        {/* Image Container */}
        <TouchableOpacity onPress={handleImageSelection} style={styles.imageContainer}>
          <FastImage source={imageUri ? { uri: imageUri } : require('../../images/homepage/dummy.png')} style={styles.image} />
        
        </TouchableOpacity>



        <Text style={styles.label}>First name:{ <Text style={{ color: 'red' }}>*</Text>} </Text>
        <View style={styles.inputbox}>
          <MerticalIcon name='account-circle' size={20} color="gray"  />
          <TextInput
            style={styles.inputText}
            multiline
                 placeholderTextColor="gray"
                 value={firstName}
            onChangeText={(text) => handleFirstname(text)}
          />
          {/* {firstName.length < 1 ? null : firstNameVerify ?
            <AntDesign name='checkcircle' color='green' size={20} /> :
            <AntDesign name='closecircleo' color='red' size={20} />} */}
        </View>

        {firstName.length < 1 ? null : !firstNameVerify &&
          <Text style={styles.errorText}>Name should be more than 3 characters</Text>}





          <Text style={styles.label}>Last name:{ <Text style={{ color: 'red' }}>*</Text>} </Text>
        <View style={styles.inputbox}>
          <MerticalIcon name='account-circle' size={20}  color="gray" />
          <TextInput
            style={styles.inputText}
        
            multiline
            onChangeText={(text) => handleLastName(text)}
            value={lastName}
                   placeholderTextColor="gray"
          />
   
        </View>
    
          <View>
   
 <Text style={styles.label}>Email ID:{ <Text style={{ color: 'red' }}>*</Text>} </Text>
<View style={styles.inputbox}>
  <MerticalIcon name='email' size={20} color="gray" />
  <TextInput
    style={styles.inputText}
    onChangeText={handleEmail}
    editable={!postData.is_email_verified}
    placeholderTextColor="gray"
    value={email}
  />
  
  <TouchableOpacity 
    style={[styles.button, isEmailVerified && { backgroundColor: 'gray' }]} 
    onPress={sendEmailOtp} 
    disabled={loading || isEmailVerified}
  >
    <Text style={styles.buttonText}>
      {isEmailVerified ? 'Verified' : loading ? 'Sending OTP...' : 'Verify'}
    </Text>
  </TouchableOpacity>
</View>

  {email.length > 0 && !emailVerify && (
        <Text style={styles.errorText}>Enter a valid email</Text>
      )}

    
   
    </View>


          <Text style={styles.label}>Phone no:{ <Text style={{ color: 'red' }}>*</Text>} </Text>
        <View style={styles.inputbox} >
          <MerticalIcon name='phone' size={20} color="gray"  />
          <TextInput
            style={styles.inputText}
            value={fullPhoneNumber}
            editable={false}
            multiline
          />
        </View>


        <Text style={styles.label}>Gender:{ <Text style={{ color: 'red' }}>*</Text>} </Text>
        <View style={styles.inputContainer}>
        <CustomDropdown
      
          data={['Male', 'Female', 'Other']}
          onSelect={handleGender}
             selectedItem={gender}
    setSelectedItem={setGender}
        />

</View>

          <Text style={styles.label}>Date of birth:{ <Text style={{ color: 'red' }}>*</Text>} </Text>
      
   
          <TouchableOpacity
        onPress={() => setShowDatePicker(true)}
        style={styles.inputbox} 
      >
   
        <Text style={styles.inputTextemail}>
          {dateOfBirth ? formatDate(dateOfBirth.toISOString().split('T')[0]) : 'Select Date of Birth'}
        </Text>
        <Icon1 name="chevron-down" size={20} color="gray" />
      </TouchableOpacity>

      {showDatePicker && (
        <DateTimePicker
          value={dateOfBirth || defaultDateOfBirth}
          mode="date"
          display="default"
          onChange={handleDateChange}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
        />
      )}
      




        <Text style={styles.label}>State:{ <Text style={{ color: 'red' }}>*</Text>} </Text>
        <View style={styles.inputContainer}>
          <CustomDropdown
       
            data={states}
            onSelect={handleStateSelect}
            selectedItem={selectedState}
            setSelectedItem={setSelectedState}
          />
        </View>
        <ImagePickerSheet
  ref={actionSheetRef}
  fileKey={imageUri ? 'exists' : null} // just a placeholder check
  onGallery={() => {
    openGallery();
  }}
  onCamera={onCamera}
  allowVideo={false} 
  onRemove={() => {
    handleDeleteImage();
  }}
  onCancel={() => actionSheetRef.current?.hide()}
/>

        <Text style={styles.label}>City:{ <Text style={{ color: 'red' }}>*</Text>} </Text>

        <View style={styles.inputContainer}>
          <CustomDropdown
             data={cities}
            onSelect={handleCitySelect}
            selectedItem={selectedCity}
            setSelectedItem={setSelectedCity}
            disabled={!selectedState}
          />

</View>

        <Text style={styles.label}>Institute / Company:</Text>
        <View style={styles.inputbox}>
          <MerticalIcon name='collage' size={20} color="gray"  />
          <TextInput
            style={styles.inputText}
         
            onChangeText={handleCollage}
            value={collage}
            placeholderTextColor="gray"
          />
          {/* {collage.length < 1 ? null : collageVerify ?
                <AntDesign name='checkcircle' color='green' size={20} /> :
                <AntDesign name='closecircleo' color='red' size={20} />} */}
        </View>
        {collage.length < 1 ? null : !collageVerify &&
          <Text style={styles.errorText}>Please enter your college</Text>}


       
        
        <TouchableOpacity
          style={styles.buttonContainer}
          onPress={UserSubmit}
        >
          <Text style={styles.buttonText1}>Submit</Text>
        </TouchableOpacity>
       
  <Message1
  visible={showAlert}
  title={alertTitle}
  message={alertMessage}
  iconType={alertIconType}
  onOk={() => {
  setShowAlert(false);
  navigation.reset({
    index: 0,
    routes: [{ name: 'UserBottom' }],
  });
}}

/>


   <EmailOTPModal
        modalVisibleemail={modalVisibleemail}
        setModalVisibleemail={setModalVisibleemail}
        postData={postData}
        setPostData={setPostData}
     
        verifiedEmail={verifiedEmail}
        setVerifiedEmail={setVerifiedEmail}
      />


      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
buttonContainer:{
  alignSelf: 'center', // Centers the button
  width: 120, // Adjusts the button width to be smaller
  paddingVertical: 10,

  borderRadius: 8,
  alignItems: 'center',
  justifyContent: 'center',
  borderColor: '#075cab',
  borderWidth: 1,
  marginVertical: 20,
},

buttonText1:{
  color: '#075cab',
    fontWeight: '500',
    fontSize: 16,
},
    modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent background
  },
  backButton:{
    alignSelf: 'flex-start',
    padding:10
    
   
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    width: '80%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  dateButton: {
    // padding: 10,
    paddingVertical:8,
    backgroundColor: 'white',
    borderRadius: 5,
  },

inputbox: {
flexDirection: 'row',       // ✅ Arrange children horizontally
  alignItems: 'center',       // ✅ Vertically center icon and input
  backgroundColor: 'white',
  borderRadius: 5,
  paddingHorizontal: 10,

  marginBottom: 20,


  },
  inputText: {
    // paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 5,
    backgroundColor: 'white',
    fontSize: 15,
    color: 'black',
    textAlignVertical: 'top',
    flex: 1

  },
       dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
backgroundColor: '#ccc',           // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},


  inputTextemail: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 5,
    backgroundColor: 'white',
    fontSize: 15,
    color: 'black',
    textAlignVertical: 'top',
    flex: 1,
    marginLeft:-10

  },

  dateText: {
    color: 'black',
    fontSize: 15,
    borderWidth:1,
    borderRadius:15,
    borderColor:'#ccc',
    paddingVertical:12,
    paddingHorizontal: 20,
flex:1,
    
  },
  modalMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  okButton: {
    backgroundColor: '#075cab',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  okButtonText: {
    color: 'white',
    fontSize: 16,
  },
  imageContainer: {

    borderRadius: 75,
    alignItems: 'center',
    justifyContent: 'center',
    height: 150,
    width: 150,
    left: 100,
    marginBottom: 20,
    position: 'relative',
    resizeMode:'contain'
  },
  downIcon: {
  position: 'absolute',
  right: -240,
  top: '1%',  // Adjust to align with text properly
},
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 75,
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 15,
    right: 10,
    borderRadius: 50,
    padding: 5,
  },
  safeArea: {
    flex: 1,
    backgroundColor: 'whitesmoke',
  },
  label:{
      marginBottom: 8, // ✅ Replace with proper spacing
      color: 'black',
      fontSize: 15,
      fontWeight: '500',
  },

  inputContainer: {
    marginBottom: 20,  // controls space between fields
  },

    datePickerButton: {
    backgroundColor: COLORS.lightGray,
    //padding: 10,
    borderRadius: 5,
    marginVertical: 20,
    flexDirection:'row',
    marginHorizontal:10

  },
  datePickerButtonText: {
    textAlign:'start',
    color:'black',
    marginLeft:10,
  },


  modalContaineremail: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Background overlay
  },
  modalContentemail: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    position: 'relative',
  },

  modalTitleemail: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#ccc',
    borderRadius: 15,
    padding: 5,
  },
  closeButtonText: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
  },
  inputemail: {
    width: '100%',
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    marginBottom: 20,
      color:'black'
  },


  buttonemail: {
  
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    width: '100%',
    alignItems: 'center',
  },
  buttonTextemail: {
    color: '#075cab',
    fontSize: 15,
    fontWeight: '500',
  },
  buttonTextemailresend: {
    color: '#FF0000',
    fontSize: 15,
    fontWeight: '500',
  },

  errorText:{
    marginLeft: 20, color: 'red',textAlign:'center'
  },
  verifyButton: {
    backgroundColor:'blue',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
    marginLeft: 10,
  },
  verifyButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },

  button: {
    position: 'absolute',
    right: 10,
    height: 35,
    justifyContent: 'center',
    paddingHorizontal: 12,
    backgroundColor: '#075cab',
    borderRadius: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
  }
});

export default UserSignupScreen;

