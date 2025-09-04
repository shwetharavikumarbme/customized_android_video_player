
import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { View, Image, StyleSheet, Text, TouchableOpacity, Modal, ScrollView, SafeAreaView, RefreshControl, ToastAndroid, TextInput, Keyboard, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';


import { useNavigation } from '@react-navigation/native';

import FastImage from 'react-native-fast-image';



import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import { UserContext } from '../../UserContext';
import { useTheme } from '../ThemeContext';

import ImagePreviewModal from '../../components/ImagePreviewModal';

import fetchSignedUrls from '../../components/fetchSignedUrls';

import { getColorForInitial, getInitials } from '../../assets/DefaultNames';
import api from '../../apiClient';
const AdminProfileScreen = () => {

  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const navigation = useNavigation();
  const [profile, setProfile] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const intervalRef = useRef(null);
  const [isModalVisibleImage, setModalVisibleImage] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);


  const [phoneNumber, setPhoneNumber] = useState('');

  const errorCheckIntervalRef = useRef(null);



  ;
const {userId}=useContext(UserContext)


const handleRefresh = useCallback(async () => {
  setIsRefreshing(true);
  await fetchProfile();  
  setIsRefreshing(false);
}, []);


useEffect(() => {
  if (isRefreshing) {
    fetchProfile();
  }
}, [isRefreshing]);














const[loading,setloading]=useState(false)
const fetchProfile = async () => {
  setloading(true);
  try {
    const response = await api.post(
      '/getUserDetails',
      { command: 'getUserDetails', user_id: userId },
    );

    if (response.data.status === 'success') {
      const profileData = response.data.status_message;
      setProfile(profileData);

      if (profileData.fileKey && profileData.fileKey !== 'null') {
        // Handle profile image
        const urls = await fetchSignedUrls(
          [{ user_id: profileData.user_id, fileKey: profileData.fileKey }],
          'user_id'
        );
        setImageUrl(urls[profileData.user_id]);
      } else {
        setImageUrl(null);
      }
    } else {
      setImageUrl(null);
    }
  } catch (error) {
    setImageUrl(null);
  } finally {
    setloading(false);
  }
};




  useEffect(() => {
    if (userId) {
      fetchProfile();
    }
  }, [userId]); // Runs when `userId` changes




  if (!profile) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: isDark ? 'black' : '#fff' }}>
        <ActivityIndicator size="large" 
color={isDark?"white":"#075cab"} 
 />
      </View>
    );
  }




// Helper function to get initials

  const handleUpdate = () => {
    navigation.navigate('AdminUpdateProfile', { profile, imageUrl });
  };



  return (
    <>
           {loading ? (
              <View style={{ flex:1, justifyContent:'center',
              alignContent:'center',
              backgroundColor:isDark?"black":"#fff"}}>
          <ActivityIndicator size="large" color={isDark?"white":"#075cab"} 
 />
          </View>
        ) : (


          <SafeAreaView style={[styles.container, { backgroundColor: isDark ? 'black' : '#fff' }]}>

<View style={{flexDirection:'row',justifyContent:'space-between', backgroundColor:isDark?"black":"#fff"}}> 
<TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Icon name="arrow-left" size={24}color={isDark?"white":"#075cab"} 
 />
      </TouchableOpacity>

        <TouchableOpacity
                                      style={[styles.button,{marginRight:10}]}
                                      onPress={handleUpdate}
                                    >
                                      <View style={styles.buttonContent}>
                                      <View style={styles.iconContainerpost}>
                                      <MaterialCommunityIcons name="account-edit-outline" size={20} color={isDark?"white":"#075cab"} 
                                      />
                                      </View>
                                        <Text style={styles.addProductTexticon}>Edit profile</Text>
                                      </View>
                                    </TouchableOpacity>
</View>


<View style={styles.dividerMain} />
      <ScrollView style={styles.container} contentContainerStyle={{paddingBottom:'20%',paddingTop:10}} keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} colors={[isDark?'black':'#075cab']}  />}  >

        <View style={styles.profileBox}>
          <View style={styles.imageContainer}>
<TouchableOpacity
  onPress={() => {
    if (imageUrl) {
      setModalVisibleImage(true);
    }
  }}
>
  {imageUrl ? (
    <FastImage
      source={{ uri: imageUrl }}
      style={styles.image}
      resizeMode="cover"
      onError={() => setImageUrl(null)}
    />
  ) : (
   <View style={[
  styles.image, 
  styles.initialsContainer,
  { backgroundColor: getColorForInitial(getInitials(profile.first_name)) }
]}>
  <Text style={styles.initialsText}> 
    {getInitials(profile.first_name)}
  </Text>
</View>
  )}
</TouchableOpacity>
          </View>
          <View style={styles.container1}>
            <Text style={[styles.title1, { textAlign: 'center', marginBottom: 20, }]}>{profile.first_name.trimStart().trimEnd()} {profile.last_name}</Text>

            <View style={styles.textContainer}>
              <View style={styles.title}>
              <View style={styles.lableIconContainer}>
                <Text style={styles.label}>Email ID</Text>
                </View>

                <Text style={styles.colon}>:</Text>
                <Text style={styles.value}>{profile.user_email_id.replace(/\s+/g, '') || ""}</Text>
              </View>


              
              <View style={styles.title}>
              <View style={styles.lableIconContainer}>
                <Text style={styles.label}>Phone no. </Text>
                </View>

                <Text style={styles.colon}>:</Text>
                <Text style={styles.value}>{profile.user_phone_number.replace(/\s+/g, '') || ""}</Text>
              </View>

              <View style={styles.title}>
              <View style={styles.lableIconContainer}>
                <Text style={styles.label}>userType</Text>
                </View>

                <Text style={styles.colon}>:</Text>
                <Text style={styles.value}>{profile.user_type || ""}</Text>
              </View>



      

            </View>
          </View>

       
<ImagePreviewModal
              isVisible={isModalVisibleImage}
              onClose={() => setModalVisibleImage(false)}
              imageUrl={imageUrl}

              isDark={false}
            />


        </View>

    
      </ScrollView >





    </SafeAreaView>
  
        )}
        </>

  );
};
const getStyles = (isDark) => StyleSheet.create({
  container: {
    flex: 1,
    elevation:1,
backgroundColor:isDark?"black":"white",
  
  },
   dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},

button:{
  flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 5,
      marginLeft: 10,
          // backgroundColor: 'whitesmoke',
      // elevation: 8, 
      // shadowColor: '#000',
      // shadowOpacity: 0.12, 
      // shadowRadius: 10, 
      // shadowOffset: { width: 0, height: 4 }, 
    },
    buttonContent: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    iconContainerpost:{
      marginRight: 2,
        },
        addProductTexticon: {
       
          color: isDark?"white":"#075cab",
          fontSize: 15,
          marginRight: 5,
         fontWeight: '500', 
        textAlign: 'center',
        transition: 'color 0.3s ease',
        },
  container1: {
    flex: 1,
backgroundColor:isDark?"black":"white",
   
    marginLeft: 0,
    width: '100%',
  },
  backButton: {
    alignSelf: 'flex-start',
    padding:10,
 
    
    
  },

  lableIconContainer:{
    flexDirection: 'row',
    alignItems: 'center',
    width: '35%', // Label and icon occupy 35% of the row
  },
  profileBox: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
backgroundColor:isDark?"black":"white",

  },
  imageContainer: {
    width: 150,
    height: 150,
    borderRadius: 75,
    overflow: 'hidden',
    marginBottom: 20,
  },
    initialsContainer: {
    backgroundColor: '#cccccc', // or any color you prefer
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 50, // assuming your image is circular
  },
  initialsText: {
    fontSize: 50, // adjust as needed
    fontWeight: '500',
    color: '#ffffff', // text color
  },

  image: {
    width: '100%',
    height: '100%',

  },
  title1: {
    flexDirection: 'row',
    fontSize: 15,
    fontWeight: '500',
color:isDark?"white":"black",
    marginBottom: 5,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'space-between',
    // marginLeft:0,

  },

title: {
  flexDirection: 'row',
  alignItems: 'flex-start',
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
}
,
  label: {
    flex: 1, // Take up available space

    color: isDark?"white":"black",
    fontWeight: '500',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
    alignSelf:'flex-start',
  },
  label1: {
    width: '40%', // Occupies 35% of the row

    color: isDark?"white":"black",
    fontWeight: '500',
    fontSize: 15,
    // textAlign: 'justify',
    alignSelf: "flex-start"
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
  colon: {
    width: 20, // Fixed width for the colon
    textAlign: 'center', // Center the colon
    color: isDark?"white":"black",
    fontWeight: '500',
    fontSize: 15,
    alignSelf:'flex-start',
    
  },
  deleteAccountButton: {
    justifyContent: "center",
    alignItems: 'center',
    flexDirection: 'row',
    borderRadius: 5,
    marginTop: 10,
    marginBottom:10,
    width: 'auto', // Ensure it doesn't take full width
    alignSelf: 'center',
    minWidth: 120, // Optional: ensures a minimum size for the button
    maxWidth: 200, 
  },
  deleteAccountButtonText: {
    color: isDark?"white":"red",
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 5,
  },
  createPostButton: {
    marginRight: 10,
    width: 30, // Set the width of the circle
    height: 30, // Set the height of the circle
    borderRadius: 30, // Make it circular
    backgroundColor: '#075cab', // Background color of the circle
    alignItems: 'center', // Center the icon horizontally
    justifyContent: 'center', // Center the icon vertically
    elevation: 5, // Add shadow for Android
    shadowColor: '#000', // Shadow color for iOS
    shadowOffset: { width: 0, height: 2 }, // Shadow offset for iOS
    shadowOpacity: 0.3, // Shadow opacity for iOS
    shadowRadius: 4, // Shadow radius for iOS
  },
  signOutButton: {
    paddingVertical: 10,  // Adjust padding for the desired button height
    paddingHorizontal: 15, // Adjust padding to fit icon and text nicely
    justifyContent: "center",
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 30,
    marginBottom:10,
    borderRadius: 5,
    width: 'auto', // Ensure it doesn't take full width
    alignSelf: 'center',
    minWidth: 120, // Optional: ensures a minimum size for the button
    maxWidth: 200, 
  },
  signOutButtonText: {
    color: isDark?"white":"#075cab",
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 5,
    alignSelf:'center'
  },

  modalContainerImage: {
    flex: 1,
    backgroundColor: isDark ? "black" : "#fff",
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton1: {
    position: 'absolute',
    top: 30,
    right: 20,
  },
  modalImage: {
    width: '100%',
    height: '100%',

    borderRadius: 10,
  },




  loadingText: {
    color:'black',margin:'auto',textAlign:"center",marginTop:300,fontSize:18,fontWeight:'400'
  },

});


export default AdminProfileScreen

