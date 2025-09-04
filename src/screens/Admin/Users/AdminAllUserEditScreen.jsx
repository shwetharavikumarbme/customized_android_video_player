

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Image, StyleSheet, TouchableOpacity, Text, ScrollView, TextInput, Alert, View, Modal, Platform, Pressable, SafeAreaView, ToastAndroid, ActivityIndicator } from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';

import RNFS from 'react-native-fs';
import { alphabetColors, CountryCodes, ProfileSelect, stateCityData } from '../../../assets/Constants';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Icon1 from 'react-native-vector-icons/MaterialIcons'
import { Keyboard } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

import Message1 from '../../../components/Message1';
import Message3 from '../../../components/Message3';

import CustomDropdown1 from '../../../components/CustomDropdown';
import ImagePicker from 'react-native-image-crop-picker';
import ImageResizer from 'react-native-image-resizer';
import Ionicons from 'react-native-vector-icons/Ionicons';


import api from '../../../apiClient';
import { useTheme } from '../../ThemeContext';
import ImagePickerSheet from '../../../components/ImagePickerSheet';

import PhoneNumberModal from '../../../components/PhoneNumberModal';

import { getColorForInitial, getInitials } from '../../../assets/DefaultNames';






const AdminAllUserEditScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { profile, imageUrl } = route.params

  const {theme ,refreshUserData} = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);


  const [uploadedFile, setUploadedFile] = useState(imageUrl ? imageUrl : null);
  const scrollViewRef = useRef(null);
  const [dateOfBirth, setDateOfBirth] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [userData, setUserData] = useState({ date_of_birth: '' });
  const [isStateChanged, setIsStateChanged] = useState(false);
  const [isCityChanged, setIsCityChanged] = useState(false);
  const [otp1, setOtp1] = useState('');


  const [otpTimer, setOtpTimer] = useState(30); // Time left for resend OTP
  const [isOtpSent, setIsOtpSent] = useState(false); // Track if OTP is sent
  const [modalVisibleemail, setModalVisibleemail] = useState(false); // Modal visibility for OTP verification
  const [intervalId, setIntervalId] = useState(null); // To clear the timer if needed
  const [isVerifyClicked, setIsVerifyClicked] = useState(false);
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  // Default date of birth fallback
  const [isModalVisible, setModalVisible] = useState(false);

  const [modalVisible1, setModalVisible1] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [modalTitle, setModalTitle] = useState('');
  const showModal = (message) => {
    setModalMessage(message);
    setModalVisible1(true); // Ensure modal visibility is true
    setModalTitle('Caution !!');


  };

  const setModalTitele = (message) => {
    setModalVisible1(true); // Ensure modal visibility is true
    setModalTitle(message);

  };


  const closeModal = () => {
    setModalVisible1(false);
  };

  const [showModal1, setShowModal1] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const otpDuration = 30;
  const startOtpTimer = () => {
    const timer = setInterval(() => {
      setOtpTimer(prevTimer => {
        if (prevTimer <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prevTimer - 1;
      });
    }, 1000);
  };

  const [postData, setPostData] = useState({
    user_phone_number: profile.user_phone_number || "",
    user_email_id: profile.user_email_id || "",
    first_name: profile.first_name || "",
    last_name: profile.last_name || "",
    city: profile.city || "",
    state: profile.state || "",
    gender: profile.gender || "",
    date_of_birth: profile.date_of_birth || "",
    college: profile.college || "",
    fileKey: profile.fileKey || "",
    select_your_profile: profile.select_your_profile || "",
  category: profile.category || "",


  });
  // Check for changes in postData
  useEffect(() => {
    const initialPostData = {
      user_phone_number: profile.user_phone_number || '',
      fileKey: profile.fileKey || '',
      date_of_birth: profile.date_of_birth || '',
      college: profile.college || '',
      gender: profile.gender || '',
      user_email_id: profile.user_email_id || '',
      city: profile.city || '',
      first_name: profile.first_name || '',
      last_name: profile.last_name || '',
      state: profile.state || ''
    };

    const hasAnyChanges = Object.keys(initialPostData).some(
      (key) => postData[key] !== initialPostData[key]
    );
    setHasChanges(hasAnyChanges);
  }, [postData, profile]);



  // Prevent navigation if there are unsaved changes
  useEffect(() => {
    const preventTabSwitch = navigation.addListener('tabPress', (e) => {
      if (hasChanges) {
        e.preventDefault();
        setShowModal1(true);
      }
    });

    const preventBackNavigation = navigation.addListener('beforeRemove', (e) => {
      if (hasChanges) {
        e.preventDefault();
        setShowModal1(true);
      }
    });

    return () => {
      preventTabSwitch();
      preventBackNavigation();
    };
  }, [navigation, hasChanges]);

  // Handle Leave action
  const handleLeave = () => {
    setHasChanges(false); // Reset changes flag
    setShowModal1(false); // Close the modal immediately

    // Navigate back to the previous screen
    setTimeout(() => {
      // If you're just going back to the previous screen:
      navigation.goBack();

      // Alternatively, if you need to dispatch a specific action:
      // navigation.dispatch(navigation.getActionForPathAndParams('YourScreenName'));
    }, 0); // Ensure the action happens after the modal closes
  };

  // Handle Stay action
  const handleStay = () => {
    setShowModal1(false);
  };

const handleProfile = (item) => {
  if (selectedProfile !== item) {
    setSelectedProfile(item);
    setSelectedCategory(''); // Reset category when profile changes
    setIsStateChanged(true);
    setIsCityChanged(false);
    handleInputChange('select_your_profile', item);
    handleInputChange('category', ''); // Also clear the category in postData
  }
};

const handleCategory = (item) => {
  setIsCityChanged(true);
  setSelectedCategory(item);
  handleInputChange('category', item);
};


  const [isButtonDisabled3, setIsButtonDisabled3] = useState(false);


  const handleOtpVerification1 = async () => {
    if (isButtonDisabled3) return; // prevent double tap

    setIsButtonDisabled3(true); // Disable the button immediately

    setTimeout(() => {
      setIsButtonDisabled3(false); // Enable after 5 seconds
    }, 5000);
    if (!postData.user_email_id.trim()) {
      ToastAndroid.show("Please provide a valid email address for otp verification.", ToastAndroid.SHORT);
      return;
    }
    if (!otp1.trim()) {
      ToastAndroid.show("Please enter the otp.", ToastAndroid.SHORT);
      return;
    }

    try {
      const response = await api.post(
        '/verifyEmailOtp',
        {
          command: "verifyEmailOtp",
          email: postData.user_email_id,
          otp: otp1,
        }
      );

      if (response.data.status === "success") {

        setPostData(prevState => ({
          ...prevState,
          is_email_verified: true, // Change to true after successful verification
        }));
        Keyboard.dismiss()
        ToastAndroid.show("Email verified successfully.", ToastAndroid.SHORT);
        setModalVisibleemail(false);
        // Optionally, you can submit postData or navigate to the next screen
      } else {
        ToastAndroid.show("Otp mismatch", ToastAndroid.LONG);

      }
    } catch (error) {

    }
  };


  const handleResendOtp = async () => {
    if (resendToastShown) return; // prevent repeated messages

    setResendToastShown(true);
    setTimeout(() => setResendToastShown(false), 5000); // allow next toast after 5 sec





    if (!postData.user_email_id.trim()) {
      ToastAndroid.show("Please provide a valid email address for OTP.", ToastAndroid.SHORT);
      return;
    }
    if (otpTimer !== 0) {
      // Prevent resending OTP if timer hasn't expired
      ToastAndroid.show("Please wait before resending OTP.", ToastAndroid.SHORT);
      return;
    }

    try {
      const response = await api.post(
        '/resendEmailOtp',
        {
          command: "resendEmailOtp",
          email: postData.user_email_id,
        },
      
      );

      if (response.data.status === "success") {
        ToastAndroid.show("Otp resent successfully.", ToastAndroid.SHORT);
        setOtpTimer(otpDuration);  // Reset timer back to 30 seconds
        startOtpTimer(); // Start the OTP timer again
      } else {
        ToastAndroid.show(response.data.errorMessage, ToastAndroid.SHORT);

      }
    } catch (error) {
      ToastAndroid.show("Error resending OTP. Please try again.", ToastAndroid.SHORT);
    }
  };


  const [isLoading, setIsLoading] = useState(false);

  const handleOtpEmail = async () => {
    if (isLoading) return; // Prevent multiple clicks while loading

    if (!postData.user_email_id.trim()) {
      ToastAndroid.show("Please provide a valid email address for OTP.", ToastAndroid.SHORT);
      return;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.com$/;
    if (!emailRegex.test(postData.user_email_id.trim())) {
      ToastAndroid.show("Invalid email address format.", ToastAndroid.SHORT);
      return;
    }

    setIsLoading(true);
    setIsVerifyClicked(true);

    try {
      const otpResponse = await api.post(
        '/sendUpdateEmailOtp',
        {
          command: "sendUpdateEmailOtp",
          email: postData.user_email_id,
          mode: "signup" 
        }
      );

      if (otpResponse.data.status === "success") {
        ToastAndroid.show("Otp sent successfully.", ToastAndroid.SHORT);
        setIsOtpVerified(false);
        startOtpTimer();
        setModalVisibleemail(true);
      } else {

        ToastAndroid.show(otpResponse.data.errorMessage, ToastAndroid.SHORT);
      }
    } catch (error) {
      ToastAndroid.show("Error sending otp. Please try again.", ToastAndroid.SHORT);
    } finally {
      setIsLoading(false);
    }
  };




  const [isModalVisiblephone, setModalVisiblePhone] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState(""); // Phone number state
  const [countryCode, setCountryCode] = useState("+91"); // Default country code
  const [isOTPVerified, setIsOTPVerified] = useState(false); // OTP verified flag
  const [otp, setOTP] = useState(Array(6).fill('')); // OTP input array
  const otpInputs = useRef([]); // OTP input refs
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false); // Track OTP sent status
  const [timer, setTimer] = useState(30);  // Timer state (30 seconds)
  const [isResendEnabled, setIsResendEnabled] = useState(true);  // Flag to control resend button state

  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  const sendOTPHandle = () => {
    if (isButtonDisabled) return; // prevent click if already disabled

    setIsButtonDisabled(true); // Disable button immediately
    setTimeout(() => setIsButtonDisabled(false), 5000); // Re-enable after 5 seconds

    const fullPhoneNumber = `${countryCode}${phoneNumber}`;

    api
      .post(
        '/loginUser',
        {
          command: 'loginUser',
          user_phone_number: fullPhoneNumber,
        }
      )
      .then((response) => {
        if (response.data.status === 'success') {
          ToastAndroid.show("User already exists.use a new number", ToastAndroid.LONG);
          return;
        } else {
          if (validation()) {

            api
              .post(
                '/sendOtpVerificationMsg91',
                {
                  command: 'sendOtpVerificationMsg91',
                  user_phone_number: fullPhoneNumber,
                }

              )
              .then((otpRes) => {
                if (otpRes.data.type === 'success') {
                  setOtpSent(true);
                  setIsOTPVerified(false);
           
                  ToastAndroid.show("OTP Sent", ToastAndroid.SHORT)
                  setTimer(30);
                  setIsResendEnabled(false);
                }
              })
              .catch(() => {
              
              })

          }
        }
      })
      .catch(() => {
    
      });
  };



  useEffect(() => {
    let timerInterval;

    if (timer > 0 && !isResendEnabled) {
      // Decrement the timer if it is greater than 0 and resend is disabled
      timerInterval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      // Enable resend button once timer reaches 0
      clearInterval(timerInterval);
      setIsResendEnabled(true); // Enable resend button after timer expires
    }

    return () => clearInterval(timerInterval); // Cleanup on component unmount
  }, [timer, isResendEnabled]);


  const [resendToastShown, setResendToastShown] = useState(false);
  const resendHandle = async () => {

    if (resendToastShown) return; // prevent repeated messages

    setResendToastShown(true);
    setTimeout(() => setResendToastShown(false), 5000); // allow next toast after 5 sec
    setLoading(true);
    const fullPhoneNumber = ` ${countryCode}${phoneNumber}`;

    try {
      const response = await api.post(
        '/resendOtpMsg91',
        { command: 'resendOtpMsg91', user_phone_number: fullPhoneNumber },

      );
      setLoading(false);

      if (response.data.type === 'success') {

        ToastAndroid.show("A new otp has been sent to your phone number", ToastAndroid.LONG);
    

  
        setTimer(30);  // Reset timer to 30 seconds
        setIsResendEnabled(false);  // Disable resend button
      } else {

        ToastAndroid.show("Unable to resend OTP. Please try again later", ToastAndroid.LONG);
  
      }
    } catch (error) {
      setLoading(false);
      ToastAndroid.show("Failed to resend otp. Check your connection and try again", ToastAndroid.LONG);
 

    }
  };




  const [isButtonDisabled1, setIsButtonDisabled1] = useState(false);

  const handleVerifyOTP = () => {
    if (isButtonDisabled1) return; // prevent double tap

    setIsButtonDisabled1(true); // Disable the button immediately

    setTimeout(() => {
      setIsButtonDisabled1(false); // Enable after 5 seconds
    }, 5000);


    const enteredOTP = otp.join('');
    if (enteredOTP.length !== 6 || !/^\d+$/.test(enteredOTP)) {

      ToastAndroid.show("Please enter a valid 6-digit OTP", ToastAndroid.LONG);

      return;
    }

    const fullPhoneNumber = ` ${countryCode}${phoneNumber}`;
    api.post('/verifyOtpMsg91', {
      command: 'verifyOtpMsg91',
      otp: enteredOTP,
      user_phone_number: fullPhoneNumber,
    }).then((res) => {
      if (res.data.type === "success") {
        setIsOTPVerified(true);

        ToastAndroid.show("Otp verified", ToastAndroid.LONG);
   
      } else {

        ToastAndroid.show("Otp mismatch", ToastAndroid.LONG);
     
      }
    }).catch((error) => {
      ToastAndroid.show(error.message, ToastAndroid.LONG);
     
    });
  };

  const validation = () => {
    // Check if the phone number is not empty and is a valid number
    if (!phoneNumber || phoneNumber.length < 10) {
      ToastAndroid.show("Please enter a valid phone number", ToastAndroid.LONG);
  
      return false;
    }
    return true;
  };



  const handlePhoneNumberUpdate = (updatedNumber) => {
    setPostData((prevData) => ({
      ...prevData,
      user_phone_number: updatedNumber,
    }));
    setModalVisiblePhone(false);
  };
  
  const genderOptions = [
    { label: 'Male', key: 'male' },
    { label: 'Female', key: 'female' },
    { label: 'Others', key: 'others' },
  ];

  const minimumDate = new Date(1990, 0, 1); // January 1, 1990
  const maximumDate = new Date(2012, 0, 1); // January 1, 2011

  const defaultDateOfBirth = new Date(1990, 0, 1);

  useEffect(() => {
    if (profile?.date_of_birth) {
      let formattedDate;

      if (profile.date_of_birth.includes('T')) {
        formattedDate = profile.date_of_birth.split('T')[0]; // ISO format (YYYY-MM-DD)
      } else if (profile.date_of_birth.includes('/')) {
        // Convert DD/MM/YYYY → YYYY-MM-DD
        const [day, month, year] = profile.date_of_birth.split('/');
        formattedDate = `${year}-${month}-${day}`;
      } else {
        formattedDate = profile.date_of_birth; // Assume already YYYY-MM-DD
      }

      const parsedDate = new Date(formattedDate);
      if (!isNaN(parsedDate.getTime())) {
        setDateOfBirth(parsedDate);
        setUserData((prev) => ({
          ...prev,
          date_of_birth: formattedDate, // Store YYYY-MM-DD format
        }));
      } else {
        setDateOfBirth(defaultDateOfBirth);
      }
    } else {
      setDateOfBirth(defaultDateOfBirth);
    }
  }, [profile]);


  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (event?.type === 'dismissed' || !selectedDate || isNaN(selectedDate.getTime())) return;

    const formattedDate = selectedDate.toISOString().split('T')[0]; // YYYY-MM-DD
    setDateOfBirth(selectedDate);
    setUserData((prev) => ({ ...prev, date_of_birth: formattedDate }));
  };


  // Open the date picker
  const openDatePicker = () => {
    setShowDatePicker(true);
    setHasChanges(true)
  };



  const [selectedState, setSelectedState] = useState(profile.state || '');
  const [selectedCity, setSelectedCity] = useState(profile.city || '');

  const states = Object.keys(stateCityData).map((state) => state);

  const cities = selectedState && stateCityData[selectedState]
    ? stateCityData[selectedState]
    : [];


  const handleStateSelect = (item) => {

    if (selectedState !== item) {
      setSelectedState(item);
      setIsStateChanged(true);
      setIsCityChanged(false);
      setSelectedCity('');
      handleInputChange('state', item);
    }
  };

  // Handle city selection
  const handleCitySelect = (item) => {

    setIsCityChanged(true);
    setSelectedCity(item);
    handleInputChange('city', item);
  };



  useEffect(() => {

  }, [selectedState, selectedCity]);



  useFocusEffect(
    useCallback(() => {

      if (scrollViewRef.current) {
        // Scroll to the top after fetching companies
        scrollViewRef.current.scrollTo({ x: 0, y: 0, animated: false });
      }
    }, [])
  );
  const focusInput = (ref) => {
    ref.current?.focus();
    scrollViewRef.current?.scrollToFocusedInput(ref.current);
  };
  

  const [imageUri, setImageUri] = useState(null);
  const [fileUri, setFileUri] = useState(null);
  const [fileType, setFileType] = useState('');
  const [fileKey, setFileKey] = useState(null);
  const [isMediaSelection, setIsMediaSelection] = useState(false);


  const resetMediaStates = () => {
    setImageUri(null);
    setFileUri(null);
    setFileType('');

  };

  const [isImageMarkedForDeletion, setIsImageMarkedForDeletion] = useState(false);
  const actionSheetRef = useRef(null);

  const onGallery = () => {
    openGallery();
    resetMediaStates();
    actionSheetRef.current?.hide();
  };

  const onRemove = () => {
    handleDeleteImage();
    actionSheetRef.current?.hide();
  };

  const onCancel = () => {
    resetMediaStates();
    setIsMediaSelection(false);
    actionSheetRef.current?.hide();
  };





  const handleDeleteImage = async () => {
    if (!fileKey) {
      // If there's no file key, exit early.

      // ToastAndroid.show("No image selected to delete", ToastAndroid.LONG);

      return;
    }

    try {
      // Attempt to delete the image from S3
      setIsImageMarkedForDeletion(true);


      // Clear the image selection and related states
      setImageUri(null);
      setUploadedFile(null)
      setFileKey(null);
      setPostData(prevState => ({
        ...prevState,
        fileKey: null, // Reset fileKey in state to an empty string
      }));
      setHasChanges(false)
      // Show success toast
      // ToastAndroid.show("Image deleted successfully", ToastAndroid.LONG);

    } catch (error) {



    }
  };



  const openGallery = () => {
    launchImageLibrary({ mediaType: 'photo', includeBase64: false }, async (response) => {
      if (response.didCancel) {

        return;
      } else if (response.errorCode) {

        return;
      }

      const asset = response.assets?.[0];
      if (!asset || !asset.uri) {

        return;
      }

      const uri = asset.uri;

      try {
        // Log the original file size in MB
        const originalFileStat = await RNFS.stat(uri);
        const originalFileSizeMB = (originalFileStat.size / (1024 * 1024)).toFixed(2);
        
        // Crop the image using react-native-image-crop-picker
        const croppedImage = await ImagePicker.openCropper({
          path: uri,
          width: 1080, // or croppedImage.width
          height: 1080,
          cropperCircleOverlay: true,
          cropperToolbarTitle: 'Adjust Image',
        });



        // Compress the cropped image with high quality (100%)
        const compressedImage = await ImageResizer.createResizedImage(
          croppedImage.path,
          1080,
          1080,
          'JPEG',
          100, // High quality
          0
        );



        // Check file size after compression in MB
        const compressedFileStat = await RNFS.stat(compressedImage.uri);
        const compressedFileSizeMB = (compressedFileStat.size / (1024 * 1024)).toFixed(2);
      
        if (compressedFileStat.size > 5 * 1024 * 1024) {

          ToastAndroid.show("File size shouldn't exceed 5MB", ToastAndroid.SHORT);
          return;
        }

        // Update state with the final processed image
        setImageUri(compressedImage.uri);
        setFileUri(compressedImage.uri);
        setFileType('image/jpeg');
        setIsMediaSelection(false);
        setHasChanges(true)


      } catch (err) {

        ToastAndroid.show('Error processing image. Please try again.', ToastAndroid.SHORT);
      }
    });
  };






  async function uriToBlob(uri) {
    const response = await fetch(uri);
    const blob = await response.blob();
    return blob;
  }

  const handleUploadImage = async () => {
    // setLoading(true);

    if (!imageUri) {
   
      setLoading(false);
      return null;
    }

    try {
      // Get the actual file size using RNFS.stat
      const fileStat = await RNFS.stat(fileUri);
      const fileSize = fileStat.size;


      // Check if file size exceeds the 5MB limit
      if (fileSize > FILE_SIZE_LIMIT_KB * 1024) {

        ToastAndroid.show("File size  shouldn't exceed 5MB", ToastAndroid.LONG);
        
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
 
      return null;
    } finally {
      // setLoading(false);
    }
  };

  const handleDeleteOldImage = async (fileKey) => {
    try {
      const deleteResponse = await api.post('/deleteFileFromS3', {
        command: "deleteFileFromS3",
        key: fileKey
      });

      const deleteResult = deleteResponse.data;

      if (deleteResponse.status === 200 && deleteResult.statusCode === 200) {
        return; // Success
      } else {
        throw new Error("Failed to delete image");
      }
    } catch (error) {
      
      Alert.alert("Error", "Failed to delete image");
      throw error;
    }
  };


  useEffect(() => {
    // Load initial profile data if necessary
    if (profile.fileKey) {
      setFileKey(profile.fileKey);
    }
  }, [profile]); // Re-run when profile data changes







const [selectedProfile, setSelectedProfile] = useState(profile.select_your_profile || '');
const [selectedCategory, setSelectedCategory] = useState(profile.category || '');

// Get company profiles from ProfileSelect
const companyProfiles =  Object.keys(ProfileSelect).filter(profile =>
  !profile.includes("Company") &&
  !profile.includes("Dealer") &&
  !profile.includes("Provider") &&
  !profile.includes("Regulatory") &&
  !profile.includes("Investor") &&
  !profile.includes("Advocate") &&
  !profile.includes("Academic Institution") &&
  !profile.includes("Healthcare IT Developer") &&
  !profile.includes("Healthcare Provider")
);
const categories = selectedProfile ? ProfileSelect[selectedProfile] : [];



  const FILE_SIZE_LIMIT_MB = 5;  // 5MB
  const FILE_SIZE_LIMIT_KB = FILE_SIZE_LIMIT_MB * 1024;  // Convert MB to KB
  const [verifiedEmail, setVerifiedEmail] = useState(() => {
    return profile?.is_email_verified && postData?.user_email_id ? postData.user_email_id : '';
  });

  const onCamera = () => {
    openCamera();
    resetMediaStates();
    actionSheetRef.current?.hide();
  };

const openCamera = () => {
  const options = {
    mediaType: 'photo',
    cameraType: 'back',
    quality: 0.8,
    saveToPhotos: false,
  };

  launchCamera(options, async (response) => {
           if (response?.errorCode === 'camera_unavailable' || 
              response?.errorCode === 'permission' || 
              response?.errorMessage?.toLowerCase().includes('permission')) {
            ToastAndroid.show('Please grant camera permission to use this feature', ToastAndroid.LONG);
            return;
          }
    if (response.didCancel) {
      return;
    } else if (response.errorCode) {
      console.error('Camera error:', response.errorMessage);
      ToastAndroid.show('Camera error occurred', ToastAndroid.SHORT);
      return;
    }

    const asset = response.assets?.[0];
    if (!asset || !asset.uri) {
      ToastAndroid.show('Could not capture image', ToastAndroid.SHORT);
      return;
    }

    const uri = asset.uri;

    try {
      const originalFileStat = await RNFS.stat(uri);
      const originalFileSizeMB = (originalFileStat.size / (1024 * 1024)).toFixed(2);
     
      const croppedImage = await ImagePicker.openCropper({
        path: uri,
        width: 1080,
        height: 1080,
        cropperCircleOverlay: true,
        cropperToolbarTitle: 'Adjust Image',
      });

      const compressedImage = await ImageResizer.createResizedImage(
        croppedImage.path,
        1080,
        1080,
        'JPEG',
        100,
        0
      );

      const compressedFileStat = await RNFS.stat(compressedImage.uri);
      const compressedFileSizeMB = (compressedFileStat.size / (1024 * 1024)).toFixed(2);

      if (compressedFileStat.size > 5 * 1024 * 1024) {
        ToastAndroid.show("File size shouldn't exceed 5MB", ToastAndroid.SHORT);
        return;
      }

      setImageUri(compressedImage.uri);
      setFileUri(compressedImage.uri);
      setFileType('image/jpeg');
      setIsMediaSelection(false);
      setHasChanges(true);

    } catch (err) {
      console.error('Camera image processing error:', err);
      ToastAndroid.show('Error processing image. Please try again.', ToastAndroid.SHORT);
    }
  });
};

  useEffect(() => {
    // Check if profile or category has changed from initial values
    if (selectedProfile !== (profile.select_your_profile || '') || 
        selectedCategory !== (profile.category || '')) {
      setHasChanges(true);
    }
  }, [selectedProfile, selectedCategory, profile.select_your_profile, profile.category]);
  const [errors, setErrors] = useState({});

  const handleInputChange = (field, value) => {
    if (value === "") {
      setPostData(prevState => ({
        ...prevState,
        [field]: "",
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

    // Restrict numbers and special characters for first name & last name
    if (field === "first_name" || field === "last_name") {
      const nameRegex = /^[A-Za-z\s]+$/; // Allows only letters and spaces
      if (!nameRegex.test(value)) {
        ToastAndroid.show("Only letters are allowed!", ToastAndroid.SHORT);
        return;
      }
    }

    // Allow any input, including spaces, for other fields
    setPostData(prevData => ({
      ...prevData,
      [field]: trimmedValue, // Trimming spaces from start & end
    }));
  };



  const validateFields = () => {
    let newErrors = {};

    if (!postData.first_name?.trimStart().trimEnd()) newErrors.first_name = true;
    if (!postData.user_email_id?.trim()) newErrors.user_email_id = true;
    if (isStateChanged && !isCityChanged) newErrors.city = true;



    if (!selectedProfile) newErrors.profile = true;
    if (!selectedCategory) newErrors.category = true;
    // if (!selectedFiles.images?.length) newErrors.images = true;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const firstNameRef = useRef(null);
  const lastNameRef = useRef(null);
  const collegeRef = useRef(null);

  const [isButtonDisabledupdate, setIsButtonDisabledupdate] = useState(false);

  const handlePostSubmission = async () => {

    if (isButtonDisabledupdate) return; // prevent click if already disabled

    setIsButtonDisabledupdate(true); // Disable button immediately
    setTimeout(() => setIsButtonDisabledupdate(false), 4000); // Re-enable after 5 seconds

    setLoading(true)


    const emailToSend = postData.is_email_verified ? postData.user_email_id : verifiedEmail;
    if (!postData.state.trim()) {
   
      setLoading(false);
      return;
    }


    if (!validateFields()) {
      ToastAndroid.show("Please fill all required fields!", ToastAndroid.SHORT);
      setLoading(false);
      return;
    }




    // Check if city is not selected
    if (!postData.city.trim()) {
      ToastAndroid.show("Please select a city before updating", ToastAndroid.SHORT);
      setLoading(false);
      return; // Prevent submission until city is selected
    }


    if (imageUri) {
      const fileStats = await RNFS.stat(imageUri);
      const fileSizeInKB = fileStats.size / 1024;
      if (fileSizeInKB > FILE_SIZE_LIMIT_KB) {
        ToastAndroid.show("File size exceeds 5MB limit.", ToastAndroid.SHORT);
        setLoading(false);
        return; // Exit function early
      }
    }

    // Handle deletion of old image file if needed
    if (isImageMarkedForDeletion && profile.fileKey) {
      await handleDeleteOldImage(profile.fileKey);
    }

    // Upload new image if provided
    const imageFileKey = imageUri ? await handleUploadImage(imageUri, fileType) : null;
    setHasChanges(false);

    // Prepare payload for API request
    const postPayload = {
      command: 'updateUserDetails',
      user_id: profile.user_id,
      user_phone_number: postData.user_phone_number.trimStart().trimEnd(),
      user_email_id: emailToSend.trimStart().trimEnd(),
      first_name: postData.first_name.trimStart().trimEnd(),
      last_name: postData.last_name.trimStart().trimEnd(),
      city: postData.city.trimStart().trimEnd(),
      state: postData.state.trimStart().trimEnd(),
      is_email_verified: postData.is_email_verified,
      date_of_birth: dateOfBirth
        ? `${new Date(dateOfBirth).getDate().toString().padStart(2, '0')}/${(new Date(dateOfBirth).getMonth() + 1).toString().padStart(2, '0')
        }/${new Date(dateOfBirth).getFullYear()}`
        : null,
      gender: postData.gender.trimStart().trimEnd(),
                select_your_profile: selectedProfile,
  category: selectedCategory,
      college: postData.college.trimStart().trimEnd(),
      fileKey: imageFileKey || postData.fileKey, // Use new or existing fileKey
      dark_mode: {
        android: theme === 'dark', // Use current theme state
        ios: false,
        web: false
      }
    };

    try {
      const res = await api.post(
        '/updateUserDetails',
        postPayload,

      );

      if (res.data.status === 'success') {


            

        ToastAndroid.show("Profile updated successfully.", ToastAndroid.SHORT);

        navigation.goBack(); // Navigate back
      } else {
        ToastAndroid.show(res.data.errorMessage, ToastAndroid.SHORT);
      }
    } catch (error) {
      ToastAndroid.show("You don't have an internet connection", ToastAndroid.SHORT);
    } finally {
      setHasChanges(false); // Reset the state
      setIsImageMarkedForDeletion(false);
      setLoading(false)
    }
  };


  return (

    <SafeAreaView style={styles.container} >
      <View style={{  
    backgroundColor:isDark?"black":"whitesmoke" }}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"}  />
        </TouchableOpacity>
      </View>
   <View style={styles.dividerMain} />

   <KeyboardAwareScrollView
 showsVerticalScrollIndicator={false}

contentContainerStyle={{paddingBottom:20}}
style={[styles.container,{padding:10}]}
      extraScrollHeight={270} // Adjust as needed
      enableOnAndroid={true} // Important for Android
           keyboardShouldPersistTaps="always"
  
      >
  
  



      
         <Text  style={{textAlign:'center',fontSize:18,fontWeight:"600", color: isDark?"white":"#075cab",marginVertical:10}}>Edit your profile</Text>
<TouchableOpacity     onPress={() => actionSheetRef.current?.show()} 
    style={styles.imageContainer}
    accessibilityLabel={imageUri || postData.fileKey ? "Change image" : "Add image"}
    accessibilityRole="button">
  <View style={styles.imageWrapper}>
    {imageUri || uploadedFile ? (
      <Image source={{ uri: imageUri || uploadedFile }} style={styles.image} />
    ) : (
      <View
        style={[
          styles.image,
          styles.profileInitialsContainer,
          {
            backgroundColor: getColorForInitial(
              getInitials(profile?.first_name)
            ),
          },
        ]}
      >
        <Text style={styles.profileInitialsText}>
          {getInitials(profile?.first_name)}
        </Text>
      </View>
    )}

    <View style={styles.cameraIconContainer}>
      <Icon name="camera" size={24} color="black" />
    </View>
  </View>
</TouchableOpacity>


        <Text style={styles.title}>First name: {<Text style={{color: isDark?"white":"red"
 }}>*</Text>} </Text>
        <View style={styles.inputContainer} >

<View style={styles.editbutton}>


          <TextInput
            ref={firstNameRef}
            style={styles.input}
            value={postData.first_name}
            onChangeText={(value) => handleInputChange('first_name', value)}
            placeholderTextColor="gray"
          />
          <TouchableOpacity

            onPress={() => firstNameRef.current?.focus()}
          >
            <Icon1
              name="edit"
              size={20}
               color={isDark?"#ddd":"#075cab"} 

            />
          </TouchableOpacity>
</View>
        </View>

        <Text style={styles.title}>Last name:</Text>
        <View style={styles.inputContainer
         } >
         <View style={styles.editbutton}>

          <TextInput
            ref={lastNameRef}
            style={styles.input}
            value={postData.last_name}
            onChangeText={(value) => handleInputChange('last_name', value)}

            placeholderTextColor="gray"
          />

          <TouchableOpacity
            
            onPress={() => lastNameRef.current?.focus()}
          >
            <Icon1
              name="edit"
              size={20}
               color={isDark?"#ddd":"#075cab"} 
            
            />
          </TouchableOpacity>
</View>
        </View>


      <Text style={styles.title }>Profile {<Text style={{ 
color: isDark?"white":"red"}}>*</Text>}</Text>
 <View style={styles.inputContainer}>
  <CustomDropdown1
    label="Profile"
    data={companyProfiles}
    onSelect={handleProfile}
    style={styles.dropdown}
    selectedItem={selectedProfile}
    setSelectedItem={setSelectedProfile}
  />


</View>

      <Text style={styles.title }>Category{<Text style={{ 
color: isDark?"white":"red"}}>*</Text>}</Text>
   <View style={styles.inputContainer}>
  <CustomDropdown1
    label="Category"
    data={categories}
    onSelect={handleCategory}
    disabled={!selectedProfile}
    selectedItem={selectedCategory}
    setSelectedItem={setSelectedCategory}
  />
</View>
        <Text style={styles.title}>Phone no: {<Text style={{color: isDark?"white":"red"
 }}>*</Text>}</Text>

        <TouchableOpacity style={styles.inputContainer
         }  
            onPress={() =>{ setModalVisiblePhone(true)
            setHasChanges(true)}} activeOpacity={0.8} >

<View style={styles.editbutton}>
          <TextInput
            onPress={() => setModalVisiblePhone(true)}
            style={[
  styles.input,
  {
    color: postData.user_phone_number
      ? isDark ? 'white' : 'black'
      : 'gray',
  },
]}
            value={postData.user_phone_number || ''}
            onChangeText={(value) => handleInputChange('user_phone_number', value)}
            editable={false}
            placeholder="Phone Number"
          />

          <TouchableOpacity
          
            onPress={() =>{ setModalVisiblePhone(true)
            setHasChanges(true)}} 
          >
            <Icon1
              name="edit"
              size={20}
               color={isDark?"#ddd":"#075cab"} 
             
            />
          </TouchableOpacity>
</View>
        </TouchableOpacity>

        <PhoneNumberModal
        visible={isModalVisiblephone}
        onClose={() => setModalVisiblePhone(false)}
        onPhoneUpdate={handlePhoneNumberUpdate}
      />

   

        <Modal
          visible={modalVisibleemail}
          animationType="slide"
          onRequestClose={() => setModalVisibleemail(false)}
          transparent={true}
        >
          <View style={styles.modalContaineremail}>
            <View style={styles.modalContentemail}>
              {/* Close Icon */}
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setModalVisibleemail(false)}
              >
                <Ionicons name="close" size={24} color={isDark ? 'white' : 'black'}  />
              </TouchableOpacity>

              <Text style={styles.modalTitleemail}></Text>
              <TextInput
                style={styles.inputemail}
                value={otp1}
                onChangeText={(value) => {
                  setOtp1(value);
                  if (value.length === 6) {
                    Keyboard.dismiss(); // Dismiss keyboard when 6 digits are entered
                  }
                }}
                placeholder="Enter OTP"
                keyboardType="numeric"
                placeholderTextColor="gray"
                maxLength={6}
              />
              <TouchableOpacity style={[styles.buttonemail, isButtonDisabled3 && { opacity: 0.5 }]}
                disabled={isButtonDisabled3} onPress={handleOtpVerification1}>
                <Text style={styles.buttonTextemail}>Verify OTP</Text>
              </TouchableOpacity>

              {/* Resend OTP Button inside the Modal */}
              {otpTimer === 0 && !isOtpVerified && (
                <TouchableOpacity
                  style={[styles.buttonemail]}
                  onPress={handleResendOtp}
                >
                  <Text style={styles.buttonTextemailresend}>Resend OTP</Text>
                </TouchableOpacity>
              )}
              {otpTimer > 0 && !isOtpVerified && (
                <Text style={styles.timerText}>Resend OTP in {otpTimer}s</Text>
              )}
            </View>
          </View>
        </Modal>

        <View style={styles.inputContainer}>
          <Text style={styles.title}>Email ID: {<Text style={{color: isDark?"white":"red"
 }}>*</Text>} </Text>

          {/* Container with input and button side by side */}
          <View style={styles.editbutton}>
            <TextInput
              style={styles.input}
              value={postData.user_email_id}
              onChangeText={(value) => {
                if (!postData.is_email_verified) {
                  handleInputChange('user_email_id', value);
                }
              }}

              placeholderTextColor="gray"
              editable={!postData.is_email_verified}  // Disable input if email is verified
            />
            {!postData.is_email_verified && postData.user_email_id !== verifiedEmail && (
              <TouchableOpacity style={styles.buttonemailmain} onPress={handleOtpEmail} disabled={isLoading}>
                {isLoading ? (
                  <Text style={styles.buttonTextemailtext}>Sending otp..</Text>
                ) : (
                  <Text style={styles.buttonTextemailtext}>Verify</Text>
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>






        <View style={styles.inputContainer}>
          <Text style={styles.title}>Gender: {<Text style={{color: isDark?"white":"red"
 }}>*</Text>}</Text>
            <CustomDropdown1
        
                data={genderOptions.map(item => item.label)} 

                    onSelect={(selectedLabel) => {
      const selectedItem = genderOptions.find(item => item.label === selectedLabel);
      if (selectedItem) {
        handleInputChange('gender', selectedItem.label);
      }
    }}
    selectedItem={postData.gender}
    setSelectedItem={(selectedLabel) => {
      const selectedItem = genderOptions.find(item => item.label === selectedLabel);
      if (selectedItem) {
        handleInputChange('gender', selectedItem.label);
      }
    }}
           
            placeholder={postData.gender || "Select Gender"}
       
            placeholderTextColor="gray"
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.title}>Date of birth: {<Text style={{color: isDark?"white":"red"
 }}>*</Text>}</Text>
          <TouchableOpacity onPress={openDatePicker} style={styles.datePickerButton}>
            <Text style={styles.datePickerButtonText}>
              {dateOfBirth ? dateOfBirth.toLocaleDateString() : 'Select Date of Birth'}
            </Text>
            <Icon name="chevron-down" size={20} color={isDark?"white":"gray"}  style={styles.downIcon} />

          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={dateOfBirth || defaultDateOfBirth} // Default to 2011 if no date is selected
              mode="date"
              display="default"
              onChange={handleDateChange}
              minimumDate={minimumDate}
              maximumDate={maximumDate}
              placeholder={postData.date_of_birth || "date_of_birth"}
              placeholderTextColor="gray"

            />
          )}
        </View>


        <Text style={styles.title}>State: {<Text style={{color: isDark?"white":"red"
 }}>*</Text>}</Text>
        <View style={[styles.inputContainer]}>
          <CustomDropdown1
            label="State"
            data={states}
            onSelect={handleStateSelect}
            selectedItem={selectedState}
            setSelectedItem={setSelectedState}
          />
        </View>
        <Text style={[styles.title]}>City: {<Text style={{color: isDark?"white":"red"
 }}>*</Text>}</Text>
        <View style={[styles.inputContainer]}>
          <CustomDropdown1
            label="City"
            data={cities}
            onSelect={handleCitySelect}
            selectedItem={selectedCity}
            setSelectedItem={setSelectedCity}
            disabled={!selectedState}
          />
        </View>


        <Text style={styles.title}>Institute / Company:</Text>
        <View style={[styles.inputContainer]}>
        <View style={styles.editbutton}>


          <TextInput
      
            onPress={() => focusInput(collegeRef)}
            style={styles.input}
            value={postData.college}
            onChangeText={(value) => handleInputChange('college', value)}

            placeholderTextColor="gray"
          />


          <TouchableOpacity
  
            onPress={() => collegeRef.current?.focus()}
          >
            <Icon1
              name="edit"
              size={20}
              color={isDark?"#ddd":"#075cab"} 
       
            />
          </TouchableOpacity>
</View>
        </View>






        <TouchableOpacity
          disabled={!hasChanges || isButtonDisabledupdate}
          style={[
            styles.buttonUpadte,
            (!hasChanges || isButtonDisabledupdate) && { opacity: 0.5 }
          ]}
          onPress={handlePostSubmission}
        >
          {loading ? (
            <ActivityIndicator size="small" color={isDark?"white":"#075cab"} />
          ) : (
            <Text style={styles.buttonUpadteText}>Update</Text>
          )}
        </TouchableOpacity>

        <Message1
          visible={modalVisible1}
          onClose={closeModal}
          onOk={closeModal}
          title={modalTitle}
          message={modalMessage}
          iconType="warning"
        />

  

         <ImagePickerSheet
  ref={actionSheetRef}
  fileKey={fileKey}  // or use hasImage prop if you prefer
  onGallery={() => {
    actionSheetRef.current?.hide();
    openGallery();
  }}
  allowVideo={false} 
  onCamera={onCamera}
  onRemove={() => {
    actionSheetRef.current?.hide();
    handleDeleteImage();
  }}
  onCancel={() => actionSheetRef.current?.hide()}
/>
        <Message3
          visible={showModal1}
          onClose={() => setShowModal1(false)}  // Optional if you want to close it from outside
          onCancel={handleStay}  // Stay button action
          onOk={handleLeave}  // Leave button action
          title="Are you sure ?"
          message="Your updates will be lost if you leave this page. This action cannot be undone."
          iconType="warning"  // You can change this to any appropriate icon type
        />
         
           </KeyboardAwareScrollView>
       
    </SafeAreaView>
  );
};

const getStyles = (isDark) =>StyleSheet.create({
  container: {
    flex: 1,


    backgroundColor:isDark?"black":"whitesmoke",

  },
     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},

  downIcon: {
    position: 'absolute',
    right: 10,
    top: '40%',  // Adjust to align with text properly
  },
  buttonUpadte: {
    alignSelf: 'center', // Centers the button
    width: 90, // Adjusts the button width to be smaller
    paddingVertical: 5,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#075cab',
    borderColor: isDark?"white":"#075cab",

    borderWidth: 1,
    marginVertical: 20,
  },
  buttonUpadteText: {
    color: isDark?"white":"#075cab",

    fontWeight: '500',
    fontSize: 15,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)', // Semi-transparent overlay
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '95%',
    backgroundColor: isDark ? '#2c2c2e' : 'white',

    paddingVertical: 40,
    paddingHorizontal: 25,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5, // Adds elevation for Android
  },

  inputPhoneNumber: {
    height: 45,
    backgroundColor: isDark ? '#1c1c1e' : 'white',
    borderColor: isDark ? '#444' : '#ddd',
    borderWidth: 0.5,

    borderBottomRightRadius: 10,
    borderBottomLeftRadius: 10,
    paddingHorizontal: 10,
    fontSize: 16,
    color: isDark ? 'white' : '#333',
  },

  phoneInputBox: {
    width: '60%',

  },
  inputrow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
    justifyContent: 'center'

  },
  countryCodeBox: {
    width: '20%',
    // marginRight: 10,
    backgroundColor: isDark ? '#1c1c1e' : 'white',
  },
  backButton: {
    alignSelf: 'flex-start',
    padding: 10

  },
  otpInputContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
inputotp: {
  width: 30,
  height: 40,
  borderBottomWidth: 1,
  borderColor: isDark ? '#ccc' : '#075cab',
  color: isDark ? 'white' : 'black',
  textAlign: 'center',
  fontSize: 18,
  backgroundColor: isDark ? '#2c2c2e' : '#f8f9fa',
},
  // button: {
  //   backgroundColor: '#4CAF50',
  //   padding: 10,
  //   borderRadius: 5,
  //   marginTop: 10,
  //   alignItems: 'center',
  // },
  buttonText: {
    color: isDark ? 'white' : 'black',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: 12,

    paddingHorizontal: 20,
    // backgroundColor: '#075cab',
    borderRadius: 8,
    // marginVertical: 8,
    // width: '100%', // Full-width button
  },
  profileInitialsContainer: {
  justifyContent: 'center',
  alignItems: 'center',
},
profileInitialsText: {
  color: 'white',
  fontWeight: '500',
  fontSize: 50, // larger font for bigger circle
},
  iconContainer: {
    position: 'absolute', // Position the icon inside the input field
    right: 20, // Adjust based on how far you want the icon from the right edge
  },
  button: {
    alignSelf: "center",
  },

  updateButton: {
    backgroundColor: '#3b5998', // A different color for Update button
    padding: 10,
    borderRadius: 5,
    marginTop: 20,
    alignItems: 'center',
  },
  imageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    position: 'relative'
  },
  imageWrapper: {
  position: 'relative',
  alignItems: 'center',
  justifyContent: 'center',
},

cameraIconContainer: {
  position: 'absolute',
  bottom: 20,
  right: 10,
  backgroundColor: 'whitesmoke', // blue background
  borderRadius: 20,
  padding: 6,
},

  cameraIcon: {
    position: 'absolute',
    bottom: 15,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.2)', // Optional: semi-transparent background
    borderRadius: 50,
    padding: 5,
  },
  image: {
    width: 140,
    height: 140,
    borderRadius: 70,
    marginBottom: 10,
  },
  imagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#ccc',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    lineHeight: 100,
  },

  placeholderContainer: {
    alignItems: 'center', // Center align the image and text
    justifyContent: 'center',
    width: 100, // Same as image width
    height: 100, // Same as image height
  },
  placeholderText: {
    marginTop: 5, // Space between image and text
    color: 'gray', // Change to your preferred text color
    textAlign: 'center', // Center align the text
  },

  timerText: {
    textAlign: 'center',
    fontSize: 16,
   color: isDark?"white":"red"
,
    marginTop: 10,
    marginBottom: 20
  },
  submitButton: {
    alignSelf: 'center', // Centers the button
    width: 120, // Adjusts the button width to be smaller
    paddingVertical: 12,

    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#075cab',
    borderWidth: 1,
    marginVertical: 26,
  },
  submitButtonText: {
    color: '#075cab',
    fontWeight: '500',
    fontSize: 16,
  },
  // inputContainer: {
  //   marginVertical: 10,
  //   borderWidth: 0.6,

  // },
  title: {
    marginBottom: 8, // ✅ Replace with proper spacing
    color: isDark?"white":"black",
    fontSize: 15,
    fontWeight: '500',
  },

  inputContaineremail: {
    marginBottom: 20,
  },

  inputWithButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputemail1: {
    flex: 1, // Make the TextInput take the available space

    // borderColor: '#ccc',
    // borderWidth: 1,
    borderRadius: 5,
    paddingLeft: 10,
    // borderWidth: 0.5,
    // borderColor: 'gray',
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 5,
    fontSize: 15,
    color: 'black',
    fontWeight: '400'
  },
  buttonemailmain: {

    backgroundColor:isDark?"#2c2c2e":"#075cab",

    paddingVertical: 13,
    paddingHorizontal: 15,
    borderRadius: 5,
    marginLeft: 10,
  },
  buttonTextemailtext: {
    color: isDark?"white":"white",
    fontSize: 14,
  },
  input: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 5,
    
    fontSize: 15,
    color: isDark ? 'white' : 'black',
    backgroundColor: isDark ? '#2c2c2e' : 'white', 
    textAlignVertical: 'top',
    flex: 1

  },dropdownButton: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingHorizontal: 10,
  borderRadius: 5,

  color: isDark ? 'white' : 'black',
  backgroundColor: isDark ? '#2c2c2e' : 'white', 
  fontSize: 15,
  minHeight: 50, // Match approximate height of TextInput
},
  dropdownButtonText: {
    fontSize: 15,
    color: isDark?"white":"black",
  textAlign: 'left',

  },
  dropdownItem: {
    padding: 10,
    backgroundColor: '#fff',

  },
  dropdownItemText: {
    fontSize: 15,
    color: isDark?"white":"black",
  marginLeft: 5,


  },

  modalContaineremail: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Background overlay
  },
  modalContentemail: {
    width: '80%',
    backgroundColor: isDark ? '#2c2c2e' : 'white',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: 0,
    right: 10,

    borderRadius: 15,
    padding: 5,
  },
  closeButtonText: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
  },
  modalTitleemail: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  inputemail: {
    width: '100%',
    padding: 10,
    borderWidth: 1,
    backgroundColor: isDark ? '#1c1c1e' : 'white',
    borderColor: isDark ? '#444' : '#ddd',
    borderRadius: 5,
    marginBottom: 20,
    color: isDark ? 'white' : '#333',
  },
  buttonemail: {

    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    width: '100%',
    alignItems: 'center',
  },
  buttonTextemail: {

    color: isDark ? 'white' : '#075cab',
    fontSize: 15,
    fontWeight: '500',
  },
  buttonTextemailresend: {

    color: isDark ? 'white' : '#FF0000',
    fontSize: 15,
    fontWeight: '500',
  },
  dropdownItem: {
    padding: 10,
  },
  dropdownItemText: {
    fontSize: 15,
  color: isDark?"white":"black",
    fontWeight: '400',
    marginLeft: 10,
    padding: 2
  },


  inputContainer: {
    marginBottom: 20,

  },
  editbutton:{
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 8,
    backgroundColor: isDark ? '#2c2c2e' : 'white', 
    padding: 5,
    position: 'relative',


  },
  inputContainer1: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  datePickerButton: {
    // borderColor: 'gray',
    // borderWidth: 0.5,
    padding: 12,
   
  color: isDark ? 'white' : 'black',
  backgroundColor: isDark ? '#2c2c2e' : 'white', 
    borderRadius: 10,

    alignItems: 'start',
  },
  datePickerButtonText: {
    fontSize: 15,
    color: isDark?"white":"black",

    fontWeight: '400'
  },
});





export default AdminAllUserEditScreen

