import { StyleSheet, Text, View, FlatList, ActivityIndicator, TouchableOpacity, Alert, SafeAreaView, ToastAndroid } from 'react-native';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import api from '../apiClient';
import { useTheme } from './ThemeContext';

import messaging from '@react-native-firebase/messaging';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
const AllNotification = () => {


  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const route = useRoute();
  const { userId ,userType} = route.params;

  const navigation = useNavigation();
  const [userDetails, setUserDetails] = useState(null);
  const [isDetailsLoading, setIsDetailsLoading] = useState(true);
  
  // useEffect(() => {
  //   const requestNotificationPermission = async () => {
  //     try {
  //       if (Platform.OS === 'ios') {
  //         const authStatus = await messaging().requestPermission();
  //         const enabled =
  //           authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
  //           authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  //         if (enabled) {
  //           console.log('iOS notification permission granted ✅');
  //         } else {
  //           console.log('iOS notification permission denied ❌');
  //         }
  //       } else {
  //         // Android 13+ needs POST_NOTIFICATIONS permission
  //         const result = await request(PERMISSIONS.ANDROID.POST_NOTIFICATIONS);
  //         if (result === RESULTS.GRANTED) {
  //           console.log('Android notification permission granted ✅');
  //         } else {
  //           console.log('Android notification permission denied ❌');
  //         }
  //       }
  //     } catch (error) {
  //       console.error('Permission error:', error);
  //     }
  //   };

  //   requestNotificationPermission();
  // }, []);

  useFocusEffect(
    useCallback(() => {
      const fetchUserDetails = async () => {
        try {
          let response;
  
          if (userType === 'company') {
            response = await api.post('/getCompanyDetails', {
              command: 'getCompanyDetails',
              company_id: userId,
            });
          } else {
            response = await api.post('/getUserDetails', {
              command: 'getUserDetails',
              user_id: userId,
            });
          }
  
          if (response.data?.status_message) {
            setUserDetails(response.data.status_message);
          } else {

          }
        } catch (error) {
          console.error('Error fetching user/company details:', error);
        } finally {
          setIsDetailsLoading(false);
        }
      };
  
      fetchUserDetails();
  
      // Optional cleanup logic if needed
      return () => {};
    }, [userId, userType])
  );

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await api.post('/getUserNotifications', {
          command: 'getUserNotifications',
          user_id: userId,
        });

        if (response.status === 200) {
          const sortedNotifications = response.data.data.sort((a, b) => b.timestamp - a.timestamp);
          setNotifications(sortedNotifications);
          console.log(notifications)
        }
      } catch (err) {
        setError('No notifications');
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [userId]);

  const updateReadStatus = async (notificationId) => {
    try {
      const response = await api.post('/updateReadStatus', {
        command: 'updateReadStatus',
        notification_id: notificationId,
      });

      if (response.status === 200 && response.data.updatedAttributes.read) {
        setNotifications((prevNotifications) =>
          prevNotifications.map((notification) =>
            notification.notification_id === notificationId
              ? { ...notification, read: true }
              : notification
          )
        );
      }
    } catch (error) {
      // console.error('Failed to update read status:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={ isDark?"white":"#075cab"} />
      </View>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-back" size={24}  color={ isDark?"white":"#075cab"} />
        </TouchableOpacity>
  
        <View style={styles.divider} />
  
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: isDark?'white':'black', fontSize: 18, textAlign: 'center' }}>
            {error}
          </Text>
        </View>
      </SafeAreaView>
    );
  }
  const renderNotification = ({ item }) => {
    const navigateToScreen = async () => {
      if (!item.read) {
        await updateReadStatus(item.notification_id);
      }

      // Check the notification type and navigate accordingly
      if (item.notificationType === 'comment') {
        navigation.navigate('UserForumDetails', {
          forum_id: item.forum_id,
          userDetails,
          highlightCommentId: item.comment_id,  // Make sure the comment_id is correctly passed
        });
      }
      else if (item.notificationType === 'forum_post') {
        navigation.navigate('UserForumDetails', {
          forum_id: item.forum_id,
          userDetails
        });
      } 
            else if (item.notificationType === 'job_suggestion') {
        navigation.navigate('UserJobDetail', {
          post_id: item.job_post_id,
  
        });
      } 
      else if (item.notificationType === 'reaction') {
        navigation.navigate('UserForumDetails', {
          forum_id: item.forum_id,
          reactor_id:item.reactor_id,
          userDetails
        });
      } 
      else if (item.notificationType === 'service_enquiry') {
        navigation.navigate('ServiceEnquirydetails', {
       
          enquiry_id:item.enquiry_id,
           user_id :item.user_id
        });
      } 
    

      if (item.notificationType === 'contact_alert') {
        if (item.enquirer_user_type === 'company') {
          navigation.navigate('CompanyDetailsPage', {
            companyId: item.company_id, // Pass company details if needed
            userId: item.enquirer_id,   // Pass enquirer ID
          });
        } else if (item.enquirer_user_type === 'users') {
          navigation.navigate('UserDetailsPage', {
            userId: item.enquirer_id, // Pass enquirer ID for users
          });
        } else {
       
          ToastAndroid.show("User is not found",ToastAndroid.SHORT)
        }
      }
      
      else if (item.notificationType === 'job_application') {
        // Check user_type and navigate to the correct subscription page
     
        navigation.navigate('CompanyGetAppliedJobs', {
          userId: item.seeker_id, // Pass forum_id to the ForumPostScreen
        });
      }


      else if (item.notificationType === 'subscription_alert') {
        // Check user_type and navigate to the correct subscription page
        if (item.user_type === 'company') {
          navigation.navigate('CompanySubscription');
        } else if (item.user_type === 'users') {
          navigation.navigate('UserSubscription');
        } else {
          // Alert.alert('Error', 'User type is not valid.');
        }
      }
    };

    return (
      <TouchableOpacity onPress={navigateToScreen}>

        <View style={styles.notificationItem}>
          <Text style={[styles.message, item.read && styles.readMessage, !item.read && styles.unreadMessage]}>
            {item.message}
          </Text>

          <Text key={item.id} style={{alignSelf:'flex-end',color:'gray'}}>
          {formatTimeAgo(item.timestamp)}
        </Text>

        </View>
      </TouchableOpacity>
    );
  };

  const formatTimeAgo = (timestamp) => {
    const secondsAgo = Math.floor((Date.now() - timestamp * 1000) / 1000);
  
    // Ensure secondsAgo doesn't go negative
    if (secondsAgo < 0) return "few sec ago";
  
    if (secondsAgo < 60) return `few sec ago`;
  
    const minutesAgo = Math.floor(secondsAgo / 60);
    if (minutesAgo < 60) return `${minutesAgo} mins ago`;
  
    const hoursAgo = Math.floor(minutesAgo / 60);
    if (hoursAgo < 24) return `${hoursAgo} hours ago`;
  
    // Format date as DD/MM/YYYY
    const date = new Date(timestamp * 1000);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
    const year = date.getFullYear();
  
    return `${day}-${month}-${year}`;
  };
  return (

    
    <SafeAreaView style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color={isDark?"white":"#075cab"}  />
        </TouchableOpacity>
<View style={styles.divider}/>
      <View style={styles.container1}>
      
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.notification_id}
          renderItem={renderNotification}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>

  );
};
const getStyles = (isDark) =>StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:isDark?"black":"whitesmoke",

    // paddingHorizontal: 10,
 
  },
  container1: {
    flex: 1,
    backgroundColor:isDark?"black":"whitesmoke",


    padding: 10,
  },

  divider: {
    borderBottomWidth: 0.2,
    borderBottomColor: "#ccc",
    marginVertical: 5,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor:isDark?"black":"#fff",

    color: "black"
  },
  backButton: {
    alignSelf: 'flex-start',
    padding:10
    

  }
  ,
  notificationItem: {
    backgroundColor:isDark?"#2c2c2e":"#fff",
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,

  },
  message: {
    fontSize: 16,
    color: isDark?"white":"black",
    marginBottom: 5,
  },
  readMessage: {
    color: 'gray',
    color: isDark?"gray":"gray",
fontSize:15,
    fontWeight: '500',
  },
  unreadMessage: {
 fontSize:15,
    fontWeight: '500',
    color: isDark?"white":"black",
  },
  commentorName: {
    fontSize: 14,
    color: '#555',
    marginBottom: 5,
  },
  unreadCommentorName: {
    fontWeight: 'bold',
    color: '#000',
  },
  timestamp: {
    fontSize: 12,
    color: '#888',
    marginTop: 10,
    textAlign: 'right',
  },
});



export default AllNotification;

