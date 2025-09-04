


import React, { useEffect, useState } from 'react';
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
} from 'react-native';
import MerticalIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { COLORS } from '../../../assets/Constants';

import axios from 'axios';
import Icon from 'react-native-vector-icons/MaterialIcons';  // Add this
import Icon1 from 'react-native-vector-icons/MaterialCommunityIcons';


import ImagePicker from 'react-native-image-crop-picker';
import ImageResizer from 'react-native-image-resizer';
import { useNavigation, useRoute } from '@react-navigation/native';

import { stateCityData } from '../../../assets/Constants';

import RNFS from 'react-native-fs';
import DateTimePicker from '@react-native-community/datetimepicker';
import { launchImageLibrary } from 'react-native-image-picker';

import CustomDropDownMenu from '../../../components/CustomDropdown';
import FastImage from 'react-native-fast-image';
import EmailOTPModal from '../../../components/EmailOtpModal';
import api from '../../../apiClient';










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

const AdminCreateUser = () => {
  const navigation = useNavigation();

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

  const [isEmailVerified, setIsEmailVerified] = useState(false);




const [isOtpSent, setIsOtpSent] = useState(false); // Track if OTP is sent
  // State verification
  const [firstNameVerify, setFirstNameVerify] = useState(false);
  const [lastNameVerify, setLastNameVerify] = useState(false);
  const [emailVerify, setEmailVerify] = useState(false);
  const [collageVerify, setCollageVerify] = useState(false);
  const [genderVerify, setGenderVerify] = useState(false);
  const [dobVerify, setDobVerify] = useState(false);
  const [otp, setOtp] = useState('');
  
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




  const [userType, setUserType] = useState(''); // 'normal' or 'company'
  const [selectedProfile, setSelectedProfile] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [fullPhoneNumber, setFullPhoneNumber] = useState('');
  // Profiles for company users
  const companyProfiles = ProfileSelect
  ? Object.keys(ProfileSelect).filter(profile =>
      profile.includes("Company") ||
      profile.includes("Dealer") ||
      profile.includes("Provider") ||
      profile.includes("Regulatory") ||
      profile.includes("Investor") ||
      profile.includes("Advocate") ||
      profile.includes("Academic Institution") ||
      profile.includes("Healthcare IT Developer")
    )
  : [];

const normalProfiles = ProfileSelect
  ? Object.keys(ProfileSelect).filter(profile =>
      !companyProfiles.includes(profile)
    )
  : [];

  
  
const handleProfile = (item) => {
  if (selectedProfile !== item) {
    setSelectedProfile(item);
    setSelectedCategory(''); // Reset category when profile changes

    handleInputChange('select_your_profile', item);
    handleInputChange('category', ''); // Clear category in form data
  }
};

const handleCategory = (item) => {
  if (selectedCategory !== item) {
    setSelectedCategory(item);

    handleInputChange('category', item);
  }
};
  
  // Show all profiles for both user types, or only relevant ones depending on selection
  // const profiles = userType === 'company' ? companyProfiles.concat("Others") : normalProfiles
  const profiles = userType === 'Business' ? companyProfiles.concat("Others") : userType === 'Individual' ? normalProfiles : [];
  
  const categories = selectedProfile ? ProfileSelect[selectedProfile] : [];
  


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


  const [imageUri, setImageUri] = useState(null);
  const [fileUri, setFileUri] = useState(null);
  const [fileType, setFileType] = useState('');
  const [fileKey, setFileKey] = useState(null);










const handleImageSelection = () => {
  Alert.alert(
    "Select Image",
    "Choose an option",
    [
      { text: imageUri ? "Remove Image" : "Gallery", onPress: imageUri ? handleDeleteImage : openGallery },
      { text: "Cancel", style: "cancel" }
    ]
  );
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
      ToastAndroid.show("Image deleted successfully.", ToastAndroid.SHORT);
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


  
  const openGallery = () => {
    launchImageLibrary({ mediaType: 'photo' }, async (response) => {
      if (response.didCancel) {
        // User cancelled image picker
       
        return;
      } else if (response.errorCode) {
        // Handle error
   
        return;
      } else {
        const uri = response.assets[0].uri;
  
        try {
          // Log the original file size
          const originalFileStat = await RNFS.stat(uri);
          const originalFileSize = originalFileStat.size;
        
  
          // Crop the image using react-native-image-crop-picker
          const croppedImage = await ImagePicker.openCropper({
            path: uri,            // The image URI selected
            width: 300,           // Max width for cropping
            height: 300,          // Max height for cropping
            cropperCircleOverlay: true,  // Optional: Crop in a circle like WhatsApp DP
            cropperToolbarTitle: 'Adjust Image', // Optional: Customize toolbar title
          });
  
          // Log the cropped image URI
       
  
          // Compress the cropped image to 800x800px with 80% quality
          const compressedImage = await ImageResizer.createResizedImage(
            croppedImage.path,           // Cropped Image URI
            800,                          // Max width
            800,                          // Max height
            'JPEG',                       // Output format
            80,                           // Quality (0-100)
            0,                            // Rotation
          );
  
          
  
          // Check file size after compression
          const fileStat = await RNFS.stat(compressedImage.uri);
          const fileSize = fileStat.size;
    
  
          // Check if file size exceeds the limit
          if (fileSize > FILE_SIZE_LIMIT_KB * 1024) {
            ToastAndroid.show("File size shouldn't exceed 5MB", ToastAndroid.SHORT);
            return;
          }
  
          // Update state with the cropped and compressed image
          setImageUri(compressedImage.uri);
          setFileUri(compressedImage.uri);
          setFileType('image/jpeg'); // Set file type explicitly
         
        
  
        } catch (err) {
    
          ToastAndroid.show('Error processing image. Please try again.', ToastAndroid.SHORT);
        }
      }
    });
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
            setIsEmailVerified(true);
            setPostData(prevState => ({
                ...prevState,
                is_email_verified: true, // Change to true after successful verification
            }));
            setModalVisibleemail(false); // Hide the modal on successful verification
        } else {
           
            ToastAndroid.show(response.data.errorMessage || 'Invalid OTP.', ToastAndroid.SHORT);
        }
    } catch (error) {
        ToastAndroid.show('Error verifying OTP.', ToastAndroid.SHORT);
    } finally {
        setLoading(false);
    }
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
          {command: 'sendUpdateEmailOtp', email }
      );
  
      if (checkEmailResponse.data.statusCode === 500 && checkEmailResponse.data.status === 'error') {

          ToastAndroid.show(checkEmailResponse.data.errorMessage, ToastAndroid.SHORT);
          setLoading(false);
          return; // Skip OTP sending if email exists
      }

      // Step 2: Send OTP if the email doesn't exist
      const response = await api.post(
          '/sendUpdateEmailOtp',
          { command: 'sendUpdateEmailOtp', email,mode:"signup" }
      );

      if (response.data.statusCode === 200) {
      
          if (response.data.status === 'success') {
        
              setEmailVerify(true);
              setModalVisibleemail(true);
              ToastAndroid.show(response.data.successMessage, ToastAndroid.SHORT);
          } else {
  ToastAndroid.show(response.data.errorMessage, ToastAndroid.SHORT);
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




  
  const fullPhoneNumber1 = '+91' + fullPhoneNumber;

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
      
      ToastAndroid.show("File uploaded successfully.",ToastAndroid.SHORT)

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




  async function uriToBlob(uri) {
    const response = await fetch(uri);
    const blob = await response.blob();
    return blob;
  }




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
  


    const UserSubmit = async () => {
      // Validate each field and show specific toast message
      if (!firstNameVerify) {
          ToastAndroid.show("First name is required.", ToastAndroid.SHORT);
          return;
      }
      if (!emailVerify) {
          ToastAndroid.show("Email is required.", ToastAndroid.SHORT);
          return;
      }
      if (!gender) {
          ToastAndroid.show("Gender is required.", ToastAndroid.SHORT);
          return;
      }
      if (!dateOfBirth) {
          ToastAndroid.show("Date of birth is required.", ToastAndroid.SHORT);
          return;
      }
      if (!selectedState) {
          ToastAndroid.show("State is required.", ToastAndroid.SHORT);
          return;
      }
      if (!selectedCity) {
          ToastAndroid.show("City is required.", ToastAndroid.SHORT);
          return;
      }
  
      if (imageUri) {
          try {
              const fileStats = await RNFS.stat(fileUri);
              const fileSizeInKB = fileStats.size / 1024;  // Convert to KB
              if (fileSizeInKB > 5000) {  // Check if file size is greater than 5MB (5000KB)
                  ToastAndroid.show("File size shouldn't exceed 5MB.", ToastAndroid.SHORT);
                  return;
              }
          } catch (error) {
              ToastAndroid.show("Unable to check image size.", ToastAndroid.SHORT);
              return;
          }
      }

      
  
      try {
          const imageFileKey = imageUri ? await handleUploadImage(fileUri, fileType) : null;
  
          const response = await api.post(
              '/signUpUsers',
              {
                  command: "signUpUsers",
                  select_your_profile: selectedProfile,
                  category: selectedCategory,
                  first_name: firstName,
                  last_name: lastName,
                  user_email_id: email,
                  user_phone_number: fullPhoneNumber1,
                  city: selectedCity,
                  state: selectedState,
                  college: collage,
                  gender: gender,
                  fileKey: imageFileKey,
                  is_email_verified: postData.is_email_verified,
                  date_of_birth: dateOfBirth
  ? `${String(dateOfBirth.getDate()).padStart(2, '0')}/${String(dateOfBirth.getMonth() + 1).padStart(2, '0')}/${dateOfBirth.getFullYear()}`
  : '',
              }
          );
  
 
  
          if (response.data.status === 'success') {
              ToastAndroid.show("User registered successfully!", ToastAndroid.SHORT);
              
              // Navigate back after successful submission
              navigation.goBack();
          } else {
              ToastAndroid.show("User already exists.", ToastAndroid.SHORT);
          }
      } catch (err) {
    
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




const FILE_SIZE_LIMIT_MB = 5;  // 5MB limit for the file size
const FILE_SIZE_LIMIT_KB = FILE_SIZE_LIMIT_MB * 1024; // C
  return (
    <SafeAreaView style={{ backgroundColor: "whitesmoke", flex: 1 }}>

     {/* Back Button */}
     <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Icon name="arrow-back" size={24} color="#075cab" />
      </TouchableOpacity>
      <ScrollView contentContainerStyle={{ paddingBottom:"20%",padding:10,elevation:1,backgroundColor: "whitesmoke" }} showsVerticalScrollIndicator={false} onScrollBeginDrag={()=>Keyboard.dismiss()}  >

       

        {/* Image Container */}
        <TouchableOpacity onPress={handleImageSelection} style={styles.imageContainer}>
          <FastImage source={imageUri ? { uri: imageUri } : require('../../../images/homepage/dummy.png')} style={styles.image} />
          <TouchableOpacity style={styles.cameraIcon} onPress={handleImageSelection}>
         
          </TouchableOpacity>
        </TouchableOpacity>
        <Text style={styles.label}>First Name:{ <Text style={{ color: 'red' }}>*</Text>} </Text>
        <View style={styles.inputbox}>
          <MerticalIcon name='account-circle' size={20} color="gray"  />
          <TextInput
            style={styles.inputText}
            multiline
                 placeholderTextColor="gray"
                 value={firstName}
            onChangeText={(text) => handleFirstname(text)}
          />
          {firstName.length < 1 ? null : firstNameVerify ?
            <AntDesign name='checkcircle' color='green' size={20} /> :
            <AntDesign name='closecircleo' color='red' size={20} />}
        </View>
        {firstName.length < 1 ? null : !firstNameVerify &&
          <Text style={styles.errorText}>Name should be more than 3 characters</Text>}


          <Text style={styles.label}>Last Name:{ <Text style={{ color: 'red' }}>*</Text>} </Text>


        <View style={styles.inputbox}>
          <MerticalIcon name='account-circle' size={20}  color="gray" />
          <TextInput
            style={styles.inputText}
 multiline
         
            onChangeText={(text) => handleLastName(text)}
            value={lastName}
                   placeholderTextColor="gray"
          />
         {lastName.length > 0 && lastNameVerify && (
        <AntDesign name='checkcircle' color='green' size={20} />
      )}
        </View>
        {/* {lastName.length < 1 ? null : !lastNameVerify &&
          <Text style={styles.errorText}>Name should be more than 1 character</Text>} */}
          <View>
      {/* Your email input field */}
      <Text style={styles.label}>Email:{ <Text style={{ color: 'red' }}>*</Text>} </Text>

  <View style={styles.inputbox}>
      <MerticalIcon name='email' size={20}  color="gray" />
        <TextInput
          style={styles.inputText}

          onChangeText={handleEmail}
          editable={!postData.is_email_verified}
          placeholderTextColor="gray"
          value={email}
        />
        {email.length > 0 && (
          emailVerify ? (
            <AntDesign name="checkcircle" color="green" size={20} />
          ) : (
            <AntDesign name="closecircleo" color="red" size={20} />
          )
        )}
        <TouchableOpacity 
  style={[styles.button, isEmailVerified && { backgroundColor: 'gray' }]} 
  onPress={sendEmailOtp} 
  disabled={loading || isEmailVerified}  // Disable when verified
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

   
           <EmailOTPModal
        modalVisibleemail={modalVisibleemail}
        setModalVisibleemail={setModalVisibleemail}
        postData={postData}
        setPostData={setPostData}
     
        verifiedEmail={verifiedEmail}
        setVerifiedEmail={setVerifiedEmail}
      />

          <Text style={styles.label}>Phone Number:</Text>
       <View style={styles.inputbox}>
         <MerticalIcon name='phone' size={20} color="gray"  />     
               <TextInput
    style={styles.inputText}
    value={fullPhoneNumber}
    onChangeText={(text) => setFullPhoneNumber(text)} // Update the phone number state

    maxLength={13}
    placeholderTextColor="gray"
     keyboardType="numeric"
  />
        </View>





        <Text style={styles.label}>Gender:{ <Text style={{ color: 'red' }}>*</Text>} </Text>

        <View style={styles.inputContainer}>
        <CustomDropDownMenu
    
          data={['Male', 'Female', 'Other']}
          onSelect={handleGender}
           selectedItem={gender}
    setSelectedItem={setGender}
          
        />
        </View>


          <Text style={styles.label}>Date Of Birth:{ <Text style={{ color: 'red' }}>*</Text>} </Text>
      
   
          <TouchableOpacity
        onPress={() => setShowDatePicker(true)}
        style={styles.inputbox}
      >
        <Text style={{     paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 5,
    backgroundColor: 'white',
    fontSize: 15,
    color: 'black',
    textAlignVertical: 'top',
    flex: 1,
    marginLeft:-10 }}>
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
          <CustomDropDownMenu
     
            data={states}
           
                onSelect={handleState}
    style={styles.dropdown}
    selectedItem={selectedState}
    setSelectedItem={setSelectedState}
          />
        </View>



        <Text style={styles.label}>City:{ <Text style={{ color: 'red' }}>*</Text>} </Text>
        <View style={styles.inputContainer}>
          <CustomDropDownMenu
 
            data={cities}
            onSelect={handleCity}
            disabled={!selectedState}
                   placeholderTextColor="gray"

  

   
    selectedItem={selectedCity}
    setSelectedItem={setSelectedCity}
          />
  </View>


{/* Profile Selection */}
<Text style={[styles.label]}>Profile:</Text>
<View style={styles.inputContainer}>

<CustomDropDownMenu

  data={normalProfiles} // Only individual-related profiles
    onSelect={handleProfile}
  style={styles.dropdown}
  selectedItem={selectedProfile}
  setSelectedItem={setSelectedProfile}
/>

</View>

<Text style={[styles.label]}>Category:</Text>

<View style={styles.inputContainer}>
<CustomDropDownMenu

  data={categories}
    onSelect={handleCategory}
  disabled={!selectedProfile}
  style={styles.dropdown}
  selectedItem={selectedCategory}
  setSelectedItem={setSelectedCategory}
/>
</View>

 

        <Text style={styles.label}>College:</Text>
        <View style={styles.inputbox}>
          <MerticalIcon name='collage' size={20} color="gray"  />
          <TextInput
            style={styles.inputText}
            placeholder='Enter Your Organization / Institution'
            onChangeText={handleCollage}
            value={collage}
            placeholderTextColor="gray"
          />
          {collage.length < 1 ? null : collageVerify ?
                <AntDesign name='checkcircle' color='green' size={20} /> :
                <AntDesign name='closecircleo' color='red' size={20} />}
        </View>
        {collage.length < 1 ? null : !collageVerify &&
          <Text style={styles.errorText}>Please enter your college</Text>}


       
        
        <TouchableOpacity
          style={styles.buttonContainer}
          onPress={UserSubmit}
        >
          <Text style={styles.buttonText1}>Submit</Text>
        </TouchableOpacity>
       


      </ScrollView>
    </SafeAreaView>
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



inputContainer: {
  marginBottom: 20,  // controls space between fields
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
  button: {
    flex: 0.2, // Take up 20% of the space
    
   
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 15,
    marginVertical: 15,
    marginLeft:10
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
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
  label:{
    marginBottom: 8, // ✅ Replace with proper spacing
    color: 'black',
    fontSize: 15,
    fontWeight: '500',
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
  buttonText: {
    color: '#075cab',
    fontSize: 16,
    textAlign: 'center',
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
});

export default AdminCreateUser

