


import React, { useEffect, useState } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
  SafeAreaView,
  Modal, Image, Alert, Platform, Button,
  ToastAndroid,
  Keyboard
} from 'react-native';
import MerticalIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import Icon from 'react-native-vector-icons/MaterialIcons'
import AntDesign from 'react-native-vector-icons/AntDesign';
import CustomDropdown1 from '../../../components/CustomDropdown';
import Entypo from 'react-native-vector-icons/Entypo';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { CityType, COLORS, StateType, } from '../../../assets/Constants';
import axios from 'axios';
import { useNavigation, useRoute } from '@react-navigation/native';
;

import { stateCityData } from '../../../assets/Constants';

import RNFS from 'react-native-fs';




import DocumentPicker from 'react-native-document-picker';

import Message1 from '../../../components/Message1';
import FastImage from 'react-native-fast-image';
import ImagePicker from 'react-native-image-crop-picker';
import api from '../../../apiClient';
import EmailOTPModal from '../../../components/EmailOtpModal';



const ProfileSelect = {
  "Biomedical Engineering Company Manufacturer": [
    "Diagnostic Equipment",
    "Wearable Health Tech",
    "Prosthetics and Implants",
    "Medical Devices",
    "Biotechnology Products",
    "Pharmaceuticals",
    "Laboratory Equipment",
    "Imaging Technology"
  ],
  "Dealer/Distributor": [
    "Medical Devices",
    "Laboratory Supplies",
    "Pharmaceuticals",
    "Healthcare IT Solutions",
    "Surgical Instruments",
    "Medical Imaging Devices",
    "Diagnostic Equipment",
    "Implantable Devices",
    "Wearable Health Monitors"
  ],
  "Biomedical Engineering Company - Service Provider": [
    "Equipment Maintenance",
    "Calibration Services",
    "Medical Imaging Services",
    "Biomedical Waste Management",
    "Installation Services",
    "Clinical Engineering Support",
    "Training and Education Services",
    "Telemedicine Services"
  ],
  "Healthcare Provider - Biomedical": [
    "Hospital Biomedical Department",
    "Clinical Lab",
    "Diagnostic Center",
    "Rehabilitation Center",
    "Home Healthcare"
  ],
  "Academic Institution - Biomedical": [
    "Biomedical Engineering Programs",
    "Research Institutions",
    "Training Centers",
    "Internship and Training Provider",
    "Healthcare Education",
    "Continuing Medical Education"
  ],
  "Regulatory Body": [
    "Medical Device Regulations",
    "Biomedical Ethics and Compliance",
    "Biotechnology Regulations",
    "Pharmaceutical Regulations",
    "Clinical Trial Oversight",
    "Quality Assurance"
  ],
  "Investor/Venture Capitalist": [
    "Medical Devices",
    "Biotechnology",
    "Pharmaceuticals",
    "Healthcare Startups",
    "Research and Development Funding"
  ],
  "Patient Advocate": [
    "Patient Education",
    "Patient Rights",
    "Healthcare Access",
    "Chronic Disease Advocacy",
    "Disability Support"
  ],
  "Healthcare IT Developer": [
    "Electronic Health Records (EHR)",
    "Telemedicine Solutions",
    "Healthcare Apps",
    "AI in Healthcare",
    "Data Analytics in Healthcare"
  ],
  "Biomedical Engineering Student": [
    "Undergraduate Student",
    "Graduate Student",
    "PhD Candidate",
    "Research Intern",
    "Project Collaborator"
  ],
  "Biomedical Engineering Professor/Academic": [
    "Lecturer",
    "Thesis Advisor",
    "Department Head",
    "Laboratory Director"
  ],
  "Biomedical Engineer": [
    "Research & Development Engineer",
    "Clinical Engineer",
    "Product Design Engineer",
    "Quality Assurance Engineer",
    "Regulatory Affairs Specialist",
    "Biomedical Engineer Sales/Service"
  ],
  "Biomedical Researcher/Scientist": [
    "Academic Researcher",
    "Industry Researcher",
    "Clinical Trials",
    "Innovation and Prototyping",
    "Medical Device Innovation",
    "Biomedical Research",
    "Clinical Research",
    "Biotechnology Research",
    "Pharmaceutical Research"
  ],
  "Consultant": [
    "Business Development Consulting",
    "Healthcare IT Consulting",
    "Regulatory Consulting",
    "Product Development Consulting",
    "Market Research Consulting",
    "Clinical Engineering Consulting",
    "Quality Assurance Consulting",
    "Medical Device Consulting"
  ],
  "Medical Professional": [
    "Decision Maker",
    "Doctor - Anaesthetist",
    "Doctor - Cardiologist"
  ],
  "Others": [
    "Others"
  ]
};






const AdminCreateCompany = () => {


  const navigation = useNavigation();





  //image 
  const [imageUri, setimageUri] = useState(null);
  const [fileUri, setFileUri] = useState(null);
  const [fileType, setFileType] = useState('');
  

  const [imageFile, setImageFile] = useState(null);
  const [fileKey, setFileKey] = useState(null);
  const [loading, setLoading] = useState(false);
  //brochureKey 
  const [docUri, setdocUri] = useState(null)
  const [pdfUri, setPdfUri] = useState(null);
  const [pdfFileType, setPdfFileType] = useState('');
  const [brochureKey, setBrochureKey] = useState(null);
  const [productImages, setProductImages] = useState({});  // To store product images
  const [serviceImages, setServiceImages] = useState({});    // To store service images
  const [isOtpSent, setIsOtpSent] = useState(false); // Track if OTP is sent
  const [modalVisibleemail, setModalVisibleemail] = useState(false);
  const [otp1, setOtp1] = useState('');
  const [otpResendAllowed, setOtpResendAllowed] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);

  const [isOtpVerified, setIsOtpVerified] = useState(false);

  const [modalVisible, setModalVisible] = useState(null); // null | 'city' | 'state' | 'country'
  // State variables
  const [companyName, setCompanyName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [address, setAddress] = useState('');
  const [companyDescription, setCompanyDescription] = useState('');


  const [productname, setProductName] = useState('');
  const [productDescription, setproductDescription] = useState('');
  const [productPrice, setproductPrice] = useState('');
  const [productSpecifications, setproductSpecifications] = useState('');

  const [fullPhoneNumber, setFullPhoneNumber] = useState('');
  const [serviceName, setServiceName] = useState('');
  const [serviceDescription, setServiceDescription] = useState('');
  const [servicePrice, setServicePrice] = useState('');
  // Validation states
  const [companyNameVerify, setCompanyNameVerify] = useState(false);
  const [registrationNumberVerify, setRegistrationNumberVerify] = useState(false);
  const [emailVerify, setEmailVerify] = useState(false);
  const [cityVerify, setCityVerify] = useState(false);
  const [stateVerify, setStateVerify] = useState(false);
  const [websiteVerify, setWebsiteVerify] = useState(false);
  const [addressVerify, setAddressVerify] = useState(false);
  const [companyDescriptionVerify, setCompanyDescriptionVerify] = useState(false);


  const [serviceNameVerify, setServiceNameVerify] = useState(false);
  const [serviceDescriptionVerify, setServiceDescriptionVerify] = useState(false);
  const [servicePriceVerify, setServicePriceVerify] = useState(false);
  const [intervalId, setIntervalId] = useState(null); // To clear the timer if needed
  // Custom Alert states

  const [alertType, setAlertType] = useState('info');



  //show product and service 

  const [showProducts, setShowProducts] = useState(false);
  const [showServices, setShowServices] = useState(false);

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
   
      is_email_verified: false
    }));
  
    if (value.startsWith(" ")) {
      ToastAndroid.show("Spaces are not allowed.", ToastAndroid.SHORT);
    }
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

  const convertToBase64 = async (filePath) => {
    try {
      const fileData = await RNFS.readFile(filePath, 'base64');
      return fileData;
    } catch (error) {
      // console.error("Failed to convert file to base64", error);
      throw new Error("File conversion error");
    }
  };




 



  const handleImageSelection = () => {
    if (imageUri) {
      // Image already selected, show "Remove Image" option
      Alert.alert(
        "Manage Image",
        "Choose an option",
        [
          { text: "Remove Image", onPress: removeImage },
          { text: "Cancel", style: "cancel" },
        ]
      );
    } else {
      // No image selected, show "Gallery" option
      Alert.alert(
        "Select Image",
        "Choose an option",
        [
          { text: "Gallery", onPress: openGallery },
          { text: "Cancel", style: "cancel" },
        ]
      );
    }
  };

  const handleDeleteImageFromS3 = async () => {
    try {
      // Delete the image file from S3 using the file key (use fileUri or similar as the key)
      const response = await deleteFileFromS3(fileUri);
      if (response) {
        ToastAndroid.show("Image deleted successfully", ToastAndroid.SHORT);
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
  


  const verifyOtp = async () => {
    if (!otp1 || !email) {
        ToastAndroid.show('Email and otp are required.', ToastAndroid.SHORT);

        return;
    }

    try {
        setLoading(true);
        const response = await api.post(
            '/verifyEmailOtp',
            {
                command: 'verifyEmailOtp',
                email: email,
    otp: otp1
            }
        );

        if (response.status === 200 && response.data.status === 'success') {
            ToastAndroid.show('Email verified successfully!', ToastAndroid.SHORT);
            setEmailVerify(true);
            setIsOtpSent(false);
            setPostData(prevState => ({
                ...prevState,
                is_email_verified: true, // Change to true after successful verification
            }));
            setModalVisibleemail(false); // Hide the modal on successful verification
        } else {

            ToastAndroid.show(response.data.errorMessage || 'Invalid OTP.', ToastAndroid.SHORT);
        }
    } catch (error) {
        ToastAndroid.show('Error verifying otp.', ToastAndroid.SHORT);
    } finally {
        setLoading(false);
    }
};


const startOtpTimer = () => {
  setOtpTimer(30); // Reset timer to 30 seconds
  const interval = setInterval(() => {
    setOtpTimer(prev => {
      if (prev === 1) {
        clearInterval(interval);
        setIsOtpSent(false); // Enable resend OTP button
        return 0;
      }
      return prev - 1;
    });
  }, 1000);
  setIntervalId(interval);
};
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
          {command: 'sendUpdateEmailOtp', email,mode:'signup' }
      );
   
      if (checkEmailResponse.data.statusCode === 500 && checkEmailResponse.data.status === 'error') {

          ToastAndroid.show(checkEmailResponse.data.errorMessage, ToastAndroid.SHORT);
          setLoading(false);
          return; // Skip OTP sending if email exists
      }

      // Step 2: Send OTP if the email doesn't exist
      const response = await api.post(
          '/sendUpdateEmailOtp',
          { command: 'sendUpdateEmailOtp', email,mode: "signup" }
      );

      if (response.data.statusCode === 200) {
    
          if (response.data.status === 'success') {
   
              startOtpTimer();
              setEmailVerify(true);
              setModalVisibleemail(true);
              ToastAndroid.show(response.data.successMessage, ToastAndroid.SHORT);
          } else {
              ToastAndroid.show(response.data.successMessage || 'Failed to send OTP.', ToastAndroid.SHORT);
          }
      } else {
          ToastAndroid.show('Failed to send OTP.', ToastAndroid.SHORT);
      }
  } catch (error) {
      ToastAndroid.show('Error sending OTP.', ToastAndroid.SHORT);
  } finally {
      setLoading(false);
  }
};



  

  const openGallery = () => {
    ImagePicker.openPicker({
      cropping: true, // Enable cropping
      cropperCircleOverlay: true, // Optional: Crop in a circle
      width: 300, // Set desired width for cropping
      height: 300, // Set desired height for cropping
      cropperToolbarTitle: 'Adjust Image', // Customize toolbar title
    })
      .then(image => {
        // Check if user cancelled the cropping
        if (image.cancelled) {

          return;
        }

        const uri = image.path;
        setimageUri(uri); // Set the image URI after cropping
        setFileUri(uri); // Set the file URI for further use
        setFileType(image.mime); // Set the MIME type of the image


      })
      .catch(error => {
        // Handle error or cancellation
        if (error.message && error.message.includes('User cancelled')) {

        } else {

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
        
ToastAndroid.show("File uploaded successfully", ToastAndroid.SHORT)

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





const [selectedProfile, setSelectedProfile] = useState('');
const [selectedCategory, setSelectedCategory] = useState('');

// Profiles for company users
const normalProfiles = Object.keys(ProfileSelect).filter(profile =>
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

const handleProfile = (item) => {
  if (selectedProfile !== item) {
    setSelectedProfile(item);
    setSelectedCategory(''); // Reset category when profile changes

    handleInputChange('select_your_profile', item);
    handleInputChange('category', ''); // Clear category in form data
  }
};

const handleState = (item) => {
  if (selectedState !== item) {
    setSelectedState(item);
    setSelectedCity(''); // Reset category when profile changes

    handleInputChange('state', item);
    handleInputChange('city', ''); // Also clear the category in postData
  }
};

const handleCity = (item) => {

  setSelectedCity(item);
  handleInputChange('city', item);
};

const handleCategory = (item) => {
  if (selectedCategory !== item) {
    setSelectedCategory(item);

    handleInputChange('category', item);
  }
};


  const uploadFile = async (base64, type) => {
    try {
      const response = await api.post('/uploadFile', {
        command: 'uploadFile',
        headers: { 'Content-Type': type },
        fileBuffer: base64,
      });
      if (response.data.statusCode === 200) {
        const body = JSON.parse(response.data.body);
        return body.brochureKey || body.fileKey; // Return the key based on what you upload
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
    
      ToastAndroid.show("File upload failed.", ToastAndroid.SHORT)

      throw error;
    }
  };
  const handleFileUpload = async (index, type, setKey) => {
    try {
      const result = await DocumentPicker.pick({
        type: type === 'image' ? [DocumentPicker.types.images] : [DocumentPicker.types.pdf],
      });

      if (result && result.length > 0) {
        const file = result[0];
        const base64 = await convertToBase64(file.uri);

        // Restrict file size to 4MB
        const fileSizeInBytes = file.size;
        const maxFileSize = 4 * 1024 * 1024; // 4MB

        if (fileSizeInBytes > maxFileSize) {

          ToastAndroid.show("File size shouldn't exceed 4 MB!", ToastAndroid.SHORT);
          return;
        }

        // Proceed to upload the file
        const uploadedKey = await uploadFile(base64, file.type);
        setKey(uploadedKey);

        if (type === 'image') setImageFile(file);

        // Show success toast message or alert based on platform
        if (Platform.OS === 'android') {
          ToastAndroid.show("File uploaded successfully!", ToastAndroid.SHORT);
        } else {
          Alert.alert("Success", "File uploaded successfully!");
        }
      }
    } catch (error) {
      // console.error("Upload failed:", error);
      // Handle errors here (e.g., show an alert or log it)
    }
  };
  const handleProductImageDelete = async (index, key) => {
    // Call deleteFileFromS3 to delete the image from AWS S3
    const isDeleted = await deleteFileFromS3(key);  // Assuming key is the S3 key for the image

    if (isDeleted) {
      // If successfully deleted, clear the image from the state
      handleProductChange(index, 'product_image', '');

    } else {
     
      ToastAndroid.show("Failed to delete image from S3.", ToastAndroid.SHORT);

    }
  };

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

  
  const UserSubmit = async () => {
    if (!validation()) return;

    try {
      const imageFileKey = imageUri ? await handleUploadImage(fileUri, fileType) : null;
  
      const fullPhoneNumber1= '+91' + fullPhoneNumber;

  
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
        is_email_verified: postData.is_email_verified,
        company_contact_number: fullPhoneNumber1,
        company_email_id: email,
        Website: website,
        company_description: companyDescription,
     
      };



      const response = await api.post('/companySignUp', payload);
     


      if (response.data.status === 'success') {
        const userType = response.data.company_details.user_type;
 
        if (userType === 'company') {
          const res = await api.post('/getCompanyDetails', {
            command: "getCompanyDetails",
            company_id: response.data.company_details.user_id,
          });

          if (res.data.status === "success" && res.data.status_message.admin_approval === "Approved") {
        
            navigation.goBack()
            ToastAndroid.show("Company created successfully",ToastAndroid.LONG)
          }
        }
      } else {

ToastAndroid.show(response.data.errorMessage, ToastAndroid.SHORT)

      }
    } catch (err) {
   
ToastAndroid.show("No internet connection", ToastAndroid.SHORT)

    }
  };

  return (
    <SafeAreaView style={{ backgroundColor: "whitesmoke", flex: 1 }}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Icon name="arrow-back" size={24} color="#075cab" />
      </TouchableOpacity>

      <ScrollView contentContainerStyle={{ paddingTop: 50, padding: 10 }} showsVerticalScrollIndicator={false} onScrollBeginDrag={()=>Keyboard.dismiss()} >

        <TouchableOpacity onPress={handleImageSelection} style={styles.imageContainer}>
          {imageUri ? (
            <FastImage source={{ uri: imageUri }} style={styles.image} 
               resizeMode={FastImage.resizeMode.cover} />
          ) : (<Image source={require('../../../images/homepage/buliding.jpg')} style={styles.image} />
          )}
        </TouchableOpacity>



    


        <Text style={styles.heading} >Company Name: { <Text style={{ color: 'red' }}>*</Text>}</Text>
        <View style={styles.inputbox}>
          <MerticalIcon name='account-circle' size={20} color="gray" />

          <TextInput
            style={styles.inputText}
            value={companyName} // Ensure it updates correctly
            
            onChangeText={(text) => handlecompanyname(text)}
            placeholderTextColor="gray"
          />
       
        </View>

        {companyName.length < 3 ? null : !companyNameVerify &&
          <Text style={{ marginLeft: 20, color: 'red' }}>Name should be more than 4 characters</Text>}

        {/* CIN / Registration Number */}
        <Text style={styles.heading} > Business Registration Number / CIN: { <Text style={{ color: 'red' }}>*</Text>}</Text>
        <View style={styles.inputbox}>
          <MerticalIcon name='format-list-numbered' size={20} color="gray" />
          <TextInput
            style={styles.inputText}

            placeholderTextColor="gray"
            
            value={registrationNumber} // Ensure it updates correctly
            
            onChangeText={(text) => handleRegistrationNumber(text)}
          />
         
        </View>
        {registrationNumber.length < 1 ? null : !registrationNumberVerify &&
          <Text style={{ marginLeft: 20, color: 'red' }}>CIN should be more than 1 character</Text>}

  
        <Text style={styles.heading} >Email: { <Text style={{ color: 'red' }}>*</Text>}</Text>


        <View
    style={[
      styles.inputbox,
      postData.is_email_verified ? { width: '100%' } : { flex: 0.8 } 
    ]}
  >
          <MerticalIcon name='email-outline' size={20} color="gray" />
          <TextInput
            style={styles.inputText}
            placeholderTextColor="gray"
            editable={!postData.is_email_verified}
            onChangeText={handleEmail}
       
 
          value={email}
          />
     {!postData.is_email_verified && (
    <TouchableOpacity style={styles.button1} onPress={sendEmailOtp} disabled={loading}>
      <Text style={styles.buttonText3}>{loading ? 'Sending OTP...' : 'Verify'}</Text>
    </TouchableOpacity>
  )}
     
        </View>
            
      

        {email.length < 1 ? null : !emailVerify &&
          <Text style={{ marginLeft: 20, color: 'red' }}>Invalid email address</Text>}



  
               

          <Text style={styles.heading} >Phone no: { <Text style={{ color: 'red' }}>*</Text>}</Text>      
 <View style={styles.inputbox}>
  <Entypo name="phone" size={20} color="gray" />
   <TextInput
    style={styles.inputText}
    value={fullPhoneNumber}
    onChangeText={(text) => setFullPhoneNumber(text)} 

    maxLength={13}
    placeholderTextColor="gray"
     keyboardType="numeric"
  />
</View>








      {/* Profile Selection */}
<Text style={[styles.heading]}>Profile:</Text>
     <View style={styles.inputContainer}>
  <CustomDropdown1
    label="Profile"
    data={normalProfiles}
    onSelect={handleProfile}
    style={styles.dropdown}
    selectedItem={selectedProfile}
    setSelectedItem={setSelectedProfile}
  />
</View>

{/* Category Selection */}
<Text style={[styles.heading]}>Category:</Text>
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
       
          <Text style={[styles.heading]}  >State: { <Text style={{ color: 'red' }}>*</Text>}</Text>
          <View style={styles.inputContainer}>
         <CustomDropdown1
            label="State"
            data={states}
           
                onSelect={handleState}
    style={styles.dropdown}
    selectedItem={selectedState}
    setSelectedItem={setSelectedState}
          />
          </View>



          <Text style={[styles.heading]}  >City: { <Text style={{ color: 'red' }}>*</Text>}</Text>

          <View style={styles.inputContainer}>
               <CustomDropdown1
            label="City"
            data={cities}
            onSelect={handleCity}
            disabled={!selectedState}
                   placeholderTextColor="gray"

  

   
    selectedItem={selectedCity}
    setSelectedItem={setSelectedCity}
          />
        </View>





        <Text style={styles.heading}  >Website:</Text>
        <View style={styles.inputbox}>
          <Entypo name='link' size={20} color="gray" />
          <TextInput
            style={styles.inputText}
            value={website}
            onChangeText={(text) => handleWebsite(text)}
            placeholderTextColor="gray"
   
          />
          {website.length < 1 ? null : websiteVerify ?
            <AntDesign name='checkcircle' color='green' size={20} /> :
            <AntDesign name='closecircleo' color='red' size={20} />}
        </View>
        {website.length < 1 ? null : !websiteVerify &&
          <Text style={{ marginLeft: 20, color: 'red' }}>Invalid URL</Text>}

        {/* Address */}
        <Text style={styles.heading}  >Address:</Text>
        <View style={[styles.inputbox]}>
          <Icon name='location-on' size={20} color="gray" />
          <TextInput
            style={[styles.inputText]}

      value={address}
            onChangeText={(text) => handleaddress(text)}
            placeholderTextColor="gray"
            multiline
          />
          {address.length < 1 ? null : addressVerify ?
            <AntDesign name='checkcircle' color='green' size={20} /> :
            <AntDesign name='closecircleo' color='red' size={20} />}
        </View>
        {address.length < 1 ? null : !addressVerify &&
          <Text style={{ marginLeft: 20, color: 'red' }}>Enter a valid address </Text>}
        {/*Company_catalogue */}

        {/*company_description */}
        <Text style={styles.heading} >Description:</Text>
        <View style={[styles.inputbox]}>
          <Icon name='description' size={20} color="gray" />
          <TextInput
            style={[styles.inputText]}

            placeholderTextColor="gray"
       
            value={companyDescription}
            onChangeText={(text) => handlecompanydescription(text)}
            multiline
          />
          {companyDescription.length < 1 ? null : companyDescriptionVerify ?
            <AntDesign name='checkcircle' color='green' size={20} /> :
            <AntDesign name='closecircleo' color='red' size={20} />}
        </View>
        {companyDescription.length < 1 ? null : !companyDescriptionVerify &&
          <Text style={{ marginLeft: 20, color: 'red' }}>Enter Company Description </Text>}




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
              Upload Business Catalogue
            </Text>
          </TouchableOpacity>
        )}











  <TouchableOpacity 
  style={[styles.buttoncontainer5, { top: 10, bottom: 20 }]} 
  onPress={UserSubmit}
>
  <Text style={styles.btnCatelogue}>Submit</Text>
</TouchableOpacity>




    

      </ScrollView>

    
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

      <EmailOTPModal
        modalVisibleemail={modalVisibleemail}
        setModalVisibleemail={setModalVisibleemail}
        postData={postData}
        setPostData={setPostData}
    
        verifiedEmail={verifiedEmail}
        setVerifiedEmail={setVerifiedEmail}
      />

    </SafeAreaView>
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
    flex: 0.2, // Take up 20% of the space
    
   
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 15,
    marginVertical: 15,
    marginLeft:10
  },
  buttonText3: {
    color: '#075cab',
    fontSize: 16,
    textAlign: 'center',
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
export default AdminCreateCompany

