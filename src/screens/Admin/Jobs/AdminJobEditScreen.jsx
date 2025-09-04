import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { View, TextInput, Text,ToastAndroid, TouchableOpacity, StyleSheet, ScrollView, Alert, SafeAreaView, Keyboard, ActivityIndicator } from 'react-native';




import { useFocusEffect, useNavigation } from '@react-navigation/native';
import CustomDropDownMenu from '../../../components/CustomDropdown'; // Ensure this is imported
import { CITIES, ExperienceType, HireType, industryType, industryTypeAndExpertise, SalaryType } from '../../../assets/Constants'; // Import constants
import Icon from 'react-native-vector-icons/MaterialIcons';


import Message3 from '../../../components/Message3';
import api from '../../../apiClient';
import { UserContext } from '../../../UserContext';
import { markPostUpdated } from '../../jobSlice';
import { useDispatch } from 'react-redux';
import { useTheme } from '../../ThemeContext';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import CustomIndustry from '../../../components/CustomIndustry';
import { EventRegister } from 'react-native-event-listeners';

const AdminJobEditScreen = ({ route }) => {
  const { post } = route.params;
 
  const navigation = useNavigation();
  const scrollViewRef = useRef(null);

  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);

  const [isLoading, setIsLoading] = useState(false); // Track loading state

  const [jobEditFormData, setJobEditFormData] = useState({
    job_title: "",
    industry_type: "",
    job_description: "",
    experience_required: "",
    speicializations_required: "",
    Package: "",
    required_expertise: "",
    required_qualifications:"",
    working_location:"",
    preferred_languages:""
  });
  const [hasChanges, setHasChanges] = useState(false); // Track if there are unsaved changes
  const [showModal, setShowModal] = useState(false);   // Track visibility of your custom alert
const {userId}=useContext(UserContext)

const industryOptions = Object.keys(industryTypeAndExpertise);
  
// State to store expertise options based on selected industry
const [expertiseOptions, setExpertiseOptions] = useState([]);
useEffect(() => {
  if (post) {
    setJobEditFormData({
      job_title: post.job_title || "",
      industry_type: post.industry_type || "",
      preferred_languages: post.preferred_languages || "",
      job_description: post.job_description || "",
      experience_required: post.experience_required || "",
      speicializations_required: post.speicializations_required || "",
      Package: post.Package || "",
      required_expertise: post.required_expertise || "", // Ensure this is set
      required_qualifications: post.required_qualifications || "",
      working_location: post.working_location || "",
    });
    
    if (post.industry_type && industryTypeAndExpertise[post.industry_type]) {
      setExpertiseOptions(industryTypeAndExpertise[post.industry_type]);
    }
  }
}, [post]);

  const handleChange = (key, value) => {
    if (value.startsWith(" ")) {
      ToastAndroid.show("Spaces are not allowed!", ToastAndroid.SHORT);
      return;
    }
  
    const trimmedValue = value.replace(/^\s+/, "");
    
    const updatedFormData = {
      ...jobEditFormData,
      [key]: trimmedValue,
    };
  
    setJobEditFormData(updatedFormData);
    setIsButtonDisabledupdate(true);
    // Check if form is changed and update button state
    const hasChanged = checkIfFormChanged(updatedFormData);
    setHasChanges(hasChanged);  // Update the hasChanges flag
    setIsButtonDisabledupdate(!hasChanged); // Disable button if no changes
  };
  
  
  const [errors, setErrors] = useState({});
  useEffect(() => {
    setIsButtonDisabledupdate(true);
  }, []);
  
  // Handle job post update



const [isButtonDisabledupdate, setIsButtonDisabledupdate] = useState(false);


const JobEditHandle = async () => {
  if (isButtonDisabledupdate) return;
  setIsButtonDisabledupdate(true);
  setTimeout(() => setIsButtonDisabledupdate(false), 5000);
  setIsLoading(true);
  
  try {
    // Clean and prepare the working_location data
    const cleanedWorkingLocation = jobEditFormData.working_location
      ? jobEditFormData.working_location
          .split(',')
          .map(city => city.trim())
          .filter(city => city !== '')
          .join(',')
      : "";

    // Trim and validate form data
const trimmedData = {
  job_title: typeof jobEditFormData.job_title === 'string' ? jobEditFormData.job_title.trim() : "",
  industry_type: typeof jobEditFormData.industry_type === 'string' ? jobEditFormData.industry_type.trim() : "",
  job_description: typeof jobEditFormData.job_description === 'string' ? jobEditFormData.job_description.trim() : "",
  experience_required: typeof jobEditFormData.experience_required === 'string' ? jobEditFormData.experience_required.trim() : "",
  speicializations_required: typeof jobEditFormData.speicializations_required === 'string' ? jobEditFormData.speicializations_required.trim() : "",
  Package: typeof jobEditFormData.Package === 'string' ? jobEditFormData.Package.trim() : "",
  required_expertise: typeof jobEditFormData.required_expertise === 'string' ? jobEditFormData.required_expertise.trim() : "",
  required_qualifications: typeof jobEditFormData.required_qualifications === 'string' ? jobEditFormData.required_qualifications.trim() : "",
  working_location: cleanedWorkingLocation,
  preferred_languages: typeof jobEditFormData.preferred_languages === 'string' ? jobEditFormData.preferred_languages.trim() : ""
};

    // Validate all fields
    const errors = {};
    Object.entries(trimmedData).forEach(([key, value]) => {
      if (!value && key !== "preferred_languages") {
        errors[key] = true;
      }
    });

    if (Object.keys(errors).length > 0) {
      setErrors(errors);
      ToastAndroid.show("All fields are required", ToastAndroid.SHORT);
      setIsLoading(false);
      return;
    }

    setErrors({});
    setHasChanges(false);

    // Send to API
    const response = await api.post('/updateAJobPost', {
      command: "updateJobPost",
      company_id:post.company_id,
      post_id: post.post_id,
      ...trimmedData
    });

    if (response.data.status === "success") {


      ToastAndroid.show("Job post updated successfully!", ToastAndroid.SHORT);
      navigation.goBack();
    } else {
      ToastAndroid.show(response.data.errorMessage || "Update failed", ToastAndroid.SHORT);
    }
  } catch (error) {
    ToastAndroid.show(error.message || "Network error occurred", ToastAndroid.SHORT);
  } finally {
    setIsLoading(false);
  }
};

  const handleLeave = () => {
    setHasChanges(false); // Reset changes flag
    setShowModal(false); // Close the modal immediately
    
    // Navigate back to the previous screen
    setTimeout(() => {
      // If you're just going back to the previous screen:
      navigation.goBack();
 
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




  const requiredQualificationsRef = useRef(null);
  const requiredExpertiseRef = useRef(null);
  const specializationsRequiredRef = useRef(null);
  const workingLocationRef = useRef(null);
  const LanguagesRef = useRef(null);

    // Edit icon press handlers
    const handleEditPress = (ref) => {
      ref.current.focus(); // Focus on the respective TextInput when edit icon is pressed
    };
  

  useFocusEffect(
    useCallback(() => {

      if (scrollViewRef.current) {
        // Scroll to the top after fetching companies
        scrollViewRef.current.scrollTo({ x: 0, y: 0, animated: false });
      }
    }, [])
  );

const checkIfFormChanged = (newData) => {
  const originalData = {
    job_title: post?.job_title || "",
    industry_type: post?.industry_type || "",
    job_description: post?.job_description || "",
    experience_required: post?.experience_required || "",
    speicializations_required: post?.speicializations_required || "",
    Package: post?.Package || "",
    required_expertise: post?.required_expertise || "",
    required_qualifications: post?.required_qualifications || "",
    working_location: post?.working_location || "",
    preferred_languages: post?.preferred_languages || ""
  };

  for (const key in newData) {
    // Safely get and compare trimmed values
    const newValue = typeof newData[key] === 'string' ? newData[key].trim() : "";
    const originalValue = typeof originalData[key] === 'string' ? originalData[key].trim() : "";
    
    if (newValue !== originalValue) {
      return true;
    }
  }

  return false;
};
  
  const handleIndustryChange = (selected) => {
    const selectedIndustry = selected[0]; // Get the selected industry
    const updatedFormData = {
      ...jobEditFormData,
      industry_type: selectedIndustry,
      required_expertise: "", // Reset expertise when industry changes
    };
    
    setJobEditFormData(updatedFormData);
    
    // Update expertise options based on selected industry
    if (selectedIndustry && industryTypeAndExpertise[selectedIndustry]) {
      setExpertiseOptions(industryTypeAndExpertise[selectedIndustry]);
    } else {
      setExpertiseOptions([]);
    }
    
    setIsButtonDisabledupdate(true);
    const hasChanged = checkIfFormChanged(updatedFormData);
    setHasChanges(hasChanged);
    setIsButtonDisabledupdate(!hasChanged);
  };

  const handleExpertiseChange = (selected) => {
    // Join selected items with comma if multiple, or take single item
    const expertiseValue = selected.join(', ');
    
    const updatedFormData = {
      ...jobEditFormData,
      required_expertise: expertiseValue,
    };
    
    setJobEditFormData(updatedFormData);
    setIsButtonDisabledupdate(true);
    const hasChanged = checkIfFormChanged(updatedFormData);
    setHasChanges(hasChanged);
    setIsButtonDisabledupdate(!hasChanged);
  };


  return (
    <SafeAreaView  style={styles.container5}>

<TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Icon name="arrow-back" size={24} color={isDark?"white":"#075cab"}     />
      </TouchableOpacity>
   
  
<View style={styles.divider} />
    <KeyboardAwareScrollView
            extraScrollHeight={270} // Adjust as needed
         enableOnAndroid={true} // Important for Android
              keyboardShouldPersistTaps="always"
showsVerticalScrollIndicator={false}


    contentContainerStyle={{paddingBottom:50}}
    style={[styles.container,{padding:10}]}

        >

      <Text  style={{textAlign:'center',fontSize:19,fontWeight:"500", color: isDark?"white":"#075cab",

marginVertical:10}}>Edit a job</Text>
        <View style={styles.inputstyle}>
          <Text style={[styles.title]}>Job title: { <Text style={{ color: isDark?"white":"red" }}>*</Text>}</Text>
          <TextInput
            style={styles.input}
            multiline
            editable={false}
            onChangeText={text => handleChange('job_title', text)}
            placeholderTextColor="gray"
         
            defaultValue={jobEditFormData.job_title}
          />
        </View>





        <View style={styles.inputstyle}>
        <Text style={[styles.title]}>Industry type: { <Text style={{ color: isDark?"white":"red"}}>*</Text>}</Text>
        <CustomIndustry
          data={industryOptions}
          onSelect={handleIndustryChange}
          selectedItems={jobEditFormData.industry_type ? [jobEditFormData.industry_type] : []}
          singleSelection={true}
          placeholder="Select industry type"
        />
        </View>


      <View style={styles.inputstyle}>
          <Text style={[styles.title]}>Required expertise: { <Text style={{ color: isDark?"white":"red"}}>*</Text>} </Text>
     
  <CustomIndustry
  data={expertiseOptions}
  onSelect={(selected) => handleExpertiseChange(selected)}
  selectedItems={
    jobEditFormData.required_expertise 
      ? typeof jobEditFormData.required_expertise === 'string' 
        ? jobEditFormData.required_expertise.split(', ') 
        : []
      : []
  }
  maxSelections={3}
  placeholder={jobEditFormData.industry_type ? "" : ""}
  disabled={!jobEditFormData.industry_type}
  alwaysShowDone={true}
/>
        

</View>
        <View style={styles.inputstyle}>
          <Text style={[styles.title]}>Required qualifications: { <Text style={{ color: isDark?"white":"red"}}>*</Text>}</Text>
          <View style={styles.inputWithIconContainer}>
          <TextInput
           ref={requiredQualificationsRef}
           style={styles.input}
           multiline
            value={jobEditFormData.required_qualifications}
            placeholderTextColor="gray"
        
            onChangeText={text => handleChange('required_qualifications', text)}
            defaultValue={jobEditFormData.required_qualifications}
          />
            <TouchableOpacity
      style={styles.editIcon}
      onPress={() => handleEditPress(requiredQualificationsRef)}
    >

<Icon name="edit" size={20} color={isDark?"white":"#075cab"}  />
    </TouchableOpacity>
  </View>
</View>

  


  <Text style={[styles.title]}>Required experience: { <Text style={{ color: isDark?"white":"red"}}>*</Text>}</Text>
        <View style={styles.inputstyle}>
      
          <CustomDropDownMenu
               
                          data={ExperienceType.map(item => item.label)} 
                    
                           onSelect={(selectedLabel) => {
                 const selectedItem = ExperienceType.find(item => item.label === selectedLabel);
                 if (selectedItem) {
                   handleChange('experience_required', selectedItem.label);
                 }
               }}
                         selectedItem={jobEditFormData.experience_required}
               setSelectedItem={(selectedLabel) => {
                 const selectedItem = ExperienceType.find(item => item.label === selectedLabel);
                 if (selectedItem) {
                   handleChange('experience_required', selectedItem.label);
                 }
               }}
            placeholder={jobEditFormData.experience_required || ""} // Show the current value or placeholder
          />
        </View>
        
        <Text style={[styles.title]}> Required speicializations: { <Text style={{ color: isDark?"white":"red"}}>*</Text>} </Text>
        <View style={styles.inputstyle}>
          <View style={styles.inputWithIconContainer}>
          <TextInput
           ref={specializationsRequiredRef} 
           style={styles.input}
           multiline
            value={jobEditFormData.speicializations_required}
            placeholderTextColor="gray"
           
            onChangeText={text => handleChange('speicializations_required', text)}
            defaultValue={jobEditFormData.speicializations_required}
          />
            <TouchableOpacity
      style={styles.editIcon}
      onPress={() => handleEditPress(specializationsRequiredRef)}
    >

<Icon name="edit" size={20} color={isDark?"white":"#075cab"}  />
    </TouchableOpacity>
  </View>
</View>

<Text style={[styles.title]}>Work location: { <Text style={{ color: isDark?"white":"red"}}>*</Text>}</Text>
        <View style={styles.inputstyle}>
       
          <CustomIndustry
  
    data={CITIES}
    onSelect={(selectedCities) => {
    handleChange('working_location', selectedCities.join(', '));
  }}
  selectedItems={
    jobEditFormData.working_location 
      ? jobEditFormData.working_location.split(',').map(city => city.trim()).filter(city => city !== '')
      : []
  }
    maxSelections={5}

    alwaysShowDone={true}
 
  
  />
     
   
</View>

<Text style={[styles.title]}>Salary package: { <Text style={{ color: isDark?"white":"red"}}>*</Text>}</Text>
        <View style={styles.inputstyle}>
          <CustomDropDownMenu
                   data={SalaryType.map(item => item.label)} // Convert to array of strings
           onSelect={(selectedLabel) => {
             const selectedItem = SalaryType.find(item => item.label === selectedLabel);
             if (selectedItem) {
               handleChange('Package', selectedItem.label);
             }
           }}
           selectedItem={jobEditFormData.Package}
           setSelectedItem={(selectedLabel) => {
             const selectedItem = SalaryType.find(item => item.label === selectedLabel);
             if (selectedItem) {
               handleChange('Package', selectedItem.label);
             }
           }}
            placeholder={jobEditFormData.Package || ""} // Show the current value or placeholder
          />
        </View>


        <Text style={[styles.title]}>Job description: { <Text style={{ color: isDark?"white":"red" }}>*</Text>} </Text>
        <View style={styles.inputstyle}>
          <View style={styles.inputWithIconContainer}>
          <TextInput
           ref={workingLocationRef}
           style={styles.input}
           multiline
            placeholderTextColor="gray"
            onChangeText={text => handleChange('job_description', text)}
            defaultValue={jobEditFormData.job_description}
            value={jobEditFormData.job_description}
          />
          <TouchableOpacity
      style={styles.editIcon}
      onPress={() => handleEditPress(workingLocationRef)}
    >

      <Icon name="edit" size={20} color={isDark?"white":"#075cab"}  />
    </TouchableOpacity>
  </View>
</View>

    
      


<Text style={styles.title}>Required languages: </Text>
<View style={styles.inputstyle}>
        <View style={styles.inputWithIconContainer}>
          <TextInput
           style={styles.input}
           multiline
            ref={LanguagesRef}
            placeholderTextColor="gray"
            value={jobEditFormData.preferred_languages}
            onChangeText={text => handleChange('preferred_languages', text)}
            defaultValue={jobEditFormData.preferred_languages}
          />
      <TouchableOpacity
      style={styles.editIcon}
      onPress={() => handleEditPress(LanguagesRef)}
    >

<Icon name="edit" size={20} color={isDark?"white":"#075cab"}  />
    </TouchableOpacity>
  </View>
</View>


<View  style={{flexDirection:"row",justifyContent:'space-evenly', top:20 }}>



        <TouchableOpacity
      
    style={[styles.button, isButtonDisabledupdate && { opacity: 0.5 }]}
  
  
                  onPress={JobEditHandle}
                  disabled={isButtonDisabledupdate}
                >
                  {isLoading ? (
                    <ActivityIndicator size={20} color={isDark?"white":"#075cab"}   />
                  ) : (
                    <Text style={styles.textSign}>Update</Text>
                  )}
                </TouchableOpacity>




</View>
       


      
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
const getStyles = (isDark) =>StyleSheet.create({
  container4: {
    flexGrow: 1,
  backgroundColor:isDark?"black":"white",
    justifyContent: 'center',
    padding: 5,

  },
  backButton:{
    alignSelf: 'flex-start',
padding:10

  
  },
  container5: {
   flex:1,
    backgroundColor:isDark?"black":"whitesmoke",

  },

  container: {
flex:1,

    backgroundColor:isDark?"black":"whitesmoke",
 
  },
  delteButton: {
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
  title: {
    marginBottom: 8, // ✅ Replace with proper spacing
    color: isDark?"#ddd":"black",
    fontSize: 15,
    fontWeight: '500',
  },
  heading: {
    fontSize: 20,
    fontWeight: '500',
    color: isDark?"white":"#075cab",
    textAlign: 'center',
    marginBottom: 20,
  },
  inputstyle: {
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
    flex:1
  },
  divider: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},

  inputWithIconContainer: {
  flexDirection: 'row',
  alignItems: 'flex-start',
  borderRadius: 8,
  backgroundColor: isDark ? '#2c2c2e' : 'white', 
  padding: 5,
  position: 'relative',
},

editIcon: {
  marginLeft: 8,
  marginTop: 5,
},
  button: {
    alignSelf: 'center', // Centers the button
    width: 90, // Adjusts the button width to be smaller
    paddingVertical: 5,

    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#075cab',
    borderColor:isDark?"#fff":"#075cab",
    borderWidth: 1,
    marginVertical: 10,
  },
  inBut: {
    backgroundColor: '#007bff',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  textSign: {
    color: isDark?"white":"#075cab",
    fontWeight: '500',
    fontSize: 16,
  },
  label: {
    color: isDark?"white":"#075cab",
    fontWeight: '500',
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
  minHeight: 45, // Match approximate height of TextInput
},

  dropdownButtonText: {
    fontSize: 15,
    color: isDark?"white":"black",
  textAlign: 'left',

  },
  dropdownItem: {
    padding: 10,
    backgroundColor:isDark?"fff":"#fff",

  },
  dropdownItemText: {
    fontSize: 15,
    color: isDark?"white":"black",
  marginLeft: 5,


  },
  delete: {
    color: '#FF0000',
    color: isDark?"white":"#FF0000",
    fontWeight: '600',
    fontSize: 16,
  }
});

export default AdminJobEditScreen

