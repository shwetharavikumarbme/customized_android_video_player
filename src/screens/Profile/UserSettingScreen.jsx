import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,

  SafeAreaView,
  ActivityIndicator,
  ToastAndroid,
  Animated,
  Platform,

} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { getMessaging, getToken } from '@react-native-firebase/messaging';
import { getApp } from '@react-native-firebase/app';

import { useNavigation, useNavigationState } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon1 from 'react-native-vector-icons/MaterialIcons';
import DeviceInfo from 'react-native-device-info';

import { getColorForInitial, getInitials } from '../../assets/DefaultNames';
import api from '../../apiClient';
import FastImage from 'react-native-fast-image';

import defaultImage from '../../images/homepage/dummy.png';
import femaleImage from '../../images/homepage/female.jpg';
import { EventRegister } from 'react-native-event-listeners';
import { useTheme } from '../ThemeContext';
import fetchSignedUrls from '../../components/fetchSignedUrls';
import { alphabetColors } from '../../assets/Constants';
const ProductsList = React.lazy(() => import('../Products/AllproductsUserScreen'));
// const CompanySettingScreen = React.lazy(() => import('../Profile/UserSettingScreen'));
const CompanyHomeScreen = React.lazy(() => import('../HomeScreen'));
const PageView = React.lazy(() => import('../Forum/ForumAllPage'));
const JobListScreen = React.lazy(() => import('../Job/CompanyJobListScreen'));
const NavigationItem = ({ icon, label, onPress, showSubItems, children, onToggle, styles, isDark }) => (
  <View>
    <TouchableOpacity onPress={onPress} activeOpacity={1}  style={{flex:1}}>
      <View style={styles.drawerItem}>
        <Icon
          name={icon}
          size={20}
          color={isDark ? 'white' :'#075cab'} // Icon color based on theme
        />
        <Text
          style={[
            styles.drawerLabel,
            { color: isDark ? '#ffffff' :'#075cab' }, // Label text color based on theme
          ]}
        >
          {label}
        </Text>
        {children && children.length > 0 && onToggle && (
          <Icon
            name={showSubItems ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={isDark ? '#ffffff' :'#075cab'} // Chevron icon color based on theme
            style={styles.dropdownIcon}
          />
        )}
      </View>
    </TouchableOpacity>
    {showSubItems && <View style={styles.subItemsContainer}>{children}</View>}
  </View>
);


const UserSettingScreen = () => {
  const navigation = useNavigation();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';


const handleThemeToggle = () => {
  justToggledRef.current = true;
  toggleTheme();
  navigation.reset({
    index: 0,
    routes: [{ name: 'Home' }],
  });
};
  

  const styles = useMemo(() => getStyles(isDark), [isDark]);

    const tabNameMap = {
   
      UserSetting:'Settings'
    };






  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected);
    });
  
    return () => unsubscribe(); // Cleanup
  }, []);
   
  
  
      const currentRouteName = useNavigationState((state) => {
        const route = state.routes[state.index];

        return route.name;
      });
    
  const tabConfig = [
    { name: "Home", component: CompanyHomeScreen, focusedIcon: 'home', unfocusedIcon: 'home-outline', iconComponent: Icon },
    { name: "Jobs", component: JobListScreen, focusedIcon: 'briefcase', unfocusedIcon: 'briefcase-outline', iconComponent: Icon },
    { name: "Feed", component: PageView, focusedIcon: 'rss', unfocusedIcon: 'rss-box', iconComponent: Icon },
    { name: "Products", component: ProductsList, focusedIcon: 'shopping', unfocusedIcon: 'shopping-outline', iconComponent: Icon },
    { name: "Settings", component: UserSettingScreen, focusedIcon: 'cog', unfocusedIcon: 'cog-outline', iconComponent: Icon },
  ];
  
  const [expandedItem, setExpandedItem] = useState(null);

  const [userId, setUserId] = useState('');

;
  const [error, setError] = useState(null);
 
  const [transactions, setTransactions] = useState([]);

  const [hasSubscription, setHasSubscription] = useState(false);




  const [deviceInfo, setDeviceInfo] = useState({

    appVersion: '',
 
  });





  const [notificationStatus, setNotificationStatus] = useState(profile?.notification_status);
  // const [loading, setLoading] = useState(false);
  const [fcmToken, setFcmToken] = useState('');
  const translateX = useRef(new Animated.Value(notificationStatus ? 18 : 0)).current;
  useEffect(() => {
    const fetchFcmToken = async () => {
      if (notificationStatus) {
        try {
          // Get app and messaging instance
          const app = getApp();
          const messagingInstance = getMessaging(app);

          // Get token
          const token = await getToken(messagingInstance);
          setFcmToken(token);
        } catch (err) {
          console.warn('Failed to get FCM token:', err);
        }
      } else {
        setFcmToken('');
      }
    };

    fetchFcmToken();
  }, [notificationStatus]);

  useEffect(() => {
    Animated.timing(translateX, {
      toValue: notificationStatus ? 18: 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [notificationStatus]);

  const updateNotificationStatus = async (status) => {
    // setLoading(true);

    let token = '';
    if (status) {
      try {
    const app = getApp();
      const messagingInstance = getMessaging(app);

      // Get FCM token
      token = await getToken(messagingInstance);
      setFcmToken(token);
 
      } catch (err) {
        console.warn('Failed to get FCM token:', err);
      }
    }


    try {
      const res = await api.post('/updateUserSettings', {
        command: 'updateUserSettings',
        user_id: userId,
        notification_status: status,
        
        fcm_token: status ? token : '',
      });

      if (res.status === 200 && res.data.status === 'success') {
   
        setNotificationStatus(status);
        ToastAndroid.show(`Notifications turned ${status ? 'ON' : 'OFF'}`, ToastAndroid.SHORT);

        
      } else {
        // Alert.alert('Error', 'Failed to update notification status');
      }
    } catch (error) {
      // console.error(error);
      // Alert.alert('Error', 'Error updating notification status');
    }

    // setLoading(false);
  };

  const toggleSwitch = () => {
    const newStatus = !notificationStatus;
    updateNotificationStatus(newStatus);
  };
  useEffect(() => {
    // Fetch device information
    const fetchDeviceInfo = async () => {
     
      const appVersion = await DeviceInfo.getVersion();
    

      setDeviceInfo({
       
        appVersion: appVersion,
     
      });
    };

    fetchDeviceInfo();
  }, []);



  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Retrieve data from AsyncStorage
        const normalUserData = await AsyncStorage.getItem('normalUserData');
        const loginTimeData = await AsyncStorage.getItem('NormalUserlogintimeData');
        const sessionData = await AsyncStorage.getItem('userSession'); // sessionData is now the key

        if (normalUserData || loginTimeData) {
          const forumPostUser = JSON.parse(normalUserData || loginTimeData);

     
          setUserId(forumPostUser.user_id);

          

          // Check if subscription is still valid
          const currentTime = Math.floor(Date.now() / 1000);
          setHasSubscription(forumPostUser.subscription_expires_on && currentTime < forumPostUser.subscription_expires_on);

          // Handle session ID
          if (sessionData) {
            const parsedSessionData = JSON.parse(sessionData);
          
          } else {
         
          }
        } else {

        }
      } catch (error) {
        
      }
    };

    fetchUserData();
  }, []);







  useEffect(() => {
    const fetchTransactions = async () => {
      if (userId) {

        try {
          const response = await api.post(
            '/getUsersTransactions',
            {
              command: "getUsersTransactions",
              user_id: userId,
            }
          );

          const completedTransactions = response.data.response.filter(
            transaction => transaction.transaction_status === "captured"
          );
          setTransactions(completedTransactions);
        } catch (err) {
          setError("No Subscriptions");
        } finally {

        }
      }
    };

    fetchTransactions();
  }, [userId]);



  const [profile, setProfile] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  
  const justToggledRef = useRef(false);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const response = await api.post('/getUserDetails', {
        command: 'getUserDetails',
        user_id: userId,
      });
  
      if (response.data.status === 'success') {
        const profileData = response.data.status_message;
        setProfile(profileData);
        setNotificationStatus(profileData.notification_status);
  
        // 🔥 Fix the theme logic with justToggledRef
        const platformKey = Platform.OS;
        const backendDarkMode = profileData.dark_mode?.[platformKey];
  
        if (!justToggledRef.current) {
          if (backendDarkMode === true && theme !== 'dark') {
            toggleTheme();
          } else if (backendDarkMode === false && theme === 'dark') {
            toggleTheme();
          }
        } else {
          justToggledRef.current = false; // Reset skip flag after first ignore
        }
  
        // ✅ Load image URL if exists
        if (profileData.fileKey && profileData.fileKey !== 'null') {
          const urls = await fetchSignedUrls(
            [{ user_id: profileData.user_id, fileKey: profileData.fileKey }],
            'user_id'
          );
          setImageUrl(urls[profileData.user_id]);
        } else {
          setImageUrl(null);
        }
      }
    } catch (error) {
      setImageUrl(null);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    if (userId) {
      fetchProfile();
    }
  }, [userId]); 

      // Simulate API/data fetch
      useEffect(() => {
        const timer = setTimeout(() => {
          setLoading(false); // loading finished
        }, 2000); // simulate 2 seconds
    
        return () => clearTimeout(timer);
      }, []);
    


  useEffect(() => {
    const listener = EventRegister.addEventListener("profileUpdated", () => {
     
      fetchProfile();  // Fetch and log updated profile
    });
  
    return () => EventRegister.removeEventListener(listener); // Cleanup on unmount
  }, [userId]);



  const handleUpdate = () => {

    if (isConnected) {
      navigation.navigate('UserProfileUpdate', {
      profile,
      imageUrl
    });
  }

  };


  // UserProfileUpdate


  const handleToggle = (item) => {
    setExpandedItem(expandedItem === item ? null : item);
  };

  const navigateToAppliedJob = () => navigation.navigate('UserJobApplied');
  const navigateToProfileCreation = () => navigation.navigate('UserJobProfile');
  const navigateToYourResourcesList = () => navigation.navigate('YourResourcesList');
  const navigateToYourForumList = () => navigation.navigate('YourForumList');
  const navigateToAllEvents = () => navigation.navigate('EventList');
  const navigateToAboutUs = () => navigation.navigate('AboutUs');
  const navigateToBlockedUsers = () => navigation.navigate('BlockedUserpage');
  const navigateToPrivacyPolicy = () => navigation.navigate('PrivacyPolicy');
  const navigateCancellationPolicy = () => navigation.navigate('CancellationPolicy')
  const navigateToLegalPolicy = () => navigation.navigate('LegalPolicy')
  const navigateToTermsandconditions = () => navigation.navigate('TermsAndConditions')
  const navigateToSubscription = () => navigation.navigate('UserSubscription');
  const navigateToProfile = () => navigation.navigate('MyServicesEnquiry');
  const navigateToResources = () => navigation.navigate('AllResourcesList');

  const navigateToService = () => navigation.navigate('AllServicesScreen');

  const navigateToSubscriptionList = () => navigation.navigate('YourSubscriptionList');

  const scrollViewRef = useRef(null);
  const scrollOffsetY = useRef(new Animated.Value(0)).current;
  const DrawerList = [


    { icon: 'id-card', label: 'Job Profile', onPress: navigateToProfileCreation },
    { icon: 'briefcase-check', label: 'Applied Jobs', onPress: navigateToAppliedJob },

    // { icon: 'book-information-variant', label: 'Resources', onPress: navigateToResources },
    // { icon: 'calendar', label: 'Events', onPress: navigateToAllEvents },
  


  
    {
      icon: 'post', label: 'My posts', onPress: () => handleToggle('My posts'), subItems: [
        { label: 'Forum', onPress: navigateToYourForumList },
        { label: 'Resources', onPress: navigateToYourResourcesList },
       
      ]
    },
    { icon: 'email-check', label: 'My enquiries', onPress: navigateToProfile },
    
    // { icon: 'tools', label: 'Services', onPress: navigateToService },
    { icon: 'account-cancel', label: 'Blocked Users', onPress: navigateToBlockedUsers },


    { icon: 'card-account-details', label: 'Subscription', onPress: navigateToSubscription },
    hasSubscription && transactions.length > 0 && {
      icon: 'card-account-details',
      label: 'My Subscription',
      onPress: navigateToSubscriptionList,
    },
    { icon: 'information', label: 'About Us', onPress: navigateToAboutUs },
    {
      icon: 'shield-lock', label: 'Our Policies', onPress: () => handleToggle('Our Policies'), subItems: [
        { label: 'Privacy Policy',  onPress: navigateToPrivacyPolicy },
        { label: 'Cancellation Policy',  onPress: navigateCancellationPolicy },
        { label: 'Legal Policy',  onPress: navigateToLegalPolicy},
        { label: 'Terms and conditions',  onPress: navigateToTermsandconditions },
      ]
    },
  ];
  const [loading, setLoading] = useState(true);
  


  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollOffsetY } } }],
    {
      useNativeDriver: true,
      listener: (event) => {
        const offsetY = event.nativeEvent.contentOffset.y;
   
      },
    }
  );

  const collapsedTranslateY = scrollOffsetY.interpolate({
    inputRange: [168, 252],
    outputRange: [-60, 0], // Moves down into view
    extrapolate: 'clamp',
  });

  const collapsedOpacity = scrollOffsetY.interpolate({
    inputRange: [168, 252],
    outputRange: [0, 1], // Fades in
    extrapolate: 'clamp',
  });

  const fullProfileOpacity = scrollOffsetY.interpolate({
    inputRange: [168, 252],
    outputRange: [1, 0], // Fades out
    extrapolate: 'clamp',
  });



    if (loading) {
      return (
        <SafeAreaView style={[styles.container1, { justifyContent: 'center', alignItems: 'center' }]}>
          <ActivityIndicator size="large" color={isDark?"white":"#075cab"} 
 />
        </SafeAreaView>
      );
    }
  

  return (


<SafeAreaView style={styles.container1} >

   {!isConnected && (
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: 'red',
            padding: 6,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="wifi-off" size={16} color="white" style={{ marginRight: 6 }} />
          <Text style={{ color: 'white', fontSize: 12 }}>
          Offline mode. Connect to the internet to refresh content.
          </Text>
        </View>
    )}




    <Animated.View
        style={[
          styles.collapsedProfile,
          {
            transform: [{ translateY: collapsedTranslateY }],
            opacity: collapsedOpacity,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => navigation.navigate('UserProfile')}
          style={styles.miniProfileContent}
          activeOpacity={0.8}
        >
    <View style={styles.miniLeft}>
  {imageUrl ? (
    <FastImage
      source={{ uri: imageUrl }}
      style={styles.miniImage}
      resizeMode={FastImage.resizeMode.cover}
    />
  ) : (
    <View style={[
      styles.miniImage, 
      styles.miniInitialsContainer, 
      { backgroundColor: getColorForInitial(getInitials(profile?.first_name)) }
    ]}>
      <Text style={styles.miniInitialsText}>
        {getInitials(profile?.first_name)}
      </Text>
    </View>
  )}
  <Text style={styles.miniName} numberOfLines={1} ellipsizeMode="tail">
    {`${profile?.first_name || ''} ${profile?.last_name || ''}`.length > 30
      ? `${`${profile?.first_name || ''} ${profile?.last_name || ''}`.slice(0, 30)}...`
      : `${profile?.first_name || ''} ${profile?.last_name || ''}`}
  </Text>
</View>
          <Icon
            name="chevron-down"
            size={26}
            color={isDark ? '#fff' : '#075cab'}
          />
        </TouchableOpacity>
      </Animated.View>



    <Animated.ScrollView 
       ref={scrollViewRef}
       style={{ flexGrow: 1,paddingTop:10, paddingBottom: 5, backgroundColor: isDark ? 'black' : 'whitesmoke' }}
       contentContainerStyle={{ paddingBottom: '50%' }}
       showsVerticalScrollIndicator={false}
       onScroll={handleScroll}
       scrollEventThrottle={16}
     >

 
    
    
        <TouchableOpacity style={styles.profileContainer} activeOpacity={1}  onPress={()=>{
      if (isConnected) {
          navigation.navigate("UserProfile")}
        }
          } >
    <View style={styles.editProfileHeader}>
      <TouchableOpacity 
        style={styles.editProfileButton} 
        onPress={handleUpdate}
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons 
          name="account-edit-outline" 
          size={20} 
          color={isDark ? "white" : "#075cab"} 
        />
        <Text style={styles.editProfileText}> Edit profile</Text>
      </TouchableOpacity>
    </View>
  <View style={styles.imageContainer}>
  <TouchableOpacity
  onPress={() => {
    if (isConnected) {
      navigation.navigate("UserProfile");
    }
  }}
  activeOpacity={1}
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
      { backgroundColor: getColorForInitial(getInitials(profile?.first_name)) }
    ]}>
      <Text style={styles.initialsText}>
        {getInitials(profile?.first_name)}
      </Text>
    </View>
  )}
</TouchableOpacity>
  </View>

  <View style={styles.profileDetails}>
    <View style={styles.infoRow}>
      <Icon1 name="person" size={20} color={isDark?"white":"#075cab"}  />
      <View style={styles.verticalDivider} />

      <Text style={styles.value}  numberOfLines={1}
      ellipsizeMode="tail"
      >

  {`${profile?.first_name || ''} ${profile?.last_name || ''}`.length > 30
    ? `${`${profile?.first_name || ''} ${profile?.last_name || ''}`.slice(0, 30)}...`
    : `${profile?.first_name || ''} ${profile?.last_name || ''}`}
      </Text>
    </View>
    <View style={styles.infoRow}>
      <Icon1 name="email" size={20} color={isDark?"white":"#075cab"}  />
      <View style={styles.verticalDivider} />

      <Text style={styles.value} 
       numberOfLines={1}
       ellipsizeMode="tail">
      {profile?.user_email_id.length > 30 ? `${profile?.user_email_id.slice(0, 30)}...` : profile?.user_email_id}
      </Text>
    </View>
    <View style={styles.infoRow}>
      <Icon1 name="phone" size={20} color={isDark?"white":"#075cab"}  />
      <View style={styles.verticalDivider} />

      <Text style={styles.value}>{profile?.user_phone_number.trim() || ""}</Text>
    </View>


    {profile?.college ? (
  <View style={styles.infoRow}>
    <Icon1 name="business" size={20} color={isDark?"white":"#075cab"} />
    <View style={styles.verticalDivider} />
    <Text 
      style={styles.value}
      numberOfLines={1}
      ellipsizeMode="tail"
    >
      {profile.college.length > 30 ? `${profile.college.slice(0, 30)}...` : profile.college}
    </Text>
  </View>
) : null}
  </View>
  <View style={styles.viewIconContainer}>
  <TouchableOpacity  onPress={()=>{
      if (isConnected) {
          navigation.navigate("UserProfile")}
        }
          }>
    <Icon name="gesture-tap" size={22} color={isDark?"white":"#075cab"}  />
  </TouchableOpacity>
</View>

</TouchableOpacity>


      



      {DrawerList.filter(Boolean).map((item, index) => (
        <NavigationItem
          key={index}
          icon={item.icon}
          label={item.label}
          onPress={() => {
            if (isConnected) {
              item.onPress();
            } else {
              // Optionally show alert or toast here:
          
            }
          }}
          showSubItems={expandedItem === item.label}
          onToggle={() => handleToggle(item.label)}
          styles={styles}
          isDark={isDark}
        >
          {item.subItems && item.subItems.map((subItem, subIndex) => (
            <TouchableOpacity
              key={subIndex}
              onPress={() => {
                if (isConnected) {
                  subItem.onPress();
                } else {
                  alert("No internet connection. Please connect to proceed.");
                }
              }}
            >
              <Text style={styles.subItem}>{subItem.label}</Text>
            </TouchableOpacity>
          ))}
        </NavigationItem>
      ))}
      


               <TouchableOpacity style={styles.themeToggle} activeOpacity={1}>
        <View style={styles.leftSection}>
          <Icon
            name={isDark ? 'brightness-7' : 'brightness-4'}
            size={24}
            color={isDark ? '#fff' : '#075cab'}
      
          />
          <Text style={[styles.label, { color: isDark ? '#fff' : '#075cab' }]}>Dark Mode</Text>
        </View>
      
        <TouchableOpacity
       onPress={handleThemeToggle}
          style={[
            styles.toggleContainer,
           
            { justifyContent: isDark ? 'flex-end' : 'flex-start' },
          ]}
        >
          <View style={[styles.knob, isDark ? styles.toggleOn : styles.toggleOff]} />
        </TouchableOpacity>
      </TouchableOpacity>




<View style={styles.wrapper}>
  <View style={styles.leftSection}>
    <Icon name="bell" size={20} 
color={isDark?"white":"#075cab"}     />
    <Text style={styles.label}>Notifications</Text>
  </View>

  <TouchableOpacity onPress={toggleSwitch} activeOpacity={0.9} disabled={loading}>
    <View
      style={[
        styles.toggleContainer,
 
      ]}
    >
      <Animated.View style={[styles.knob,    notificationStatus ? styles.toggleOn : styles.toggleOff,, { transform: [{ translateX }] }]} />
    </View>
  </TouchableOpacity>
</View>



<View style={styles.appversion}>
<Text style={styles.appText}>App Version: {deviceInfo.appVersion}</Text>
</View>

      </Animated.ScrollView>


      <View style={styles.bottomNavContainer}>
  {tabConfig.map((tab, index) => {
    const isFocused = tabNameMap[currentRouteName] === tab.name;

    return (
      <TouchableOpacity
        key={index}
        onPress={() => {
          const targetTab = tab.name;

          if (isFocused) {
            // Scroll to top if already on this tab
            scrollViewRef.current?.scrollTo({
              y: 0,
              animated: true
            });
          } else {
            // Navigate to new tab
            navigation.navigate(targetTab);
          }
        }}
        style={styles.navItem}
      >
        <tab.iconComponent
          name={isFocused ? tab.focusedIcon : tab.unfocusedIcon}
          size={22}
          color={isFocused ? (isDark ? '#075cab' : '#075cab') : (isDark ? '#ccc' : 'black')}
        />
        <Text
          style={[
            styles.navText,
            {
              color: isFocused
                ? '#075cab'
                : isDark
                ? '#fff'
                : 'black',
            },
          ]}
        >
          {tab.name}
        </Text>
      </TouchableOpacity>
    );
  })}
</View>
    </SafeAreaView>




  );

};
const getStyles = (isDark) =>
  StyleSheet.create({
    drawerItem: {
  
 






flex:1,

      flexDirection: 'row',
      fontSize: 15,
      alignItems: 'center',
      backgroundColor: isDark ? 'black' : 'white',
      borderRadius: 5,
      padding: 5,
      marginTop: 5,
      marginHorizontal: 10,
     
      shadowColor: isDark ? '#888' : undefined,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 6,
      elevation: isDark ? 2 : 0,
        
      borderWidth: isDark ? 1 : 0,
      borderColor: isDark ? '#333' : 'transparent',
    },


  toggleContainer: {
    width: 40,      // smaller width (was 60)
    height: 20,     // smaller height (was 30)
    borderRadius: 10,
    backgroundColor: '#ccc',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 4,
  },
  themeToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    flexDirection: 'row',
    fontSize: 15,
    alignItems: 'center',
    backgroundColor: isDark ? 'black' : 'white',
    borderRadius: 5,
    padding: 5,
    marginTop: 5,
    marginHorizontal: 10,
   
    shadowColor: isDark ? '#888' : undefined,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: isDark ? 2 : 0,
      
    borderWidth: isDark ? 1 : 0,
    borderColor: isDark ? '#333' : 'transparent',
},
  wrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    flexDirection: 'row',
    fontSize: 15,
    alignItems: 'center',
    backgroundColor: isDark ? 'black' : 'white',
    borderRadius: 5,
    padding: 5,
    marginTop: 5,
    marginHorizontal: 10,
   
    shadowColor: isDark ? '#888' : undefined,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: isDark ? 2 : 0,
      
    borderWidth: isDark ? 1 : 0,
    borderColor: isDark ? '#333' : 'transparent',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
},

label: {
  marginLeft: 5,
  marginVertical: 8,
  fontSize: 16,
  color: isDark? "#fff" :"#075cab",
  fontWeight: "500",
},
  
  toggleOn: {
    backgroundColor: '#075cab',
  },
  toggleOff: {
    backgroundColor: '#fff',
  },
  toggleText: {
    flex: 1,
    fontSize: 12,
    color: '#fff',
    fontWeight: 'bold',
  },

  knob: {
    width: 16,     // smaller knob width (was 22)
  height: 16,    // smaller knob height (was 22)
  borderRadius: 8, 
    backgroundColor: '#fff',
  },

  bottomNavContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 10,
    paddingBottom:2,
    // backgroundColor: '#ffffff',
    backgroundColor: isDark ? 'black' : 'white',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    margin: 10,
  },
  icon: {
    marginRight: 10,
  },

viewIconContainer: {
  width: '100%',
  flexDirection: 'row',
  justifyContent: 'flex-end',
  paddingRight: 10,
  marginTop: -20,
},

  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  navText: {
    fontSize: 12,
    color: isDark ? '#fff' : 'black',
    marginTop: 2,
  },




versionContainer: {
  marginVertical: 20, // Adjusts the margin to give space between version and the Logout Button
  alignItems: 'center', // Centers the version text
  justifyContent: 'center',
},
version: {
  fontSize: 16, 
  color: '#075cab', // You can change this to any color you prefer
  fontWeight: '500', 
},
  drawerLabel: {
    marginLeft: 12,
    marginVertical: 8,
    fontSize: 16,
    color: isDark? "#fff" :"#075cab",
    fontWeight: "500",
 
    // color: isDark ? '#ccc' : 'black',
  },
  modalContent: {
    width: '85%',
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  subItemsContainer: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    margin: 9,
    marginTop: -9,

    backgroundColor:isDark?"black":"#fff",

    // borderRadius: 5, // Optional: Rounded corners for sub-items
    borderBottomRightRadius: 5,
    borderBottomLeftRadius: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 }, // Shadow offset for depth
    shadowOpacity: 0.1, // Shadow intensity
    shadowRadius: 4, // Blur radius
    // elevation: 2, // Added elevation for sub-items to create shadow effect
  },

  appversion:{
    marginVertical: 100, // Adjust the space above and below the version text
    justifyContent: 'center',
    alignItems: 'center',
    
      },
      appText:{
        fontSize: 13,
        color: isDark ? '#ccc' : 'black',
        // marginBottom: 5,
        fontWeight: '300',
        textAlign: 'justify',
        alignItems: 'center',
    
      },


  subItem: {
    paddingVertical: 6,
    borderBottomWidth: 0.1,

    borderColor: isDark ? 'black' : '#ccc',
    fontSize: 15,
    fontWeight: "500",
    color: isDark?"white":"black",
    paddingLeft: 30,

  },
  container: {
    marginHorizontal: 1,
  backgroundColor: 'white',
  borderTopLeftRadius: 20,
  borderTopRightRadius: 20,
  paddingVertical: 10,
  paddingHorizontal: 5,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  shadowRadius: 4,
  elevation: 3,
  marginTop: 10,
  },
  container1: {
    flex: 1,

    backgroundColor: isDark ? 'black' : 'whitesmoke',
    
  },
  buttonsContainer: {
    // flex: 1,
    // justifyContent: 'flex-end', 
    paddingVertical: 20,
  },
  backButton: {
    alignSelf: 'flex-start',
    padding:10,
    bottom:0

    

  },

  collapsedProfile: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: isDark ? 'black' : 'white',
    zIndex: 10,
    elevation: 6,
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#dcdcdc',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    justifyContent: 'center',
  },

  miniProfileContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  miniLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
miniInitialsContainer: {
  justifyContent: 'center',
  alignItems: 'center',
},
miniInitialsText: {
  color: 'white',
  fontWeight: 'bold',
  fontSize: 16, // adjust as needed
},
  miniImage: {
    width: 38,
    height: 38,
    borderRadius: 19,
    marginRight: 10,

 
    backgroundColor: '#e6f0ff',
  },

  miniName: {
    fontSize: 16,
    fontWeight: '700',
    color: isDark ? 'white' : '#1e2a38',
 maxWidth:'80%'
  },
  
  
  dropdownIcon: {
    marginLeft: 'auto',
    color:  isDark ? 'white' : 'black',
  },

 profileContainer: {
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: isDark ? 'black' : 'white',
  borderRadius: 12,              // Rounded corners
  padding: 5,                   // Inner spacing
  marginVertical: 10,
  marginHorizontal: 10,          // Optional horizontal spacing from screen edges

  elevation: isDark ? 2 : 4,

  // iOS shadow
  shadowColor: isDark ? '#888' : '',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.3,
  shadowRadius: 4,

  borderWidth: isDark ? 1 : 0,
  borderColor: isDark ? '#333' : 'transparent',
},

image: {
  width: 100,
  height: 100,
  borderRadius: 50,
  backgroundColor: 'white',
},
  initialsContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  initialsText: {
    color: 'white',
    fontWeight: '500',
    fontSize: 50,
  },

  detailImage: {
    width: 60,
    height: 60,
    borderRadius: 30,  // Smaller image
    overflow: 'hidden',
    backgroundColor: 'white',
  },
profileDetails: {
  alignItems: 'flex-start',
  width: '100%',
  
  marginLeft: 50,
},

infoRow: {
  flexDirection: 'row',
  alignItems: 'flex-start',
  marginBottom: 10,
},
 value: {
  fontSize: 15,
  fontWeight: '500',
  // color: '#333',
  color: isDark ? '#fff' : '#333',
  marginLeft: 15,
  flex:1,
  flexWrap: 'wrap',  
},
verticalDivider: {
  width: 1,
  height: 20,
  backgroundColor: '#ccc',
  marginHorizontal: 10,
  marginLeft: 20,
},
  editProfileButton: {

flexDirection:"row",
  borderRadius: 20,
  alignSelf: 'flex-end', // Align left under profile
// marginRight:5,
 
},
editProfileHeader: {
  alignSelf: 'flex-end',
  marginBottom: 10,
},

editProfileText: {
  color: isDark ? '#fff' : '#075cab',
  fontSize: 15,
  fontWeight: '500',
},
imageContainer: {
  marginBottom: 15,
  marginVertical:-15
},



});

export default UserSettingScreen;











     {/* Logout Button */}
        {/* <TouchableOpacity style={styles.signOutButton}  onPress={handleLogout} >

    
          <Icon name="logout" size={20} color="#075cab"  />
          <Text style={styles.signOutButtonText}  >Log out</Text>
        </TouchableOpacity> */}

        {/* Delete Account Button */}
        {/* <TouchableOpacity style={styles.deleteAccountButton} onPress={handleDeleteClick}>
          <Icon name="account-remove" size={24} color="red" style={styles.icon}  />
          <Text style={styles.deleteAccountButtonText}>Delete account</Text>
        </TouchableOpacity> */}
        