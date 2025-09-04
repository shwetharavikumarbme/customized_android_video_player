import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { View, Image, StyleSheet, TouchableOpacity, Text, Alert, Linking, ScrollView, ToastAndroid, SafeAreaView, ActivityIndicator, Modal, Button, Dimensions } from 'react-native';
import axios from 'axios';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Message from '../../components/Message';
import { WebView } from 'react-native-webview';
import defaultImage from '../../images/homepage/dummy.png';
import femaleImage from '../../images/homepage/female.jpg';
import { EventRegister } from "react-native-event-listeners";
import api from '../../apiClient';
import { UserContext } from '../../UserContext';
import { useTheme } from '../ThemeContext';

import PdfPreviewCard from '../../components/PdfPreviewCard';
import fetchSignedUrls from '../../components/fetchSignedUrls';
import { getColorForInitial, getInitials } from '../../assets/DefaultNames';
const screenWidth = Dimensions.get('window').width;
const UserJobProfilescreen = () => {
  const navigation = useNavigation();
  const [profile, setProfile] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [resumeUrl, setResumeUrl] = useState(null);
const{userId}=useContext(UserContext)
  const scrollViewRef = useRef(null);
  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';
  // console.log("isDark",isDark)
  const styles = useMemo(() => getStyles(isDark), [isDark]);

  const [modalVisible, setModalVisible] = useState(false); // State to control the modal visibility

  const [modalTitleDelete, setModalTitleDelete] = useState('');
  const [modalMessageDelete, setModalMessageDelte] = useState('');
  const [modalVisibleresume, setModalVisibleresume] = useState(false); 
  // Handle delete confirmation
  const handleDelete1 = async () => {
    setModalTitleDelete('Confirm Deletion');
    setModalMessageDelte("Are you sure you want to delete this job profile? Deleting it will remove all job applications,this action cannot be undone.");
    setModalVisible(true);
  };

  // Handle cancellation
  const onCancel = () => {
    setModalVisible(false);
  };

  useFocusEffect(
    useCallback(() => {

      if (scrollViewRef.current) {
        // Scroll to the top after fetching companies
        scrollViewRef.current.scrollTo({ x: 0, y: 0, animated: false });
      }
    }, [])
  );


 




    useEffect(() => {
      const listener = EventRegister.addEventListener("profileUpdated", () => {

        fetchProfile();  // Fetch and log updated profile
      });
    
      return () => EventRegister.removeEventListener(listener); // Cleanup on unmount
    }, [userId]);

  const onDeleteConfirm = async () => {
    try {
      const response = await api.post('/deleteJobProfile', {
        command: 'deleteJobProfile',
        user_id: userId,
        resume_key: resumeUrl
      });

      if (response.data.status === 'success') {
    
        await AsyncStorage.removeItem('profileCreated');
        ToastAndroid.show("Your job profile has been successfully deleted", ToastAndroid.LONG);


        navigation.goBack();
      } else {
    
        ToastAndroid.show("Deletion Error: Failed to delete the profile.", ToastAndroid.LONG);


      }
    } catch (error) {
   
      ToastAndroid.show("Network error.", ToastAndroid.LONG);


    }

  };
const[loading,setLoading]=useState(false)
const fetchProfile = async () => {
  setLoading(true);
  try {
    const response = await api.post('/getJobProfiles', {
      command: 'getJobProfiles',
      user_id: userId,
    });

    if (response.data.status === 'success') {
      const profileData = response.data.response[0];
console.log("profileData",profileData)
      if (profileData) {
        setProfile(profileData);

        // Prepare a dummy array to pass into fetchSignedUrls
        const fileItems = [{ id: 'profileImage', fileKey: profileData.fileKey }];
        const resumeItems = [{ id: 'resume', fileKey: profileData.resume_key }];

        const [imageUrls, resumeUrls] = await Promise.all([
          fetchSignedUrls(fileItems, 'id'),
          fetchSignedUrls(resumeItems, 'id'),
        ]);

        if (imageUrls['profileImage']) {
          setImageUrl(imageUrls['profileImage']);
        }
        if (resumeUrls['resume']) {
          setResumeUrl(resumeUrls['resume']);
        }
      } else {
        setProfile(null);
      }
    } else {
      setProfile(null);
    }
  } catch (error) {
    setProfile(null);
  } finally {
    setLoading(false);
  }
};



  useEffect(() => {
    if (userId) {
      fetchProfile();
    }
  }, [userId]); // Runs when `userId` changes
  
  

  const openResumeModal = () => {
    if (resumeUrl) {
      setModalVisibleresume(true);
    } else {
      Alert.alert('Error', 'Resume not available.');
    }
  };
  

  
  const handleUpdate = () => {
    navigation.navigate('UserJobProfileUpdate', { profile, imageUrl });
  };


  return (

    <>
 {


loading?(
  <View style={{ 
 backgroundColor:isDark?"black":"#fff",  textAlign: "center",justifyContent:'center',alignContent:'center', flex:1, fontSize: 18, fontWeight: '400'}}>
    <ActivityIndicator    size="large"  color={isDark?"white":"#075cab"} 
    />
  </View>
):(

  <SafeAreaView style={styles.container} >
<View  style={{flexDirection:'row',justifyContent:'space-between',padding:10}}>
<TouchableOpacity style={{
     
      }} onPress={() => navigation.goBack()}>
        <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"}  />
      </TouchableOpacity>



      {profile ? (
  <TouchableOpacity style={styles.createButton} onPress={handleUpdate}>
    <Icon name="account-edit" size={20} color={isDark?"white":"#075cab"}  />
    <Text style={styles.buttonText}>Update</Text>
  </TouchableOpacity>
) : (
  <TouchableOpacity
    style={styles.createPostButton}
    onPress={() => navigation.navigate('UserJobProfileCreate')}
  >
    <Icon name="plus-circle-outline" size={20} color={isDark?"white":"#075cab"}  />
    <Text style={styles.buttonText}>Create</Text>
  </TouchableOpacity>
)}

</View>


 <View style={styles.dividerMain} />




      <View style={styles.container3} >

      {profile === null ? (
          
          <View style={styles.noResultContainer}>
                    <Text style={styles.noResultText}> Create your job profile</Text>
                  </View>
                ) : (
        <ScrollView contentContainerStyle={styles.scrollViewContainer} style={{elevation:1,backgroundColor:isDark?"black":"whitesmoke",}} showsVerticalScrollIndicator={false} showsHorizontalScrollIndicator={false} ref={scrollViewRef}>
   
            
      
            <View style={[styles.postContainer]}>
         <View style={[styles.imageContainer, { alignItems: 'center' }]}>
  {imageUrl ? (
    <Image
      source={{ uri: imageUrl }}
      style={styles.image}
      resizeMode='cover'
    />
  ) : (
    <View style={[
      styles.image,
      styles.largeInitialsContainer,
      { backgroundColor: getColorForInitial(getInitials(profile?.first_name, profile?.last_name)) }
    ]}>
      <Text style={styles.largeInitialsText}>
        {getInitials(profile?.first_name)}
      </Text>
    </View>
  )}
</View>
              <View style={styles.Heading}>

                <Text style={styles.title}>{profile.first_name.trimStart().trimEnd()} {profile.last_name || ""}</Text>

                <View style={styles.textContainer}>
                  <Text style={styles.label}>Email ID   </Text>
                  <Text style={styles.colon}>:</Text>
                  <Text style={styles.value}>{profile.user_email_id || ""}
                  </Text>
                </View>

                <View style={styles.textContainer}>
                  <Text style={styles.label}>Phone no.       </Text>
                  <Text style={styles.colon}>:</Text>
                  <Text style={styles.value}>{profile.user_phone_number || ""}
                  </Text>
                </View>

                <View style={styles.textContainer}>
                  <Text style={styles.label}>Location         </Text>
                  <Text style={styles.colon}>:</Text>

                  <Text style={styles.value}>{profile.city} , {profile.state || ""}
                  </Text>
                </View>

            {profile.college ? (
  <View style={styles.textContainer}>
    <Text style={styles.label}>College</Text>
    <Text style={styles.colon}>:</Text>
    <Text style={styles.value}>{profile.college}</Text>
  </View>
) : null}



<View style={styles.textContainer}>
                  <Text style={styles.label}>Educational qualification                </Text>
                  <Text style={styles.colon}>:</Text>

                  <Text style={styles.value}>{profile.education_qualifications || ""}
                  </Text>
                </View>
                <View style={styles.textContainer}>
                  <Text style={styles.label}>Date of birth      </Text>
                  <Text style={styles.colon}>:</Text>

                  <Text style={styles.value}>{profile.date_of_birth }</Text>
                </View>

                <View style={styles.textContainer}>
                  <Text style={styles.label}>Gender                </Text>
                  <Text style={styles.colon}>:</Text>

                  <Text style={styles.value}>{profile.gender || ""}
                  </Text>
                </View>
                <View style={styles.textContainer}>
                  <Text style={styles.label}>Industry type                </Text>
                  <Text style={styles.colon}>:</Text>

                  <Text style={styles.value}>{profile.industry_type || ""}
                  </Text>
                </View>


                <View style={styles.textContainer}>
                  <Text style={styles.label}>Expert in              </Text>
                  <Text style={styles.colon}>:</Text>

                  <Text style={styles.value}>
                       {profile.expert_in
                                        ? profile.expert_in.split(',').map((loc, index) => (
                                            <Text key={index}>
                                              {loc.trim()}.
                                                     

                                              {"\n"}
                                            </Text>
                                          ))
                                        : ''}
                  </Text>
           
                </View>

                <View style={styles.textContainer}>
                  <Text style={styles.label}>Experience             </Text>
                  <Text style={styles.colon}>:</Text>

                  <Text style={styles.value}>{profile.work_experience || ""}
                  </Text>
                </View>

                <View style={styles.textContainer}>
                  <Text style={styles.label}>Preferred cities    </Text>
                  <Text style={styles.colon}>:</Text>

                  <Text style={[styles.value]}>
            

                          {profile.preferred_cities
                                        ? profile.preferred_cities.split(',').map((loc, index) => (
                                            <Text key={index}>
                                              {loc.trim()}.
                                               

                                              {"\n"}
                                            </Text>
                                          ))
                                        : ''}
                  </Text>
                </View>

                <View style={styles.textContainer}>
                  <Text style={styles.label}>Expected salary    </Text>
                  <Text style={styles.colon}>:</Text>

                  <Text style={styles.value}>{profile.expected_salary || ""}
                  </Text>
                </View>

                <View style={styles.textContainer}>
                  <Text style={styles.label}>Domain strength    </Text>
                  <Text style={styles.colon}>:</Text>

                  <Text style={styles.value}>{profile.domain_strength || ""}
                  </Text>
                </View>
                {profile.languages ? (
                <View style={styles.textContainer}>
                  <Text style={styles.label}>Languages known         </Text>
                  <Text style={styles.colon}>:</Text>

                  <Text style={[styles.value]}>
                           {profile.languages
                                        ? profile.languages.split(',').map((loc, index) => (
                                            <Text key={index}>
                                              {loc.trim()}.
                                                   

                                              {"\n"}
                                            </Text>
                                          ))
                                        : ''}
                  </Text>
                </View>
              ) : null}
            
              </View>
              <PdfPreviewCard resumeUrl={resumeUrl} resumeKey={profile.resume_key} />
              <TouchableOpacity style={styles.buttonDelete} onPress={handleDelete1}>
                <Text style={styles.buttonTextDelte}>Delete</Text>
              </TouchableOpacity>
            </View>
   
        </ScrollView>

)}
        <Message
          visible={modalVisible}
          onCancel={onCancel}
          onOk={onDeleteConfirm}
          title={modalTitleDelete}
          message={modalMessageDelete}
          iconType="warning"
        />
      </View>
    </SafeAreaView>



)}
    </>
   
  );
};
const getStyles = (isDark) =>StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:isDark?"black":"whitesmoke",

  },
  container3: {
    flex: 1,
   
     backgroundColor:isDark?"black":"whitesmoke",

  },
  scrollViewContainer: {
    paddingBottom: "20%", // Space for the sticky button
    paddingTop:10,
    backgroundColor:isDark?"black":"whitesmoke",

  },
  postContainer: {
    marginBottom: 20,
    paddingBottom: 10,

    backgroundColor:isDark?"black":"whitesmoke",
  },
  noResultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor:isDark?"black":"whitesmoke",

  },
  noResultText: {
    color: isDark?"white":"black",
    fontSize: 18,
  },
  imageContainer: {
    marginBottom: 20,
  },
  buttonDelete: {
    alignSelf: 'center', // Centers the button
    width: 90, // Adjusts the button width to be smaller
    paddingVertical: 5,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',

    borderColor: isDark?"white":"#FF0000",
    borderWidth: 1,
    marginVertical: 20,
  },
  previewContainer: {
    flexDirection: 'row',
    height: 120,
    width: screenWidth * 0.9,
    alignSelf: 'center',
    marginVertical: 15,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  iconContainer: {
    width: 70,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f7f7f7',
  },
  pdfPreview: {
    flex: 1,
    margin: 8,
    borderRadius: 5,
    overflow: 'hidden',
  },
  fileNameText: {
    width: screenWidth * 0.9,
    alignSelf: 'center',
    textAlign: 'center',
    fontSize: 14,
    color: '#444',
  },
  closeButton: {
    padding: 15,
    backgroundColor: '#075cab',
    alignItems: 'center',
  },
  buttonTextDelte: {

    color: isDark?"white":"#FF0000",
    fontWeight: '500',
    fontSize: 15,
  },

  image: {
    width: 140,
    height: 140,
    borderRadius: 70,

  },
       dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},

  textContainer: {

    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
    marginHorizontal: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: isDark ? '#1c1c1e' : '#ffffff', // subtle black/white
  
    // Android shadow (elevation)
    elevation: isDark ? 2 : 4,
  
    // iOS shadow
    shadowColor: isDark ? '#888' : '#0d6efd',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  
    borderWidth: isDark ? 1 : 0,
    borderColor: isDark ? '#333' : 'transparent',


  },
  Heading: {
    flex: 1,
    justifyContent: 'space-between',
    // marginLeft:0,
  },
  value: {
    flex: 2, // Take the remaining space
    flexShrink: 1,
    color: isDark?"white":"black",
    fontWeight: '400',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
    alignSelf:'flex-start',

  },
largeInitialsContainer: {
  justifyContent: 'center',
  alignItems: 'center',
},
largeInitialsText: {
  color: 'white',
  fontWeight: '500',
  fontSize: 40, // larger font for bigger circle
  textAlign: 'center',
},
  label: {
    flex: 1, // Take up available space
    color: isDark?"white":"black",
    fontWeight: '500',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
    alignSelf:'flex-start',

  },
  colon: {
    width: 20, // Fixed width for the colon
    textAlign: 'center', // Center the colon
    color: isDark?"white":"black",
    fontWeight: '500',
    fontSize: 15,
    alignSelf:'flex-start',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',

    textAlign: 'center',
    color: isDark?"white":"black",
    marginTop: 20,
  },

  viewResumeText: {
    textAlign: 'center',

    color: isDark?"white":"#075cab",
    fontSize: 16,
    fontWeight: "500",
    marginTop: 20
  },
  resumeButtonText: {
    color: isDark?"white":"#075cab",
    fontSize: 16,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',

    backgroundColor:isDark?"black":"whitesmoke",
    // paddingVertical: 10,
    // paddingHorizontal: 15,
    borderRadius: 8,
   
    // shadowColor: '#000',
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.2,
    // shadowRadius: 2,
    // elevation: 3, // For Android shadow
  },
  createPostButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor:isDark?"black":"whitesmoke",
    // paddingVertical: 10,
    // paddingHorizontal: 15,
    borderRadius: 8,
    // shadowColor: '#000',
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.2,
    // shadowRadius: 2,
    // elevation: 3,
  },
  buttonText: {
    color: isDark?"white":"#075cab",
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 2, // Space between icon and text
  },
  createPostButtonText: {
    color: '#fff', // White text for create button
    color: isDark?"white":"#075cab",
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 2,
  },
});

export default UserJobProfilescreen;

