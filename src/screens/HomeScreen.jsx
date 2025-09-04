

import React, { useRef, useState, useEffect, useCallback, memo, useContext, useMemo } from 'react';
import { SafeAreaView, View, TextInput, StyleSheet, FlatList, Image, Alert, TouchableOpacity, Text, Dimensions, BackHandler, RefreshControl, Keyboard, ActivityIndicator, ToastAndroid, Modal, InteractionManager, Platform, Button, ScrollView, PermissionsAndroid } from 'react-native';

import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Entypo from 'react-native-vector-icons/Entypo'
import { useNavigation, useScrollToTop, useNavigationState } from '@react-navigation/native';

import RNRestart from 'react-native-restart';

import AsyncStorage from '@react-native-async-storage/async-storage';
const { width } = Dimensions.get('window');
import default_image1 from '../images/homepage/buliding.jpg'
const defaultImageUri = Image.resolveAssetSource(default_image1).uri;
import Banner from './Banner1';

import defaultImagemale from '../images/homepage/dummy.png';
import femaleImage from '../images/homepage/female.jpg';
import { getMessaging, requestPermission, getToken } from '@react-native-firebase/messaging';
import { getApp } from '@react-native-firebase/app';
import FastImage from 'react-native-fast-image';
import default_image3 from '../images/homepage/image.jpg'

import DeviceInfo from 'react-native-device-info';
import Message1 from '../components/Message1';
import api from '../apiClient';
import { UserContext } from '../UserContext';
import { EventRegister } from 'react-native-event-listeners';
import { useTheme } from './ThemeContext';

import useFetchData from './useFetchData';

import ForumBodySingleLinePreview from './Forum/ForumBodySingleLinePreview';
import Video from 'react-native-video';
import { getColorForInitial, getInitials } from '../assets/DefaultNames';
import { getTimeDisplay } from '../components/Utils';
import NetworkStatusBanner from '../components/NetworkStatusBanner';

const defaultImageUri3 = Image.resolveAssetSource(default_image3).uri;
const UserSettingScreen = React.lazy(() => import('./Profile/CompanySettingScreen'));
const ProductsList = React.lazy(() => import('./Products/AllproductsUserScreen'));
const PageView = React.lazy(() => import('./Forum/ForumAllPage'));
const JobListScreen = React.lazy(() => import('./Job/CompanyJobListScreen'));






const tabNameMap = {

  Home3: 'Home',
};
const tabConfig = [
  { name: "Home", component: HomeScreen, focusedIcon: 'home', unfocusedIcon: 'home-outline', iconComponent: Icon },
  { name: "Jobs", component: JobListScreen, focusedIcon: 'briefcase', unfocusedIcon: 'briefcase-outline', iconComponent: Icon },
  { name: "Feed", component: PageView, focusedIcon: 'rss', unfocusedIcon: 'rss-box', iconComponent: Icon },
  { name: "Products", component: ProductsList, focusedIcon: 'shopping', unfocusedIcon: 'shopping-outline', iconComponent: Icon },
  { name: "Settings", component: UserSettingScreen, focusedIcon: 'cog', unfocusedIcon: 'cog-outline', iconComponent: Icon },
];




const HomeScreen = React.memo(() => {
  const navigation = useNavigation();
  const currentRouteName = useNavigationState((state) => {
    const route = state.routes[state.index];

    return route.name;
  });

  const { userId, userType } = useContext(UserContext);
  const [subscriptionExpiresOn, setsubscriptionExpiresOn] = useState('')




  const [isRefreshing, setIsRefreshing] = React.useState(false);


  const [imageUrlProfile, setImageUrlProfile] = useState(null);
  const [selectedCompanyDetails, setSelectedCompanyDetails] = useState(null);
  const [modalVisibleProfile, setModalVisibleProfile] = useState(false);

  const [unreadCount, setUnreadCount] = useState(0);




  const { theme, toggleTheme } = useTheme(); // get current theme and toggle function

  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);

  const scrollViewRef = useRef(null);
  useScrollToTop(scrollViewRef);
  const SkeletonLoader = ({ type, count = 4 }) => {
    switch (type) {
      case 'jobs':
      return (
        <View style={[styles.jobCard, { backgroundColor: isDark ? '#1a1a1a' : '#fff' }]}>
          <View style={styles.jobCardInner}>
            {/* Image Skeleton */}
            <View 
              style={[
                styles.jobImage, 
                { 
                  backgroundColor: isDark ? '#333' : '#e0e0e0',
                }
              ]}
            >
             
            </View>
            
            {/* Details Skeleton */}
            <View style={styles.jobDetails}>
              {/* Title Skeleton */}
              <View 
                style={[
                  styles.skeletonText,
                  {
                    width: '80%',
                    height: 20,
                    backgroundColor: isDark ? '#333' : '#e0e0e0',
                    marginBottom: 10,
                  }
                ]}
              />
              
              {/* Experience Skeleton */}
              <View style={styles.jobMetaRow}>
                <View 
                  style={[
                    styles.skeletonText,
                    {
                      width: 80,
                      height: 16,
                      backgroundColor: isDark ? '#333' : '#e0e0e0',
                      marginRight: 5,
                    }
                  ]}
                />
                <View 
                  style={[
                    styles.skeletonText,
                    {
                      width: 100,
                      height: 16,
                      backgroundColor: isDark ? '#333' : '#e0e0e0',
                    }
                  ]}
                />
              </View>
              
              {/* Package Skeleton */}
              <View style={styles.jobMetaRow}>
                <View 
                  style={[
                    styles.skeletonText,
                    {
                      width: 60,
                      height: 16,
                      backgroundColor: isDark ? '#333' : '#e0e0e0',
                      marginRight: 5,
                    }
                  ]}
                />
                <View 
                  style={[
                    styles.skeletonText,
                    {
                      width: 120,
                      height: 16,
                      backgroundColor: isDark ? '#333' : '#e0e0e0',
                    }
                  ]}
                />
              </View>
              
              {/* Date Skeleton */}
              <View style={styles.jobMetaRow}>
                <View 
                  style={[
                    styles.skeletonText,
                    {
                      width: 50,
                      height: 16,
                      backgroundColor: isDark ? '#333' : '#e0e0e0',
                      marginRight: 5,
                    }
                  ]}
                />
                <View 
                  style={[
                    styles.skeletonText,
                    {
                      width: 100,
                      height: 16,
                      backgroundColor: isDark ? '#333' : '#e0e0e0',
                    }
                  ]}
                />
              </View>
            </View>
          </View>
        </View>
      );
      case 'companies':
        return (
          <FlatList
          data={[{}, {}]} // Two placeholders for skeletons
          numColumns={2} // Ensures exactly 2 per row
          keyExtractor={(_, index) => `skeleton-${index}`}
          columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: 10, gap: 5, }}
          renderItem={() => (
            <View style={[
              styles.card4skeleton1,
              {
                marginVertical: 10,
                // backgroundColor: "#f0f0f0",
                backgroundColor: isDark ? undefined : "#f0f0f0",


                alignSelf: 'center',
                width: Dimensions.get('window').width / 2 - 10, // Ensure exactly two per row
                height: 250, // Match original card height
                borderRadius: 20,
                padding: 10,
                gap: 5,
              }
            ]}>
              {/* Image Section Skeleton */}
              <View style={{
                height: 100,
                width: "100%", // Full width inside the card
                backgroundColor: isDark ? "gray" : "#e0e0e0",
                borderTopLeftRadius: 8,
                borderTopRightRadius: 8,
                alignSelf: 'center'
              }} />

              {/* Content Section Skeleton */}
              <View style={styles.cardContent4}>
                <View style={{ width: "75%", height: 20, backgroundColor: isDark ? "gray" : "#e0e0e0", borderRadius: 4, marginBottom: 6 }} />
                <View style={{ width: "85%", height: 15, backgroundColor: isDark ? "gray" : "#e0e0e0", borderRadius: 4, marginBottom: 6 }} />
                <View style={{ width: "45%", height: 15, backgroundColor: isDark ? "gray" : "#e0e0e0", borderRadius: 4 }} />
              </View>
            </View>
          )}
        />
      );
  case 'banner':   // 👈 new banner skeleton
      return (
        <View
          style={{
            height: 150, // Adjust as per your banner height
            width: "95%",
            marginVertical: 10,
            alignSelf: "center",
            borderRadius: 15,
            backgroundColor: isDark ? "#333" : "#e0e0e0",
          }}
        />
      );

      case 'posts':
        return (
          <FlatList
            data={[{}, {}, {}]} // Three skeleton placeholders
            numColumns={1}
            keyExtractor={(_, index) => `skeleton-forum-${index}`}
            contentContainerStyle={{ 
              paddingHorizontal: 10,
              paddingBottom: 20
            }}
            renderItem={() => (
              <View 
                style={[
                  styles.cardContainer, 
                  { 
                    backgroundColor: isDark ? "#1a1a1a" : "#f0f0f0",
                    marginBottom: 15,
                    overflow: 'hidden'
                  }
                ]}
              >
                {/* Content Wrapper - Same as in renderForumCard */}
                <View style={styles.contentWrapper}>
                  {/* Left Content (Author Info) */}
                  <View style={styles.leftContent}>
                    {/* Author Avatar Skeleton */}
                    <View 
                      style={[
                        styles.authorAvatar, 
                        { 
                          backgroundColor: isDark ? "#333" : "#e0e0e0" 
                        }
                      ]} 
                    />
                    
                    <View style={styles.authorInfo}>
                      {/* Author Name Skeleton */}
                      <View 
                        style={{
                          width: 100,
                          height: 16,
                          backgroundColor: isDark ? "#444" : "#d0d0d0",
                          borderRadius: 4,
                          marginBottom: 4
                        }} 
                      />
                      
                      {/* Author Category Skeleton */}
                      <View 
                        style={{
                          width: 70,
                          height: 14,
                          backgroundColor: isDark ? "#444" : "#d0d0d0",
                          borderRadius: 4,
                          marginBottom: 4
                        }} 
                      />
                      
                      {/* Posted Time Skeleton */}
                      <View 
                        style={{
                          width: 60,
                          height: 12,
                          backgroundColor: isDark ? "#444" : "#d0d0d0",
                          borderRadius: 4
                        }} 
                      />
                    </View>
                  </View>
      
                  {/* Right Content (Media) */}
                  <View style={[styles.rightMedia,{marginBottom:10}]}>
                    <View 
                      style={[
                        styles.smallMedia, 
                        { 
                          backgroundColor: isDark ? "#333" : "#e0e0e0" 
                        }
                      ]} 
                    />
                  </View>
                </View>
      
                {/* Forum Body Skeleton - Below */}
                <View style={{ paddingHorizontal: 10, paddingBottom: 10 }}>
                  <View 
                    style={{
                      width: "100%",
                      height: 14,
                      backgroundColor: isDark ? "#444" : "#d0d0d0",
                      borderRadius: 4,
                      marginBottom: 6
                    }} 
                  />
                  <View 
                    style={{
                      width: "90%",
                      height: 14,
                      backgroundColor: isDark ? "#444" : "#d0d0d0",
                      borderRadius: 4,
                      marginBottom: 6
                    }} 
                  />
                  <View 
                    style={{
                      width: "80%",
                      height: 14,
                      backgroundColor: isDark ? "#444" : "#d0d0d0",
                      borderRadius: 4
                    }} 
                  />
                </View>
              </View>
            )}
          />
        );
      default:
        return null;
    }
  };





  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const response = await api.post('getUnreadNotificationCount', {
          command: 'getUnreadNotificationCount',
          user_id: userId,
        });

        if (response.status === 200) {

          setUnreadCount(response.data.count);

        }
      } catch (error) {

      }
    };

    fetchUnreadCount(); // Fetch on mount

    const intervalId = setInterval(() => {
      fetchUnreadCount(); // Fetch every 30 seconds (or your preferred interval)
    }, 1000);

    // Clean up the interval on unmount
    return () => clearInterval(intervalId);
  }, [userId]);

  const {
    jobs,
    latestPosts,
    trendingPosts,
    products,
    services,
    isFetchingJobs,
    isFetchingLatestPosts,
    isFetchingTrendingPosts,
    isFetchingProducts,
    isFetchingServices,
    jobImageUrls,
    latestImageUrls,
    trendingImageUrls,
    productImageUrls,
    latestAuthorImageUrls,  // Add this
    trendingAuthorImageUrls, // Add this
    servicesImageUrls,
    refreshData,
    sessionExpired,              // Add this
    handleSessionExpiredOk,
    accountIssue,
    isConnected,
    errorMessage,    // Add this
    handleOk,

  } = useFetchData({ shouldFetch: true,userId });







  useEffect(() => {
    const onBackPress = () => {
      if (navigation.isFocused()) {
        BackHandler.exitApp(); // Exit app only if this screen is focused
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);

    return () => backHandler.remove();
  }, [navigation]);


  const flatListRef = useRef(null);
  const scrollOffsetY = useRef(0);


  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshData();
     
      // You might want to add other refresh logic here
    } catch (error) {
    
    } finally {
      setIsRefreshing(false);
    }
  };



  const handleAddProduct = (product) => {
    if (!isConnected) return;
    setTimeout(() => {
      navigation.navigate('ProductDetailsScreen', { product_id: product.product_id, company_id: product.company_id });

    }, 300);
  };

  const handleAddService = (product) => {
    if (!isConnected) return;
    setTimeout(() => {
      navigation.navigate('ServicesDetailsScreen', { service_id: product.service_id, company_id: product.company_id });

    }, 300);
  };







 const renderProductCard = ({ item }) => {
  if (isFetchingProducts) {
    return <SkeletonLoader type="companies" />;
  }

  if (!item || !item.product_id) return null;

  const imageUrl = productImageUrls[item.product_id] || Company;

  return (
    <TouchableOpacity
      style={[styles.card5, { backgroundColor: isDark ? '#1e1e1e' : '#fff' }]}
      activeOpacity={0.8}
      onPress={() => {
        if (isConnected) {
          handleAddProduct(item)
        }
      }}
    >
      <Image
        source={{ uri: imageUrl }}
        style={styles.cardImage}
        resizeMode={imageUrl === products ? 'cover' : 'contain'}
      />

      <View style={styles.cardContent4}>
        <Text numberOfLines={1} style={[styles.title, {
          color: isDark ? '#fff' : '#000',
          fontSize: 15,
          fontWeight: '500',
        }]}>
          {item.title || 'Untitled Product'}
        </Text>

        {/* Icon-based details */}
        <View style={styles.detailRow}>
          <Icon name="tag-outline" size={16} color={isDark ? '#aaa' : '#777'} />
          <Text numberOfLines={1} style={[styles.productMetaValue, { 
            marginLeft: 6,  
            color: isDark ? '#fff' : '#777', 
            fontWeight: '400',
            flex: 1, // Added to allow text to shrink
          }]}>
            {item.specifications?.model_name || 'N/A'}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Icon name="text-box-outline" size={16} color={isDark ? '#aaa' : '#777'} />
          <Text numberOfLines={1} style={[styles.productMetaValue, { 
            marginLeft: 6, 
            color: isDark ? '#fff' : '#777',
            flex: 1, // Added to allow text to shrink
          }]}>
            {item.description || 'No description'}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Icon name="office-building-outline" size={16} color={isDark ? '#aaa' : '#000'} />
          <Text numberOfLines={1} style={[styles.productMetaValue, { 
            marginLeft: 6,
            flex: 1, // Added to allow text to shrink
          }]}>
            {item.company_name || 'N/A'}
          </Text>
        </View>

        {item.price && item.price.trim() !== '' ? (
          <View style={[styles.detailRow, { 
            marginBottom: 0,   
            color: isDark ? '#fff' : '#000',
            fontSize: 15,
            fontWeight: '400',
          }]}>
            <Icon name="currency-inr" size={16} color={isDark ? '#e0e0e0' : '#000'} />
            <Text style={[styles.productMetaValue, {
              color: isDark ? '#fff' : '#000',
              fontSize: 15,
              fontWeight: '400',
              flex: 1, // Added to allow text to shrink
            }]}>
              {item.price}
            </Text>
          </View>
        ) : (
          <View style={[styles.detailRow, { marginBottom: 0 }]}>
            <Icon name="account-box-outline" size={16} color={isDark ? '#aaa' : '#666'} />
            <Text style={[styles.contactSupplier, {
              color: isDark ? '#fff' : '#000',
              fontSize: 15,
              fontWeight: '400',
              marginLeft: 6,
              flex: 1, // Added to allow text to shrink
            }]}>
              Contact Supplier
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

  const renderServiceCard = ({ item }) => {
    if (isFetchingServices) {
      return <SkeletonLoader type="companies" />;
    }

    if (!item || !item.service_id) return null;

    const imageUrl = servicesImageUrls[item.service_id] || Company;

    return (
      <TouchableOpacity
        style={styles.card5}
        activeOpacity={0.8}
        onPress={() => {
          if (isConnected) {
            handleAddService(item)
          }
        }}
      >
        <Image
          source={{ uri: imageUrl }}
          style={styles.cardImage}
          resizeMode={imageUrl === services ? 'cover' : 'contain'}
        />
        <View style={styles.cardContent4}>
          <Text numberOfLines={1} style={[styles.title, {
               color: isDark ? '#fff' : '#000',
            fontSize: 15,
            fontWeight: '500',
          }]}>
            {item.title || 'Untitled Product'}
          </Text>





          <View style={styles.detailRow}>
            <Icon name="office-building-outline" size={16} color={isDark ? '#aaa' : '#000'} />
            <Text numberOfLines={1} style={[styles.productMetaValue, { marginLeft: 6 ,  flex: 1,}]}>
              {item.company_name || 'N/A'}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Icon name="text-box-outline" size={16} color={isDark ? '#aaa' : '#777'} />
            <Text numberOfLines={1} style={[styles.productMetaValue, { marginLeft: 6 , color: isDark ? '#fff' : '#777',}]}>
              {item.description || 'No description'}
            </Text>
          </View>

          {item.price && item.price.trim() !== '' ? (
            <View style={[styles.detailRow, { marginBottom: 0 }]}>
              <Icon name="currency-inr" size={16} color={isDark ? '#e0e0e0' : '#333'} />
              <Text style={[styles.productMetaValue, {
 color: isDark ? '#fff' : '#000',
            fontSize: 15,
            fontWeight: '400',
              flex: 1, // Added to allow text to shrink
              }]}>
                {item.price}
              </Text>
            </View>




          ) : (
            <View style={[styles.detailRow, { marginBottom: 0 }]}>
              <Icon name="account-box-outline" size={16} color={isDark ? '#aaa' : '#666'} />
              <Text style={[styles.contactSupplier, {
                color: isDark ? '#fff' : '#000',
            fontSize: 15,
            fontWeight: '400',
                marginLeft: 6
              }]}>
                Contact Supplier
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };








const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

const requestUserPermission = async () => {
  try {
    // Delay 1 second before starting
    await delay(1000);



    // --- POST NOTIFICATIONS (Android 13+) ---
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      const notifDenied = await AsyncStorage.getItem('NOTIF_PERMISSION_DENIED');
      if (notifDenied === 'true') {

      } else {
        const notifPermissionStatus = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
        );

        if (!notifPermissionStatus) {
          const notifPermission = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
          );

          if (notifPermission === PermissionsAndroid.RESULTS.GRANTED) {

          } else {

            await AsyncStorage.setItem('NOTIF_PERMISSION_DENIED', 'true');
          }
        } else {

        }
      }
    }

    // --- FCM PUSH NOTIFICATION PERMISSION (Android & iOS) ---
    const messagingInstance = getMessaging(getApp());

    const authorizationStatus = await requestPermission(messagingInstance);
    if (authorizationStatus) {

      // Optionally get FCM token after permission granted
      const token = await getToken(messagingInstance);

    } else {

    }

  } catch (error) {
    console.error('Permission error:', error);
  }
};



  useEffect(()=>{
requestUserPermission()
  },[])





const defaultAvatar = defaultImageUri; // or your local image

const renderForumCard = ({ item }) => {
  if (isFetchingLatestPosts || isFetchingTrendingPosts) {
    return <SkeletonLoader type="posts" />;
  }

  if (!item?.forum_id) return null;


  // Memoize these checks if possible
  const fileExtension = item?.fileKey?.split('.').pop().toLowerCase();
  const videoExtensions = new Set(['mp4', 'mov', 'quicktime', 'avi', 'flv', 'wmv', 'mkv', 'webm', 'mpeg']);
  const imageExtensions = new Set(['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp', 'tiff']);
  
  const isVideo = fileExtension && videoExtensions.has(fileExtension);
  const isImage = fileExtension && imageExtensions.has(fileExtension);

  // Get image URLs with better fallbacks
  const postImageUrl = (latestImageUrls?.[item.forum_id] || trendingImageUrls?.[item.forum_id] || defaultImageUri);
  const thumbnailUrl = item?.thumbnail_fileKey 
    ? (latestImageUrls?.[`thumb_${item.forum_id}`] || trendingImageUrls?.[`thumb_${item.forum_id}`] || null)
    : null;
  const authorImageKey = `author_${item.forum_id}`;
  const authorImageUrl = (latestAuthorImageUrls?.[authorImageKey] || 
                        trendingAuthorImageUrls?.[authorImageKey] || 
                        defaultAvatar);

  // Check if the image is default or building image
  const isDefaultImage = authorImageUrl && 
                        (authorImageUrl.includes('buliding.jpg') || 
                         authorImageUrl === defaultAvatar);

  // Get author initials
  const authorInitials = item.author ? getInitials(item.author, '') : 'A';

  const handlePress = () => {
    if (isConnected) {
      navigation.navigate("UserForumDetails", { 
        forum_id: item.forum_id,
        authorName: item.author,
        authorImage: authorImageUrl
      });
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.cardContainer,
        { backgroundColor: isDark ? "#1e1e1e" : "#fff" }
      ]}
      activeOpacity={0.8}
      onPress={handlePress}
    >
      <View style={styles.contentWrapper}>
        {/* Left Content (Image, Name, Category+Time) */}
        <View style={styles.leftContent}>
          {/* Author avatar with fallback to initials */}
          {authorImageUrl && !isDefaultImage ? (
            <FastImage
              source={{ uri: authorImageUrl }}
              style={styles.authorAvatar}
              resizeMode="cover"
              onError={() => console.log('Failed to load author image')}
            />
          ) : (
            <View style={[
              styles.authorAvatar, 
              { 
                backgroundColor: getColorForInitial(authorInitials),
                justifyContent: 'center',
                alignItems: 'center'
              }
            ]}>
              <Text style={{ 
                color: 'white', 
                fontWeight: '500',
                fontSize: 20
              }}>
                {authorInitials}
              </Text>
            </View>
          )}
          
          <View style={styles.authorInfo}>
            <Text style={[
              styles.authorName,
              { color: isDark ? "#f0f0f0" : "#333" }
            ]} numberOfLines={1}>
              {item.author || 'Unknown'}
            </Text>
            <View style={styles.metaLine}>
              {item.author_category && (
                <Text style={[
                  styles.authorCategory,
                  { color: isDark ? "#aaa" : "#666" }
                ]} numberOfLines={1}>
                  {item.author_category}
                </Text>
              )}
              <Text style={styles.postedTime}>
                <Text style={[
                  styles.postedTitle,
                  { color: isDark ? "#ddd" : "black" }
                ]}>Posted on: </Text>
                <Text style={{ 
    fontSize: 13,
color: isDark ? '#999' : '#666',
    // marginBottom: 5,
    fontWeight: '300', }}>
                  {getTimeDisplay(item.posted_on)}
                </Text>
              </Text>
            </View>
          </View>
        </View>

        {/* Right Content (Media) */}
        {postImageUrl && (
          <View style={styles.rightMedia}>
      {isVideo ? (
  thumbnailUrl ? (
    <Image
      source={{ uri: thumbnailUrl }}
      style={styles.smallMedia}
      resizeMode="cover"
      onError={() => console.log('Failed to load thumbnail')}
    />
  ) : (
    <View style={styles.videoContainer}>
      <Video
        source={{ uri: postImageUrl }}
        style={styles.smallMedia}
        paused={true}
        resizeMode="cover"
      />
    </View>
  )
) : (
  isImage && postImageUrl ? (   // ✅ check before rendering
    <Image
      source={{ uri: postImageUrl }}
      style={styles.smallMedia}
      resizeMode="cover"
      onError={() => console.log('Failed to load post image')}
    />
  ) : null
)}
          </View>
        )}
      </View>

      {/* Forum Body Below */}
      <ForumBodySingleLinePreview 
        item={item} 
        textColor={isDark ? "#f0f0f0" : "#333"} 
        style={styles.forumContent}
        numberOfLines={2}
      />
    </TouchableOpacity>
  );
};




const formatTimeAgo = (epochTimestamp) => {
  if (!epochTimestamp) return "";

  // Convert epoch seconds to milliseconds
  const timestampMs = epochTimestamp * 1000;
  const now = new Date();
  const postDate = new Date(timestampMs);
  const seconds = Math.floor((now - postDate) / 1000);

  if (seconds < 60) return "just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours !== 1 ? "s" : ""} ago`;

  const days = Math.floor(hours / 24);

  // ✅ Check for 30+ days first
  if (days >= 30) return "30+ days ago";

  return `${days} day${days !== 1 ? "s" : ""} ago`;
};


const renderJobCard = ({ item, index }) => {
  
    // Show skeleton loader while fetching
    if (isFetchingJobs) {
      return index < 10 ? <SkeletonLoader type="jobs" /> : null;
    }
  
    // Handle null/undefined/empty items
    if (!item || item.isEmpty) {
      return null;
    }
  
   const { post_id, job_title, experience_required, Package, job_post_created_on, company_name } = item;
  const imageUrl = jobImageUrls?.[post_id];
  const companyInitials = company_name ? getInitials(company_name) : 'JOB';


    return (
      <TouchableOpacity
        onPress={() => {
          if (post_id && isConnected) {
     
  
            navigation.navigate("UserJobDetail", {
             post_id,
             
            });
          }
        }}
        activeOpacity={0.8}
        style={[styles.jobCard, { backgroundColor: isDark ? '#1a1a1a' : '#fff' }]}
      >
        <View style={styles.jobCardInner}>
          {/* Image with fallback - show initials if default image or no image */}
           {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.jobImage}
        resizeMode="contain" 
              onError={() => console.log('Image failed to load')}
            />
          ) : (
            <View style={[styles.jobImage, { 
              backgroundColor: getColorForInitial(companyInitials),
              justifyContent: 'center',
              alignItems: 'center'
            }]}>
              <Text style={{ 
                color: 'white', 
                fontWeight: '500',
                fontSize: 30
              }}>
                {companyInitials}
              </Text>
            </View>
          )}
  
          <View style={styles.jobDetails}>
            <Text 
              style={[styles.jobTitle, { color: isDark ? '#fff' : '#000' }]} 
              numberOfLines={1} 
              ellipsizeMode="tail"
            >
              {job_title || "No Title"}
            </Text>
            
            <View style={styles.jobMetaRow}>
              <Text style={[styles.jobMetaLabel, { color: isDark ? '#aaa' : '#000' }]}>
                Experience :
              </Text>
              <Text style={[styles.jobMetaValue, { color: isDark ? '#ccc' : '#666' }]}>
                {experience_required || "Not specified"}
              </Text>
            </View>
            
            <View style={styles.jobMetaRow}>
              <Text style={[styles.jobMetaLabel, { color: isDark ? '#aaa' : '#000' }]}>
                Package :
              </Text>
              <Text     numberOfLines={1} 
              ellipsizeMode="tail" style={[styles.jobMetaValue, { color: isDark ? '#ccc' : '#666' }]}>
                {Package || "Not specified"}
              </Text>
            </View>
            
            <View style={styles.jobMetaRow}>
              <Text style={[styles.jobMetaLabel, { color: isDark ? '#aaa' : '#000' }]}>
                Posted :
              </Text>
              <Text style={[styles.jobMetaValue, { color: isDark ? '#ccc' : '#666' }]}>
                {job_post_created_on ? formatTimeAgo(job_post_created_on) : "Unknown date"}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };



















  // Check subscription expiration every second
  useEffect(() => {
    if (!subscriptionExpiresOn) return;
    
    const intervalId = setInterval(() => {
      const currentTime = Math.floor(Date.now() / 1000);

      if (currentTime > subscriptionExpiresOn) {
        const formattedExpirationDate = getTimeDisplay(subscriptionExpiresOn);
        Alert.alert('Subscription Expired',
          `Your subscription expired on ${formattedExpirationDate}. You have been logged out due to subscription expiration.`, [
          {
            text: 'OK',
            onPress: async () => {
              await AsyncStorage.clear();
              RNRestart.Restart();
            },
          },
        ]);
        clearInterval(intervalId); // Clear the interval after showing the alert
      }
    }, 1000); // Check every second

    // Cleanup function to clear the interval when component unmounts or subscription expires
    return () => clearInterval(intervalId);
  }, [subscriptionExpiresOn]); // Runs when subscriptionExpiresOn is updated









  const getCurrentVersion = async () => {
    const version = await DeviceInfo.getVersion();
    setCurrentVersion(version);
  };

  const [currentVersion, setCurrentVersion] = useState(null);
  const [updateVersion, setUpdateVersion] = useState(null);
  const [error, setError] = useState(null);
  const [updateDismissed, setUpdateDismissed] = useState(false)
  // Function to compare versions
  const compareVersions = (currentVersion, updateVersion) => {
    const currentParts = currentVersion.split('.').map(num => parseInt(num, 10));
    const updateParts = updateVersion.split('.').map(num => parseInt(num, 10));

    for (let i = 0; i < currentParts.length; i++) {
      if (updateParts[i] > currentParts[i]) {
        return true; // New version is available
      } else if (updateParts[i] < currentParts[i]) {
        return false; // Current version is newer or the same
      }
    }
    return false; // Versions are the same
  };

  // Function to handle dismissing the update alert
  const handleUpdateDismiss = () => {
    setDismissCount(prevCount => prevCount + 1); // Increase dismiss count
    setUpdateDismissed(true);
    setModalVisible(false); // Close the modal when user dismisses
    if (isFirstDismiss) {
      setIsFirstDismiss(false); // After first dismissal, change the interval to 5 minutes
    }
  };

  // Function to handle showing the modal again after dismissal
  const handleResetDismissedState = () => {
    setUpdateDismissed(false); // Allow the modal to be triggered again
  };
  const [modalVisible, setModalVisible] = useState(false);
  const [isFirstDismiss, setIsFirstDismiss] = useState(true);
  // Function to check for updates
  const checkForUpdate = async () => {
    if (updateDismissed) return; // Skip update check if dismissed

    try {
      const response = await api.post('/getAppUpdateVersionNumber', {
        command: 'getAppUpdateVersionNumber',
        user_id: userId,
      });

      if (response.status === 200 && response.data.status === 'success') {

        const newVersion = response.data.android_version_number;

        setUpdateVersion(newVersion);

        const isUpdateAvailable = compareVersions(currentVersion, newVersion);

        if (isUpdateAvailable) {
          setModalVisible(true); // Show modal if new version is available
        }
      } else {

      }
    } catch (error) {
      // setError("Unable to check for update at this time.");
    }
  };

  // Handle update
  const handleUpdate = () => {
    Linking.openURL('https://play.google.com/store/apps/details?id=com.bmebharat.newapp&pcampaignid=web_share');
    setModalVisible(false); // Close modal after update action
  };
  const [dismissCount, setDismissCount] = useState(0);
  // Effect hook to get current version on mount
  useEffect(() => {
    getCurrentVersion();
  }, []);

  // Periodically check for updates every 5 seconds (not every second)
  useEffect(() => {
    if (userId && !updateDismissed) {
      const intervalId = setInterval(() => {
        checkForUpdate(); // Check for updates periodically
      }, isFirstDismiss ? 1000 : 30000);

      // Cleanup interval on component unmount or when dismissed
      return () => {
        clearInterval(intervalId);
      };
    }
  }, [userId, updateDismissed, isFirstDismiss]); // Re-run effect when userId, updateDismissed or isFirstDismiss changes




  const jobAll = () => {
    if (isConnected) {
      navigation.navigate('Jobs');
    }
  };

  const ForumAll = () => {
    if (isConnected) {
      navigation.navigate('ForumAllLatestPage');
    }
  };

  const ForumAll1 = () => {
    if (isConnected) {
      navigation.navigate('ForumAllTrendingPage');
    }
  };


  // Use the last seen hook

  useEffect(() => {
    if (userId) {
      fetchProfile();
    }
  }, [userId]); // Runs when userid changes




  const [profile1, setProfile] = useState(null);
  const [defaultImage, setDefaultImage] = useState(null);


  useEffect(() => {
    const listener = EventRegister.addEventListener("profileUpdated", () => {

      fetchProfile();  // Fetch and log updated profile
    });

    return () => EventRegister.removeEventListener(listener); // Cleanup on unmount
  }, [userId]);

  const fetchProfile = async () => {
    if (!userId) return;

    try {
      setIsProfileImageLoading(true); // Start loader
      setImageUrlProfile(null);
      setDefaultImage(null);

      const response = await api.post('/getUserDetails', {
        command: 'getUserDetails',
        user_id: userId
      });

      if (response.data.status === 'success') {
        const profileData = response.data.status_message;


        // 🔥 Fix the theme logic
        const platformKey = Platform.OS; // 'android', 'ios', or 'web'
        const backendDarkMode = profileData.dark_mode?.[platformKey];

        if (backendDarkMode === true && theme !== 'dark') {
          toggleTheme();
        } else if (backendDarkMode === false && theme === 'dark') {
          toggleTheme();
        }


        setProfile(profileData);
        setsubscriptionExpiresOn(profileData?.subscription_expires_on)
        // If user is a company, use default company image
        if (profileData.user_type === 'company') {
          setDefaultImage(default_image1); // <-- your default company image here
        } else {
          // Otherwise, set image based on gender
          const genderImage = profileData.gender === 'Female' ? femaleImage : defaultImagemale;
          setDefaultImage(genderImage);
        }

        // If profile has uploaded image
        if (profileData.fileKey) {
          const res = await api.post('/getObjectSignedUrl', {
            command: 'getObjectSignedUrl',
            key: profileData.fileKey
          });

          if (res.data) {
            setImageUrlProfile(res.data);
          }
        }

        setSelectedCompanyDetails(profileData);

      }
    } catch (error) {

    } finally {
      setIsProfileImageLoading(false); // Done loading
    }
  };





  const [isProfileImageLoading, setIsProfileImageLoading] = useState(true);


  const profile = () => {


    const destinationScreen = userType === 'company'
      ? "CompanyProfile"
      : "UserProfile";

    navigation.navigate(destinationScreen);
  }
  const sectionRefs = useRef({});






  const EmptyState = ({ message, onPress, actionText }) => (
    <View style={styles.emptyStateContainer}>
      <Text style={styles.emptyStateText}>{message}</Text>
      {onPress && (
        <TouchableOpacity onPress={onPress}>
          <Text style={styles.seeMoreText}>{actionText || 'See More...'}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
const [visibleBanners, setVisibleBanners] = useState({});

const onViewableItemsChanged = useRef(({ viewableItems }) => {
  const newVisible = {};
  viewableItems.forEach((item) => {
    if (item.item.type?.startsWith("banner")) {
      newVisible[item.item.type] = true;
    }
  });
  setVisibleBanners(newVisible);
}).current;

const viewabilityConfig = { itemVisiblePercentThreshold: 50 };


  const handleMenuPress = () => {
    if (isConnected) {
      navigation.openDrawer(); // This will open the drawer
    }

  };

  return (
    <SafeAreaView style={{ backgroundColor: isDark ? "black" : "whitesmoke", flex: 1 }}>
     <NetworkStatusBanner/>
      <View style={{ backgroundColor: isDark ? "black" : "whitesmoke", }}>




      <View style={styles.searchContainer}>
  {/* Left-aligned Menu Icon */}
  <View style={styles.leftContainer}>
    <TouchableOpacity onPress={handleMenuPress}>
      <Icon name="menu" size={27} color={isDark ? "white" : "black"} />
    </TouchableOpacity>
  </View>

  {/* Right-aligned Icons (Notification & Profile) */}
  <View style={styles.rightContainer}>
    {/* Notification Icon */}
    <TouchableOpacity
      style={styles.notificationContainer}
      onPress={() => {
        if (isConnected) {
          navigation.navigate('AllNotification', { userId: userId });
        }
      }}
    >
      <Icon name="bell-outline" size={25} color={isDark ? "white" : "black"} />
      {unreadCount > 0 && (
        <View style={styles.notificationBadge}>
          <Text style={{ color: isDark ? "black" : "#fff", fontSize: 10 }}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </Text>
        </View>
      )}
    </TouchableOpacity>

    {/* Profile Image */}
<TouchableOpacity onPress={profile} style={styles.profileContainer}>
  {isProfileImageLoading ? (
   <View style={[
      styles.detailImage, 
      { 
        backgroundColor: getColorForInitial(getInitials(profile?.first_name)),
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center'
      }
    ]}>
      <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>
        {getInitials(profile?.first_name)}
      </Text>
    </View>
  ) : imageUrlProfile ? (
    <FastImage
      source={{ uri: imageUrlProfile }}
      style={styles.detailImage}
      onError={() => setImageUrlProfile(null)}
      resizeMode="cover"
    />
  ) : (
    <View style={[
      styles.detailImage, 
      { 
        backgroundColor: getColorForInitial(getInitials(profile1?.first_name)),
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center'
      }
    ]}>
      <Text style={{ color: 'white', fontSize: 15, fontWeight: 'bold' }}>
        {getInitials(profile1?.first_name)}
      </Text>
    </View>
  )}
</TouchableOpacity>
  </View>
</View>



        <View style={styles.divider} />
      

        <FlatList
          showsVerticalScrollIndicator={false}
          ref={flatListRef}
       onViewableItemsChanged={onViewableItemsChanged}
  viewabilityConfig={viewabilityConfig}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={16}
       
    
          onScrollBeginDrag={() => Keyboard.dismiss()}
          contentContainerStyle={{
            paddingBottom: '50%',
            backgroundColor: isDark ? "black" : "whitesmoke",
         
          }}

          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} colors={['#075cab']} />}
       data={[
            { type: 'banner1' },
          
            {
              type: 'jobs',
              data: jobs?.length > 0 ? jobs : null
            },
             { type: 'banner2' },
            {
              type: 'trendingPosts',
              data: trendingPosts?.length > 0 ? trendingPosts : null
            },
            {
              type: 'latestPosts',
              data: latestPosts?.length > 0 ? latestPosts : null
            },
                { type: 'banner3' },
            {
              type: 'products',
              data: products?.length > 0 ? products : null
            },
        
            {
              type: 'services',
              data: services?.length > 0 ? services : null
            },

          ]}
          renderItem={({ item }) => {
            switch (item.type) {

   case 'banner1':
        return <Banner bannerId="ban01" isVisible={!!visibleBanners.banner1} />;
case 'jobs':
  return (
    <View
      ref={(ref) => (sectionRefs.current.jobs = ref)}
      style={styles.postssection}
    >
      <View style={styles.headingContainer}>
        <Text style={styles.heading}>
          Jobs <Entypo name="suitcase" size={17} color={isDark ? "white" : "#075cab"} />
        </Text>
        {item.data && item.data.length > 0 && (
          <TouchableOpacity onPress={jobAll}>
            <Text style={styles.seeAllText}>See more...</Text>
          </TouchableOpacity>
        )}
      </View>

      {isFetchingJobs ? (
        // 👇 Render 10 skeleton placeholders while loading
        <FlatList
          data={Array.from({ length: 10 })}
          renderItem={() => <SkeletonLoader type="jobs" />}
          keyExtractor={(_, index) => `job-skeleton-${index}`}
          numColumns={1}
          contentContainerStyle={styles.jobsListContainer}
        />
      ) : item.data === null ? (
        <SkeletonLoader type="jobs" />
      ) : item.data.length === 0 ? (
        <EmptyState message="No jobs found" onPress={jobAll} />
      ) : (
        <FlatList
          data={item.data.slice(0, 10)}
          renderItem={renderJobCard}
          keyExtractor={(item, index) => `job-${index}`}
          numColumns={1}
          contentContainerStyle={styles.jobsListContainer}
        />
      )}
    </View>
  );



              case 'banner2':
        return <Banner bannerId="adban01" isVisible={!!visibleBanners.banner2} />;
              case 'products':
                return (
                  <View


                    ref={ref => sectionRefs.current.products = ref}
                    style={styles.postssection}
                  >
                    <View style={styles.headingContainer}>
                      <Text style={styles.heading}>
                        Products <Icon name="shopping" size={17} color={isDark ? "white" : "#075cab"} />
                      </Text>
                      {item.data && item.data.length > 0 && (
                        <TouchableOpacity onPress={() => navigation.navigate('Products')}>
                          <Text style={styles.seeAllText}>See more...</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                    {item.data === null ? (
                      <SkeletonLoader type="products" />
                    ) : item.data.length === 0 ? (
                      <EmptyState message="No products found" onPress={() => navigation.navigate('Products')} />
                    ) : (
                      <FlatList
                        data={item.data.slice(0, 10)}
                        renderItem={renderProductCard}
                        keyExtractor={(item, index) => `product-${index}`}
                        numColumns={2}
                        contentContainerStyle={styles.flatListContainer}
                        columnWrapperStyle={styles.columnWrapper}
                      />
                    )}
                  </View>
                );
          
            case 'banner3':
        return <Banner bannerId="adban02" isVisible={!!visibleBanners.banner3} />;
              case 'services':
                return (
                  <View

                    ref={ref => sectionRefs.current.services = ref}
                    style={styles.postssection}
                  >
                    <View style={styles.headingContainer}>
                      <Text style={styles.heading}>
                        Services <Icon name="tools" size={17} color={isDark ? "white" : "#075cab"} />
                      </Text>
                      {item.data && item.data.length > 0 && (
                        <TouchableOpacity onPress={() => navigation.navigate('Services')}>
                          <Text style={styles.seeAllText}>See more...</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                    {item.data === null ? (
                      <SkeletonLoader type="services" />
                    ) : item.data.length === 0 ? (
                      <EmptyState message="No services found" onPress={() => navigation.navigate('Services')} />
                    ) : (
                      <FlatList
                        data={item.data.slice(0, 10)}
                        renderItem={renderServiceCard}
                        keyExtractor={(item, index) => `service-${index}`}
                        numColumns={2}
                        contentContainerStyle={styles.flatListContainer}
                        columnWrapperStyle={styles.columnWrapper}
                      />
                    )}
                  </View>
                );
              case 'latestPosts':
                return (
                  <View

                    ref={ref => sectionRefs.current.latest = ref}
                    style={styles.postssection}
                  >
                    <View style={styles.headingContainer}>
                      <Text style={styles.heading}>
                        Latest Posts
                        <Icon name="message" size={17} color={isDark ? "white" : "#075cab"} style={{ marginLeft: 9 }} />
                      </Text>
                      {item.data && !item.data[0]?.isEmpty && (
                        <TouchableOpacity onPress={ForumAll}>
                          <Text style={styles.seeAllText}>See more...</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                    {item.data && item.data.length === 0 ? (
                      <EmptyState message="No latest posts found" onPress={ForumAll} />
                    ) : item.data ? (
                      <FlatList
                        key={'latest-columns'}
                        onScrollBeginDrag={() => Keyboard.dismiss()}
                        data={Array.isArray(item.data)
                          ? (item.data.length % 2 === 0 ? item.data.slice(0, 10) : [...item.data.slice(0, 10), { isEmpty: true }])
                          : []}
                        renderItem={({ item }) =>
                          item.isEmpty ? <View style={{ flex: 1 }} /> : renderForumCard({ item })
                        }
                        keyExtractor={(item, index) => `latest-forum-${index}`}
                        numColumns={1}
                        contentContainerStyle={styles.jobsListContainer}
                      />
                    ) : (
                      <SkeletonLoader type="posts" />
                    )}
                  </View>
                );
              case 'trendingPosts':
                return (
                  <View


                    ref={ref => sectionRefs.current.trending = ref}
                    style={styles.postssection}
                  >
                    <View style={styles.headingContainer}>
                      <Text style={styles.heading}>
                        Trending Posts
                        <Icon name="trending-up" size={20} color={isDark ? "white" : "#075cab"} />
                      </Text>
                      {item.data && !item.data[0]?.isEmpty && (
                        <TouchableOpacity onPress={ForumAll1}>
                          <Text style={styles.seeAllText}>See more...</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                    {item.data && item.data.length === 0 ? (
                      <EmptyState message="No trending posts found" onPress={ForumAll} />
                    ) : item.data ? (
                      <FlatList
                        key={'trending-columns'}
                        onScrollBeginDrag={() => Keyboard.dismiss()}
                        data={Array.isArray(item.data)
                          ? (item.data.length % 2 === 0 ? item.data.slice(0, 10) : [...item.data.slice(0, 10), { isEmpty: true }])
                          : []}
                        renderItem={({ item }) =>
                          item.isEmpty ? <View style={{ flex: 1 }} /> : renderForumCard({ item })
                        }
                        keyExtractor={(item, index) => `trending-forum-${index}`}
                        numColumns={1}
                        contentContainerStyle={styles.jobsListContainer}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={() => (
                          <EmptyState message="No trending posts found" onPress={ForumAll1} />
                        )}
                      />
                    ) : (
                      <SkeletonLoader type="posts" />
                    )}
                  </View>
                );
              default:
                return null;
            }
          }}
          keyExtractor={(item, index) => item.type + index}
        />
      </View>

      <Message1
        visible={sessionExpired}
        onClose={() => { }}
        onOk={handleSessionExpiredOk}
        title="Session Expired"
        message="Your session is inactive. Logged out."
        iconType="warning"
      />
      <Message1
        visible={accountIssue}
        onClose={() => { }}
        onOk={handleOk}
        title="Account Deleted"
        message={errorMessage}
        iconType="warning"
      />


      <UpdateModal
        modalVisible={modalVisible}
        onClose={dismissCount < 2 ? handleUpdateDismiss : undefined}
        onUpdate={handleUpdate}
        dismissCount={dismissCount}
        handleResetDismissedState={handleResetDismissedState}
        styles={styles}
      />

   <View style={styles.bottomNavContainer}>
  {tabConfig.map((tab, index) => {
    const isFocused = tabNameMap[currentRouteName] === tab.name;

    return (
      <TouchableOpacity
        key={index}
        onPress={() => {
          const targetTab = tab.name;
    
          if (isFocused) {
            // Special handling for Home tab
            if (targetTab === 'Home') {
              if (flatListRef.current) {
                flatListRef.current.scrollToOffset({ offset: 0, animated: true });
              }
            }
            handleRefresh();
          } else {
            navigation.navigate(targetTab);
          }
        }}
        style={[
          styles.navItem,
          !isConnected && { opacity: 0.6 } // Visual feedback when offline
        ]}
        disabled={!isConnected && !isFocused} // Disable navigation when offline (but allow refresh)
      >
        <tab.iconComponent
          name={isFocused ? tab.focusedIcon : tab.unfocusedIcon}
          size={22}
          color={
            !isConnected 
              ? '#888' // Grayed out when offline
              : isFocused 
                ? (isDark ? '#075cab' : '#075cab') 
                : (isDark ? '#ccc' : 'black')
          }
        />
        <Text
          style={[
            styles.navText,
            {
              color: !isConnected
                ? '#888' // Grayed out when offline
                : isFocused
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

});

const UpdateModal = ({ modalVisible, onClose, onUpdate, handleResetDismissedState, dismissCount, styles }) => (
  <Modal
    transparent={true}
    visible={modalVisible}
    animationType="fade"
    onRequestClose={onClose}
  >
    <View style={styles.modalBackgroundupdate}>
      <View style={styles.modalContainerupdate}>
        <Text style={styles.modalTitleupdate}>Update Available</Text>
        <Text style={styles.modalMessageupdate}>
          A new version is available. Please update to the latest version for the best experience.
        </Text>

        <View style={styles.buttonContainer}>
          {/* Show only "Update" button centered after 5 dismissals */}
          {dismissCount >= 2 ? (
            <TouchableOpacity style={[styles.button, styles.centeredButton]} onPress={onUpdate}>
              <Text style={styles.buttonText}>Update</Text>
            </TouchableOpacity>
          ) : (
            <>
              {/* Update Button - Always Visible */}
              <TouchableOpacity style={styles.button} onPress={onUpdate}>
                <Text style={styles.buttonText}>Update</Text>
              </TouchableOpacity>

              {/* Leave Button - Hide after 4 dismissals */}
              <TouchableOpacity
                style={[styles.button, styles.leaveButton]}
                onPress={() => {
                  onClose();
                  handleResetDismissedState();
                }}
              >
                <Text style={styles.buttonText1}>Leave</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </View>
  </Modal>
);

const CARD_HEIGHT = 160; // Reduced from original (assuming original was larger)
const MEDIA_SIZE = 80; // Reduced from 60

const getStyles = (isDark) => StyleSheet.create({


  touchableContainer: {
    // width: screenWidth * 0.75, // Set the width to 90% of the screen width
    // alignSelf: 'center', // Center the container horizontally
    // marginVertical: 10, // Add some vertical margin for spacing
    // marginRight: 20,
    // height: 140,
    // padding: 5,
    // alignContent: 'center',
    // justifyContent: 'center',


    flex: 1,

    backgroundColor: isDark ? "black" : "white",
    borderRadius: 16,
    padding: 10,
    marginHorizontal: 5,
    borderWidth: 0.5,
    borderColor: isDark ? "white" : "#ddd",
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


  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  navText: {
    fontSize: 12,
    color: isDark ? "white" : "black",
    marginTop: 2,
  },
  divider: {
    height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 1,                // Optional: tweak spacing as needed
  width: '100%',

  },

  companyCard: {
    resizeMode: 'contain',
    flexDirection: 'row', // Align items in a row
    backgroundColor: isDark ? "black" : "white",
    borderRadius: 8, // Rounded corners
    padding: 10,
    height: 130,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 5,
    color: isDark ? 'white' : '#666',

  },
  flatListContainer: {
    paddingBottom: '20%',
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  companyImage: {
    width: 70,
    height: 70,
    marginRight: 10, // Space between image and details
    borderRadius: 10, // Optional: make the image circular
    overflow: 'hidden', // Ensure the image doesn't overflow the border radius
  }, 
  cardContainer: {
    backgroundColor: '#fff',
    borderRadius: 10, // Slightly increased
    padding: 14, // Increased from 12
    marginBottom: 10, // Increased from 10
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 }, // Slightly more pronounced shadow
    shadowOpacity: 0.15, // Increased
    shadowRadius: 3, // Increased
    elevation: 3, // Increased
    height: CARD_HEIGHT,
    marginHorizontal: 12, // Increased from 10
  },
  contentWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',

  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
    marginRight: 10, // Increased from 10
  },
  authorAvatar: {
    width: 40, // Increased from 40
    height: 40, // Increased from 40
    borderRadius: 25, // Half of width/height
    marginRight: 12, // Increased from 10
  },
  authorInfo: {
    flex: 1,
  },
  authorName: {
    fontWeight: '500',
    fontSize: 15, // Increased from 14
    color: '#333',
    marginBottom: 0, // Increased spacing
  },
   metaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  authorCategory: {
    fontSize: 13,
    fontWeight:'300',
    color: '#666',
    marginRight: 8, // Space between category and time
  },
  postedTime: {
    fontSize: 13,
    color: '#999',
    marginLeft:-50,
    marginTop:10
  },
  postedTitle: {
    fontWeight: '500',
    fontSize: 15,
    color:'black'
    // any other title-specific styles
  },
  rightMedia: {
    width: MEDIA_SIZE,
    height: MEDIA_SIZE,
    marginTop:-5
  },
  smallMedia: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
  },
  videoContainer: {
    position: 'relative',
    width: '100%',
    height: '100%',
  },
  forumContent: {
    fontSize: 15,
    fontWeight: "500",
    color: '#000',
    marginTop: 8, // Added some space between content and meta line
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: isDark ? "black" : "white",
  },
  emptyStateText: {
    fontSize: 15,

    color: isDark ? "white" : "black",
    textAlign: 'center', // Center the text
    marginBottom: 20, // Space between the message and action button
  },


  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: isDark ? "black" : "white",
    zIndex: 10,
    // height: 60,
    justifyContent: 'center',
    // elevation: 3,
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  justifyContent: 'space-between',
    backgroundColor: isDark ? 'black' : 'whitesmoke',
      padding: 10,
  },
  leftContainer: {
  justifyContent: 'flex-start',
},
rightContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'flex-end',
},
  menuContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,

  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 5,
    borderRadius: 10,
    paddingHorizontal: 10,

    backgroundColor: isDark ? "black" : "whitesmoke",
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,

  },

  heroCard: {
    height: 230,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 10,
    marginHorizontal: 10,
    elevation: 4,
    backgroundColor: '#f0f0f0'
  },

  heroImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f0f0f0'
  },

  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 2,
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Darker base
    backdropFilter: 'blur(8px)',
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,

    // backgroundColor: 'rgba(120, 120, 120, 0.3)', // Neutral gray base
    // backdropFilter: 'blur(10px)',
    // borderTop: '1px solid rgba(255, 255, 255, 0.15)'
  },
  overlayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    // marginBottom: 6,
  },






  metaLine: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
    flexShrink: 1,
  },

  metaLabel: {
    fontWeight: '600',
    color: '#fff',
  },

  metaValue: {
    fontWeight: '500',
    color: '#fff',
  },

  metaDate: {
    fontSize: 12,
    color: '#fff',
    marginLeft: 8,
  },

  searchInput: {
    flex: 1,
    height: 30,
    marginHorizontal: 10,
    paddingHorizontal: 1,
    color: isDark ? "white" : "black",

    backgroundColor: isDark ? "black" : "whitesmoke",

    fontSize: 14,
    paddingTop: 0,
    paddingBottom: 0,
    lineHeight: 20,

  },

  searchIcon: {
    marginRight: 10,
  },
  notificationContainer: {
  marginRight: 15, // Space between notification and profile
  position: 'relative',
  },
notificationBadge: {
  position: 'absolute',
  top: -6,
  right: -7,
  backgroundColor: isDark ? "#ddd" : "firebrick",
  width: 18,
  height: 18,
  borderRadius: 9,
  justifyContent: 'center',
  alignItems: 'center',
},

profileContainer: {
  // No need for marginHorizontal since rightContainer handles spacing
},

  centerContent: {
    marginLeft: 10,
    alignItems: 'center',
    justifyContent: 'center',
    alignContent: 'center'
  },

  seeMoreText: {


    color: isDark ? "white" : "#075cab",
    fontSize: 15,
    fontWeight: '600',
    marginRight: 8, // Add space between text and icon
    textAlign: 'center',
  },


  detailImage: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },


  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  button: {
    flex: 1,
    padding: 10,
    borderRadius: 5,

    margin: 5,
    alignItems: 'center',
  },

  buttonText2: {
    color: 'red',
    fontWeight: '500',
    fontSize: 17
  },

  about_heading1: {
    fontSize: 14,
    textAlign: "center",
    color: isDark ? "white" : "black",
    lineHeight: 29
  },

  articlesSection: {
    marginTop: 20,
    paddingHorizontal: 20
  },


  noArticlesText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#555',
    color: isDark ? "white" : "#555",
    fontSize: 16,
  },
  about_heading: {
    fontSize: 16,
    textAlign: "center",
    color: isDark ? "white" : "#075cab",
    lineHeight: 23,
    marginBottom: 5,
    paddingHorizontal: 20,
  },
  about_heading_content: {
    fontSize: 15,
    textAlign: "justify",
    marginTop: 10,
    lineHeight: 22,
    color: isDark ? "white" : "black",
    marginHorizontal: 10,
  },
  readMore: {
    fontSize: 15,
    color: isDark ? "white" : "#075cab",

    fontWeight: "500",
  },
  about: {
    marginBottom: 20,
  },



  dpImage: {
    width: 100,
    height: 100,
    resizeMode: 'fill',
  },

  seeAllText1: {
    marginBottom: 20,
    fontSize: 16,
    color: isDark ? "white" : "#075cab",
    fontWeight: 'bold',
  },
  seeAllText3: {
    marginBottom: 30,
    fontSize: 16,
    color: isDark ? "white" : "#075cab",
    fontWeight: 'bold',

  },
  about: {
    marginBottom: 20,
  },

  slideImage: {
    height: 200,
    marginBottom: 16,
  },
  item: {
    width: width,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
    //objectFit: "cover",
  },
  companiesSection: {
    marginVertical: 20,
    paddingHorizontal: 5,

  },
  postssection: {
    marginVertical: 5,
    // paddingHorizontal: 5,

  },
  headingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 10,
  },
  heading: {
    fontSize: 15,
    fontWeight: '500',
    color: isDark ? "white" : "#075cab",
  },

  heading1: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 10,
    color: isDark ? "white" : "#075cab",
  },
  card4skeleton: {
    borderRadius: 8,
    margin: 2,
    textAlign: 'left',
    width: Dimensions.get('window').width / 2 - 10,
    height: 250,
    // backgroundColor: 'whitesmoke',
    borderRadius: 20,
    shadowColor: '#000', // iOS shadow color
    padding: 10,
    alignSelf: 'center',
    overflow: 'hidden',
  },
  card4: {
    flex: 1,
    backgroundColor: isDark ? "black" : "white",
    borderRadius: 16,
    padding: 10,
    marginHorizontal: 5,
    borderWidth: 0.5,

    borderColor: isDark ? "white" : "#ddd",
  },
  card5: {
    flex: 1,
    backgroundColor: isDark ? "#1e1e1e" : "white",
    borderColor: isDark ? "white" : "#ddd",
    borderRadius: 16,
    // padding: 10,
    paddingHorizontal:10,
        paddingVertical:10,
    marginHorizontal: 5,
    borderWidth: 0.5,
    

  },
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    // marginHorizontal: 2,
    alignSelf: 'center',
    width: '100%', // Ensure it takes the full width
  },
  cardContent4: {
    // marginHorizontal: 10,
    marginVertical: 20,
    gap: 6,
  },
  cardContentJob: {
    // marginHorizontal: 10,
    // marginVertical: 10,
    gap: 6,
  },

  jobsContainer: {
    marginBottom: 20,
  },
  jobsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingHorizontal: 15,
  },
  jobsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: isDark ? 'white' : '#075cab',
  },
  jobsSeeAll: {
    color: isDark ? '#ADD8E6' : '#075cab',
    fontSize: 14,
  },
  jobsListContainer: {
    paddingHorizontal: 10,
      gap: 10, // Adds consistent spacing between items
  },
  jobCard: {
    backgroundColor: isDark ? '#2a2a2a' : 'white',
    borderRadius: 10,
    marginBottom: 10,
    marginHorizontal: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  jobCardInner: {
    flexDirection: 'row',
    padding: 0,
  },
  jobImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
    marginRight: 15,
margin:5
  
  },
  jobDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  jobTitle: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 5,
    color: isDark ? 'white' : '#333',
  },
  jobMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  jobMetaLabel: {
    fontSize: 15,
    fontWeight: '500',
    marginRight: 5,
  },
  jobMetaValue: {
    fontSize: 15,
    fontWeight: '400',
    color: isDark ? 'white' : '#333',
      flex:1,
  flexWrap: 'wrap',
  },
    productMetaValue: {
    fontSize: 15,
    fontWeight: '500',
    color: isDark ? 'white' : '#333',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start', // Changed to flex-start for better alignment
    // marginBottom: 5,
      flex: 1, // Added to allow text to shrink
  },
  cardImage: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 12,

    // backgroundColor:isDark?"black":"#f2f2f2",
    resizeMode: 'cover',
  },
  cardImage1: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
    resizeMode: 'cover',
  },
  jobcardImage: {
    width: "100%",
    height: '100%',
    borderRadius: 10,
    // objectFit: "cover",
    resizeMode: "contain",
  },
  card3skeleton: {
    // borderWidth: 0.2,
    // borderColor: "#ccc",
    marginRight: 15,
    textAlign: 'left',
    width: 230,
    height: 290,
    // backgroundColor: 'whitesmoke',
    borderRadius: 10,
    padding: 10,
  },

  cardContentJobskeleton: {
    // marginHorizontal: 10,
    marginVertical: 20,
    gap: 6,
    marginLeft: 14,
    backgroundColor: isDark ? "black" : "#f0f0f0",
  },

  card3: {
    // borderWidth: 0.2,
    // borderColor: "#ccc",
    // marginRight: 15,
    textAlign: 'left',
    width: 200,
    height: 250,
    backgroundColor: isDark ? "black" : "white",
    borderRadius: 10,
    padding: 10,
    alignSelf: 'center',
    resizeMode: "contain",
  },
  companyCard1: {
    flexDirection: 'row', // Align items in a row
    borderRadius: 8, // Rounded corners
    padding: 10,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    flex: 1,
    //height:120
    marginLeft: 15,
    gap: 6,
    marginTop: 15
  },

  companyName: {
    fontSize: 15,
    color: isDark ? "white" : "black",


    marginBottom: 4,
    fontWeight: '500',
  },

  seeAllButton: {
    marginTop: 10,
    alignItems: 'flex-end',
  },
  seeAllButton1: {
    marginTop: 10,
  },
  seeAllText: {
    fontSize: 15,
    color: isDark ? "white" : "#075cab",

    fontWeight: '500',
  },
  seeAllText1: {
    fontSize: 14,
    color: isDark ? "white" : "#075cab",

    fontWeight: 'bold',
  },
  value: {
    fontSize: 15,
    color: isDark ? "white" : "black",
    fontWeight: '400',
  },

  value1: {
    color: isDark ? "white" : "black",
    fontWeight: '400',
  },
  colon: {
    width: 20, // Fixed width for the colon
    textAlign: 'center', // Center the colon
    color: isDark ? "white" : "black",
    fontWeight: '500',
    fontSize: 15,
    alignSelf: 'flex-start',

  },

  seeAllAbout: {
    color: isDark ? "white" : "#075cab",
    fontWeight: "lighter",
    fontSize: 16,

  },

  modalBackgroundupdate: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)', // Darker background for better contrast
  },
  fallbackContainer: {
    flex: 1,
    backgroundColor: 'white', // Set background color to white
    justifyContent: 'center', // Center content vertically
    alignItems: 'center', // Center content horizontally
  },


  centeredButton: {
    alignSelf: "center", // Centers the button horizontally
    width: "100%", // Adjust width as needed
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderIcon: {
    width: 100, // Set your desired size for the icon
    height: 100,
  },

  modalContainerupdate: {
    width: 320,
    padding: 30,
    backgroundColor: '#fff',
    borderRadius: 15,
    alignItems: 'center',
    elevation: 5, // Add shadow for modern look
  },
  modalTitleupdate: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  modalMessageupdate: {
    fontSize: 15,
    marginBottom: 20,
    textAlign: 'center',
    color: '#555',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 18,
    // backgroundColor: '#007BFF',
    borderRadius: 8,
    margin: 5,
    justifyContent: 'center',
  },
  // leaveButton: {
  //   backgroundColor: '#FF5C5C', // Red for "Leave" button to make it stand out
  // },
  buttonText: {
    color: '#007BFF',
    fontSize: 18,
    fontWeight: '500',
    marginLeft: 8, // Spacing between icon and text
  },
  buttonText1: {
    color: '#FF0000',
    fontSize: 18,
    fontWeight: '500',
    marginLeft: 8, // Spacing between icon and text
  },



});








export default HomeScreen
