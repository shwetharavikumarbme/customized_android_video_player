
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity,SafeAreaView, Image, ToastAndroid,RefreshControl } from 'react-native';
import CustomDropdown from '../../components/CustomDropdown';
import { useNavigation } from '@react-navigation/native';

import Icon from 'react-native-vector-icons/MaterialIcons'; 
import image from '../../images/homepage/logo.jpeg'
import FastImage from 'react-native-fast-image';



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


const ProfileTypeScreen = () => {

  const navigation = useNavigation();
  const [userType, setUserType] = useState(''); // 'normal' or 'company'
  const [selectedProfile, setSelectedProfile] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  // Profiles for company users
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

  // Profiles for individual users
  const normalProfiles = Object.keys(ProfileSelect).filter(profile =>
    !companyProfiles.includes(profile)
  );




  const handleUserTypeSelect = (type) => {
    const selectedType = type === 'Business' ? 'Business' : 'Individual';
    setUserType(selectedType);
    setSelectedProfile(''); // Clear the selected profile when changing user type
    setSelectedCategory(''); // Reset category selection
  };


const profiles = userType === 'Business' ? companyProfiles.concat("Others") : userType === 'Individual' ? normalProfiles : [];

  const categories = selectedProfile ? ProfileSelect[selectedProfile] : [];
  const [resendToastShown, setResendToastShown] = useState(false);

  const handleSubmit = () => {
    
    if (resendToastShown) return; // prevent repeated messages

  setResendToastShown(true);
  setTimeout(() => setResendToastShown(false), 5000); // allow next toast after 5 sec

    if (!userType) {
     
      ToastAndroid.show("User type is required",ToastAndroid.SHORT)
      return;
    }
  
    if (!selectedProfile) {
 
      ToastAndroid.show("Profile is required",ToastAndroid.SHORT)
      return;
    }
  
    if (!selectedCategory) {
   
      ToastAndroid.show("Category is required",ToastAndroid.SHORT)
      return;
    }
  
    // Continue to the next screen if everything is valid
    navigation.navigate('EnterPhone', { userType, selectedProfile, selectedCategory });
  };
  


  const onRefresh = async () => {
    setRefreshing(true);
    
    // Reset form when refreshing
    setUserType('');
    setSelectedProfile('');
    setSelectedCategory('');
    
    // Simulate a data fetch or API call (if needed)
    // If you're fetching data, you can call an API here, for example:
    try {
      // Simulating an async data fetch with setTimeout
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate 1 second delay
      // Fetch new data or do any other necessary operations here
    } catch (error) {
      // console.error("Error during refresh:", error);
    } finally {
      setRefreshing(false);
    }
  };
  
  return (
  
 




    <View style={{flex:1}}>

    <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Icon name="arrow-back" size={24} color="#075cab"  />
      </TouchableOpacity>

<View style={styles.dividerMain} />

      <ScrollView style={{backgroundColor:'white',padding:40}}  refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#075cab']} />
        }>
        <View style={styles.imageContainer}>
          <FastImage source={image} style={styles.logo} />
        </View>

        <Text style={styles.title}>Let's get started</Text>

        {/* User Type Selection */}
        
          <CustomDropdown
            label="User Type"
            data={['Individual', 'Business']}
            onSelect={handleUserTypeSelect}
              containerStyle={styles.dropdownContainer}
  dropdownStyle={styles.dropdown}

                 selectedItem={userType}
          setSelectedItem={setUserType}
          />
 

        {/* Profile Selection */}
        <CustomDropdown
          label="Profile"
          data={profiles}
          onSelect={(profile) => {
            setSelectedProfile(profile);
            setSelectedCategory(''); // Reset category when profile changes
          }}
          disabled={!userType} // Disable if no user type is selected
         containerStyle={styles.dropdownContainer}
  dropdownStyle={styles.dropdown}
          selectedItem={selectedProfile}
          setSelectedItem={setSelectedProfile}
        />

        {/* Category Selection */}
        <CustomDropdown
          label="Category"
          data={categories}
          onSelect={(category) => setSelectedCategory(category)}
          disabled={!selectedProfile} // Disable if no profile is selected
     containerStyle={styles.dropdownContainer}
  dropdownStyle={styles.dropdown} 
          selectedItem={selectedCategory}
          setSelectedItem={setSelectedCategory}
        />

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            styles.buttonContainer,
            !userType || !selectedProfile || !selectedCategory ? styles.disabledButton : null,
          ]}
          onPress={handleSubmit}
         
        >
          <Text style={styles.buttonText}>Submit</Text>
        </TouchableOpacity>
      </ScrollView>

    </View>
   

  );
};

const styles = StyleSheet.create({
  safeArea: {
    // flex: 1,
    backgroundColor: '#075cab',
  },
  container: {
padding:10
   
  },
  title: {
    fontSize: 22,
    fontWeight: '500',
    color: '#075cab',
    marginBottom: 20,
    textAlign: 'center',
    top: -10,
  },
  buttonContainer: {
    alignSelf: 'center', // Centers the button
    width: 120, // Adjusts the button width to be smaller
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: 'gray',
    borderWidth: 0.5,
    marginVertical: 20,
  },
  buttonText: {
    color: '#075cab',
    fontSize: 17,
    fontWeight: '500',
  },
  imageContainer: {
    alignItems: 'center',
    backgroundColor: 'white',
    marginVertical: 20, // Add margin to space out the image
    
  },
  logo: {
    width: 200, // Adjust size of the image
    height: 200, // Adjust size of the image
    resizeMode: 'contain', // Ensures the image retains its aspect ratio
    backgroundColor: 'white',
  },
  backButton:{
    alignSelf: 'flex-start',
padding:10

   
      },

     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
backgroundColor: '#ccc',           // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},
    dropdownContainer: {
        marginBottom: 20,
        marginTop: 15,
        borderRadius: 20
    },
    dropdown: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderColor: 'gray',
        borderWidth: 0.5,
        backgroundColor:"white",
        paddingVertical: 10,  // Increased vertical padding to adjust height
        paddingHorizontal: 12,
        borderRadius: 15,
    },
  disabledButton: {
    backgroundColor: 'white',
  },

});

export default ProfileTypeScreen;