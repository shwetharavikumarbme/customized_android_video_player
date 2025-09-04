

import React, { useState, useEffect, useContext, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Alert, ToastAndroid, ActivityIndicator, Keyboard } from 'react-native';

import ReactNativeBlobUtil from 'react-native-blob-util';
import { useNavigation } from '@react-navigation/native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import DocumentPicker from 'react-native-document-picker';

import Icon from 'react-native-vector-icons/MaterialIcons';
import { CITIES, DomainStrengthType, ExperienceType, industryType, industryTypeAndExpertise, SalaryType } from '../../assets/Constants';
import { Buffer } from 'buffer';
import Message1 from '../../components/Message1';
import Message3 from '../../components/Message3';

import { EventRegister } from "react-native-event-listeners";
import api from '../../apiClient';
import { UserContext } from '../../UserContext';
import { useTheme } from '../ThemeContext';
import CustomIndustry from '../../components/CustomIndustry';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import CustomDropdown from '../../components/CustomDropdown';


const UserJobProfileCreateScreen = () => {
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(false);
  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';
  // console.log("isDark",isDark)
  const styles = useMemo(() => getStyles(isDark), [isDark]);
const {userId}=useContext(UserContext)
  const [pdfUri, setPdfUri] = useState(null);
  const [pdfFileType, setPdfFileType] = useState('');
  const [brochureKey, setBrochureKey] = useState(null);


  const [postData, setPostData] = useState({
    expert_in: [],
    industry_type:'',
    domain_strength: "",
    work_experience: "",
    preferred_cities: "",
    expected_salary: "",
    languages: "",
    resume_key: "",
    education_qualifications:""
  });



  
  const [expertiseOptions, setExpertiseOptions] = useState([]);

  const handleIndustrySelect = (industry) => {
    handleInputChange('industry_type', industry);
    
    // Update expertise options based on selected industry
    const newExpertiseOptions = industryTypeAndExpertise[industry] || [];
    setExpertiseOptions(newExpertiseOptions);
    
    // Reset expertise selection when industry changes
    handleInputChange('expert_in', []);
  };

  const deleteSelectedPdf = () => {
    setPdfFileType(null);
    setPdfUri(null);
    setBrochureKey(null);
  };
  
    
const handleInputChange = (key, value) => {
  // Handle expert_in separately since it's an array
  if (key === 'expert_in') {
    setPostData(prev => ({
      ...prev,
      [key]: Array.isArray(value) ? value : []
    }));
    return;
  }

  // Handle cases where value might be undefined or null
  if (value === undefined || value === null) {
    setPostData(prev => ({
      ...prev,
      [key]: ''
    }));
    return;
  }

  // Convert non-string values to string
  const stringValue = typeof value === 'string' ? value : String(value);

  // Check for leading spaces
  if (stringValue.startsWith(" ")) {
    ToastAndroid.show("Spaces are not allowed!", ToastAndroid.SHORT);
    return;
  }

  // Trim leading spaces but allow spaces within the text
  const trimmedValue = stringValue.trimStart();

  // If input was only spaces, show a toast and return
  if (stringValue.length > 0 && trimmedValue === "") {
    ToastAndroid.show("Spaces are not allowed!", ToastAndroid.SHORT);
    return;
  }

  setPostData(prev => ({
    ...prev,
    [key]: trimmedValue
  }));
};




const handleDomainStrength = (selectedLabel) => {
  // Find the corresponding item in SalaryType
  const selectedItem = DomainStrengthType.find(item => item.label === selectedLabel);
  if (selectedItem) {
    handleInputChange('domain_strength', selectedItem.label);
  }
};

const handleExperience= (selectedLabel) => {

  const selectedItem = ExperienceType.find(item => item.label === selectedLabel);
  if (selectedItem) {
    handleInputChange('work_experience', selectedItem.label);
  }
};
const handleSalary=(selectedLabel) => {

  const selectedItem = SalaryType.find(item => item.label === selectedLabel);
  if (selectedItem) {
    handleInputChange('expected_salary', selectedItem.label);
  }
};

const DomainStrengthOptions=DomainStrengthType.map(item => item.label);

const SalaryOptions=SalaryType.map(item => item.label);


const ExperienceOptions=ExperienceType.map(item => item.label);






  const [hasChanges, setHasChanges] = useState(false);  // Track if there are changes
  const [showModal1, setShowModal1] = useState(false);

  useEffect(() => {
    const titleChanged = postData.expert_in.length > 0; // Check if array has items instead of trim
    const bodyChangedDomain = postData.domain_strength.trim() !== '';
    const bodyChangedPreffed = postData.preferred_cities.trim() !== '';
    const bodyChangedsalary = postData.expected_salary.trim() !== '';
    const bodyChangedlanguage = postData.languages.trim() !== '';
    const bodyChangedresume = postData.resume_key.trim() !== '';
    const bodyChangedQulatfcation = postData.education_qualifications.trim() !== '';
    
    setHasChanges(titleChanged || bodyChangedDomain || bodyChangedPreffed || bodyChangedlanguage || bodyChangedsalary || bodyChangedresume || bodyChangedQulatfcation);
  }, [postData]);


  // Function to handle the Leave action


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

  // Function to handle Stay action
  const handleStay = () => {
    setShowModal1(false);  // Close the modal if user chooses to stay
  };


  useEffect(() => {
    // Listener for preventing navigation using the bottom tab bar
    const preventTabSwitch = navigation.addListener('tabPress', (e) => {
      if (hasChanges) {
        // Prevent tab switch if there are unsaved changes
        e.preventDefault();
        setShowModal1(true);  // Show custom modal
      }
    });

    // Listener for preventing navigation using the back button
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (!hasChanges) {
        return; // Allow navigation if no changes
      }

      e.preventDefault(); // Prevent the default action
      setShowModal1(true);  // Show custom modal
    });

    return () => {
      preventTabSwitch();
      unsubscribe();
    };
  }, [navigation, hasChanges]);

  const [modalVisible1, setModalVisible1] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [modalTitle, setModalTitle] = useState('');



  const closeModal = () => {
    setModalVisible1(false);
  };



  const pickPdf = async () => {
    try {
      const res = await DocumentPicker.pickSingle({
        type: [DocumentPicker.types.pdf],
      });
  
      // console.log('Document picker result:', res);
  
      // Use the original URI (content:// URI) for Android
      const originalUri = res.uri;
      const fileName = res.name;
      const fileType = res.type;
  
      // Create a destination path we can reliably access
      const destPath = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/${Date.now()}_${fileName}`;
  
      // console.log('Copying file to:', destPath);
  
      try {
        // Copy the file to a location we control
        await ReactNativeBlobUtil.fs.cp(originalUri, destPath);
        
        // Verify the copy worked
        const fileExists = await ReactNativeBlobUtil.fs.exists(destPath);
        if (!fileExists) {
          throw new Error('File copy failed');
        }
  
        const fileStat = await ReactNativeBlobUtil.fs.stat(destPath);
        const fileSizeInMB = fileStat.size / (1024 * 1024);
  
        if (fileSizeInMB > 5) {
          ToastAndroid.show('File size must be less than 5MB', ToastAndroid.SHORT);
          return;
        }
  
        const pdfFile = {
          uri: destPath,
          name: fileName,
          type: fileType,
          size: fileStat.size
        };
  
        setPdfFileType(pdfFile);
        setPdfUri(null);
  
        // Upload the file
        const uploadResult = await handleUploadPdf(pdfFile);
        if (uploadResult) {
          ToastAndroid.show('PDF uploaded successfully!', ToastAndroid.SHORT);
        } else {
          // ToastAndroid.show('Failed to upload PDF', ToastAndroid.SHORT);
        }
  
      } catch (copyError) {
        console.error('File copy error:', copyError);
        // ToastAndroid.show('Error processing file', ToastAndroid.SHORT);
      }
  
    } catch (err) {
      if (!DocumentPicker.isCancel(err)) {
        console.error('Document picker error:', err);
        // ToastAndroid.show('Error selecting file', ToastAndroid.SHORT);
      }
    }
  };
  
  const handleUploadPdf = async (pdfFile) => {
    console.log('Starting upload for:', pdfFile.uri);
    setIsLoading(true);
    
    try {
      // Verify file exists
      const fileExists = await ReactNativeBlobUtil.fs.exists(pdfFile.uri);
      if (!fileExists) {
        throw new Error('File does not exist at upload time');
      }
  
      // Read file as base64
      const fileData = await ReactNativeBlobUtil.fs.readFile(pdfFile.uri, 'base64');
  
      // Get presigned URL
      const res = await api.post('/uploadFileToS3', {
        command: 'uploadFileToS3',
        headers: {
          'Content-Type': pdfFile.type,
          'Content-Length': pdfFile.size,
        },
      });
  
      if (res.data.status !== 'success') {
        throw new Error(res.data.errorMessage || 'Failed to get upload URL');
      }
  
      const { url: uploadUrl, fileKey } = res.data;
      
      // Upload to S3
      const uploadRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': pdfFile.type,
        },
        body: Buffer.from(fileData, 'base64'),
      });
  
      if (!uploadRes.ok) {
        throw new Error(`S3 upload failed with status ${uploadRes.status}`);
      }
  
      setBrochureKey(fileKey);
      return fileKey;
  
    } catch (error) {
      console.error('Upload failed:', error);
      return null;
    } finally {
      setIsLoading(false);
    }
  };







    const [errors, setErrors] = useState({});
  
  
  
  
  
    const validateFields = () => {
      let newErrors = {};
      
      if (!postData.industry_type?.trim()) newErrors.industry_type = true;
      if (!postData.work_experience?.trim()) newErrors.work_experience = true;
      if (!postData.domain_strength?.trim()) newErrors.domain_strength = true;
      if (!postData.expert_in?.length) newErrors.expert_in = true;
      if (!postData.preferred_cities.trim()) newErrors.preferred_cities = true;
      if (!postData.education_qualifications?.trim()) newErrors.education_qualifications = true;
      if (!postData.expected_salary?.trim()) newErrors.expected_salary = true;
      // if (!brochureKey?.length) newErrors.resume_key = true;


      console.log("Validation errors:", newErrors);
      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    };
      const [resendToastShown, setResendToastShown] = useState(false);


      const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  const handlePostSubmission = async () => {
    if (isButtonDisabled || resendToastShown) return; // Prevent spamming

    setIsButtonDisabled(true); // Disable button immediately
    setTimeout(() => setIsButtonDisabled(false), 4000); // Enable after 2 sec
  
    setResendToastShown(true);
    setTimeout(() => setResendToastShown(false), 4000); // Toast throttle
  
  setIsLoading(true)
    setHasChanges(false);
console.log(errors)
    // Check for required fields
 if (!validateFields()) {

               ToastAndroid.show("Please fill all mandatory fields", ToastAndroid.SHORT);
               setIsLoading(false);
               return;
           }

    // Start loading
 


    if (!pdfFileType) {
      ToastAndroid.show("Please fill all mandatory fields", ToastAndroid.SHORT);
      setIsLoading(false);
      return;
    }
  
    // Upload the file now and get the key
    const documentFileKey = await handleUploadPdf(pdfFileType);
    if (!documentFileKey) {
      setIsLoading(false);
      return;
    }
    try {
      const postPayload = {
        command: "createJobProfile",
        user_id: userId,
        domain_strength: postData.domain_strength.trimStart().trimEnd(),
        work_experience: postData.work_experience.trimStart().trimEnd(),
        preferred_cities: postData.preferred_cities.trimStart().trimEnd(),
        expected_salary: postData.expected_salary.trimStart().trimEnd(),
        industry_type: postData.industry_type.trimStart().trimEnd(),
        languages: postData.languages.trimStart().trimEnd(),
        expert_in: postData.expert_in.join(", "),
        education_qualifications:postData.education_qualifications.trimStart().trimEnd(),
        resume_key: documentFileKey, // Use the uploaded file key
      
      };

      const res = await api.post('/createJobProfile', postPayload);
      console.log("postPayload",postPayload)
      if (res.data.status === 'success') {
       EventRegister.emit("profileUpdated");
        ToastAndroid.show("Job profile created successfully", ToastAndroid.SHORT);
        await AsyncStorage.setItem('profileCreated', 'true');
        navigation.goBack();
      } else {
        ToastAndroid.show("Your Job Profile already exists", ToastAndroid.SHORT);
      }
    } catch (error) {
      ToastAndroid.show("You don't have an internet connection", ToastAndroid.SHORT);
    } finally {
      // Stop loading in both success and error cases
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container4} >
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} >
        <Icon name="arrow-back" size={24} 

color={isDark?"white":"#075cab"}  />




      </TouchableOpacity>


<View style={styles.dividerMain} />

      <KeyboardAwareScrollView
           enableOnAndroid={true}
           keyboardShouldPersistTaps="handled"
           onScrollBeginDrag={()=>{Keyboard.dismiss()}}
           extraScrollHeight={Platform.OS === 'ios' ? 100 : 200}
           contentContainerStyle={{ paddingBottom:5, padding: 10 }}
           showsVerticalScrollIndicator={false}
         >

      <Text  style={{textAlign:'center',fontSize:18,fontWeight:"600", color: isDark?"white":"#075cab",marginVertical:10}}>Create job profile</Text>

      <Text style={styles.label}>Industry type: { <Text style={{color: isDark?"white":"red" }}>*</Text>}</Text>
        <View style={styles.inputContainer}>
      

<CustomIndustry

data={Object.keys(industryTypeAndExpertise)}
  onSelect={(items) => handleIndustrySelect(items[0])} // Only take the first item
  selectedItems={postData.industry_type ? [postData.industry_type] : []}
  singleSelection={true}
/>
        </View>



        <View style={styles.inputContainer}>
          <Text style={styles.label}>Expert in: { <Text style={{color: isDark?"white":"red" }}>*</Text>}</Text>
     

<CustomIndustry

  data={expertiseOptions}
  onSelect={(items) => handleInputChange('expert_in', items)}
  selectedItems={postData.expert_in || []}
  maxSelections={3}
  disabled={!postData.industry_type}
  alwaysShowDone={true} // This will show Done button when any item is selected
/>
        </View>

        
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Domain strength: { <Text style={{color: isDark?"white":"red" }}>*</Text>}</Text>
          <CustomDropdown
            data={DomainStrengthOptions}
            onSelect={handleDomainStrength}
           selectedItem={postData.domain_strength}
  setSelectedItem={(item) => handleInputChange('domain_strength', item)}

            placeholderTextColor="gray"
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Experience: { <Text style={{color: isDark?"white":"red" }}>*</Text>}</Text>
          <CustomDropdown
            data={ExperienceOptions}
            onSelect={handleExperience}
                 selectedItem={postData.work_experience}
  setSelectedItem={(item) => handleInputChange('work_experience', item)}

            placeholderTextColor="gray"

          />
        </View>

        <View style={styles.inputContainer}>
        <Text style={styles.label}>Expected salary: { <Text style={{color: isDark?"white":"red" }}>*</Text>}</Text>
          <CustomDropdown
            data={SalaryOptions}
            onSelect={handleSalary}
         selectedItem={postData.expected_salary}
  setSelectedItem={(item) => handleInputChange('expected_salary', item)}

            placeholderTextColor="gray"

          />
        </View>
     

        <View style={styles.inputContainer}>
        <Text style={styles.label}>Educational qualification: { <Text style={{color: isDark?"white":"red" }}>*</Text>} </Text>
          <TextInput
            style={styles.input}
          
            placeholderTextColor="gray"
            onChangeText={(value) => handleInputChange('education_qualifications', value)}
            value={postData.education_qualifications}
          />
        </View>
        
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Preffered cities: { <Text style={{color: isDark?"white":"red" }}>*</Text>} </Text>
     
                  <CustomIndustry

        data={CITIES}
        onSelect={(selectedCities) => {
          // Join selected cities with commas and update form data
          handleInputChange("preferred_cities", selectedCities.join(', '));
        }}
        selectedItems={
          postData.preferred_cities 
            ? postData.preferred_cities.split(', ').filter(city => city.trim() !== '')
            : []
        }
        maxSelections={5}
     
        alwaysShowDone={true}
      />
      
        </View>




        <View style={styles.inputContainer}>
          <Text style={styles.label} >Languages known:</Text>
          <TextInput
            style={styles.input}
            value={postData.languages}
            placeholderTextColor="gray"
            onChangeText={(value) => handleInputChange('languages', value)}
          />
        </View>
        <View style={styles.uploadContainer}>
  {pdfFileType ? (
    <View style={styles.uploadedFileContainer}>
      <Text style={styles.uploadedFileText}>{pdfFileType.name}</Text>
      <TouchableOpacity onPress={deleteSelectedPdf}>
        <Text style={styles.closeIcon}>✕</Text>
      </TouchableOpacity>
    </View>
  ) : (
    <TouchableOpacity style={styles.uploadButton} onPress={pickPdf}>
      <Text style={styles.uploadButtonText}>
        Upload Your Resume <Text style={{color: isDark ? "white" : "red"}}>*</Text>
      </Text>
    </TouchableOpacity>
  )}
</View>





        <TouchableOpacity
  style={[
    styles.submitButton,
    (isLoading || isButtonDisabled) && styles.disabledButton, // apply disabled style
  ]}
  onPress={handlePostSubmission}
  disabled={isLoading || isButtonDisabled}
>
  {isLoading ? (
    <ActivityIndicator size="small"
color={isDark?"white":"#075cab"}  />
  ) : (
    <Text
      style={[
        styles.submitButtonText,
        (isLoading || isButtonDisabled) && styles.disabledButtonText,
      ]}
    >
      Submit
    </Text>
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

    </View>
  );
};


const getStyles = (isDark) => StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    elevation:1,
    backgroundColor:isDark?"black":"whitesmoke",

  },

  container4: {
    flex: 1,
   
    backgroundColor:isDark?"black":"whitesmoke",

  },
  backButton: {
    alignSelf: 'flex-start',
padding:10

  },
  heading: {
    fontSize: 22,
    fontWeight: '500',
    color: isDark?"white":"#075cab",
    marginBottom: 20,
    textAlign: "center"
  },
  inputContainer: {
         marginBottom: 20,
  },
  uploadContainer: {
    marginVertical: 10,
  },
     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},

  uploadedFileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    // backgroundColor: '#e0e0e0',
    padding: 10,
    borderRadius: 8,
    justifyContent: 'space-between',
  },
  uploadedFileText: {
    flex: 1,
    color: isDark ? 'white' : 'black',
  },
  closeIcon: {
    color: 'red',
    fontSize: 18,
    marginLeft: 10,
  },
  uploadButton: {
    padding: 12,
    backgroundColor: '#2196F3',
    borderRadius: 8,
  },
  uploadButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  input: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 5,
    color: isDark ? 'white' : 'black',
    backgroundColor: isDark ? '#2c2c2e' : 'white', 
    fontSize: 15,
 
    textAlignVertical: 'top',
    flex: 1

  },


  fileInfoContainer: {
    flexDirection: 'row',  // Align file name and close button horizontally
    alignItems: 'center',  // Vertically center the text and icon
    width: '100%',  // Ensure the container takes up the full width
    justifyContent: "center"
  },

  container1: {
    flexDirection: 'row', // Align items horizontally
    alignItems: 'center', // Vertically center items
    justifyContent: 'center', // Center the content horizontally in the parent
    width: '100%', // Ensure the container takes up the full width
  },
  uploadButton: {

    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center', // Center the text horizontally and vertically inside the button
    flexDirection: 'row', // In case you want to add an icon or other elements later
  },
  uploadButtonText: {
    color: isDark?"white":"#075cab",

    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'center', // Center the text inside the button (in case the text wraps)
  },
 
  submitButton: {
    alignSelf: 'center', // Centers the button
    width: 100, // Adjusts the button width to be smaller
    paddingVertical: 10,
backgroundColor:isDark?'black':'white',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',

    borderColor: isDark?"white":"#075cab",

    borderWidth: 1,
    marginVertical: 20,
  },

disabledButton: {
backgroundColor:isDark?'gray':'white',
  opacity: 0.6,
  justifyContent: 'center',
  borderColor: 'gray',
  borderWidth: 1,
},
  submitButtonText: {
    color: isDark?"white":"#075cab",
    fontWeight: '500',
    fontSize: 15,
  },
  updateButton: {
    marginTop: 10,
    alignItems: 'center',
  },
  disabledButtonText: {
  color: 'gray', // light gray text
},
  updateButtonText: {
    position: 'absolute',
    bottom: 10,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
 dropdownButton: {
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
  label: {
    marginBottom: 8, // ✅ Replace with proper spacing
    color: isDark?"white":"black",
    fontSize: 15,
    fontWeight: '500',
  },
  label1: {
    marginVertical: 10,
    fontSize: 15,
    fontWeight: "500",
    color: isDark?"white":"black",
  }
});

export default UserJobProfileCreateScreen