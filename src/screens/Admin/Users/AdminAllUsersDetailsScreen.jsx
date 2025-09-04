


import React, { useCallback, useEffect, useState } from 'react';
import { View, Image, StyleSheet, Text, TouchableOpacity, Modal,Linking, ScrollView, SafeAreaView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import defaultImage from '../../../images/homepage/dummy.png';
import FastImage from 'react-native-fast-image';
import femaleImage from '../../../images/homepage/female.jpg';
import Ionicons from  'react-native-vector-icons/Ionicons'
import api from '../../../apiClient';
const  AdminAllUsersDetailsScreen = () => {
  const navigation = useNavigation();
  const [profile, setProfile] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const route = useRoute()
  const [isModalVisibleImage, setModalVisibleImage] = useState(false);
  const { Users } = route.params;


  useEffect(() => {
    const getData = async () => {
      try {
        const normalUserData = await AsyncStorage.getItem('normalUserData');
        const normalUserLoginTimeData = await AsyncStorage.getItem('NormalUserlogintimeData');
        const forumPost = normalUserData || normalUserLoginTimeData;

        if (forumPost) {
          const forumPostUser = JSON.parse(forumPost);
          if (forumPostUser && forumPostUser.user_id) {
            setUserId(forumPostUser.user_id);
          }
        }
      } catch (error) {

      }
    };
    getData();
  }, []);

  useEffect(() => {
    if (Users) fetchProfile();
  }, [Users]);

  const fetchProfile = async () => {
    try {
      const response = await api.post(
        '/getUserDetails',
        { command: 'getUserDetails', user_id: Users }

      );

      if (response.data.status === 'success') {

        const profileData = response.data.status_message;

        setProfile(profileData);

        if (profileData.fileKey && profileData.fileKey !== 'null') {
          const res = await api.post(
            '/getObjectSignedUrl',
            {
            command: 'getObjectSignedUrl', key: profileData.fileKey 
            }
          );
          const imgUrlData = await res.data();
          if (imgUrlData && typeof imgUrlData === 'string') {
            setImageUrl(imgUrlData);
          } else {
            setImageUrl(null);
          }
        } else {
          setImageUrl(null);
        }
      }
    } catch (error) {

      setImageUrl(null);
    }
  };

  const formatCreatedDate = (timestamp) => {
    if (!timestamp) return "";
    const createdDate = new Date(timestamp * 1000);
    const now = new Date();
    const diffTime = now - createdDate; // milliseconds difference
    
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60)); // hours difference
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)); // days difference
  
    if (diffHours < 24) {
      return diffHours === 0 ? 'Just now' : `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else if (diffDays <= 7) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    } else {
      const day = String(createdDate.getDate()).padStart(2, '0');
      const month = String(createdDate.getMonth() + 1).padStart(2, '0');
      const year = createdDate.getFullYear();
      return `${day}/${month}/${year}`;
    }
  };
  
  const formatLastSeen = (timestamp) => {
    if (!timestamp) return "Never";
    
    const now = Math.floor(Date.now() / 1000); // Current time in seconds
    const diff = now - timestamp;
    
    // Convert seconds to appropriate time units
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)} days ago`;
    
    // For longer periods, show the actual date
    const date = new Date(timestamp * 1000);
    return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
  };
  useFocusEffect(
    useCallback(() => {
      if (Users) fetchProfile();
    }, [Users])
  );

  const formatExpiryDate = (timestamp) => {
    if (!timestamp) return "";
    const expiryDate = new Date(timestamp * 1000);
    const day = String(expiryDate.getDate()).padStart(2, '0');
    const month = String(expiryDate.getMonth() + 1).padStart(2, '0');
    const year = expiryDate.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const getDaysLeft = (timestamp) => {
    if (!timestamp) return 0;
    const expiryDate = new Date(timestamp * 1000);
    const now = new Date();
    const diffTime = expiryDate - now; // future date - now
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)); // round up days
  };

  const openWhatsApp = (phoneNumber) => {
    // Ensure the phone number is in the correct format for WhatsApp (e.g., with country code, no dashes, or spaces)
    const formattedPhoneNumber = `+${phoneNumber}`;  // Ensure the number includes country code like +919876543210
    const url = `https://wa.me/${formattedPhoneNumber}`;
  
    Linking.openURL(url).catch(err => console.error('Error opening WhatsApp:', err));
  };
  const toggleModal = useCallback(() => setModalVisibleImage(!isModalVisibleImage), [isModalVisibleImage]);

  const handleCancel = () => {
    toggleModal();
    navigation.navigate('AllUserDetails', { profile, imageUrl });
  };

  if (!profile) {
    return <Text style={styles.loadingText}>Loading...</Text>;
  }


  return (

    <SafeAreaView style={styles.container} >
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} >
        <Icon name="arrow-left" size={24} color="#075cab" />
      </TouchableOpacity>
      <ScrollView style={styles.container} showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false}  >


        <View style={styles.profileBox}>
          <View style={styles.imageContainer}>
            <TouchableOpacity onPress={toggleModal}>
              <FastImage
  source={imageUrl ? { uri: imageUrl } : (profile.gender === 'Female' ? femaleImage : defaultImage)}
                style={styles.image}
                resizeMode='cover'
                onError={() => setImageUrl(null)}
              />
            </TouchableOpacity>
          </View>
          <View style={styles.container1}>
            <Text style={[styles.title1, { textAlign: 'center', marginBottom: 20, }]}>{profile.first_name} {profile.last_name}</Text>

            <View style={styles.textContainer}>



                


              <View style={styles.title}>
                          <View style={styles.lableIconContainer}>
                            <Text style={styles.label}>Profile              </Text>
                            </View>
            
                            <Text style={styles.colon}>:</Text>
                            <Text style={styles.value}>{profile.select_your_profile || ""}</Text>
                          </View>
            

              <View style={styles.title}>
                          <View style={styles.lableIconContainer}>
                            <Text style={styles.label}>Category              </Text>
                            </View>
            
                            <Text style={styles.colon}>:</Text>
                            <Text style={styles.value}>{profile.category || ""}</Text>
                          </View>
            


                          <View style={styles.title}>
                          <View style={styles.lableIconContainer}>
                            <Text style={styles.label}>State              </Text>
                            </View>
            
                            <Text style={styles.colon}>:</Text>
                            <Text style={styles.value}>{profile.state || ""}</Text>
                          </View>


                          <View style={styles.title}>
                          <View style={styles.lableIconContainer}>
                            <Text style={styles.label}>City              </Text>
                            </View>
            
                            <Text style={styles.colon}>:</Text>
                            <Text style={styles.value}>{profile.city || ""}</Text>
                          </View>
            



                          <View style={styles.title}>
                          <View style={styles.lableIconContainer}>
                            <Text style={styles.label}>Gender              </Text>
                            </View>
            
                            <Text style={styles.colon}>:</Text>
                            <Text style={styles.value}>{profile.gender || ""}</Text>
                          </View>
            
     




                          <View style={styles.title}>
                          <View style={styles.lableIconContainer}>
                            <Text style={styles.label}>DOB              </Text>
                            </View>
            
                            <Text style={styles.colon}>:</Text>
                            <Text style={styles.value}>{profile.date_of_birth || ""}</Text>
                          </View>
       


                          <View style={styles.title}>
                          <View style={styles.lableIconContainer}>
                            <Text style={styles.label}>College              </Text>
                            </View>
            
                            <Text style={styles.colon}>:</Text>
                            <Text style={styles.value}>{profile.college || ""}</Text>
                          </View>
       


                          <TouchableOpacity style={styles.title} onPress={() => openWhatsApp(profile.user_phone_number)}>
                          <View style={styles.lableIconContainer}>
                            <Text style={styles.label}>Phone Number            </Text>
                            </View>
            
                            <Text style={styles.colon}>:</Text>
                            <Text style={styles.value}>{profile.user_phone_number || ""}</Text>
                          </TouchableOpacity>
       



                          <View style={styles.title}>
                          <View style={styles.lableIconContainer}>
                            <Text style={styles.label}>Email              </Text>
                            </View>
            
                            <Text style={styles.colon}>:</Text>
                            <Text style={styles.value}>{profile.user_email_id || ""}</Text>
                          </View>



                          <View style={styles.title}>
                          <View style={styles.lableIconContainer}>
                            <Text style={styles.label}>Created On              </Text>
                            </View>
            
                            <Text style={styles.colon}>:</Text>
                            <Text style={styles.value}>{formatCreatedDate(profile.user_created_on)}</Text>
                          </View>


                          <View style={styles.title}>
  <View style={styles.lableIconContainer}>
    <Text style={styles.label}>Last Seen</Text>
  </View>
  <Text style={styles.colon}>:</Text>
  <Text style={styles.value}>
    {formatLastSeen(profile.last_seen)}
  </Text>
</View>
            
                          <View style={styles.title}>
  <View style={styles.lableIconContainer}>
    <Text style={styles.label}>Subscription Expires On</Text>
  </View>
  <Text style={styles.colon}>:</Text>
  <Text style={styles.value}>
    {getDaysLeft(profile.subscription_expires_on) > 0 
      ? `${formatExpiryDate(profile.subscription_expires_on)} (${getDaysLeft(profile.subscription_expires_on)} day${getDaysLeft(profile.subscription_expires_on) > 1 ? 's' : ''} left)`
      : `Subscription Expired (${formatExpiryDate(profile.subscription_expires_on)})`
    }
  </Text>
</View>

            </View>
            
          </View>

          <Modal visible={isModalVisibleImage} transparent={true} onRequestClose={handleCancel} animationType='slide'>
            <View style={styles.modalContainerImage}>
              <FastImage
     source={imageUrl ? { uri: imageUrl } : (profile.gender === 'Female' ? femaleImage : defaultImage)}
                style={styles.modalImage}
                resizeMode='contain'
                onError={() => setImageUrl(null)}
              />
              <TouchableOpacity onPress={handleCancel} style={styles.closeButton1}>
              <Ionicons name="close" size={25} color="black" />
              </TouchableOpacity>
            </View>
          </Modal>
        </View>
      </ScrollView >


    </SafeAreaView>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    // padding: 10,
  },
  container1: {
    flex: 1,
    backgroundColor: 'white',
    padding: 10,
    marginLeft: 0,
    width: '100%',
  },
  backButton: {
    alignSelf: 'flex-start',
    padding:10
    
  },
  profileBox: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  imageContainer: {
    width: 150,
    height: 150,
    borderRadius: 75,
    overflow: 'hidden',
    marginBottom: 20,
  },
  image: {
    width: '100%',
    height: '100%',
 
  },
  title1: {
    flexDirection: 'row',
    fontSize: 15,
    fontWeight: '500',
    color: 'black',
    marginBottom: 5,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'space-between',
    // marginLeft:0,

  },

title: {
    flexDirection: 'row',  // Align label and detail in a row
    alignItems: 'center',  // Center the items vertically
    marginVertical: 8,
    elevation: 3, // Android shadow
    backgroundColor: 'white',
    shadowColor: '#0d6efd', // iOS shadow color
    shadowOffset: { width: 0, height: 2 }, // iOS shadow offset
    shadowOpacity: 0.2, // iOS shadow opacity
    shadowRadius: 3, // iOS shadow radius
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    marginVertical:5,
    marginHorizontal:10

  },

  lableIconContainer:{
    flexDirection: 'row',
    alignItems: 'center',
    width: '35%', // Label and icon occupy 35% of the row
  },
  label: {
    flex: 1, // Take up available space
    color: 'black',
    fontWeight: '500',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
    alignSelf:'flex-start',
  },
  value: {
    flex: 2, // Take the remaining space
    flexShrink: 1,
    color: 'black',
    fontWeight: '400',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
    alignSelf:'flex-start',
  },
  colon: {
    width: 20, // Fixed width for the colon
    textAlign: 'center', // Center the colon
    color: 'black',
    fontWeight: '500',
    fontSize: 15,
    alignSelf:'flex-start',
    
  },
  createPostButton: {
    position: 'absolute',
    bottom: 20,
    right: 30,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: "#075cab"
  },

  modalContainerImage: {
    flex: 1,
    backgroundColor: 'white',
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
  
  },




  loadingText: {
    fontSize: 20,
    textAlign: 'center',
    marginTop: 50,
    color: 'black'
  },
});



export default  AdminAllUsersDetailsScreen