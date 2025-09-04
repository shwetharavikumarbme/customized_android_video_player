
import React, { useState, useEffect, useContext, useMemo } from 'react';
import { View, Alert, TextInput, Text,TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, ToastAndroid, ActivityIndicator, Keyboard, KeyboardAvoidingView } from 'react-native';
import CustomDropDownMenu from '../../../components/CustomDropdown'; // Ensure this doesn't use ScrollView/FlatList

import { CITIES, ExperienceType, industryType, industryTypeAndExpertise, SalaryType, Speicialization } from '../../../assets/Constants';
import { useNavigation } from '@react-navigation/native';

import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import Icon from 'react-native-vector-icons/MaterialIcons';
import Message3 from '../../../components/Message3';
import api from '../../../apiClient';
import { UserContext } from '../../../UserContext';

import { useTheme } from '../../ThemeContext';

import CustomIndustry from '../../../components/CustomIndustry';



const AdminJobpostScreen = () => {
  const navigation = useNavigation();
const {userId}=useContext(UserContext)
  const [isLoading, setIsLoading] = useState(false); // Track loading state

  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);



  const initialJobFormData = {
    job_title: "",
    industry_type: "",
    job_description: "",
    company_contact_number:"",
    // hiring_type: "",
    experience_required: "",
    preferred_languages: '',
    speicializations_required: "",
    Package: "",
    required_expertise: [], 
    required_qualifications:"",
    working_location:""
    
  };

  const [jobFormData, setJobFormData] = useState(initialJobFormData);
  const [hasChanges, setHasChanges] = useState(false);  // Track if there are changes

  // useEffect to track changes in jobFormData
  useEffect(() => {
    const checkChanges = () => {
      const hasAnyChanges =
        jobFormData.job_title !== initialJobFormData.job_title ||
        jobFormData.industry_type !== initialJobFormData.industry_type ||
        jobFormData.job_description !== initialJobFormData.job_description ||
        jobFormData.hiring_type !== initialJobFormData.hiring_type ||
              jobFormData.company_contact_number !== initialJobFormData.company_contact_number ||
        jobFormData.experience_required !== initialJobFormData.experience_required ||
        jobFormData.preferred_languages !== initialJobFormData.preferred_languages ||
        jobFormData.speicializations_required !== initialJobFormData.speicializations_required ||
        jobFormData.Package !== initialJobFormData.Package ||
        jobFormData.required_expertise !== initialJobFormData.required_expertise||
        jobFormData.required_qualifications !== initialJobFormData.required_qualifications||
        jobFormData.working_location !== initialJobFormData.working_location
      setHasChanges(hasAnyChanges);  // Set changes state accordingly
    };

    checkChanges();  // Check if there are any changes when jobFormData is updated
  }, [jobFormData]); // Run whenever jobFormData changes



const handleChange = (key, value) => {
  if (key === 'company_contact_number') {
    // Remove any non-digit characters
    const cleaned = value.replace(/\D/g, '');
    
    // Add +91 if not already present and number is not empty
    const withCountryCode = cleaned.startsWith('91') && cleaned.length > 2
      ? `+${cleaned}`
      : cleaned
        ? `+91${cleaned}`
        : '';
    
    setJobFormData(prev => ({
      ...prev,
      [key]: withCountryCode,
    }));
    return;
  }

  if (key === 'required_expertise') {
    setJobFormData(prev => ({
      ...prev,
      [key]: Array.isArray(value) ? value : []
    }));
    return;
  }

  // Handle empty string case
  if (value === "" || value === undefined || value === null) {
    setJobFormData(prevState => ({
      ...prevState,
      [key]: "",
    }));
    return;
  }

  // Convert to string in case it's not (number, boolean, etc.)
  const stringValue = String(value);

  // Check for leading spaces
  if (stringValue.startsWith(" ")) {
    ToastAndroid.show("Spaces are not allowed!", ToastAndroid.SHORT);
    return;
  }

  // Trim only leading spaces but allow spaces within the text
  const trimmedValue = stringValue.replace(/^\s+/, "");

  // If input was only spaces initially, show a toast and return
  if (stringValue.length > 0 && trimmedValue === "") {
    ToastAndroid.show("Spaces are not allowed!", ToastAndroid.SHORT);
    return;
  }

  setJobFormData(prevState => ({
    ...prevState,
    [key]: trimmedValue,
  }));
};

const handleIndustrySelect = (industry) => {
  // Ensure industry is a string or set to empty string if undefined/null
  const safeIndustry = industry ? String(industry) : "";
  handleChange('industry_type', safeIndustry);
  
  // Update expertise options based on selected industry
  const newExpertiseOptions = industryTypeAndExpertise[safeIndustry] || [];
  setExpertiseOptions(newExpertiseOptions);
  
  // Reset expertise selection when industry changes
  handleChange('required_expertise', []);
};
  const [expertiseOptions, setExpertiseOptions] = useState([]);


  
  // Prevent navigation when there are unsaved changes
  // const [hasChanges, setHasChanges] = useState(false); // Track if there are unsaved changes
  const [showModal, setShowModal] = useState(false);   // Track visibility of your custom alert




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
    // Listener for preventing navigation using the bottom tab bar
    const preventTabSwitch = navigation.addListener('tabPress', (e) => {
      if (hasChanges) {
        // Prevent tab switch if there are unsaved changes
        e.preventDefault();
        setShowModal(true);  // Show custom modal
      }
    });

    // Listener for preventing navigation using the back button
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (!hasChanges) {
        return; // Allow navigation if no changes
      }

      e.preventDefault(); // Prevent the default action
      setShowModal(true);  // Show custom modal
    });

    return () => {
      preventTabSwitch();
      unsubscribe();
    };
  }, [navigation, hasChanges]);
  const [errors, setErrors] = useState({});




  const trimObjectStrings = (obj) => {
    return Object.keys(obj).reduce((acc, key) => {
      // For string values
      if (typeof obj[key] === 'string') {
        acc[key] = obj[key].trim();
      } 
      // For array values that we've converted to strings
      else if (Array.isArray(obj[key])) {
        acc[key] = obj[key].join(',').trim();
      }
      // Keep other types as-is
      else {
        acc[key] = obj[key];
      }
      return acc;
    }, {});
  };

const [isButtonDisabledupdate, setIsButtonDisabledupdate] = useState(false);
const JobPostHandle = async () => {
  if (isButtonDisabledupdate) return;
  setIsButtonDisabledupdate(true);
  setTimeout(() => setIsButtonDisabledupdate(false), 5000);

  try {
    setIsLoading(true);

    const requiredFields = [
      'job_title',
      'industry_type',
      'job_description',
      'required_expertise',
      'Package',
      'speicializations_required',
      'required_qualifications',
      'working_location',
      'experience_required'
    ];

    let newErrors = {};
    requiredFields.forEach(field => {
      // Special check for array fields
      if (field === 'required_expertise') {
        if (!jobFormData[field] || jobFormData[field].length === 0) {
          newErrors[field] = true;
        }
      } 
      // Special check for working_location (comma-separated string)
      else if (field === 'working_location') {
        if (!jobFormData[field] || jobFormData[field].split(',').filter(c => c.trim()).length === 0) {
          newErrors[field] = true;
        }
      }
      // Normal check for string fields
      else if (!jobFormData[field]?.trim()) {
        newErrors[field] = true;
      }
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      ToastAndroid.show("All fields are required", ToastAndroid.SHORT);
      return;
    }

    setHasChanges(false);

    // Prepare the data for API
    const apiData = {
      ...jobFormData,
      required_expertise: jobFormData.required_expertise.join(','), // Convert array to string
      // No need to convert working_location as it's already comma-separated
    };

    const trimmedData = trimObjectStrings(apiData); // Make sure your trim function handles this

    // Ensure working_location has no empty entries and is properly trimmed
    if (trimmedData.working_location) {
      trimmedData.working_location = trimmedData.working_location
        .split(',')
        .map(city => city.trim())
        .filter(city => city !== '')
        .join(',');
    }

    const response = await api.post(
        '/createAJobPostByAdmin',
        {
          command:"createAJobPostByAdmin",
          ...jobFormData,
        }
    );

    if (response.data.status === "success") {

     

      ToastAndroid.show(response.data.status_message, ToastAndroid.SHORT);
      navigation.goBack();
    } else {
      ToastAndroid.show(response.data.errorMessage, ToastAndroid.SHORT);
    }
  } catch (error) {
    ToastAndroid.show("Network error!", ToastAndroid.SHORT);
  } finally {
    setIsLoading(false);
  }
};


// Then modify your Package handler
const handlePackageSelect = (selectedLabel) => {
  // Find the corresponding item in SalaryType
  const selectedItem = SalaryType.find(item => item.label === selectedLabel);
  if (selectedItem) {
    handleChange('Package', selectedItem.label);
  }
};

const salaryOptions = SalaryType.map(item => item.label);

const ExperienceOptions = ExperienceType.map(item => item.label);



  const handleExperienceSelect = (selectedLabel) => {
  // Find the corresponding item in SalaryType
  const selectedItem = ExperienceType.find(item => item.label === selectedLabel);
  if (selectedItem) {
    handleChange('experience_required', selectedItem.label);
  }
};

  return (

    <SafeAreaView  style={styles.container} >
      <TouchableOpacity  style={styles.backButton} onPress={() => navigation.goBack()} >
        <Icon name="arrow-back" size={24} color={isDark?"white":"#075cab"} 
  />
      </TouchableOpacity>
   
   <View style={styles.dividerMain} />
    <KeyboardAwareScrollView
            extraScrollHeight={270} // Adjust as needed
         enableOnAndroid={true} // Important for Android
              keyboardShouldPersistTaps="always"
showsVerticalScrollIndicator={false}

contentContainerStyle={{paddingBottom:10}}
style={[styles.container,{padding:10}]}
    
  
      
    >


      <Text  style={{textAlign:'center',fontSize:19,fontWeight:"500", color: isDark?"white":"#075cab",

marginVertical:10}}> Post a job</Text>

  
        <View style={styles.inputContainer}>
        <Text style={styles.title}>
  Job title : { <Text style={{ color: isDark ? 'white' : 'red'}}>*</Text>}
</Text>
          <TextInput
            style={styles.input}
            onChangeText={text => handleChange('job_title', text)}
            value={jobFormData.job_title}
            placeholderTextColor="gray"
              blurOnSubmit={false}
multiline
          />
        </View>


        <Text style={[styles.title]}>Industry type: <Text style={{ color: isDark ? 'white' : 'red'}}>*</Text></Text>
      <View style={styles.inputContainer}>
      <CustomIndustry

data={Object.keys(industryTypeAndExpertise)}
  onSelect={(items) => handleIndustrySelect(items[0])} // Only take the first item
  selectedItems={jobFormData.industry_type ? [jobFormData.industry_type] : []}
  singleSelection={true}
/>
      </View>


        <Text style={styles.title}>Required expertise: <Text style={{ color: isDark ? 'white' : 'red'}}>*</Text></Text>
      <View style={styles.inputContainer}>
      <CustomIndustry

  data={expertiseOptions}
  onSelect={(items) => handleChange('required_expertise', items)}
  selectedItems={jobFormData.required_expertise || []}
  maxSelections={3}
  disabled={!jobFormData.industry_type}
  alwaysShowDone={true} // This will show Done button when any item is selected
/>
      </View>
  
        <View style={styles.inputContainer}>
        <Text style={styles.title}> Required qualification: { <Text style={{ color: isDark ? 'white' : 'red'}}>*</Text>} </Text>
          <TextInput
                  style={styles.input}
            onChangeText={text => handleChange('required_qualifications', text)}
            placeholderTextColor="gray"
            value={jobFormData.required_qualifications}
            multiline
              blurOnSubmit={false}
          />
        </View>


        <View style={styles.inputContainer}>
        <Text style={[styles.title]}>Required experience: { <Text style={{ color: isDark ? 'white' : 'red'}}>*</Text>} </Text>
          <CustomDropDownMenu
        data={ExperienceOptions}
            onSelect={handleExperienceSelect}
          selectedItem={jobFormData.experience_required}
  setSelectedItem={(item) => handleChange('experience_required', item)}

            placeholderTextColor="gray"
          />
        </View>

        <View style={styles.inputContainer}>

        <Text style={styles.title}>Required speicializations: { <Text style={{ color: isDark ? 'white' : 'red'}}>*</Text>}</Text>
          <TextInput
               style={styles.input}
            multiline
            onChangeText={text => handleChange('speicializations_required', text)}
            placeholderTextColor="gray"
            value={jobFormData.speicializations_required}

          />
        </View>

         <Text style={styles.title}>Company Contact Number:</Text>
 <View style={styles.inputContainer}>
  <TextInput
    style={[styles.input, { height: 50 }]} // Adjust height as needed
    onChangeText={text => handleChange('company_contact_number', `+91${text}`)}
    keyboardType="phone-pad" 
    maxLength={10} 

    placeholderTextColor="gray"
  />
</View>

        <View style={styles.inputContainer}>
        <Text style={styles.title}>Work location: { <Text style={{ color: isDark ? 'white' : 'red'}}>*</Text>} </Text>
        <CustomIndustry
        label="Select work locations"
        data={CITIES}
        onSelect={(selectedCities) => {
          // Join selected cities with commas and update form data
          handleChange("working_location", selectedCities.join(', '));
        }}
        selectedItems={
          jobFormData.working_location 
            ? jobFormData.working_location.split(', ').filter(city => city.trim() !== '')
            : []
        }
        maxSelections={5}
     
        alwaysShowDone={true}
      />
      
        </View>
     


        <View style={styles.inputContainer}>
        <Text style={[styles.title]}>Salary package: { <Text style={{ color: isDark ? 'white' : 'red'
 }}>*</Text>} </Text>
          <CustomDropDownMenu
          data={salaryOptions}
  onSelect={handlePackageSelect}
  selectedItem={jobFormData.Package}
  setSelectedItem={(item) => handleChange('Package', item)}
          />
        </View>

    


 

   

        <View style={styles.inputContainer}>
        <Text style={styles.title}>Job description: { <Text style={{ color: isDark ? 'white' : 'red'}}>*</Text>} </Text>
          <TextInput
            style={styles.input}
            multiline
            onChangeText={text => handleChange('job_description', text)}
            value={jobFormData.job_description}
            placeholderTextColor="gray"
          />
        </View>

    
        <View style={styles.inputContainer}>
        <Text style={styles.title}>Required languages:</Text>
          <TextInput
                style={styles.input}
                multiline
            onChangeText={text => handleChange('preferred_languages', text)}
            placeholderTextColor="gray"
            value={jobFormData.preferred_languages}
          />
        </View>

    

        <TouchableOpacity

  style={[styles.buttonContainer, isButtonDisabledupdate && { opacity: 0.5 }]}
                  onPress={JobPostHandle}
                  disabled={isButtonDisabledupdate} 

                  
                >
                
                  {isLoading ? (
                    <ActivityIndicator size={20} color={isDark?"white":"#075cab"} 
 />
                  ) : (
                    <Text style={styles.button}>Post</Text>
                  )}
                </TouchableOpacity>
        <Message3
          visible={showModal}
          onClose={() => setShowModal(false)}  // Optional if you want to close it from outside
          onCancel={handleStay}  // Stay button action
          onOk={handleLeave}  // Leave button action
          title="Are you sure?"
          message="Your updates will be lost if you leave this page. This action cannot be undone."
          iconType="warning"  // You can change this to any appropriate icon type
        />
      </KeyboardAwareScrollView>

    </SafeAreaView>
 
  );
};


const getStyles = (isDark) =>
  StyleSheet.create({
  container: {
flex:1,
backgroundColor:isDark?"black":"whitesmoke",

  },
  scrollViewContainer:{
paddingBottom:"50%",
padding:10,
backgroundColor:isDark?"black":"whitesmoke",
  },
  container1: {
    padding: 10,
    backgroundColor:isDark?"black":"whitesmoke",
    justifyContent: 'center',

  },
   dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},




  backButton:{
    alignSelf: 'flex-start',
padding:10


    
  }
,
  heading: {
    fontSize: 20,
    color: isDark?"white":"#075cab",
    textAlign: 'center',
    marginVertical: 20,
  },
 
  buttonContainer: {
    alignSelf: 'center', // Centers the button
    width: 90, // Adjusts the button width to be smaller
    paddingVertical: 5,

    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  
    borderColor:isDark?"white":"#075cab",
    borderWidth: 1,
    marginVertical: 10,
    marginHorizontal:30
  },
  button: {
  color:isDark?"white":"#075cab",

    fontWeight: '600',
    fontSize: 16,

  },

  inputContainer: {
  marginBottom: 20,  // controls space between fields
},
 input: {
  paddingVertical: 8,
  paddingHorizontal: 10,
  borderRadius: 5,
  backgroundColor: 'white',
  fontSize: 15,
  color: isDark ? 'white' : 'black',
  backgroundColor: isDark ? '#2c2c2e' : 'white', 
  textAlignVertical: 'top',
  // height:40
},
title: {
  marginBottom: 8, // ✅ Replace with proper spacing
  color: isDark?"white":"black",
  fontSize: 15,
  fontWeight: '500',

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

export default AdminJobpostScreen

