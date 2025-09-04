
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
  ToastAndroid,
  SafeAreaView,
  Modal, Image, Alert,
  
  ActivityIndicator
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/MaterialIcons'
import {  ProfileSelect } from '../../../assets/Constants';

import ImagePicker from 'react-native-image-crop-picker';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { Buffer } from 'buffer';


import { useNavigation, useRoute } from '@react-navigation/native';


import { stateCityData } from '../../../assets/Constants';



import CustomDropDownMenu from '../../../components/CustomDropdown';
import RNFS from 'react-native-fs';
import DocumentPicker from 'react-native-document-picker';

import Message3 from '../../../components/Message3';

import Message1 from '../../../components/Message1';
import api from '../../../apiClient';

import ImageResizer from 'react-native-image-resizer';
import { useTheme } from '../../ThemeContext';
import PhoneNumberModal from '../../../components/PhoneNumberModal';
import ImagePickerSheet from '../../../components/ImagePickerSheet';

import { launchCamera } from 'react-native-image-picker';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getColorForInitial, getInitials } from '../../../assets/DefaultNames';

import EmailOTPModal from '../../../components/EmailOtpModal';




const CompanyUserSignupScreen = () => {

  const navigation = useNavigation();
  const route = useRoute();
  const { profile } = route.params;

  const {theme,refreshUserData } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);
  //image 
  const [imageUri, setImageUri] = useState(null);

  const [intervalId, setIntervalId] = useState(null); // To clear the timer if needed
  const [fileUri, setFileUri] = useState(null);
  const [fileType, setFileType] = useState('');

  const [isStateChanged, setIsStateChanged] = useState(false);
  const [isCityChanged, setIsCityChanged] = useState(false);
  //brochureKey 

  const [brochureKey, setBrochureKey] = useState(profile.brochureKey || null);
 



  const [isVerifyClicked, setIsVerifyClicked] = useState(false);

  const [selectedState, setSelectedState] = useState(profile.company_located_state || '');
  const [selectedCity, setSelectedCity] = useState(profile.company_located_city || '');
  const [isModalVisiblephone, setModalVisiblePhone] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState(""); // Phone number state
  const [countryCode, setCountryCode] = useState("+91"); // Default country code
  const [isOTPVerified, setIsOTPVerified] = useState(false); // OTP verified flag
  const [otp, setOTP] = useState(Array(6).fill('')); // OTP input array
  const otpInputs = useRef([]); // OTP input refs
  const [loading, setLoading] = useState(false);
  const [loading1, setLoading1] = useState(false);
  const [otpSent, setOtpSent] = useState(false); // Track OTP sent status
  const [timer, setTimer] = useState(30);  // Timer state (30 seconds)
  const [isResendEnabled, setIsResendEnabled] = useState(true);  // Flag to control resend button state

  const [modalVisibleemail, setModalVisibleemail] = useState(false); // Modal visibility for OTP verification
  const [otp1, setOtp1] = useState('');


  const [otpTimer, setOtpTimer] = useState(30); // Time left for resend OTP
  const [isOtpSent, setIsOtpSent] = useState(false); // Track if OTP is sent

  const states = Object.keys(stateCityData).map((state) => state);

  const cities = selectedState && stateCityData[selectedState]
    ? stateCityData[selectedState]
    : [];



  // Function to close the modal
  const closeCustomMessage = () => {
    setMessageModal({ ...messageModal, visible: false });
  };




  const handleStateSelect = (item) => {

    if (selectedState !== item) {
      setSelectedState(item);
      setIsStateChanged(true);
      setIsCityChanged(false);
      setSelectedCity('');
      handleInputChange('company_located_state', item);
    }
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


  // Handle city selection
  const handleCitySelect = (item) => {
 
    setIsCityChanged(true);
    setSelectedCity(item);
    handleInputChange('company_located_city', item);
  };



  const [messageModal, setMessageModal] = React.useState({
    visible: false,
    title: '',
    message: '',
    iconType: '',
  });

 const [selectedProfile, setSelectedProfile] = useState(profile.select_your_profile || '');
const [selectedCategory, setSelectedCategory] = useState(profile.category || '');

// Get company profiles from ProfileSelect
const companyProfiles = Object.keys(ProfileSelect).filter(profile =>
  profile.includes("Company") ||
  profile.includes("Dealer") ||
  profile.includes("Provider") ||
  profile.includes("Regulatory") ||
  profile.includes("Investor") ||
  profile.includes("Advocate") ||
  profile.includes("Academic Institution") ||
  profile.includes("Healthcare IT Developer")
);
const categories = selectedProfile ? ProfileSelect[selectedProfile] : [];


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






  const [isButtonDisabled2, setIsButtonDisabled2] = useState(false);




  useEffect(() => {
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [intervalId]);


const handleOtpEmail = async () => {
  if (!postData.company_email_id) {
    ToastAndroid.show("Please enter email first", ToastAndroid.SHORT);
    return;
  }

  setLoading(true);
  try {
    const response = await api.post('/sendUpdateEmailOtp', {
      command: "sendUpdateEmailOtp",
      email: postData.company_email_id,
           mode:"update"
    });

    if (response.data.status === "success") {
      setModalVisibleemail(true);
      ToastAndroid.show("OTP sent successfully", ToastAndroid.SHORT);
    } else {
      ToastAndroid.show(response.data.errorMessage, ToastAndroid.SHORT);
    }
  } catch (error) {
    ToastAndroid.show("Error sending OTP. Please try again.", ToastAndroid.SHORT);
  } finally {
    setLoading(false);
  }
};




  // Handle phone number update
const handlePhoneNumberUpdate = (updatedNumber) => {
  setPostData((prevData) => ({
    ...prevData,
    company_contact_number: updatedNumber,
  }));
  setModalVisiblePhone(false);
};





  const deleteFileFromS3 = async (key) => {
    try {
      const response = await api.post(
        '/deleteFileFromS3',
        { command: 'deleteFileFromS3', key },
       
      );

      if (response.status === 200) {
     
        return true;
      }

    } catch (error) {
    
    }
    return false;
  };
  const [imageChanged, setImageChanged] = useState(false);
  const actionSheetRef = useRef(null);


const [imageSource, setImageSource] = useState(null); // Could be {uri} or require()

const [imageUrl, setImageUrl] = useState(route.params?.imageUrl || null); // State for the URL from params

const handleRemoveImage = async () => {
  if (!postData.fileKey && !imageUri && !imageUrl) {
    ToastAndroid.show("There is no image to remove.", ToastAndroid.SHORT);
    return;
  }

  // Clear all image-related states
  setImageUri(null);
  setImageUrl(null); // Clear the imageUrl from params
  setPostData(prev => ({
    ...prev,
    fileKey: null,
  }));
  setIsImageRemoved(true);
  setImageChanged(true);
  setHasChanges(true);
};




  const [postData, setPostData] = useState({

    company_name: profile.company_name || "",
    business_registration_number: profile.business_registration_number || "",
    company_contact_number: profile.company_contact_number || "",
    company_email_id: profile.company_email_id || "",
    company_located_city: profile.company_located_city || "",
    company_located_state: profile.company_located_state || "",
    Website: profile.Website || "",
    company_address: profile.company_address || "",
    company_description: profile.company_description || "",

  select_your_profile: profile.select_your_profile || "",
  category: profile.category || "",

    fileKey: profile.fileKey,

    brochureKey: profile.brochureKey || ""

  });


  const [hasChanges, setHasChanges] = useState(false); // Track if there are unsaved changes
  const [showModal, setShowModal] = useState(false); // Track visibility of the modal
  useEffect(() => {
    const initialPostData = {
      company_name: profile.company_name || "",
      business_registration_number: profile.business_registration_number || "",
      company_contact_number: profile.company_contact_number || "",
      company_email_id: profile.company_email_id || "",
      company_located_city: profile.company_located_city || "",
      company_located_state: profile.company_located_state || "",
      company_contact_number: profile.company_contact_number || "",
      Website: profile.Website || "",
      company_address: profile.company_address || "",
      company_description: profile.company_description || "",

      fileKey: profile.fileKey,

      brochureKey: profile.brochureKey || ""
    };

    // Perform deep comparison for objects and arrays
    const hasAnyChanges = Object.keys(initialPostData).some((key) => {
      if (Array.isArray(initialPostData[key])) {
        // Deep compare arrays (e.g., products and services)
        return JSON.stringify(initialPostData[key]) !== JSON.stringify(postData[key]);
      }
      return initialPostData[key] !== postData[key];
    });

    setHasChanges(hasAnyChanges); // Set the state if there are changes
  }, [postData,profile]); // Add relevant dependencies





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


    // Ensure only letters, digits, and spaces for company_name (no special characters)
    if (key === "company_name" && !/^[A-Za-z0-9 ]*$/.test(trimmedValue)) {
      ToastAndroid.show("Special characters are not allowed!", ToastAndroid.SHORT);
      return;
    }

    setPostData(prevState => {
      let updatedData = { ...prevState, [key]: trimmedValue };


      if (key === "company_email_id" && postData.is_email_verified) {
        setVerifiedEmail(postData.company_email_id);
      }

      return updatedData;
    });
  };
  const handleLeave = () => {
    setHasChanges(false); // Reset changes flag
    setShowModal(false); // Close the modal immediately

    // Navigate back to the previous screen
    setTimeout(() => {
      // If you're just going back to the previous screen:
      navigation.goBack();

      // Alternatively, if you need to dispatch a specific action:
      // navigation.dispatch(navigation.getActionForPathAndParams('YourScreenName'));
    }, 0); // Ensure the action happens after the modal closes
  };



  // Function to handle Stay action
  const handleStay = () => {
    setShowModal(false);  // Close the modal if user chooses to stay
  };

  useEffect(() => {
    const preventTabSwitch = navigation.addListener('tabPress', (e) => {
      if (hasChanges) {
        e.preventDefault();  // Prevent tab switch
        setShowModal(true);  // Show the modal
      }
    });

    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (!hasChanges) {
        return; // Allow navigation if no unsaved changes
      }

      e.preventDefault(); // Prevent default back navigation
      setShowModal(true); // Show the modal
    });

    return () => {
      preventTabSwitch(); // Clean up tabPress listener
      unsubscribe(); // Clean up beforeRemove listener
    };
  }, [navigation, hasChanges]);   // Depend on both navigation and hasChanges state


  const onCamera = () => {
    openCamera();
  
    actionSheetRef.current?.hide();
  };
  const openCamera = async () => {
    try {
      const options = {
        mediaType: 'photo',
        cameraType: 'back',
        quality: 0.8,
        
        saveToPhotos: false,
      };
  
      // Launch camera and wait for response
      const response = await new Promise((resolve, reject) => {
        launchCamera(options, (res) => {
          if (res.didCancel) return reject('User cancelled camera');
          if (res.errorCode) {
            if (res.errorCode === 'camera_unavailable' || 
                res.errorCode === 'permission' || 
                res.errorMessage?.toLowerCase().includes('permission')) {
              ToastAndroid.show('Please grant camera permission to use this feature', ToastAndroid.LONG);
            }
            return reject(res.errorMessage || 'Camera error');
          }
          resolve(res);
        });
      });
  
      const asset = response.assets?.[0];
      if (!asset?.uri) {
        ToastAndroid.show('Could not capture image', ToastAndroid.SHORT);
        return;
      }
  
      const uri = asset.uri;
  
      // Step 1: Crop
      const croppedImage = await ImagePicker.openCropper({
        path: uri,
        width: 1080,
        height: 1080,
        cropperCircleOverlay: true,
        cropperToolbarTitle: 'Adjust Image',
        cropperStatusBarColor:"#075cab"
      });
  
      // Step 2: Compress
      const compressedImage = await ImageResizer.createResizedImage(
        croppedImage.path,
        1080,
        1080,
        'JPEG',
        100,
        0
      );
  
      const fileStat = await RNFS.stat(compressedImage.uri);
      const fileSizeMB = (fileStat.size / 1024 / 1024).toFixed(2);
  
      if (fileStat.size > 5 * 1024 * 1024) {
        ToastAndroid.show("File size shouldn't exceed 5MB", ToastAndroid.SHORT);
        return;
      }
  
      // Step 3: Save
      setImageUri(compressedImage.uri);
      setFileUri(compressedImage.uri);
      setFileType('image/jpeg');
      setHasChanges(true);
    } catch (error) {

      if (error !== 'User cancelled camera') {
        // ToastAndroid.show('Camera capture failed', ToastAndroid.SHORT);
      }
    } finally {
      actionSheetRef.current?.hide();
    }
  };

const openGallery = async () => {
  try {
    // Step 1: Pick an image WITHOUT cropping
    const pickedImage = await ImagePicker.openPicker({
      mediaType: 'photo',
    });

    // Step 2: Manually crop after selection
    const croppedImage = await ImagePicker.openCropper({
      path: pickedImage.path,
      width: 1080,
      height: 1080,
      cropperCircleOverlay: true,
          cropperStatusBarColor:"#075cab",
      cropperToolbarTitle: 'Adjust Image',
    });

    // Step 3: Compress the cropped image
    const compressedImage = await ImageResizer.createResizedImage(
      croppedImage.path,
      1080,
      1080,
      'JPEG',
      100, // Keep quality at 100%
      0
    );

    const uri = compressedImage.uri;
    const fileType = 'image/jpeg';

    setImageUri(uri);
    setFileUri(uri);
    setFileType(fileType);
    setHasChanges(true);

    // Optional: log file size
    const fileStat = await RNFS.stat(uri);
    const fileSizeInMB = (fileStat.size / 1024 / 1024).toFixed(2);


  } catch (error) {

  }
};

  const FILE_SIZE_LIMIT_MB = 5;  // 5MB
  const FILE_SIZE_LIMIT_KB = FILE_SIZE_LIMIT_MB * 1024;  // Convert MB to KB


  const handleUploadImage = async () => {
    setLoading1(true);

    if (!imageUri) {
   
      setLoading1(false);
      return null;
    }

    try {
      // Get the actual file size using RNFS.stat
      const fileStat = await RNFS.stat(fileUri);
      const fileSize = fileStat.size;
   

      // Check if file size exceeds the 5MB limit
      if (fileSize > FILE_SIZE_LIMIT_KB * 1024) {
      
        ToastAndroid.show("File size exceeds 5MB limit.", ToastAndroid.SHORT);

        setLoading1(false);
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
      // ({
      //   type: 'error',
      //   position: 'bottom',
      //   visibilityTime: 2000,
      //   text1: 'An error occurred during file upload.',
      // });
      ToastAndroid.show("An error occurred during file upload.", ToastAndroid.SHORT);

     
      return null;
    } finally {
      setLoading1(false);
    }
  };







  // Helper function to convert URI to Blob
  const uriToBlob = async (uri) => {
    const response = await fetch(uri);
    const blob = await response.blob();

    return blob;
  };
  const [isBrochureRemoved, setIsBrochureRemoved] = useState(false);

  const [originalBrochureKey, setOriginalBrochureKey] = useState(postData.brochureKey);

  const handleDeleteBrochure = () => {
    if (!postData.brochureKey && !file) {
      ToastAndroid.show("No catalogue to delete.", ToastAndroid.SHORT);
      return;
    }
  
    // Store the original brochureKey before clearing it
    setOriginalBrochureKey(postData.brochureKey);
  
    setFile(null);
    setPostData(prev => ({
      ...prev,
      brochureKey: '',  // clear for UI only
    }));
    setIsBrochureRemoved(true);
  };
  
  

  const [file, setFile] = React.useState(null);

  const pickPdf = async () => {
    try {
      const res = await DocumentPicker.pickSingle({
        type: [DocumentPicker.types.pdf],
      });
  
      const originalUri = res.uri;
      const fileName = res.name;
      const fileType = res.type;
  
      const destPath = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/${Date.now()}_${fileName}`;
  
      await ReactNativeBlobUtil.fs.cp(originalUri, destPath);
      const fileExists = await ReactNativeBlobUtil.fs.exists(destPath);
      if (!fileExists) {
        throw new Error('File copy failed');
      }
  
      const fileStat = await ReactNativeBlobUtil.fs.stat(destPath);
      const fileSizeInMB = fileStat.size / (1024 * 1024);
      if (fileSizeInMB > 5) {
        ToastAndroid.show('PDF must be less than 5MB', ToastAndroid.SHORT);
        return;
      }
  
      const copiedFile = {
        uri: destPath,
        name: fileName,
        type: fileType,
        size: fileStat.size,
      };
  
      setFile(copiedFile);
      setHasChanges(true);
    } catch (err) {
      if (!DocumentPicker.isCancel(err)) {
        console.error('PDF pick error:', err);
      }
    }
  };
  

  const handleUploadPdf = async () => {
    if (!file) return;
  
    try {
      const fileStat = await ReactNativeBlobUtil.fs.stat(file.uri);
      const fileType = 'application/pdf';
      const fileSize = fileStat.size;
  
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
      const base64File = await ReactNativeBlobUtil.fs.readFile(file.uri, 'base64');
  
      const uploadRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': fileType },
        body: Buffer.from(base64File, 'base64'),
      });
  
      if (!uploadRes.ok) {
        throw new Error('Failed to upload PDF to S3');
      }
  
      setFile(prev => ({ ...prev, key: fileKey }));
  
      setPostData(prev => ({
        ...prev,
        brochureKey: fileKey,
      }));
  
      return fileKey;
    } catch (error) {
      console.error('Upload Error:', error);
      return null;
    }
  };
  
  
 










  const [verifiedEmail, setVerifiedEmail] = useState(() => {
    return profile?.is_email_verified && postData?.company_email_id ? postData.company_email_id : '';
  });
  const [isLoading, setIsLoading] = useState(false); // Track loading state







  const [errors, setErrors] = useState({});


  const inputRefs = useRef([]);


  const validateFields = () => {
    let newErrors = {};

    if (!postData.company_name?.trim()) newErrors.company_name = true;
    if (!postData.business_registration_number?.trim()) newErrors.business_registration_number = true;
    if (!postData.company_email_id?.trim()) newErrors.company_email_id = true;
    if (isStateChanged && !isCityChanged) newErrors.city = true;

    if (!selectedProfile) newErrors.profile = true;
    if (!selectedCategory) newErrors.category = true;

    // if (!selectedFiles.images?.length) newErrors.images = true;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };


useEffect(() => {
  // Check if profile or category has changed from initial values
  if (selectedProfile !== (profile.select_your_profile || '') || 
      selectedCategory !== (profile.category || '')) {
    setHasChanges(true);
  }
}, [selectedProfile, selectedCategory, profile.select_your_profile, profile.category]);
  const [resendToastShown, setResendToastShown] = useState(false);
  const [isImageRemoved, setIsImageRemoved] = useState(false);
  const [isButtonDisabledupdate, setIsButtonDisabledupdate] = useState(false);
  const UserSubmit = async () => {
    if (isButtonDisabledupdate) return;
    
    setIsButtonDisabledupdate(true);
    setTimeout(() => setIsButtonDisabledupdate(false), 5000);
  
    if (!validateFields()) {
      ToastAndroid.show("Please fill all required fields!", ToastAndroid.SHORT);
      setLoading(false);
      return;
    }
  
    if (!postData.company_located_state.trim()) {
      ToastAndroid.show("Please provide a valid state", ToastAndroid.SHORT);
      return;
    }
  
    if (!postData.company_located_city.trim() && isStateChanged) {
      postData.company_located_city = '';
    }
  
    const emailToSend = postData.is_email_verified ? postData.company_email_id : verifiedEmail;
  
    const FILE_SIZE_LIMIT_MB = 5;
    const FILE_SIZE_LIMIT_BYTES = FILE_SIZE_LIMIT_MB * 1024 * 1024;
  
    // Check image file size if exists
    if (imageUri) {
      try {
        const fileStat = await RNFS.stat(fileUri);
        if (fileStat.size > FILE_SIZE_LIMIT_BYTES) {
          ToastAndroid.show("File size exceeds 5MB limit", ToastAndroid.SHORT);
          return;
        }
      } catch (error) {
        ToastAndroid.show("Failed to read file size", ToastAndroid.SHORT);
        return;
      }
    }
  
    try {
      setIsLoading(true);
      
      // Handle image upload/removal
      let imageFileKey;
      if (imageUri) {
        imageFileKey = await handleUploadImage(imageUri, fileType);
      } else if (isImageRemoved) {
        if (postData.fileKey) {
          const deleteResult = await deleteFileFromS3(postData.fileKey);
          if (!deleteResult) {
            ToastAndroid.show("Failed to delete image from server", ToastAndroid.SHORT);
            return;
          }
        }
        imageFileKey = null;
      } else {
        imageFileKey = postData.fileKey;
      }
      let documentFileKey = postData.brochureKey || '';
    
      if (isBrochureRemoved && originalBrochureKey) {
        const deleteResult = await deleteFileFromS3(originalBrochureKey);
        if (!deleteResult) {
          ToastAndroid.show("Failed to delete catalogue from server", ToastAndroid.SHORT);
          return;
        }
        documentFileKey = ''; // cleared on backend
      }
    
      // If user selected a new file
      if (file) {
        // If old file exists, delete it first
        if (originalBrochureKey) {
          const deleteOld = await deleteFileFromS3(originalBrochureKey);
          if (!deleteOld) {
            ToastAndroid.show("Failed to delete old catalogue from server", ToastAndroid.SHORT);
            return;
          }
        }
    
        // Upload new file
        const uploadedKey = await handleUploadPdf();
        if (!uploadedKey) {
          ToastAndroid.show("Failed to upload new catalogue", ToastAndroid.SHORT);
          return;
        }
        documentFileKey = uploadedKey;
      }
    
      
      // ✅ Only now proceed to update backend with documentFileKey (if needed)
      
      
      // Handle PDF upload - Modified logic
  
      setHasChanges(false);
      
      const payload = {
        command: "updateCompanyProfile",
        company_id: profile.company_id,
        company_name: postData.company_name.trimStart().trimEnd(),
        business_registration_number: postData.business_registration_number.trimStart().trimEnd(),
        company_contact_number: postData.company_contact_number.trimStart().trimEnd(),
        company_email_id: emailToSend,
        company_located_city: postData.company_located_city.trimStart().trimEnd(),
        company_located_state: postData.company_located_state.trimStart().trimEnd(),
        Website: postData.Website.trimStart().trimEnd(),
        company_address: postData.company_address.trimStart().trimEnd(),
        company_description: postData.company_description.trimStart().trimEnd(),
        is_email_verified: postData.is_email_verified,
          select_your_profile: selectedProfile,
  category: selectedCategory,
        fileKey: imageFileKey,
        brochureKey: documentFileKey,
        dark_mode: {
          android: theme === 'dark', // Use current theme state
          ios: false,
          web: false
        }
      };
      
      const response = await api.post('/updateCompanyProfile', payload);
      
      if (response.data.status === 'success') {

        setHasChanges(false); // <-- Make sure it's here
  

        ToastAndroid.show("Profile updated successfully.", ToastAndroid.SHORT);
        navigation.goBack();
      } else {
        ToastAndroid.show(response.data.errorMessage || "Failed to update profile.", ToastAndroid.SHORT);
      }
    } catch (error) {
      ToastAndroid.show(error.message || "You don't have an internet connection.", ToastAndroid.SHORT);
    } finally {
      setIsLoading(false);
      setHasChanges(false);
    }
  };

  const inputs = [
    {
      placeholder: 'Company name',
      value: postData.company_name || '',
      showRedMark: true,
      onChange: (value) => handleInputChange('company_name', value),
    },
    {
      placeholder: 'CIN /Business registration no.',
      value: postData.business_registration_number || '',
      showRedMark: true,
      onChange: (value) => handleInputChange('business_registration_number', value),
    },
    {
      placeholder: 'Website',
      value: postData.Website || '',
      showRedMark: false,
      onChange: (value) => handleInputChange('Website', value),
    },
    {
      placeholder: 'Company address',
      value: postData.company_address || '',
      showRedMark: false,
      onChange: (value) => handleInputChange('company_address', value),
      multiline: true,
    },
    {
      placeholder: 'Company description',
      value: postData.company_description || '',
      showRedMark: false,
      onChange: (value) => handleInputChange('company_description', value),
      multiline: true,
    },
  ];
  return (
    
    <SafeAreaView style={{     backgroundColor:isDark?"black":"whitesmoke",
 flex: 1 }}>
      <View style={{  backgroundColor:isDark?"black":"whitesmoke", elevation: 1 }}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} >
          <Icon name="arrow-back" size={24} color={isDark?"white":"#075cab"} 
 />
        </TouchableOpacity>
      </View>

      
   <KeyboardAwareScrollView
showsVerticalScrollIndicator={false}

contentContainerStyle={{paddingBottom:20}}
style={[{padding:10}]}
      extraScrollHeight={270} // Adjust as needed
      enableOnAndroid={true} // Important for Android
           keyboardShouldPersistTaps="always"
    >
      
         <Text  style={{textAlign:'center',fontSize:18,fontWeight:"600", color: isDark?"white":"#075cab",marginVertical:10}}>Edit your profile</Text>
  {/* Image Section */}
  <TouchableOpacity 
    onPress={() => actionSheetRef.current?.show()} 
    style={styles.imageContainer}
    accessibilityLabel={imageUri || postData.fileKey ? "Change image" : "Add image"}
    accessibilityRole="button"
  >
    <View style={styles.imageWrapper}>
  {imageUri || imageUrl ? (
    <Image 
      source={{ uri: imageUri || imageUrl }} 
      style={styles.image} 
      accessibilityIgnoresInvertColors
    />
  ) :  (
                   <View style={[
  styles.image, 
  styles.initialsContainer, 
  { backgroundColor: getColorForInitial(getInitials(profile?.company_name)) }
]}>
  <Text style={styles.initialsText}>
    {getInitials(profile?.company_name)}
  </Text>
</View>
                  )}
                     <View style={styles.cameraIconContainer}>
      <Ionicons name="camera" size={24} color="black" />
    </View>
                  </View>
  </TouchableOpacity>





              {inputs.map((input, index) => (
    <View style={styles.inputContainer} key={index}>
      <Text style={styles.inputTitle}>
        {input.placeholder} {input.showRedMark && <Text style={{ color: isDark ? "white" : "red" }}>*</Text>}
      </Text>
      <View style={styles.inputbox}>
        <TextInput
          ref={(ref) => (inputRefs.current[index] = ref)}
          style={[styles.inputText, { flex: 1 }, input.multiline ]}
          value={input.value}
          onChangeText={input.onChange}
          multiline={input.multiline}
          placeholderTextColor="gray"
       
        />
 <TouchableOpacity
  onPress={() => {
    const inputRef = inputRefs.current[index];
    if (inputRef) {
      inputRef.focus();
      setTimeout(() => {
        inputRef.setNativeProps({ selection: { start: input.value.length, end: input.value.length } });
      }, 0);
    }
  }}
>
          <Icon name="edit" size={20} color={isDark ? "#ddd" : "#075cab"} />
        </TouchableOpacity>
      </View>
    </View>
  ))}




      <ImagePickerSheet
  ref={actionSheetRef}
  fileKey={postData.fileKey}  // or use hasImage prop if you prefer
  onGallery={() => {
    actionSheetRef.current?.hide();
    openGallery();
  }}
  allowVideo={false} 
  onCamera={onCamera}
  onRemove={() => {
    actionSheetRef.current?.hide();
    handleRemoveImage();
  }}
  onCancel={() => actionSheetRef.current?.hide()}
/>

<EmailOTPModal
  modalVisibleemail={modalVisibleemail}
  setModalVisibleemail={setModalVisibleemail}
  postData={postData}
  setPostData={setPostData}
  isDark={isDark}
  verifiedEmail={verifiedEmail}
  setVerifiedEmail={setVerifiedEmail}
  handleInputChange={handleInputChange}
/>



          <View style={styles.inputContainer}>
  <Text style={[styles.inputTitle, { 
    color: isDark?"#ddd":"black", fontWeight: 500, fontSize: 15, }]}>
    Email ID{<Text style={{ color: isDark?"white":"red"}}>*</Text>}
  </Text>
  <View style={styles.inputWithButton}>
    <TextInput
      style={styles.inputText}
      value={postData.company_email_id || ''}
      onChangeText={(value) => {
        if (!postData.is_email_verified) {
          handleInputChange('company_email_id', value);
        }
      }}
      editable={!postData.is_email_verified}
    />
    
{profile.is_email_verified && postData.company_email_id === verifiedEmail && (
  <Icon name="check-circle" size={18} color="green" style={{margin: 10}} />
)}
    {/* Show the Verify button only if the email is not verified and is different from the verified email */}
    {!postData.is_email_verified && postData.company_email_id !== verifiedEmail && (
      <TouchableOpacity style={styles.buttonemailmain} onPress={handleOtpEmail} disabled={loading}>
        <Text style={styles.buttonTextemailtext}>{loading ? 'Sending OTP...' : 'Verify'}</Text>
      </TouchableOpacity>
    )}
    
    {/* Show tick icon and "Verified" if the email is verified */}
    {postData.is_email_verified && postData.company_email_id === verifiedEmail && (
      <TouchableOpacity
        style={[styles.buttonemailmain, postData.is_email_verified && styles.disabledButton]}
        activeOpacity={postData.is_email_verified ? 1 : 0.5}
        disabled={postData.is_email_verified}
      >
        <View style={{flexDirection: 'row', alignItems: 'center'}}>

          <Text style={styles.verifiedText}>Verified</Text>
        </View>
      </TouchableOpacity>
    )}
  </View>
</View>

                  <Text style={styles.inputTitle }>Phone no {<Text style={{ 
color: isDark?"white":"red"}}>*</Text>}</Text>
                  <View style={[styles.inputContainer]} onPress={() => setModalVisiblePhone(true)}>

                  <View style={styles.inputWithButton}>
              
                    <TextInput
                      onPress={() => setModalVisiblePhone(true)}
                      style={[styles.inputText]} // Change color to black if company_contact_number is not empty
                      value={postData.company_contact_number || ''}
                      onChangeText={(value) => handleInputChange('company_contact_number', value)}
                      editable={false}
                      placeholder="Business Phone Number"
                    />

<TouchableOpacity
      
        onPress={() =>{ setModalVisiblePhone(true)
        setHasChanges(true)}} // Open modal when the icon is pressed
      >
        <Icon
          name="edit"
          size={20}
          color={isDark?"#ddd":"#075cab"} 
       
        />
      </TouchableOpacity>
</View>
                  </View>

      <Text style={styles.label }>Profile {<Text style={{ 
color: isDark?"white":"red"}}>*</Text>}</Text>
 <View style={styles.inputContainer}>
  <CustomDropDownMenu
    label="Profile"
    data={companyProfiles}
    onSelect={handleProfile}
    style={styles.dropdown}
    selectedItem={selectedProfile}
    setSelectedItem={setSelectedProfile}
  />

</View>

      <Text style={styles.label }>Category{<Text style={{ 
color: isDark?"white":"red"}}>*</Text>}</Text>
   <View style={styles.inputContainer}>
   <CustomDropDownMenu
    label="Category"
    data={categories}
    onSelect={handleCategory}
    disabled={!selectedProfile}
    selectedItem={selectedCategory}
    setSelectedItem={setSelectedCategory}
  />
</View>


                  <Text style={styles.label}>State {<Text style={{ 
color: isDark?"white":"red"}}>*</Text>} </Text>
                  <View style={styles.inputContainer}>
                    <CustomDropDownMenu
                      label="State"
                      data={states}
                      onSelect={handleStateSelect}
                      selectedItem={selectedState}
                      setSelectedItem={setSelectedState}
                    />
                  </View>

                  <Text style={styles.label}>City {<Text style={{
color: isDark?"white":"red" }}>*</Text>} </Text>
                  <View style={styles.inputContainer}>
                    <CustomDropDownMenu
                      label="City"
                      data={cities}
                      onSelect={handleCitySelect}
                      selectedItem={selectedCity}
                      setSelectedItem={setSelectedCity}
                      disabled={!selectedState}
                    />
                  </View>
           

                  <PhoneNumberModal
        visible={isModalVisiblephone}
        onClose={() => setModalVisiblePhone(false)}
        onPhoneUpdate={handlePhoneNumberUpdate}
      />

             
                  <View style={{ marginVertical: 20 }}>
  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
    {/* Display picked file name or brochureKey or fallback */}
    <Text style={{ color: isDark ? "white" : "black" }}>
      {file?.name
        ? file.name
        : postData.brochureKey
        ? postData.brochureKey
        : 'No File uploaded'}
    </Text>

    {/* Show delete button if there is a picked file or brochureKey */}
    {(file?.name || postData.brochureKey) && (
      <TouchableOpacity onPress={handleDeleteBrochure} style={{ marginLeft: 10 }}>
        <Ionicons name="close" size={24} color={isDark ? "white" : "black"} />
      </TouchableOpacity>
    )}
  </View>

  {/* Show upload button only if no file picked AND no brochureKey */}
  {!file?.name && !postData.brochureKey && (
    <TouchableOpacity
      style={styles.uploadButton}
      onPress={pickPdf}
    >
      <Text style={styles.uploadButtonText}>Upload company catalogue</Text>
    </TouchableOpacity>
  )}
</View>



             

     
<TouchableOpacity
    disabled={!hasChanges || isButtonDisabledupdate}
    style={[
      styles.btncontainer,
      (!hasChanges || isButtonDisabledupdate) && { opacity: 0.5 }
    ]}
    onPress={UserSubmit}
  >
    {isLoading ? (
      <ActivityIndicator size={20} color={isDark ? "white" : "#075cab"} />
    ) : (
      <Text style={styles.btn}>Update</Text>
    )}
  </TouchableOpacity>
</KeyboardAwareScrollView>
      

<Message3
                    visible={showModal}
                    onClose={() => setShowModal(false)}  // Close the modal from outside
                    onCancel={handleStay}  // Stay button action
                    onOk={handleLeave}  // Leave button action
                    title="Are you sure?"
                    message="Your updates will be lost if you leave this page. This action cannot be undone."
                    iconType="warning"  // You can change this to any appropriate icon type
                  />

                  <Message1
                    visible={messageModal.visible}
                    onClose={closeCustomMessage}
                    onOk={closeCustomMessage}
                    title={messageModal.title}
                    message={messageModal.message}
                    iconType={messageModal.iconType}
                  />

    </SafeAreaView>

  );
}

const getStyles = (isDark) =>StyleSheet.create({
  imageContainer: {
  width: 140,
  height: 140,
  borderRadius: 100, // Makes it circular
  alignSelf: 'center', // Centers horizontally in parent
  marginVertical: 0, // Adds some vertical spacing
  position: 'relative'
   
  },

  addProduct: {

    marginTop: 30,
    color: isDark?"white":"#075cab",
    fontSize: 14,


  },
  inputTitle: {
    marginBottom: 8, // ✅ Replace with proper spacing
  
    color: isDark?"#ddd":"black",
      fontSize: 15,
      fontWeight: '500',
  },

  inputTitle1: {
    fontSize: 15,
    fontWeight: '490',

    color: isDark?"white":"black",
    bottom: 5,
    marginHorizontal: 10,
  },

  inputText: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 5,
    backgroundColor: 'white',
    fontSize: 15,
    color: isDark ? 'white' : 'black',
    backgroundColor: isDark ? '#2c2c2e' : 'white', 
    textAlignVertical: 'top',
    flex: 1

  },
  closeButton: {
    position: 'absolute',
    top: 10,
    left: 300,
    // padding: 15,
    // marginBottom:15,
    // backgroundColor: '#E0E0E0',
    borderRadius: 50,
  },

 

  buttonTextDelete: {
    textAlign: 'center',
    padding: 10,
    color: 'red',
    fontSize: 15,
    fontWeight: '500',
  },
  image: {
    width: '100%',
  height: '100%',
  borderRadius: 75,
  resizeMode: 'cover',
  },
   initialsContainer: {
    backgroundColor: '#cccccc', // or any color you prefer
    justifyContent: 'center',
    alignItems: 'center',
  
  },
  initialsText: {
    fontSize: 40, // adjust as needed
    fontWeight: '500',
    color: '#ffffff', // text color
  },
  imageWrapper: {
  width: '100%',
  height: '100%',
  justifyContent: 'center',
  alignItems: 'center',
  position: 'relative',
},

cameraIconContainer: {
  position: 'absolute',
  bottom: 10,
  right: 10,
  backgroundColor: 'whitesmoke', // blue background
  borderRadius: 30,
  padding: 6,
},

  imageText: {
    color: '#7E7E7E',
  },
  pdfContainer: {
    marginBottom: 20,
  },
  backButton: {
    alignSelf: 'flex-start',
    padding: 10

  },
  pdfText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  pdfUri: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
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

  uploadButton: {

    backgroundColor: isDark ? 'black' : 'whitesmoke', 
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 10,
  },
  uploadbtn: {
    paddingVertical: 10,
    alignSelf: 'center'

  },

  uploadButtonTextservice: {
    color: '#075cab',
    fontWeight: '500',
    fontSize: 15,
  },
  uploadButtonText: {
    color: isDark?"white":"#075cab",


    fontSize: 15,
  },
  Uploadcontainer: {
    textAlign: 'center',
    alignItems: 'center',

  },

  inputbox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 8,
    backgroundColor: isDark ? '#2c2c2e' : 'white', 
    padding: 5,
    position: 'relative',
  },

  button: {
    borderRadius: 5,
    paddingVertical: 15,
    marginVertical: 20,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '500',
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
  modalItemText: {
    fontSize: 18,
  },

  // modalOverlay: {
  //   flex: 1,
  //   justifyContent: 'center',
  //   alignItems: 'center',
  //   backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent overlay
  // },
  // modalContainer: {
  //   width: '80%',
  //   backgroundColor: 'white',
  //   padding: 10,
  //   borderRadius: 10,
  //   alignItems: 'center',
  // },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#075cab',
  },

  timerText: {
    textAlign: 'center',
    fontSize: 16,
    color: 'red',
    marginTop: 10,
    marginBottom: 20,
  },
  addressfeild: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    alignItems: 'center',
    borderRadius: 15,
    paddingHorizontal: 15,
    borderColor: 'gray',
    borderWidth: 0.5,
    marginVertical: 20,
  },

  /////////////////////
  productContainer: {
    flexDirection: 'column',
    marginVertical: 5,
    borderColor: '#ccc',
    borderWidth: 1, // Border width for defining the container boundary
    padding: 15,  // Increased padding for spacing within the container
    borderRadius: 10,  // Rounded corners for a modern, soft look
    backgroundColor: 'white',  // Background color for the container
    elevation: 5,  // Android shadow effect (lifted container)
    shadowColor: '#000',  // Shadow color for iOS
    shadowOffset: { width: 0, height: 4 },  // Shadow offset to create a lift effect
    shadowOpacity: 0.15,  // Shadow opacity for a soft shadow effect
    shadowRadius: 10,  // Shadow blur radius for smooth spreading
  },

  serviceContainer: {
    flexDirection: 'column',
    marginVertical: 5,
    backgroundColor: 'whitesmoke',
    // borderColor: '#ccc',
    // borderWidth: 1, // Border width for defining the container boundary
    padding: 15,  // Padding for content inside the container
    borderRadius: 10,  // Rounded corners for a smoother look
    backgroundColor: 'whitesmoke',
    elevation: 5,  // Android-style elevation for a floating effect
    shadowColor: '#000',  // Shadow color for iOS devices
    shadowOffset: { width: 0, height: 4 },  // Shadow positioning
    shadowOpacity: 0.15,  // Light shadow opacity for subtlety
    shadowRadius: 10,  // Shadow blur to create soft edges
  },
  addButtonSmall: {
    backgroundColor: '#007BFF',
    borderRadius: 50,
    padding: 10,
  },
  inputContainer: {
    marginBottom: 20,

  },

  inputWithButton: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 8,
    backgroundColor: isDark ? '#2c2c2e' : 'white', 
    padding: 5,
    position: 'relative',
flex:1
  },
  inputemail1: {
    flex: 1, // Make the TextInput take the available space
    color: "black",
    flexDirection: 'row',
    backgroundColor: '#fff',
    alignItems: 'center',
    borderRadius: 10,
    paddingHorizontal: 10,
    // borderColor: 'gray',
    // borderWidth: 1,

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
  verifiedText: {
    color: isDark?"white":"white",
    fontSize: 14,
  },
  input: {
    flex: 1,
    padding: 10,

    backgroundColor:'white',
    borderRadius: 5,

  },
  label: {
    marginBottom: 8, // ✅ Replace with proper spacing
 
    color: isDark?"#ddd":"black",
    fontSize: 15,
    fontWeight: '500',
  },
  addButton: {
    borderRadius: 8,  // Slightly larger border radius for a smoother, more modern look
    paddingVertical: 12,  // Increased vertical padding for better touch area and visual balance
    paddingHorizontal: 20,  // More padding on the sides for a balanced button size
    backgroundColor: '#075cab',  // Primary color for the button (blue)
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 10,
    elevation: 5,  // Elevation for Android to give a raised, 3D effect
    shadowColor: '#000',  // iOS shadow color
    shadowOffset: { width: 0, height: 3 },  // iOS shadow offset for subtle downward shadow
    shadowOpacity: 0.1,  // iOS shadow opacity for a subtle shadow effect
    shadowRadius: 6,  // iOS shadow blur radius for smooth shadow spread
  },

  addButton1: {
    borderRadius: 8,  // Slightly larger border radius for a smoother, more modern look


    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',


  },

  addButtonText: {
    color: 'white',  // White text color for contrast with the blue button
    fontWeight: '600',  // Bold text for emphasis and readability
    fontSize: 16,  // Slightly larger text for better visibility
    marginLeft: 8,  // Add some space between the icon (if any) and the text
  },

  dropdownButton: {
    borderColor: 'gray', // Set border color to transparent
    borderWidth: 0.5, // Remove border width
    borderRadius: 5,
    padding: 10,
    backgroundColor: '#fff',

  },

  dropdown: {
    width: '90%',
    backgroundColor: '#ddd',
    borderRadius: 20,
    borderColor: '#075cab', // Set border color to transparent
    borderWidth: 0.5,   // Remove border width for dropdown
    paddingHorizontal: 10,
  },

  dropdownButtonText: {
    fontSize: 15,
    color: 'black',
    fontWeight: '350',
  },
  dropdownItem: {
    padding: 10,
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#000',
  },

  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 15,
    paddingHorizontal: 10,

  },
  removeButton: {
    // backgroundColor: '#f0f0f0',
    padding: 5,
    borderRadius: 5,
    // marginBottom: 10,
  },
  btncontainer: {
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
  btn: {
    color: isDark?"white":"#075cab",
    fontWeight: '600',
    fontSize: 16,


  },
phoneInputBox: {
  width: '60%',
  
},
  inputrow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
    justifyContent:'center'

  },
  countryCodeBox: {
  width: '20%',
  // marginRight: 10,

},

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)', // Semi-transparent overlay
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '95%',
    backgroundColor: '#fff',
    paddingVertical: 40,
    paddingHorizontal: 25,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5, // Adds elevation for Android
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#075cab',
    textAlign: 'center',
    marginBottom: 15,
  },
  inputPhoneNumber: {
    height: 45,
    borderColor: 'gray',
    borderWidth: 0.5,

    borderBottomRightRadius:10,
    borderBottomLeftRadius:10,
    paddingHorizontal: 10,
    fontSize: 16,
    color: 'black'
  },
  otpInputContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginVertical: 10,
  },
  inputotp: {
    width: 30,
    height: 40,
    borderBottomWidth: 1,
    borderColor: '#075cab',
    // borderRadius: 10,
    textAlign: 'center',
    color: 'black',
    fontSize: 18,
    padding: 10,
    // backgroundColor: '#f8f9fa',
  },
  buttonText1: {
    color: 'black',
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
  timerText: {
    color: '#FF0000',
    fontSize: 14,
    textAlign: 'center',
    marginVertical: 10,
  },


});

export default CompanyUserSignupScreen;