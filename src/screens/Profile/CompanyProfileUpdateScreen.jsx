
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,

  ToastAndroid,
  SafeAreaView,
  Modal, Image, Alert,

  ActivityIndicator
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/MaterialIcons'
import { ProfileSelect } from '../../assets/Constants';

import ImagePicker from 'react-native-image-crop-picker';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { Buffer } from 'buffer';

import { EventRegister } from "react-native-event-listeners";
import { useNavigation, useRoute } from '@react-navigation/native';


import { stateCityData } from '../../assets/Constants';



import CustomDropDownMenu from '../../components/CustomDropdown';
import RNFS from 'react-native-fs';
import DocumentPicker from 'react-native-document-picker';


import Message3 from '../../components/Message3';

import Message1 from '../../components/Message1';
import api from '../../apiClient';

import ImageResizer from 'react-native-image-resizer';
import { useTheme } from '../ThemeContext';
import PhoneNumberModal from '../../components/PhoneNumberModal';
import ImagePickerSheet from '../../components/ImagePickerSheet';

import { launchCamera } from 'react-native-image-picker';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getColorForInitial, getInitials } from '../../assets/DefaultNames';

import EmailOTPModal from '../../components/EmailOtpModal';
import { checkCameraPermission } from '../../components/Utils';




const CompanyUserSignupScreen = () => {

  const navigation = useNavigation();
  const route = useRoute();
  const { profile } = route.params;

  const { theme, refreshUserData } = useTheme(); // get current theme and toggle function

  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);
  //image 
  const [imageUri, setImageUri] = useState(null);


  const [fileUri, setFileUri] = useState(null);
  const [fileType, setFileType] = useState('');

  const [isStateChanged, setIsStateChanged] = useState(false);
  const [isCityChanged, setIsCityChanged] = useState(false);






  const [selectedState, setSelectedState] = useState(profile.company_located_state || '');
  const [selectedCity, setSelectedCity] = useState(profile.company_located_city || '');
  const [isModalVisiblephone, setModalVisiblePhone] = useState(false);


  const [loading, setLoading] = useState(false);

  const [modalVisibleemail, setModalVisibleemail] = useState(false); // Modal visibility for OTP verification


  const states = Object.keys(stateCityData).map((state) => state);

  const cities = selectedState && stateCityData[selectedState]
    ? stateCityData[selectedState]
    : [];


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











  const handleOtpEmail = async () => {
    const email = postData.company_email_id?.trim();

    if (!email) {
      ToastAndroid.show("Please enter email first", ToastAndroid.SHORT);
      return;
    }


    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!gmailRegex.test(email)) {
      ToastAndroid.show("Only Gmail addresses are allowed", ToastAndroid.SHORT);
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/sendUpdateEmailOtp', {
        command: "sendUpdateEmailOtp",
        email: postData.company_email_id,
        mode: "update"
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

    
    const hasAnyChanges = Object.keys(initialPostData).some((key) => {
      if (Array.isArray(initialPostData[key])) {
       
        return JSON.stringify(initialPostData[key]) !== JSON.stringify(postData[key]);
      }
      return initialPostData[key] !== postData[key];
    });

    setHasChanges(hasAnyChanges); // Set the state if there are changes
  }, [postData, profile]); // Add relevant dependencies





  const handleInputChange = (key, value) => {

    if (value === "") {
      setPostData(prevState => ({
        ...prevState,
        [key]: "",
      }));
      return;
    }

 
    if (value.startsWith(" ")) {
      ToastAndroid.show("Spaces are not allowed!", ToastAndroid.SHORT);
      return;
    }

   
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
    setHasChanges(false);
    setShowModal(false);


    setTimeout(() => {

      navigation.goBack();


    }, 0);
  };




  const handleStay = () => {
    setShowModal(false);
  };

  useEffect(() => {
    const preventTabSwitch = navigation.addListener('tabPress', (e) => {
      if (hasChanges) {
        e.preventDefault();
        setShowModal(true);
      }
    });

    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (!hasChanges) {
        return;
      }

      e.preventDefault();
      setShowModal(true);
    });

    return () => {
      preventTabSwitch();
      unsubscribe();
    };
  }, [navigation, hasChanges]);


  const onCamera = async () => {
    try {
      const granted = await checkCameraPermission();
      if (!granted) {
        // ToastAndroid.show('Please grant camera permission to use this feature', ToastAndroid.LONG);
        return;
      }

      openCamera();
      actionSheetRef.current?.hide();
    } catch (err) {
      console.log("Camera error:", err);
    }
  };




  const openCamera = async () => {
    try {
      const options = {
        mediaType: 'photo',
        cameraType: 'back',
        quality: 0.8,
        saveToPhotos: false,
      };

      const response = await new Promise((resolve, reject) => {
        launchCamera(options, (res) => {
          if (res.didCancel) return reject('User cancelled camera');
          if (res.errorCode) return reject(res.errorMessage || 'Camera error');
          resolve(res);
        });
      });

      const asset = response.assets?.[0];
      if (!asset?.uri) {
        ToastAndroid.show('Could not capture image', ToastAndroid.SHORT);
        return;
      }

      const croppedImage = await ImagePicker.openCropper({
        path: asset.uri,
        width: 1080,
        height: 1080,
        cropperCircleOverlay: true,
        cropperToolbarTitle: 'Adjust Image',
        cropperStatusBarColor: "#075cab"
      });

      const compressedImage = await ImageResizer.createResizedImage(
        croppedImage.path,
        1080,
        1080,
        'JPEG',
        100,
        0
      );

      const fileStat = await RNFS.stat(compressedImage.uri);
      if (fileStat.size > 5 * 1024 * 1024) {
        ToastAndroid.show("File size shouldn't exceed 5MB", ToastAndroid.SHORT);
        return;
      }

      setImageUri(compressedImage.uri);
      setFileUri(compressedImage.uri);
      setFileType('image/jpeg');
      setHasChanges(true);

    } catch (error) {
      if (error !== 'User cancelled camera') {
     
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
        cropperStatusBarColor: "#075cab",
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


    if (!imageUri) {


      return null;
    }

    try {
      // Get the actual file size using RNFS.stat
      const fileStat = await RNFS.stat(fileUri);
      const fileSize = fileStat.size;


      // Check if file size exceeds the 5MB limit
      if (fileSize > FILE_SIZE_LIMIT_KB * 1024) {

        ToastAndroid.show("File size exceeds 5MB limit.", ToastAndroid.SHORT);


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

      ToastAndroid.show("An error occurred during file upload.", ToastAndroid.SHORT);


      return null;
    } finally {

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








  const inputRefs = useRef([]);


  const validateFields = () => {
    let newErrors = {};

    if (!postData.company_name?.trim()) newErrors.company_name = true;
    if (!postData.business_registration_number?.trim()) newErrors.business_registration_number = true;
    if (!postData.company_email_id?.trim()) newErrors.company_email_id = true;
    if (isStateChanged && !isCityChanged) newErrors.city = true;

    if (!selectedProfile) newErrors.profile = true;
    if (!selectedCategory) newErrors.category = true;

    return Object.keys(newErrors).length === 0;
  };


  useEffect(() => {
    // Check if profile or category has changed from initial values
    if (selectedProfile !== (profile.select_your_profile || '') ||
      selectedCategory !== (profile.category || '')) {
      setHasChanges(true);
    }
  }, [selectedProfile, selectedCategory, profile.select_your_profile, profile.category]);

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
        const updatedProfile = {
          ...profile,              // original profile
          ...payload,              // updated fields overwrite originals
          userType: 'company',     // explicitly add userType
          select_your_profile: selectedProfile,
          category: selectedCategory
        };

        await AsyncStorage.setItem('CompanyUserData', JSON.stringify(updatedProfile));
        setHasChanges(false); // <-- Make sure it's here
        EventRegister.emit("profileUpdated");
        await refreshUserData(); // Refresh theme settings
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

    <SafeAreaView style={{
      backgroundColor: isDark ? "black" : "whitesmoke",
      flex: 1
    }}>
      <View style={{ backgroundColor: isDark ? "black" : "whitesmoke", elevation: 1 }}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} >
          <Icon name="arrow-back" size={24} color={isDark ? "white" : "#075cab"}
          />
        </TouchableOpacity>
      </View>


      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}

        contentContainerStyle={{ paddingBottom: 20 }}
        style={[{ padding: 10 }]}
        extraScrollHeight={270} // Adjust as needed
        enableOnAndroid={true} // Important for Android
        keyboardShouldPersistTaps="always"
      >

        <Text style={{ textAlign: 'center', fontSize: 18, fontWeight: "600", color: isDark ? "white" : "#075cab", marginVertical: 10 }}>Edit your profile</Text>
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
            ) : (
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
                style={[styles.inputText, { flex: 1 }, input.multiline]}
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
            color: isDark ? "#ddd" : "black", fontWeight: 500, fontSize: 15,
          }]}>
            Email ID{<Text style={{ color: isDark ? "white" : "red" }}>*</Text>}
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
              <Icon name="check-circle" size={18} color="green" style={{ margin: 10 }} />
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
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>

                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <Text style={styles.inputTitle}>Phone no {<Text style={{
          color: isDark ? "white" : "red"
        }}>*</Text>}</Text>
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

              onPress={() => {
                setModalVisiblePhone(true)
                setHasChanges(true)
              }} // Open modal when the icon is pressed
            >
              <Icon
                name="edit"
                size={20}
                color={isDark ? "#ddd" : "#075cab"}

              />
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.label}>Profile {<Text style={{
          color: isDark ? "white" : "red"
        }}>*</Text>}</Text>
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

        <Text style={styles.label}>Category{<Text style={{
          color: isDark ? "white" : "red"
        }}>*</Text>}</Text>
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
          color: isDark ? "white" : "red"
        }}>*</Text>} </Text>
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
          color: isDark ? "white" : "red"
        }}>*</Text>} </Text>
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

const getStyles = (isDark) => StyleSheet.create({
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
    color: isDark ? "white" : "#075cab",
    fontSize: 14,


  },
  inputTitle: {
    marginBottom: 8, // ✅ Replace with proper spacing

    color: isDark ? "#ddd" : "black",
    fontSize: 15,
    fontWeight: '500',
  },

  inputTitle1: {
    fontSize: 15,
    fontWeight: '490',

    color: isDark ? "white" : "black",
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


  backButton: {
    alignSelf: 'flex-start',
    padding: 10

  },




  uploadButton: {

    backgroundColor: isDark ? 'black' : 'whitesmoke',
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 10,
  },



  uploadButtonText: {
    color: isDark ? "white" : "#075cab",


    fontSize: 15,
  },


  inputbox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 8,
    backgroundColor: isDark ? '#2c2c2e' : 'white',
    padding: 5,
    position: 'relative',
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
    flex: 1
  },

  buttonemailmain: {
    backgroundColor: isDark ? "#2c2c2e" : "#075cab",
    paddingVertical: 13,
    paddingHorizontal: 15,
    borderRadius: 5,
    marginLeft: 10,
  },
  buttonTextemailtext: {
    color: isDark ? "white" : "white",
    fontSize: 14,
  },
  verifiedText: {
    color: isDark ? "white" : "white",
    fontSize: 14,
  },
  input: {
    flex: 1,
    padding: 10,

    backgroundColor: 'white',
    borderRadius: 5,

  },
  label: {
    marginBottom: 8, // ✅ Replace with proper spacing

    color: isDark ? "#ddd" : "black",
    fontSize: 15,
    fontWeight: '500',
  },




  dropdown: {
    width: '90%',
    backgroundColor: '#ddd',
    borderRadius: 20,
    borderColor: '#075cab', // Set border color to transparent
    borderWidth: 0.5,   // Remove border width for dropdown
    paddingHorizontal: 10,
  },




  btncontainer: {
    alignSelf: 'center', // Centers the button
    width: 90, // Adjusts the button width to be smaller
    paddingVertical: 5,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#075cab',
    borderColor: isDark ? "white" : "#075cab",
    borderWidth: 1,
    marginVertical: 20,
  },
  btn: {
    color: isDark ? "white" : "#075cab",
    fontWeight: '600',
    fontSize: 16,


  },




});

export default CompanyUserSignupScreen;