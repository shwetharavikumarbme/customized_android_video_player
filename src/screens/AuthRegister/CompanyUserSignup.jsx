import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,

  Modal, Image, Alert, Platform,
  ToastAndroid,
  Keyboard,
  BackHandler,

} from 'react-native';
import MerticalIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import Icon from 'react-native-vector-icons/MaterialIcons'
import { Buffer } from 'buffer';
import { getMessaging, getToken } from '@react-native-firebase/messaging';
import { getApp } from '@react-native-firebase/app';

import Entypo from 'react-native-vector-icons/Entypo';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { CityType, COLORS, StateType, } from '../../assets/Constants';
import { NetworkInfo } from 'react-native-network-info';

import { useNavigation, useRoute } from '@react-navigation/native';
import ReactNativeBlobUtil from 'react-native-blob-util';
import CustomDropdown from '../../components/CustomDropdown';
import { stateCityData } from '../../assets/Constants';

import RNFS from 'react-native-fs';


import { launchCamera } from 'react-native-image-picker';

import DocumentPicker from 'react-native-document-picker';

import Message1 from '../../components/Message1';
import FastImage from 'react-native-fast-image';
import ImagePicker from 'react-native-image-crop-picker';

import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../apiClient';

import ImagePickerSheet from '../../components/ImagePickerSheet';
import ImageResizer from 'react-native-image-resizer';
import DeviceInfo from 'react-native-device-info';
import EmailOTPModal from '../../components/EmailOtpModal';
import { checkCameraPermission } from '../../components/Utils';




const CompanyUserSignupScreen = () => {

  const navigation = useNavigation();
  const route = useRoute();
  const { selectedProfile, selectedCategory, fullPhoneNumber } = route.params;




  //image 
  const [imageUri, setimageUri] = useState(null);
  const [fileUri, setFileUri] = useState(null);
  const [fileType, setFileType] = useState('');


  const [fileKey, setFileKey] = useState(null);
  const [loading, setLoading] = useState(false);
  //brochureKey 


  const [isOtpSent, setIsOtpSent] = useState(false); // Track if OTP is sent
  const [modalVisibleemail, setModalVisibleemail] = useState(false);
  const [otp1, setOtp1] = useState('');

  const [otpTimer, setOtpTimer] = useState(0);

  const [modalVisible, setModalVisible] = useState(null); // null | 'city' | 'state' | 'country'
  // State variables
  const [companyName, setCompanyName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [address, setAddress] = useState('');
  const [companyDescription, setCompanyDescription] = useState('');




  // Validation states
  const [companyNameVerify, setCompanyNameVerify] = useState(false);
  const [registrationNumberVerify, setRegistrationNumberVerify] = useState(false);
  const [emailVerify, setEmailVerify] = useState(false);
  const [cityVerify, setCityVerify] = useState(false);
  const [stateVerify, setStateVerify] = useState(false);
  const [websiteVerify, setWebsiteVerify] = useState(false);
  const [addressVerify, setAddressVerify] = useState(false);
  const [companyDescriptionVerify, setCompanyDescriptionVerify] = useState(false);

  const [intervalId, setIntervalId] = useState(null); // To clear the timer if needed
  // Custom Alert states




  

  const [modalTitle, setModalTitle] = useState('');
  const [modalMessage, setModalMessage] = useState('');
  const [modalIcon, setModalIcon] = useState('');






  const handlecompanyname = (text = "") => {
    if (text.startsWith(" ")) {
      ToastAndroid.show("Spaces are not allowed.", ToastAndroid.SHORT);
      return;
    }
  
    const companyNameVar = text.trimStart();
  
    // Regular expression to allow only letters and spaces (no numbers or special characters)
    const onlyTextRegex = /^[A-Za-z\s]+$/;
  
    if (onlyTextRegex.test(companyNameVar) || companyNameVar === "") {
      setCompanyName(companyNameVar);
  
      // Ensures validation correctly checks for more than 4 characters (i.e., minimum 5)
      setCompanyNameVerify(companyNameVar.length > 4 || companyNameVar === "");
    } else {
      ToastAndroid.show("Only alphabets are allowed.", ToastAndroid.SHORT);
    }
  };
  
  const [fileName, setFileName] = useState(null);
  const handleRegistrationNumber =(text = " ") => {
    if (text.startsWith(" ")) {
      ToastAndroid.show("Spaces are not allowed.", ToastAndroid.SHORT);
      return;
  }

  const registrationNumberVar = text.trimStart();
  
    setRegistrationNumber(registrationNumberVar);
    setRegistrationNumberVerify(registrationNumberVar.length > 1);
  };
  
  
  const handleWebsite = (text = "") => {
    if (text.startsWith(" ")) {
      ToastAndroid.show("Spaces are not allowed.", ToastAndroid.SHORT);
      return;
    }
  
    const websiteVar = text.trimStart();
    setWebsite(websiteVar);
  
    // Improved URL validation regex
    const urlRegex = /^(https?:\/\/)?(www\.)?([\w\d-]+\.)+[a-z]{2,6}(\/.*)?$/i;
    
    setWebsiteVerify(urlRegex.test(websiteVar));
  };
  

  const handleaddress = (text = " ") => {
    if (text.startsWith(" ")) {
      ToastAndroid.show("Spaces are not allowed.", ToastAndroid.SHORT);
      return;
  }

  const addressVar = text.trimStart();
    setAddress(addressVar);
    setAddressVerify(addressVar.length > 10);
  };

  const handlecompanydescription = (text = " ") => {
    if (text.startsWith(" ")) {
      ToastAndroid.show("Spaces are not allowed.", ToastAndroid.SHORT);
      return;
  }

  const companydescriptionVar = text.trimStart();
    setCompanyDescription(companydescriptionVar);
    setCompanyDescriptionVerify(companydescriptionVar.length > 10);
  };

  const validateEmail = (input) => {
    const emailRegex = /^[\w.%+-]+@[\w.-]+\.com$/;
    return emailRegex.test(input);
  };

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
 

  const handleCitySelection = (city) => {
    setSelectedCity(city);
    setCityVerify(city !== 'Select City');
    setModalVisible(null); // Close modal after selection
  };

  const handleStateSelection = (state) => {
    setSelectedState(state);
    setStateVerify(state !== 'Select State');
    setModalVisible(null); // Close modal after selection
  };

 

  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');

  const states = Object.keys(stateCityData);
  const cities = selectedState ? stateCityData[selectedState] : [];








 

















  // Form Validation Function
  const validation = () => {
    if (!companyName || companyName.length < 3) {

      ToastAndroid.show(
        "Enter a valid company name!",
        ToastAndroid.SHORT
      );
      return false;
    }

    if (!registrationNumber || registrationNumber.length < 2) {


      ToastAndroid.show(
        "Enter a valid CIN/registration number!",
        ToastAndroid.SHORT
      );
      return false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.match(emailPattern)) {


      ToastAndroid.show(
        "Invalid Email\nEnter a valid email address!",
        ToastAndroid.SHORT
      );
      return false;
    }

    if (!selectedCity || !selectedState) {

      ToastAndroid.show(
        "Select both state and city!",
        ToastAndroid.SHORT
      );
      return false;
    }




    return true;
  };





 
  const actionSheetRef = useRef(null);


  const handleImageSelection = () => {
    actionSheetRef.current?.show(); // Open custom action sheet
  };

  const handleDeleteImageFromS3 = async () => {
    try {
      // Delete the image file from S3 using the file key (use fileUri or similar as the key)
      const response = await deleteFileFromS3(fileUri);
      if (response) {
        // ToastAndroid.show("Image deleted successfully", ToastAndroid.SHORT);
        return true;
      } else {
        ToastAndroid.show("Failed to delete image", ToastAndroid.SHORT);
        return false;
      }
    } catch (error) {
      ToastAndroid.show("An error occurred while deleting the image", ToastAndroid.SHORT);
      return false;
    }
  };
  

  const removeImage = async () => {
    // If an image is selected, delete it from S3
    if (imageUri && fileUri) {
      const fileKey = await handleDeleteImageFromS3();
      // Clear the image states after deleting it
      if (fileKey) {
        setimageUri('');
        setFileUri('');
        setFileType('');
      }
    }
  };
  



const sendEmailOtp = async () => {

  if (resendToastShown) return; // prevent repeated messages

  setResendToastShown(true);
  setTimeout(() => setResendToastShown(false), 5000); // allow next toast after 5 sec

  if (!emailVerify) {
      ToastAndroid.show('Enter a valid email.', ToastAndroid.SHORT);
      return;
  }

  try {

    setOtpLoading(true);
     

      // Step 1: Check if the email is already registered
      const checkEmailResponse = await api.post(
          '/sendUpdateEmailOtp', // Assuming there's an endpoint that checks email existence
          {command: 'sendUpdateEmailOtp', email , mode: "signup"  }
      );
      
      if (checkEmailResponse.data.statusCode === 500 && checkEmailResponse.data.status === 'error') {

          ToastAndroid.show(checkEmailResponse.data.errorMessage, ToastAndroid.SHORT);
          setOtpLoading(false);
          return; // Skip OTP sending if email exists
      }

      // Step 2: Send OTP if the email doesn't exist
      const response = await api.post(
          '/sendUpdateEmailOtp',
          { command: 'sendUpdateEmailOtp', email,mode: "signup"  }
      );
   
      if (response.data.statusCode === 200) {
     
          if (response.data.status === 'success') {
       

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
       ToastAndroid.show(response.data.errorMessage, ToastAndroid.SHORT);
  } finally {
    setOtpLoading(false);
  }
};



  

  const onCamera = () => {
    openCamera();
  
    actionSheetRef.current?.hide();
  };
  const openCamera =async () => {
    const options = {
      mediaType: 'photo',
      cameraType: 'back',
      quality: 0.8,
      saveToPhotos: false,
    };
       const granted = await checkCameraPermission();
        if (!granted) {
          // ToastAndroid.show('Please grant camera permission to use this feature', ToastAndroid.LONG);
          return;
        }
    launchCamera(options, async (response) => {
              if (response?.errorCode ) {
                  // ToastAndroid.show('Please grant camera permission to use this feature', ToastAndroid.LONG);
                  return;
                }
      if (response.didCancel) {
        return;
      } else if (response.errorCode) {
        console.error('Camera error:', response.errorMessage);
        // ToastAndroid.show('Camera error occurred', ToastAndroid.SHORT);
        return;
      }
  
      const asset = response.assets?.[0];
      if (!asset || !asset.uri) {
        // ToastAndroid.show('Could not capture image', ToastAndroid.SHORT);
        return;
      }
  
      const uri = asset.uri;
  
      try {
        // Check original file size
        const originalFileStat = await RNFS.stat(uri);
        console.log('🟢 Original file size:', (originalFileStat.size / (1024 * 1024)).toFixed(2), 'MB');
  
        // Crop the image using ImageCropPicker
        const croppedImage = await ImagePicker.openCropper({
          path: uri,
          width: 1080,
          height: 1080,
          cropperCircleOverlay: true,
          cropperToolbarTitle: 'Adjust Image',
              cropperStatusBarColor:"#075cab"
        });
  
        // Compress the image
        const compressedImage = await ImageResizer.createResizedImage(
          croppedImage.path,
          1080,
          1080,
          'JPEG',
          100, // quality
          0 // rotation
        );
  
        const compressedFileStat = await RNFS.stat(compressedImage.uri);
        const compressedSizeMB = (compressedFileStat.size / (1024 * 1024)).toFixed(2);
        console.log('🔵 Compressed file size:', compressedSizeMB, 'MB');
  
        if (compressedFileStat.size > 5 * 1024 * 1024) {
          ToastAndroid.show("File size shouldn't exceed 5MB", ToastAndroid.SHORT);
          return;
        }
  
        // Set image and file info in state
        setimageUri(compressedImage.uri);
        setFileUri(compressedImage.uri);
        setFileType('image/jpeg');
      } catch (error) {
        // console.error('Error capturing or processing image:', error);
        // ToastAndroid.show("Error processing image", ToastAndroid.SHORT);
      } finally {
        actionSheetRef.current?.hide();
      }
    });
  };
  const openGallery = () => {
    ImagePicker.openPicker({
      cropping: true, // Enable cropping
      cropperCircleOverlay: true, // Optional: Crop in a circle
      width: 300, // Set desired width for cropping
      height: 300, // Set desired height for cropping
      cropperToolbarTitle: 'Adjust Image', // Customize toolbar title
          cropperStatusBarColor:"#075cab"
    })
      .then(image => {
        // Check if user cancelled the cropping
        if (image.cancelled) {
          // console.log('User cancelled cropping.');
          return;
        }

        const uri = image.path;
        setimageUri(uri); // Set the image URI after cropping
        setFileUri(uri); // Set the file URI for further use
        setFileType(image.mime); // Set the MIME type of the image

        // console.log('Selected and cropped image:', image);
      })
      .catch(error => {
        // Handle error or cancellation
        if (error.message && error.message.includes('User cancelled')) {
          // console.log('User cancelled image selection.');
        } else {
          // console.error('Error selecting or cropping image:', error);
        }
      });
  };

  const FILE_SIZE_LIMIT_MB = 5;  // 5MB
  const FILE_SIZE_LIMIT_KB = FILE_SIZE_LIMIT_MB * 1024;  // Convert MB to KB


  const handleUploadImage = async () => {
    setLoading(true);

    if (!imageUri) {
  
ToastAndroid.show("No image selected", ToastAndroid.SHORT)

      setLoading(false);
      return null;
    }

    try {
      // Get the actual file size using RNFS.stat
      const fileStat = await RNFS.stat(fileUri);
      const fileSize = fileStat.size;


      // Check if file size exceeds the 5MB limit
      if (fileSize > FILE_SIZE_LIMIT_KB * 1024) {
      
ToastAndroid.show("File size exceeds 5MB limit", ToastAndroid.SHORT)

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
        
// ToastAndroid.show("File uploaded successfully", ToastAndroid.SHORT)

          return fileKey;  // Return the file key for saving the post
        } else {
          throw new Error('Failed to upload file to S3');
        }
      } else {
        throw new Error(res.data.errorMessage || 'Failed to get upload URL');
      }
    } catch (error) {
     
ToastAndroid.show("An error occurred during file upload", ToastAndroid.SHORT)


      return null;
    } finally {
      setLoading(false);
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


  const handleFileUpload = async () => {
    try {
     
  
      const result = await DocumentPicker.pick({
        type: [DocumentPicker.types.pdf], // restrict to PDF only
      });
  
      const file = result[0];
      const originalUri = file.uri;
      const fileType = file.type || 'application/pdf';
      const name = file.name || 'uploaded_file.pdf';
  
      // Copy to cache directory
      const destPath = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/${Date.now()}_${name}`;
      await ReactNativeBlobUtil.fs.cp(originalUri, destPath);
  
      const fileExists = await ReactNativeBlobUtil.fs.exists(destPath);
      if (!fileExists) {
        throw new Error('Cached file not found');
      }
  
      const fileStat = await ReactNativeBlobUtil.fs.stat(destPath);
      const fileSize = fileStat.size;
  
      // Restrict to 5MB
      const maxFileSize = 5 * 1024 * 1024;
      if (fileSize > maxFileSize) {
        ToastAndroid.show('PDF must be less than 5MB.', ToastAndroid.SHORT);
        return;
      }
  
      // Get upload URL
      const res = await api.post('/uploadFileToS3', {
        command: 'uploadFileToS3',
        headers: {
          'Content-Type': fileType,
          'Content-Length': fileSize,
        },
      });
  
      if (res.data.status !== 'success') {
        throw new Error(res.data.errorMessage || 'Failed to get upload URL');
      }
  
      const { url: uploadUrl, fileKey } = res.data;
  
      // Read and upload
      const base64 = await ReactNativeBlobUtil.fs.readFile(destPath, 'base64');
      const uploadRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': fileType,
        },
        body: Buffer.from(base64, 'base64'),
      });
  
      if (!uploadRes.ok) {
        throw new Error('S3 upload failed');
      }
  
      setFileKey(fileKey);
      setFileName(name);
  
      ToastAndroid.show('PDF uploaded successfully!', ToastAndroid.SHORT);
    } catch (error) {
      if (!DocumentPicker.isCancel(error)) {
        console.error('Upload error:', error);
        ToastAndroid.show('File upload failed.', ToastAndroid.SHORT);
      }
    } finally {
      // setLoading(false);
    }
  };
  const [otpLoading, setOtpLoading] = useState(false);

  const deleteFileFromS3 = async (key) => {
    try {
      const response = await api.post(
        '/deleteFileFromS3',
        { command: 'deleteFileFromS3', key },

      );

      if (response.status === 200) {
        ToastAndroid.show("File deleted successfully!", ToastAndroid.SHORT);
        return true;
      } else {
        // Alert.alert("Error", "Failed to delete the file.");
      }
    } catch (error) {
      // Alert.alert("Error", Delete Error: ${error.message});
    }
    return false;
  };


  const uriToBlob = async (uri) => {
    const response = await fetch(uri);
    const blob = await response.blob();

    return blob;
  };


  const [postData, setPostData] = useState({})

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

    console.log('Device ID:', deviceId);
    console.log('Device Name:', deviceName);
    console.log('User Agent:', userAgent);
    console.log('IP Address:', ipAddress);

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
        }
      );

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


const [fcmToken, setFcmToken] = useState('');

// Fetch the FCM token using Firebase Cloud Messaging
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


  const [resendToastShown, setResendToastShown] = useState(false);

  const UserSubmit = async () => {
    if (resendToastShown) return;
  
    setResendToastShown(true);
    setTimeout(() => setResendToastShown(false), 5000);
  
    if (!validation()) return;
 
    try {
      const imageFileKey = imageUri ? await handleUploadImage(fileUri, fileType) : null;

  
      
  
      const payload = {
        command: "companySignUp",
        company_name: companyName,
        brochureKey: fileKey,
        fileKey: imageFileKey,
        business_registration_number: registrationNumber,
        select_your_profile: selectedProfile,
        category: selectedCategory,
        company_located_city: selectedCity,
        company_located_state: selectedState,
        company_address: address,
        is_email_verified: postData?.is_email_verified || false,
        company_contact_number: fullPhoneNumber,
        company_email_id: email,
        Website: website,
        company_description: companyDescription,
       
      };
  
      const response = await api.post('/companySignUp', payload);
  
      if (response.data.status === 'success') {
        const companyDetails = response.data.company_details;
        const userId = companyDetails.user_id;
  
        // Save payload locally
        await AsyncStorage.setItem('CompanyUserData', JSON.stringify({
          ...payload,
          company_id: userId,
        }));
  
        // Create session
        await createUserSession(userId);
  
        // Log session ID
        const sessionData = await AsyncStorage.getItem('userSession');
        if (sessionData) {
          const parsedSessionData = JSON.parse(sessionData);
          // console.log("Session ID retrieved: ", parsedSessionData.sessionId);
        }
  
        if (companyDetails.user_type === 'company') {
          const res = await api.post('/getCompanyDetails', {
            command: "getCompanyDetails",
            company_id: userId,
          });
  
          if (
            res.data.status === "success" &&
            res.data.status_message.admin_approval === "Approved"
          ) {
            navigation.navigate("RegisterCreateproduct");
          }
        }
      } else {
        ToastAndroid.show(response.data.errorMessage || "Something went wrong", ToastAndroid.SHORT);
      }
    } catch (err) {
      // console.log(err);
      ToastAndroid.show("No internet connection", ToastAndroid.SHORT);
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
  
  

  return (
    <View style={[styles.safeArea]}>
      <TouchableOpacity onPress={() => navigation.navigate("ProfileType")} style={styles.backButton}>
        <Icon name="arrow-back" size={24} color="#075cab" />
      </TouchableOpacity>

<View style={styles.dividerMain} />
      <ScrollView contentContainerStyle={{paddingBottom:'20%',padding:10 ,paddingTop:'10%'}} showsVerticalScrollIndicator={false} onScrollBeginDrag={()=>Keyboard.dismiss()} >

        <TouchableOpacity onPress={handleImageSelection} style={styles.imageContainer}>
          {imageUri ? (
            <FastImage source={{ uri: imageUri }} style={styles.image} 
               resizeMode={FastImage.resizeMode.cover} />
          ) : (<Image source={require('../../images/homepage/buliding.jpg')} style={styles.image} />
          )}
        </TouchableOpacity>



        {/* Company Name */}


        <Text style={styles.heading} >Company name: { <Text style={{ color: 'red' }}>*</Text>}</Text>
        <View style={styles.inputbox}>
          <MerticalIcon name='account-circle' size={20} color="gray" />

          <TextInput
            style={styles.inputText}
            value={companyName} // Ensure it updates correctly
            multiline
            onChangeText={(text) => handlecompanyname(text)}
            placeholderTextColor="gray"
          />
     
        </View>
        {companyName.length > 0 && companyName.length < 4 && !companyNameVerify && (
  <Text style={styles.errorText}>Name should be more than 4 characters</Text>
)}
     
        {/* CIN / Registration Number */}
        <Text style={styles.heading} > CIN / business registration no : { <Text style={{ color: 'red' }}>*</Text>}</Text>
        <View style={styles.inputbox}>
          <MerticalIcon name='format-list-numbered' size={20} color="gray" />
          <TextInput
            style={styles.inputText}

            placeholderTextColor="gray"
            multiline
            value={registrationNumber} // Ensure it updates correctly
            
            onChangeText={(text) => handleRegistrationNumber(text)}
          />
          {/* {registrationNumber.length < 1 ? null : registrationNumberVerify ?
            <AntDesign name='checkcircle' color='green' size={20} /> :
            <AntDesign name='closecircleo' color='red' size={20} />} */}
        </View>
        {registrationNumber.length < 1 ? null : !registrationNumberVerify &&
          <Text style={styles.errorText}>CIN should be more than 1 character</Text>}

        {/* Email */}
        <Text style={styles.heading} >Email ID: { <Text style={{ color: 'red' }}>*</Text>}</Text>

       <View style={styles.inputbox} >
  
          <MerticalIcon name='email-outline' size={20} color="gray" />
          <TextInput
            style={styles.inputText}
            placeholderTextColor="gray"
            editable={!postData.is_email_verified}
            onChangeText={handleEmail}
            multiline
 
          value={email}
          />
            {!postData.is_email_verified && (
    <TouchableOpacity style={styles.button1} onPress={sendEmailOtp} disabled={loading}>
      <Text style={styles.buttonText3}>{otpLoading ? 'Sending OTP...' : 'Verify'}</Text>
    </TouchableOpacity>
  )}
      
        </View>
            
      

        {email.length < 1 ? null : !emailVerify &&
          <Text style={styles.errorText}>Invalid email address</Text>}



  
        <Text style={styles.heading} >Business phone no. : { <Text style={{ color: 'red' }}>*</Text>}</Text>
        <View style={styles.inputbox}>
          <Entypo name='phone' size={20} color="gray" />
          <TextInput
            style={styles.inputText}
            value={fullPhoneNumber}
            placeholderTextColor="gray"
            editable={false}
          />

        </View>


   <EmailOTPModal
        modalVisibleemail={modalVisibleemail}
        setModalVisibleemail={setModalVisibleemail}
        postData={postData}
        setPostData={setPostData}
     
        verifiedEmail={verifiedEmail}
        setVerifiedEmail={setVerifiedEmail}
      />

       
          <Text style={[styles.heading]}  >State: { <Text style={{ color: 'red' }}>*</Text>}</Text>
             <View style={styles.inputContainer}>
          <CustomDropdown
               
            data={states}
            onSelect={handleStateSelect}
            selectedItem={selectedState}
            setSelectedItem={setSelectedState}
          />
          </View>

          <Text style={[styles.heading]}  >City: { <Text style={{ color: 'red' }}>*</Text>}</Text>
          <View style={styles.inputContainer}>
          <CustomDropdown
            data={cities}
            onSelect={handleCitySelect}
            selectedItem={selectedCity}
            setSelectedItem={setSelectedCity}
            disabled={!selectedState}
          />
          </View>
        {/* Website */}



        <Text style={styles.heading}  >Website:</Text>
        <View style={styles.inputbox}>
          <Entypo name='link' size={20} color="gray" />
          <TextInput
            style={styles.inputText}
            value={website}
            multiline
            onChangeText={(text) => handleWebsite(text)}
            placeholderTextColor="gray"
   
          />
      
        </View>
        {website.length < 1 ? null : !websiteVerify &&
          <Text style={styles.errorText}>Invalid URL</Text>}

        {/* Address */}
        <Text style={styles.heading}  >Company address:</Text>
        <View style={[styles.inputbox]}>
          <Icon name='location-on' size={20} color="gray" />
          <TextInput
            style={[styles.inputText]}

      value={address}
            onChangeText={(text) => handleaddress(text)}
            placeholderTextColor="gray"
            multiline
          />
     
        </View>
        {address.length < 1 ? null : !addressVerify &&
          <Text style={styles.errorText}>Enter a valid address </Text>}
        {/*Company_catalogue */}

        {/*company_description */}
        <Text style={styles.heading} >Company description:</Text>
        <View style={[styles.inputbox]}>
          <Icon name='description' size={20} color="gray" />
          <TextInput
            style={[styles.inputText]}

            placeholderTextColor="gray"
       
            value={companyDescription}
            onChangeText={(text) => handlecompanydescription(text)}
            multiline
          />
       
        </View>
        {companyDescription.length > 0 && !companyDescriptionVerify && (
  <Text style={styles.errorText}>Enter at least 10 characters</Text>
)}


          <ImagePickerSheet
  ref={actionSheetRef}
  fileKey={imageUri && fileUri ? fileUri : null} // This ensures gallery options are hidden when uploaded
  onGallery={() => {
    actionSheetRef.current?.hide();
    openGallery();
  }}
  onDocument={null}
  onCamera={onCamera}
  allowVideo={false} 
  onRemove={() => {
    actionSheetRef.current?.hide();
    removeImage();
  }}
  onCancel={() => actionSheetRef.current?.hide()}
/>



        {/* View uploaded fileKey for Company Catalogue */}

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 10 }}>
          <Text style={{ color: "black" }}>
          {fileKey ? `${fileKey}` : ""}
          </Text>

          {fileKey && (
            <TouchableOpacity
              onPress={async () => {
                const isDeleted = await deleteFileFromS3(fileKey);
                if (isDeleted) {
                  setFileKey(''); // Update UI to remove the fileKey
                }
              }}
            >
                     <Ionicons name="close" size={24} color="black" />
            </TouchableOpacity>
          )}
        </View>

        {/* Upload button for Company Catalogue */}
        {!fileKey && (
          <TouchableOpacity
            style={styles.buttoncontainer4}
            onPress={() => handleFileUpload(null, 'brochure', setFileKey)}
          >
            <Text style={[styles.btnCatelogue]}>
              Upload company catalogue
            </Text>
          </TouchableOpacity>
        )}








  <TouchableOpacity 
  style={[styles.buttoncontainer5, { top: 10, bottom: 20 }]} 
  onPress={UserSubmit}
>
  <Text style={styles.btnCatelogue}>Next</Text>
</TouchableOpacity>




        {/* Modals */}
        <Modal
          visible={modalVisible === 'city'}
          transparent={true}
          animationType='slide'
        >
          <View style={styles.modalView}>
            <FlatList
              data={CityType}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => handleCitySelection(item.label)}
                >
                  <Text style={styles.modalItemText}>{item.label}</Text>
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item.value}
            />
          </View>
        </Modal>

        <Modal
          visible={modalVisible === 'state'}
          transparent={true}
          animationType='slide'
        >
          <View style={styles.modalView}>
            <FlatList
              data={StateType}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => handleStateSelection(item.label)}
                >
                  <Text style={styles.modalItemText}>{item.label}</Text>
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item.value}
            />
          </View>
        </Modal>
      </ScrollView>

      {/* Custom Alert */}
      <Message1
  visible={modalVisible}
  onClose={() => setModalVisible(false)} // Closes the modal when the "Close" button is pressed
  onOk={() => {
    setModalVisible(false); // Close the modal
    navigation.navigate('LoginPhone'); // Navigate to 'LoginPhone' screen
  }}
  title={modalTitle}
  message={modalMessage}
  iconType={modalIcon}
/>

    </View>
  );
};

const styles = StyleSheet.create({
  imageContainer: {
   
    borderRadius: 75,
    alignItems: 'center',
    justifyContent: 'center',
    height: 150,
    left: 100,
    width: 150,
    marginBottom: 20,
  },
  image: {
    width: 150,
    height: 150,
    borderRadius: 75,
  },
  imageText: {
    color: '#7E7E7E',
  },
  pdfContainer: {
    marginBottom: 20,
  },
  pdfText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  btnCatelogue: {
    color: '#075cab',
    fontWeight: '500',
    fontSize: 16,
  },
  buttonDelete: {
    color: '#FF0000',
    fontWeight: '500',
    fontSize: 16,
  },
  pdfUri: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  uploadButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 20,
  },
  uploadButtonText: {
    color: 'green',
    fontWeight: '600',
    fontSize: 15,
    textAlign: "center"
  },
  serviceContainer:{
    flexDirection: 'column',
    marginBottom: 20,
    borderColor: '#ccc',
    padding: 10,
    borderWidth:1,
    marginTop:15,
    borderRadius:10,
  },
  uploadbtn: {
    paddingVertical: 10,
    alignSelf: 'center'

  },
  inputbox: {
 flexDirection: 'row',       // ✅ Arrange children horizontally
  alignItems: 'center',       // ✅ Vertically center icon and input
  backgroundColor: 'white',
  borderRadius: 5,
  paddingHorizontal: 10,

  marginBottom: 20,
  },

inputbox1:{
  flex: 0.8, // Take up 80% of the space
  flexDirection: 'row',
  backgroundColor: '#fff',
  alignItems: 'center',
  borderRadius: 15,
  paddingHorizontal: 15,
  // borderColor: 'gray',
  // borderWidth: 0.5,
  marginVertical: 20,
  textAlignVertical: 'top',
  
}
  ,
  buttoncontainer1: {
    alignSelf: 'center', // Centers the button
    width: 120, // Adjusts the button width to be smaller
    paddingVertical: 12,

    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#075cab',
    borderWidth: 1,
    marginVertical: 10,
  },

  buttoncontainer5: {
    alignSelf: 'center', // Centers the button
    width: 80, // Adjusts the button width to be smaller
    paddingVertical: 10,

    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#075cab',
    borderWidth: 1,
    marginVertical: 25,
  },
  safeArea: {
    flex: 1,

    backgroundColor: 'whitesmoke',
  },
     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: '#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},



  buttoncontainer2: {
    alignSelf: 'center', // Centers the button
    width: 120, // Adjusts the button width to be smaller
    paddingVertical: 12,

    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#075cab',
    borderWidth: 1,

  },

  buttoncontainerDelete: {



    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    top: 10,
    left: -10
  },

  buttoncontainer4: {
    alignSelf: 'center', // Centers the button
    width: 200, // Adjusts the button width to be smaller
    paddingVertical: 1,

    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',


  },
  buttoncontainer: {
    alignSelf: 'center', // Centers the button
    width: 190, // Adjusts the button width to be smaller
    paddingVertical: 12,

    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#075cab',
    borderWidth: 1,
    marginVertical: 20,
  },
  inputText: {
    paddingHorizontal: 10,
    borderRadius: 5,
    backgroundColor: 'white',
    fontSize: 15,
    color: 'black',
    textAlignVertical: 'top',
    flex: 1
  },
  errorText: {
  color: 'red',
  marginTop: -15,
  marginBottom: 10,
  marginLeft: 5,
  fontSize: 13,
},
  button: {
    backgroundColor: 'blue',
    borderRadius: 5,
    paddingVertical: 15,
    marginVertical: 20,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalView: {
    flex: 1,
    backgroundColor: 'white',
    marginTop: 50,
    padding: 20,
  },
  modalItem: {
    padding: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: 'green',
  },
  heading: {
    marginBottom: 8, // ✅ Replace with proper spacing
    color: 'black',
    fontSize: 15,
    fontWeight: '500',

  },
  backButton: {
    alignSelf: 'flex-start',
    padding:10
    
   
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
  buttonemailResend:{
    color: '#FF0000',
    fontSize: 15,
    fontWeight: '500',
  },
  modalItemText: {
    fontSize: 18,
  },
  addressfeild: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    alignItems: 'center',
    borderRadius: 15,
    paddingHorizontal: 15,
    borderColor: '#075cab',
    borderWidth: 1,
    marginVertical: 20,
  },

  deleteButtonText: {
    color: 'red',
    marginTop: 5,
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 19


  },

  /////////////////////

  productContainer: {
    flexDirection: 'column',
    marginBottom: 20,
    borderColor: '#ccc',
    padding: 10,
    borderWidth:1,
    marginTop:15,
    borderRadius:10,
  },
  buttonGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  removeButton: {
    backgroundColor: '#ffff',
    borderRadius: 50,
    padding: 10,
    marginRight: 10,
  },
  addButtonSmall: {
    backgroundColor: '#007BFF',
    borderRadius: 50,
    padding: 10,
  },
 

  inputTitle1: {
    fontSize: 15,
    fontWeight: '490',
    color: 'black',
    bottom: 5,
    marginHorizontal: 10,
  },
  input: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    alignItems: 'center',
    borderRadius: 15,
    paddingHorizontal: 15,
    borderColor: 'gray',
    borderWidth: 0.5,
    padding: 14,
    color: 'black',
    marginBottom: 10,
  },
  label: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
  addButton: {
    // backgroundColor: '#007BFF',
    // borderRadius: 5,
    // padding: 10,
    // flexDirection: 'row',
    // alignItems: 'center',
    // marginBottom: 20,
    //backgroundColor: '#075cab',
    borderRadius: 5,
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center'
    , marginBottom: 20,
  },
  Button: {
    backgroundColor: '#007BFF',
    alignItems: 'center',
    borderRadius: 10,
    padding: 20, bottom: 20
  },
  buttonText: {
    color: '#075cab',
    marginLeft: 5,
    fontSize: 16,
  },


  button1: {
     position: 'absolute',
    right: 10,
    height: 35,
    justifyContent: 'center',
    paddingHorizontal: 12,
    backgroundColor: '#075cab',
    borderRadius: 5,
  },
  buttonText3: {
     color: 'white',
    fontSize: 14,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  inputContainer: {
    marginBottom: 20,
  
  },


});

export default CompanyUserSignupScreen;