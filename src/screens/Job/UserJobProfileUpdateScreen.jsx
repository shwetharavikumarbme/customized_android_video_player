
import React, { useState, useEffect, useContext, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,

  ToastAndroid,

  ActivityIndicator,
  Keyboard,
  SafeAreaView,
} from 'react-native';

import ReactNativeBlobUtil from 'react-native-blob-util';

import { Buffer } from 'buffer';
import { useNavigation, useRoute } from '@react-navigation/native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import DocumentPicker from 'react-native-document-picker';

import Icon from 'react-native-vector-icons/MaterialIcons';
import { CITIES, DomainStrengthType, ExperienceType, industryType, industryTypeAndExpertise, SalaryType } from '../../assets/Constants';
import { EventRegister } from "react-native-event-listeners";


import Message1 from '../../components/Message1';
import Message from '../../components/Message';
import Message3 from '../../components/Message3';
import api from '../../apiClient';
import { UserContext } from '../../UserContext';
import { useTheme } from '../ThemeContext';
import CustomIndustry from '../../components/CustomIndustry';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import CustomDropdown from '../../components/CustomDropdown';
const UserJobProfileUpdateScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { profile } = route.params || {}; // Get profile data from params


  const { userId } = useContext(UserContext)
  const [pdfUri, setPdfUri] = useState(null);
  const [pdfFileType, setPdfFileType] = useState('');


  const [loading, setLoading] = useState(false);
  const [modalVisible1, setModalVisible1] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [modalTitle, setModalTitle] = useState('');




  const closeModal = () => {
    setModalVisible1(false);
  };



  const [modalVisible, setModalVisible] = useState(false); // State to control the modal visibility
  const [modalTitleDelete, setModalTitleDelete] = useState('');
  const [modalMessageDelete, setModalMessageDelte] = useState('');

  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);

  // Handle cancellation
  const onCancel = () => {
    setModalVisible(false);
  };
  const [postData, setPostData] = useState({
    first_name: profile?.first_name || '',
    last_name: profile?.last_name || '',
    user_email_id: profile?.user_email_id || '',
    user_phone_number: profile?.user_phone_number || '',
    gender: profile?.gender || '',
    industry_type: profile?.industry_type || '',
    domain_strength: profile?.domain_strength || '',
    work_experience: profile?.work_experience || '',
    preferred_cities: profile?.preferred_cities || '',
    expected_salary: profile?.expected_salary || '',
    languages: profile?.languages || '',
    resume_key: profile?.resume_key || '',
    expert_in: profile?.expert_in ? profile.expert_in.split(',').map(item => item.trim()) : [], // Initialize as array
    education_qualifications: profile?.education_qualifications || ''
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
  
    useEffect(() => {
      if (profile) {
        setPostData(prevData => ({
          ...prevData,
          ...profile,
          expert_in: profile.expert_in ? 
            profile.expert_in.split(',').map(item => item.trim()) 
            : [], // Ensure consistent array format
        }));
    
        if (profile.industry_type) {
          const initialExpertise = industryTypeAndExpertise[profile.industry_type] || [];
          setExpertiseOptions(initialExpertise);
        }
      }
    }, [profile]);




  const [showModal1, setShowModal1] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);


  useEffect(() => {

}, [hasChanges]);
  // Check for changes in `postData`
useEffect(() => {
  const initialPostData = {
    domain_strength: profile?.domain_strength || '',
    work_experience: profile?.work_experience || '',
    preferred_cities: profile?.preferred_cities || '',
    expected_salary: profile?.expected_salary || '',
    industry_type: profile?.industry_type || '',
    languages: profile?.languages || '',
    expert_in: profile?.expert_in ? profile.expert_in.split(',').map(item => item.trim()) : [],
    resume_key: profile?.resume_key || '',
    education_qualifications: profile?.education_qualifications || ''
  };

  const hasAnyChanges = Object.keys(initialPostData).some((key) => {
    if (key === 'expert_in') {
      const current = postData.expert_in || [];
      const initial = initialPostData.expert_in || [];
      return JSON.stringify(current.sort()) !== JSON.stringify(initial.sort());
    }
    return postData[key] !== initialPostData[key];
  });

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
    if (!hasChanges) return;
    e.preventDefault();
    setShowModal1(true);
  });

  return () => {
    preventTabSwitch?.();
    preventBackNavigation?.();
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


  const handleInputChange = (key, value) => {
    let processedValue = value;
    
  
    if (key === 'expert_in') {
      // Ensure we always get an array
      processedValue = Array.isArray(value) ? value : [value];
    
    } 
    // Handle other fields
    else if (typeof value === 'string') {
      if (value.startsWith(" ")) return;
      processedValue = value.trimStart();
    }
  
    setPostData(prev => ({ ...prev, [key]: processedValue }));
    setHasChanges(true);
  };


  const pickPdf = async () => {
    try {
      const res = await DocumentPicker.pickSingle({
        type: [DocumentPicker.types.pdf],
      });
  
      // Use the original URI (content:// URI) for Android
      const originalUri = res.uri;
      const fileName = res.name;
      const fileType = res.type;
  
      // Create a destination path we can reliably access
      const destPath = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/${Date.now()}_${fileName}`;
  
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
        setPdfUri(destPath); // Set pdfUri here for later use in update
  setHasChanges(true)
        // Don't upload immediately, wait for submit
        // ToastAndroid.show('PDF selected successfully!', ToastAndroid.SHORT);
  
      } catch (copyError) {
        console.error('File copy error:', copyError);
        ToastAndroid.show('Error processing file', ToastAndroid.SHORT);
      }
  
    } catch (err) {
      if (!DocumentPicker.isCancel(err)) {
        console.error('Document picker error:', err);
        ToastAndroid.show('Error selecting file', ToastAndroid.SHORT);
      }
    }
  };
  
  const handleUploadPdf = async (pdfFile) => {


    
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
  
      return fileKey;
  
    } catch (error) {
      console.error('Upload failed:', error);
      return null;
    } finally {
    
    }
  };
  
  

  
  const handleDeleteOldImage = async (resume_key) => {
    try {
      const deleteResponse = await api.post('/deleteFileFromS3', {
        command: "deleteFileFromS3",
        key: resume_key,
      });
  
      if (deleteResponse.status === 200 && deleteResponse.data?.statusCode === 200) {
  


  
        return true;
      } else {
        throw new Error('Failed to delete old file');
      }
    } catch (error) {
  
      return false;
    }
  };
  





  const [errors, setErrors] = useState({});





  const validateFields = () => {
    let newErrors = {};
  
    if (!postData.industry_type?.trim()) newErrors.industry_type = true;
    if (!postData.work_experience?.trim()) newErrors.work_experience = true;
    if (!postData.domain_strength?.trim()) newErrors.domain_strength = true;
    
    // Updated expert_in validation - check array length instead of trim
    if (!postData.expert_in?.length) newErrors.expert_in = true;
    
    if (!postData.preferred_cities.trim()) newErrors.preferred_cities = true;
    if (!postData.education_qualifications?.trim()) newErrors.education_qualifications = true;
    if (!postData.expected_salary?.trim()) newErrors.expected_salary = true;
  
    // Resume validation
    if (!pdfUri && !profile.resume_key) {
      newErrors.resume = true;
    }
  
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };


  const trimObjectStrings = (obj) => {
    return Object.fromEntries(
      Object.entries(obj).map(([key, value]) => [
        key,
        typeof value === "string" ? value.trimStart().trimEnd() : value
      ])
    );
  };

  const [resendToastShown, setResendToastShown] = useState(false);
  const [isButtonDisabledupdate, setIsButtonDisabledupdate] = useState(false);

  const handlePostSubmission = async () => {

    if (isButtonDisabledupdate) return; // prevent click if already disabled

    setIsButtonDisabledupdate(true); // Disable button immediately
    setTimeout(() => setIsButtonDisabledupdate(false), 5000); // Re-enable after 5 seconds

    if (loading) return; // prevent rapid double-click
    setLoading(true)
    try {



      if (!validateFields()) {
        ToastAndroid.show("Please fill all required fields!", ToastAndroid.SHORT);
        setLoading(false);
        return;
      }
      let documentFileKey = profile.resume_key; // or your existing key

      // Only if a new PDF was picked
      if (pdfUri && pdfFileType) {
        // Delete old file if exists
        if (profile.resume_key) {
          await handleDeleteOldImage(profile.resume_key);
        }
    
        // Upload new one
        documentFileKey = await handleUploadPdf({ ...pdfFileType, uri: pdfUri });
        
        if (!documentFileKey) {
          ToastAndroid.show('Failed to upload PDF', ToastAndroid.SHORT);
          return;
        }
      }
      setHasChanges(false);

      const trimdata = trimObjectStrings(postData)
      const postPayload = {
        command: 'updateJobProfile',
        user_id: userId,
        ...trimdata,
        expert_in: Array.isArray(postData.expert_in) 
        ? postData.expert_in.join(',') 
        : postData.expert_in || '',
        resume_key: documentFileKey || profile.resume_key,
      };

      const res = await api.post('https://h7l1568kga.execute-api.ap-south-1.amazonaws.com/dev/updateJobProfile', postPayload);

      if (res.data.status === 'success') {
        EventRegister.emit("profileUpdated");
        ToastAndroid.show("Job profile updated successfully!", ToastAndroid.SHORT);


        navigation.navigate('UserJobProfile');
      } else {


        ToastAndroid.show("Failed to update job profile.", ToastAndroid.SHORT);

      }
    } catch (error) {

    
    }
    setHasChanges(false);
    setLoading(false)
  };

  const onDeleteConfirm = async () => {
    try {
      const response = await api.post('/deleteJobProfile', {
        command: 'deleteJobProfile',
        user_id: userId,
      }
      );

      if (response.data.status === 'success') {
        await AsyncStorage.removeItem('profileCreated');
        ToastAndroid.show('Job profile deleted successfully.', ToastAndroid.SHORT);

        setHasChanges(false); // Reset changes state
        navigation.goBack();
      } else {
        ToastAndroid.show('Deletion Error: Failed to delete the profile.', ToastAndroid.SHORT);
      }
    } catch (error) {

      ToastAndroid.show('Network error', ToastAndroid.SHORT);
    }
    setModalVisible(false); // Close the modal after deletion
  };


  return (
    <SafeAreaView style={{    backgroundColor:isDark?"black":"whitesmoke",flex:1 }}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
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
        <Text style={{ textAlign: 'center', fontSize: 18, fontWeight: "500", 
 color: isDark?"white":"#075cab", marginVertical: 10 }}>Edit job profile</Text>
        




          <Text style={styles.title}>Industry type: {<Text style={{ color: isDark?"white":"red" }}>*</Text>}</Text>
          <View style={styles.inputContainer}>
    

                  

          <CustomIndustry
  data={Object.keys(industryTypeAndExpertise)}
  onSelect={(items) => handleIndustrySelect(items[0])}
  selectedItems={postData.industry_type ? [postData.industry_type] : []}
  singleSelection={true}
/>
          </View>




          <Text style={styles.title}>Expert in: {<Text style={{ color: isDark?"white":"red" }}>*</Text>}</Text>
          <View style={styles.inputContainer}>
         

          <CustomIndustry
  data={expertiseOptions}
  onSelect={(items) => {

    handleInputChange('expert_in', items);
  }}
  selectedItems={postData.expert_in || []}
  maxSelections={3}
  disabled={!postData.industry_type}
  alwaysShowDone={true}
/>
          </View>


          <Text style={styles.title}>Domain strength: {<Text style={{ color: isDark?"white":"red" }}>*</Text>}</Text>
          <View style={styles.inputContainer}>
            <CustomDropdown
           
                  data={DomainStrengthType.map(item => item.label)} 
                      onSelect={(selectedLabel) => {
      const selectedItem = DomainStrengthType.find(item => item.label === selectedLabel);
      if (selectedItem) {
        handleInputChange('domain_strength', selectedItem.label);
      }
    }}
        selectedItem={postData.domain_strength}
    setSelectedItem={(selectedLabel) => {
      const selectedItem = DomainStrengthType.find(item => item.label === selectedLabel);
      if (selectedItem) {
        handleInputChange('domain_strength', selectedItem.label);
      }
    }}
            
              placeholder={postData.domain_strength || "Salary Package"}
            />

         
          </View>


          <Text style={styles.title}>Expected salary: {<Text style={{ color: isDark?"white":"red"}}>*</Text>}</Text>
            <View style={styles.inputContainer}>
              <CustomDropdown
           
                    data={SalaryType.map(item => item.label)} 

                    onSelect={(selectedLabel) => {
      const selectedItem = SalaryType.find(item => item.label === selectedLabel);
      if (selectedItem) {
        handleInputChange('expected_salary', selectedItem.label);
      }
    }}
        selectedItem={postData.expected_salary}
    setSelectedItem={(selectedLabel) => {
      const selectedItem = SalaryType.find(item => item.label === selectedLabel);
      if (selectedItem) {
        handleInputChange('expected_salary', selectedItem.label);
      }
    }}
                placeholder={postData.expected_salary || "Salary Package"}
              />
            </View>

          <Text style={styles.title}>Work experience: {<Text style={{ color: isDark?"white":"red" }}>*</Text>} </Text>
          <View style={styles.inputContainer}>
            <CustomDropdown
           
                  data={ExperienceType.map(item => item.label)} 
           
                                 onSelect={(selectedLabel) => {
      const selectedItem = ExperienceType.find(item => item.label === selectedLabel);
      if (selectedItem) {
        handleInputChange('work_experience', selectedItem.label);
      }
    }}
        selectedItem={postData.work_experience}
    setSelectedItem={(selectedLabel) => {
      const selectedItem = ExperienceType.find(item => item.label === selectedLabel);
      if (selectedItem) {
        handleInputChange('work_experience', selectedItem.label);
      }
    }}

              placeholder={postData.work_experience || "Salary Package"}
              placeholderTextColor="gray"
            />
          </View>

          <Text style={styles.title}>Preffered cities: {<Text style={{ color: isDark?"white":"red" }}>*</Text>} </Text>
          <View style={styles.inputContainer}>
         

         

<CustomIndustry
  
  data={CITIES}
  onSelect={(selectedCities) => {
    handleInputChange('preferred_cities', selectedCities.join(', '));
}}
selectedItems={
  postData.preferred_cities 
    ? postData.preferred_cities.split(',').map(city => city.trim()).filter(city => city !== '')
    : []
}
  maxSelections={5}

  alwaysShowDone={true}


/>
   
          
          </View>



          <Text style={styles.title}>Languages known :</Text>
          <View style={styles.inputContainer}>
          <View style={styles.inputWithIconContainer}>
            <TextInput
              style={[styles.input]}
              value={postData.languages}
              multiline
              onChangeText={text => handleInputChange('languages', text)}
              placeholder={postData.languages || ""}
              placeholderTextColor="gray"
            />
            <Icon
              name="edit"
              size={20}
            color={isDark?"#ddd":"#075cab"} 


              style={{ marginLeft: 8,
  marginTop: 5, }}
            />
            </View>
          </View>


          <View style={{ alignItems: 'center', marginVertical: 10 }}>
  <TouchableOpacity
    style={styles.button}
    onPress={() => {
      pickPdf(); // Just pick new file, don't delete old
    }}
  >
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
      <Text style={styles.buttonText}>
        {pdfFileType?.name || postData.resume_key || 'Upload CV'}{' '}
        <Text style={{ color: isDark ? 'white' : 'red' }}>*</Text>
      </Text>
    </View>
  </TouchableOpacity>
</View>






          <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>



            <TouchableOpacity
              disabled={!hasChanges || isButtonDisabledupdate}
              style={[
                styles.buttonUpadte,
                (!hasChanges || isButtonDisabledupdate) && { opacity: 0.5 }
              ]}
              onPress={handlePostSubmission}
            >
              {loading ? (
                <ActivityIndicator size="small" color={isDark?"white":"#075cab"} 

/>
              ) : (
                <Text style={styles.buttonUpadteText}>Update</Text>
              )}
            </TouchableOpacity>



          </View>
   

        <Message1
          visible={modalVisible1}
          onClose={closeModal}
          onOk={closeModal}
          title={modalTitle}
          message={modalMessage}
          iconType="warning"
        />

        <Message
          visible={modalVisible}
          onCancel={onCancel}
          onOk={onDeleteConfirm}
          title={modalTitleDelete}
          message={modalMessageDelete}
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

    </SafeAreaView>
  );
};

const getStyles = (isDark) =>StyleSheet.create({
  container: {
    padding: 10,
    flex: 1,
    elevation:1,
    backgroundColor:isDark?"black":"whitesmoke",

  },
  header: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#000',
  },
  title: {
      marginBottom: 8, // ✅ Replace with proper spacing
      color: isDark?"white":"black",
    fontSize: 15,
    fontWeight: '500',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputWithIconContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 8,
    backgroundColor: isDark ? '#2c2c2e' : 'white', 
    padding: 5,
    position: 'relative',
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
  backButton: {
    alignSelf: 'flex-start',
    padding: 10


  }
  ,
  button: {

    padding: 5,
    borderRadius: 5,
    marginVertical: 10,
  },
  buttonText: {
    color: isDark?"white":"#075cab",
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 15
  },


  buttonUpadte: {
    alignSelf: 'center', // Centers the button
    width: 90, // Adjusts the button width to be smaller
    paddingVertical: 5,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',

    borderColor: isDark?"white":"#075cab",


    borderWidth: 1,
    marginVertical: 20,
  },
  buttonUpadteText: {
    color: isDark?"white":"#075cab",


    fontWeight: '500',
    fontSize: 16,
  },
  buttonDelete: {
    alignSelf: 'center', // Centers the button
    width: 90, // Adjusts the button width to be smaller
    paddingVertical: 5,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#FF0000',
    borderWidth: 1,
    marginVertical: 20,
  },
     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},

  buttonTextDelte: {
    color: '#FF0000',
    fontWeight: '600',
    fontSize: 16,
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
});



export default UserJobProfileUpdateScreen;