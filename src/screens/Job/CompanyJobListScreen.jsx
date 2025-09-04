



import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Image, Share, RefreshControl, SafeAreaView, FlatList, ActivityIndicator, Keyboard, TouchableWithoutFeedback, ToastAndroid } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { useNavigation, useFocusEffect, useScrollToTop, useNavigationState } from '@react-navigation/native';

import FastImage from 'react-native-fast-image';
import default_image from '../../images/homepage/buliding.jpg'

import apiClient from '../../apiClient';
import { UserContext } from '../../UserContext';


const ProductsList = React.lazy(() => import('../Products/AllproductsUserScreen'));
const CompanySettingScreen = React.lazy(() => import('../Profile/UserSettingScreen'));
const CompanyHomeScreen = React.lazy(() => import('../HomeScreen'));
const PageView = React.lazy(() => import('../Forum/ForumAllPage'));

const defaultImage = Image.resolveAssetSource(default_image).uri;

import { useTheme } from '../ThemeContext';
import { EventRegister } from 'react-native-event-listeners';
import { getColorForInitial, typography } from '../../assets/DefaultNames';
import NetworkStatusBanner from '../../components/NetworkStatusBanner';
import { NetworkContext } from '../../components/NetworkContext';
import { getSignedUrl,highlightText } from '../../components/Utils';
const CompanyJobListScreen = () => {
  const { theme } = useTheme(); // get current theme and toggle function
  const isDark = theme === 'dark';
  const styles = useMemo(() => getStyles(isDark), [isDark]);

  const navigation = useNavigation();
  const { userId,userType } = useContext(UserContext);
  const { isConnected } = useContext(NetworkContext);
  const [searchQuery, setSearchQuery] = useState('');
  const [companyImageUrls, setCompanyImageUrls] = useState({});
  const [isRefreshing, setIsRefreshing] = useState(false);
  const scrollViewRef = useRef(null);
  const [searchTriggered, setSearchTriggered] = useState(false);

  useScrollToTop(scrollViewRef);

  const [loadingMore, setLoadingMore] = useState(false);
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [hasMoreCompanies, setHasMoreCompanies] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [companyCount, setCompanyCount] = useState(0);
  const [searchCount, setSearchCount] = useState(0);
  const [filteredCompanies, setFilteredCompanies] = useState([]);

  const withTimeout = (promise, timeout = 10000) => {
    return Promise.race([
      promise,
      new Promise((_, reject) => setTimeout(() => reject(new Error("Request timed out")), timeout)),
    ]);
  };


    const tabNameMap = {
   
      UserJobList:'Jobs'
    };
        const currentRouteName = useNavigationState((state) => {
        const route = state.routes[state.index];
       
        return route.name;
      });
    

          const flatListRef = useRef(null);
    const scrollOffsetY = useRef(0);
  const tabConfig = [
    { name: "Home", component: CompanyHomeScreen, focusedIcon: 'home', unfocusedIcon: 'home-outline', iconComponent: Icon },
    { name: "Jobs", component: CompanyJobListScreen, focusedIcon: 'briefcase', unfocusedIcon: 'briefcase-outline', iconComponent: Icon },
    { name: "Feed", component: PageView, focusedIcon: 'rss', unfocusedIcon: 'rss-box', iconComponent: Icon },
    { name: "Products", component: ProductsList, focusedIcon: 'shopping', unfocusedIcon: 'shopping-outline', iconComponent: Icon },
    { name: "Settings", component: CompanySettingScreen, focusedIcon: 'cog', unfocusedIcon: 'cog-outline', iconComponent: Icon },
  ];
  


    const handleNavigate = (company_id) => {
    if (!isConnected) return; // Prevent navigation when offline
    navigation.navigate('CompanyDetailsPage', { userId: company_id });
  };
const fetchCompanies = async (lastEvaluatedKey = null) => {
  lastEvaluatedKey ? setLoadingMore(true) : setLoading(true);

  try {
    const requestData = {
      command: "getAllJobPosts",
      limit: 5,
      ...(lastEvaluatedKey && { lastEvaluatedKey }),
    };

    const res = await withTimeout(apiClient.post('/getAllJobPosts', requestData), 10000);
    const companies = res.data.response || [];
    setCompanyCount(res.data.count);

    const sortedCompanies = companies.sort((a, b) => b.company_created_on - a.company_created_on);
  
    setFilteredCompanies((prevFiltered) => [...prevFiltered, ...sortedCompanies]);

    if (res.data.lastEvaluatedKey) {
      setLastEvaluatedKey(res.data.lastEvaluatedKey);
      setHasMoreCompanies(true);
    } else {
      setHasMoreCompanies(false);
    }

    // Fetch signed URLs but DO NOT fall back to default image
    const urlPromises = companies.map(company =>
      getSignedUrl(company.post_id, company.fileKey)
    );
    
      const signedUrlsArray = await Promise.all(urlPromises);
      const rawSignedUrlMap = Object.assign({}, ...signedUrlsArray);

      const signedUrlMap = Object.entries(rawSignedUrlMap).reduce((acc, [id, url]) => {
        acc[id] = url || defaultImage;
        return acc;
      }, {});

      setCompanyImageUrls((prevUrls) => ({ ...prevUrls, ...signedUrlMap }));

  } catch (error) {
    // console.error('[fetchCompanies] Error:', error);
  } finally {
    setLoading(false);
    setLoadingMore(false);
    setIsRefreshing(false);
  }
};
  useEffect(() => {
    fetchCompanies(); // Initial load only
  
    const jobPostedListener = EventRegister.addEventListener('jobPosted', async (data) => {
      if (!data) return;
    
      if (data.type === 'delete' && data.post_id) {
  
        setFilteredCompanies(prev => prev.filter(post => post.post_id !== data.post_id));
        setCompanyImageUrls(prev => {
          const updated = { ...prev };
          delete updated[data.post_id];
          return updated;
        });
        return;
      }
    
      if (!data.post) return;
    
      const signedUrlMap = await getSignedUrl(data.post.post_id, data.post.fileKey);
      const imageUrl = signedUrlMap[data.post.post_id] || defaultImage;
    
      setCompanyImageUrls(prev => ({ ...prev, [data.post.post_id]: imageUrl }));
    
  
    
      setFilteredCompanies(prev => {
        const existingIndex = prev.findIndex(p => p.post_id === data.post.post_id);
        if (existingIndex !== -1) {
          const updated = [...prev];
          updated[existingIndex] = data.post;
          return updated;
        } else {
          return [data.post, ...prev];
        }
      });
    });
    
  
    return () => {
      if (jobPostedListener) {
        EventRegister.removeEventListener(jobPostedListener);
      }
    };
  }, []);
  

  const searchInputRef = useRef(null);




  const[profileCreated,setProfileCreated]=useState(false)
const fetchProfile = async () => {
  try {
    const response = await apiClient.post(
      '/getJobProfiles',
      {
        command: 'getJobProfiles',
        user_id: userId,
      }
    );



    if (response.data.status === 'error') {
      // Handle when profile is not created
      setProfileCreated(false); // Profile does not exist

    } else if (response.data.status === 'success') {
      // Profile exists, so set profileCreated to true
      const profileData = response.data.response && response.data.response[0];
      if (profileData) {
        setProfileCreated(true); // Profile exists
    
      } else {
        setProfileCreated(false); // No profile data found

      }
    }
  } catch (error) {
   
    // ToastAndroid.show("Network error", ToastAndroid.SHORT);
  }
};


  useFocusEffect(
    useCallback(() => {
      fetchProfile();
    }, [userId]) // Ensure this is updated with the userId
  );
  const lastCheckedTimeRef = useRef(Math.floor(Date.now() / 1000));
  const [lastCheckedTime, setLastCheckedTime] = useState(lastCheckedTimeRef.current);
  const [newJobCount, setNewJobCount] = useState(0);
  const [showNewJobAlert, setShowNewJobAlert] = useState(false);

  const updateLastCheckedTime = (time) => {
    lastCheckedTimeRef.current = time;
    setLastCheckedTime(time);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (isConnected) {
        checkForNewJobs();
      }
    }, 10000); // every 10 seconds

    return () => clearInterval(interval);
  }, [isConnected]);


  const checkForNewJobs = async () => {
    const now = Math.floor(Date.now() / 1000);

    try {
      const response = await apiClient.post('/getNewJobPostsCount', {
        command: 'getNewJobPostsCount',
        user_id: userId,
        lastVisitedTime: lastCheckedTimeRef.current,
      });
// console.log(response.data)
      const { count = 0, company_ids = [] } = response?.data || {};

      const filteredCompanyIds = company_ids.filter(id => id !== userId);
      const filteredCount = filteredCompanyIds.length;

      if (filteredCount > 0) {
        setNewJobCount(filteredCount);
        setShowNewJobAlert(true);
      } else {
        setShowNewJobAlert(false);
      }

    } catch (error) {

    }
  };


  
 

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    setSearchQuery('');

    if (searchInputRef.current) {
      searchInputRef.current.blur();
    }


    setFilteredCompanies([]);
    setCompanyImageUrls({});
    setHasMoreCompanies(true);
    setLastEvaluatedKey(null);
    setNewJobCount(0)
    setShowNewJobAlert(false);
    updateLastCheckedTime(Math.floor(Date.now() / 1000));
    await fetchCompanies();
    setIsRefreshing(false);
  }, []);

      const handleScroll = (event) => {
        const offsetY = event.nativeEvent.contentOffset.y;
        scrollOffsetY.current = offsetY;
      };

      
  const debounceTimeout = useRef(null);

  const handleSearch = useCallback(async (text) => {
    setSearchQuery(text);

    if (text.trim() === '') {
      setSearchResults([]);
      setSearchCount(0);
      return;
    }

    try {
      const requestData = {
        command: 'searchJobPosts',
        searchQuery: text.trim(),
      };

      const res = await withTimeout(apiClient.post('/searchJobPosts', requestData), 10000);
      const companies = res?.data?.response || [];
      const count = res?.data?.count || companies.length;

      // Fetch signed URLs
      const urlPromises = companies.map(company =>
        getSignedUrl(company.post_id, company.fileKey)
      );
      const signedUrlsArray = await Promise.all(urlPromises);
      const signedUrlMap = Object.assign({}, ...signedUrlsArray);

      const companiesWithImage = companies.map(company => ({
        ...company,
        imageUrl: signedUrlMap[company.post_id] || defaultImage,
      }));

      setSearchResults(companiesWithImage);
      setSearchCount(count);

    } catch (error) {
      // console.error('[handleSearch] Error searching companies:', error);
    } finally {
      setSearchTriggered(true);
    }
  }, []);
  const handleDebouncedTextChange = useCallback((text) => {
    setSearchQuery(text); // Update the input immediately
  
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }
  
    debounceTimeout.current = setTimeout(() => {
      if (text.trim() === '') {
        setSearchTriggered(false);
        setSearchResults([]);
      } else {
        handleSearch(text.trim());
      }
    }, 500);
  }, [handleSearch]);

  let lastShareTime = 0;
  const shareJob = async (post) => {
            const now = Date.now();
  if (now - lastShareTime < 1000) return; // Prevent sharing within 1 second
  lastShareTime = now;
    try {
      const baseUrl = 'https://bmebharat.com/jobs/post/'; // Replace with your actual base URL
      const jobUrl = `${baseUrl}${post.post_id}`; // Assuming company.company_id is the unique identifier for the job

      // console.log('Job URL:', jobUrl); // Debugging line to check URL

      const result = await Share.share({
        message: `Check out this job opportunity!\n${jobUrl}`, // Add job link
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // Handle activity type if needed
        } else {
          // Shared without a specific activity
        }
      } else if (result.action === Share.dismissedAction) {
        // User dismissed the share dialog
      }
    } catch (error) {
      // console.log('Error sharing the job:', error); // Check for errors
    }
  };







  const navigateToDetails = (job) => {
    if (!isConnected) {

      return;
    }
  

    

    navigation.navigate("UserJobDetail", { 
      post_id: job.post_id, 
      userType 
    });
  };




const renderCompanyItem = ({ item, index }) => {
  if (!item) return null;
  const imageUrl = companyImageUrls[item.post_id] || item.imageUrl;
  const isDefaultImage = imageUrl?.includes('buliding.jpg') || imageUrl === defaultImage;
  const companyName = item.company_name || ''; // Assuming the company name is in item.name
  const initials = companyName ? companyName.charAt(0).toUpperCase() : '';
  const initialColor = getColorForInitial(initials);





  return (
    <TouchableOpacity style={styles.card} activeOpacity={1} onPress={() => navigateToDetails(item)}>
      <TouchableOpacity 
        style={styles.cardImage1} 
        onPress={() => navigateToDetails(item)} 
        activeOpacity={0.8}
      >
              {isDefaultImage ? (
          <View style={[styles.cardImage, styles.initialsContainer, { backgroundColor: initialColor }]}>
            <Text style={styles.initialsText}>{initials}</Text>
          </View>
        ) : (
          <FastImage
            source={{ uri: imageUrl }}
            style={styles.cardImage}
            resizeMode="contain"
            onError={() => {}}
          />
        )}
      </TouchableOpacity>
          
  

          <View style={styles.textContainer}>
          {userId === item.company_id && (
            <TouchableOpacity
              style={styles.createPostButton1}
      onPress={() => {
              if (!isConnected) {

                return;
              }
              navigation.navigate('CompanyJobEdit', { post: item });
            }}
            >
              <Icon name="pencil" size={25} color={isDark ? 'white' : '#075cab'}/>
            </TouchableOpacity>
          )}
          
          {/* Apply highlighting to job title */}
          <Text style={styles.title1} numberOfLines={1} ellipsizeMode='tail'>
            {highlightText((item.job_title || ""), searchQuery)}
          </Text>
          
          <View style={styles.detailContainer}>
            <View style={styles.lableIconContainer}>
              <Icon name="office-building-marker-outline" size={20} color="black" style={styles.icon} />
              <Text style={styles.label}>Company</Text>
            </View>
            <Text style={styles.colon}>:</Text>
            {/* Apply highlighting to company name */}
            <Text style={styles.value} onPress={() => handleNavigate(item.company_id)}  numberOfLines={1} ellipsizeMode='tail'>
              {highlightText((item.company_name?.toString().trimStart().trimEnd() || ""), searchQuery)}
            </Text>
          </View>

          <View style={styles.detailContainer}>
            <View style={styles.lableIconContainer}>
              <Icon name="currency-inr" size={20} color="black" style={styles.icon} />
              <Text style={styles.label}>Package</Text>
            </View>
            <Text style={styles.colon}>:</Text>
            {/* Apply highlighting to package */}
            <Text style={styles.value} numberOfLines={1} ellipsizeMode='tail' >
              {highlightText((item.Package?.toString().trimStart().trimEnd() || ""), searchQuery)}
            </Text>
          </View>

          <View style={styles.detailContainer}>
            <View style={styles.lableIconContainer}>
              <Icon name="map-marker" size={20} color="black" style={styles.icon} />
              <Text style={styles.label}>Location</Text>
            </View>
            <Text style={styles.colon}>:</Text>
            {/* Apply highlighting to location */}
            <Text style={styles.value} numberOfLines={1} ellipsizeMode='tail' >
              {highlightText(`${(item.company_located_state || "")}, ${item.company_located_city}`, searchQuery)}
            </Text>
          </View>
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.viewMoreButton} onPress={() => navigateToDetails(item)}>
              <Text style={styles.viewMore}> See more...</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => shareJob(item)} style={styles.shareButton}>
              <Icon name="share" size={23} color={isDark ? 'white' : '#075cab'} />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
      
    );
  };


  return (
    
    <SafeAreaView style={styles.container1}>

<NetworkStatusBanner/>
 
        <View style={styles.headerContainer}>

          <View style={styles.searchContainer}>
            <View style={styles.inputContainer}>

 
            <TouchableOpacity onPress={() => searchInputRef.current?.focus()} activeOpacity={1}  >
                        <Icon name="magnify" size={20} color="gray" style={styles.icon1} />
                      </TouchableOpacity>
              <TextInput
                ref={searchInputRef}
                style={styles.searchInput}
                placeholder="Search"
                placeholderTextColor="gray"
                value={searchQuery}
                onChangeText={handleDebouncedTextChange}
      autoCorrect={false}
    
      onSubmitEditing={() => handleSearch(searchQuery)}
              />


            </View>
          </View>



          <TouchableOpacity
    onPress={() => {
      if (!isConnected) {
    
        return;
      }
      
      if (userType === 'company') {
        navigation.navigate('CompanyJobPost');
      } else if (userType === 'users') {
        profileCreated 
          ? navigation.navigate("UserJobProfile")
          : navigation.navigate("UserJobProfileCreate");
      }
    }}
    style={styles.actionButton}
    activeOpacity={0.8}
  >
    <Icon 
      name="plus-circle-outline" 
      size={18} 
      color={isDark ? 'white' : '#075cab'} 
      style={styles.actionIcon} 
    />
    <Text style={styles.actionText}>
      {userType === 'company' ? 'Post' :'Job profile'}
    </Text>
  </TouchableOpacity>
  
        </View>
      <View style={styles.container}>
   

        <View style={styles.divider} />
        {showNewJobAlert && newJobCount > 0 && (
  <View style={styles.alertWrapper}>
    <TouchableOpacity style={styles.newJobAlert} onPress={handleRefresh}>
      <View style={styles.alertContent}>
        <Text style={styles.newJobText}>{newJobCount} New Jobs found</Text>
      </View>
    </TouchableOpacity>
  </View>
)}

        <TouchableWithoutFeedback
          onPress={() => {
            Keyboard.dismiss();
            searchInputRef.current?.blur?.();
          }}
        >
          {!loading ? (
            <FlatList
              data={!searchTriggered || searchQuery.trim() === '' ? filteredCompanies : searchResults}
              renderItem={renderCompanyItem}
              ref={scrollViewRef}
              onScroll={handleScroll}
              style={styles.scrollView}
              keyExtractor={(item, index) => `${item.company_id}-${index}`}
              onEndReached={() => {
                if (!searchQuery && hasMoreCompanies && !loadingMore) {
                  fetchCompanies(lastEvaluatedKey);
                }
              }}
              contentContainerStyle={{ paddingBottom: '20%' }}
              onEndReachedThreshold={0.5}
              showsVerticalScrollIndicator={false}
              onScrollBeginDrag={() => {
                Keyboard.dismiss();
                searchInputRef.current?.blur?.();
              }}
              ListFooterComponent={() =>
                loadingMore && (
                  <View style={styles.loaderContainer}>
                    <ActivityIndicator size="small"   color={isDark?"white":"#075cab"} />
                  </View>
                )
              }
              ListHeaderComponent={
                <View style={{ padding: 10 }}>
                  {searchQuery.trim() !== '' ? (
                    <Text style={styles.companyCount}>{searchCount} jobs found</Text>
                  ) : (
                    <Text style={styles.companyCount}>{companyCount} jobs found</Text>
                  )}
                </View>
              }
              refreshControl={
                <RefreshControl 
                  refreshing={isRefreshing} 
                  onRefresh={handleRefresh}   
                  colors={[isDark?'black':'#075cab']} 
                />
              }
            />
          ) : (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="large"   color={isDark?"white":"#075cab"}/>
            </View>
          )}
        </TouchableWithoutFeedback>
      </View>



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
            if (targetTab === 'Jobs') {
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
};



const getStyles = (isDark) => StyleSheet.create({
  container1: {
    flex: 1,
    backgroundColor: isDark ? 'black' : 'whitesmoke',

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
    color: 'black',
    marginTop: 2,
  },
  container: {
    flex: 1,
    backgroundColor: isDark ? 'black' : 'whitesmoke',

  },


divider: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width,
},


alertWrapper: {
  position: 'absolute',
  top: 50,
  alignSelf: 'center',
  zIndex: 10,
  elevation: 10, // For Android shadow
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.2,
  shadowRadius: 4,
},

newJobAlert: {
  backgroundColor: isDark ? '#1a1a1a' : '#075cab',
  paddingVertical: 3,
  paddingHorizontal: 16,
  borderRadius: 24,
  flexDirection: 'row',
  alignItems: 'center',
},
alertContent: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
},


newJobText: {
  color: isDark ? 'white' : '#fff',
  fontWeight: 'bold',
  textAlign: 'right',
  flexShrink: 1,
},
companyCount: {
  fontSize: 13,
  fontWeight:'300',
color: isDark ? 'white' : 'black',
  // marginVertical: 3,
},
  scrollView: {
    flex: 1,
    paddingHorizontal: 10,
    paddingBottom: '20%',
  },


  loaderContainer: {
    alignItems: 'center', // Center the loader horizontally
    justifyContent: 'center', // Center the loader vertically
    paddingVertical: 20, // Padding above and below the loader
    flex: 1,
  },

  shareButton: {
    marginTop: 10,
    alignSelf: 'flex-end',
  },


  headerContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between', // Ensures the search and button are spaced evenly

  backgroundColor: isDark ? 'black' : 'whitesmoke',
},
 
  searchContainer: {
    flex: 1,
    padding: 10,
    alignSelf: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingHorizontal: 10,
    backgroundColor: isDark ? '#2c2c2e' : 'whitesmoke',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
    height: 30,
  },
  icon1: {
    opacity: 0.8,
    color: 'gray',
marginRight:10
  },
  searchInput: {
    flex: 1,
    height: '100%',
        // marginHorizontal: 10,
        // paddingHorizontal: 10,
        color: isDark ? 'white' : 'black',
        backgroundColor: isDark ? '#2c2c2e' : 'whitesmoke', 
        fontSize: 14,
        paddingTop: 0,
        paddingBottom: 0,
        lineHeight: 20,
  },
  
  actionButton: {
    flexDirection: 'row',
  alignItems: 'center',
  paddingVertical: 5,
  paddingHorizontal: 10,
  borderRadius: 8,
  },
  actionText: {
    color: isDark ? 'white' : '#075cab',
    fontSize: 15,
    fontWeight: '400',
    marginLeft: 4,
  paddingVertical: 1, // for vertical centering
  },
  actionIcon: {
    marginRight: 2,
  },




card: {
  width: '100%',
  marginBottom: 15,
  backgroundColor: isDark ? 'black' : 'white',
  borderRadius: 10,
  borderWidth: 0.5,  // Border width for better visibility
  borderColor: isDark ? 'gray' : 'white',  // Border color for dark/light modes
},


  cardImage: {
   width: '100%',
  height: '100%',

  },
  cardImage1: {
  width: 140,
  height: 140,
  borderRadius: 70,
  overflow: 'hidden',
  alignSelf: 'center',
  marginTop: 10,


  },
    initialsContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',

  },
  initialsText: {
    color: 'white',
    fontSize: 40,
    fontWeight: 'bold',
  },

  textContainer: {
    padding: 10,

  },
  title1: {
    fontSize: typography.label.fontSize,
    fontWeight: typography.label.fontWeight,
    color: isDark ? 'white' : 'black',
    marginBottom: 8,
  marginHorizontal:2
    // textAlign: 'justify',
  },

  viewMoreButton: {
    marginTop: 10,
   
  backgroundColor: isDark ? 'black' : '#ffffff',
    
    borderRadius: 4,
  },

  buttonContainer: {
    display: 'flex',
    flexDirection: 'row',        // Align buttons in a row
    justifyContent: 'space-between',  // Spread buttons across the row
    // marginTop: 10,               // Add top margin for some space
    alignItems: 'center',        // Vertically center buttons
  },
  viewMore: {
 

  color: isDark ? 'white' : '#075cab',

    textAlign: 'left',
    fontSize: 15,
    fontWeight: '500',
  },
 
  createPostButton1: {
    position: 'absolute',
    top: -150,
    right: -5,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },

  detailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 5
  },
  lableIconContainer: {
    flexDirection: 'row',
    flex: 1, // Take up available space
    color: isDark ? 'white' : 'black',
    fontWeight: '500',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
    alignSelf: 'flex-start',
  },
  icon: {
    opacity: 0.8,
    marginRight: 5,
    color: isDark ? 'white' : 'black',
  },
  label: {
    flex: 1, // Take up available space
    color: isDark ? 'white' : 'black',
    fontWeight:typography.label.fontWeight,
    fontSize: typography.label.fontSize,
    textAlign: 'left', // Align text to the left
    alignSelf: 'flex-start',
  },
    value: {
    flex: 2, // Take the remaining space
    flexShrink: 1,
    color: isDark ? 'white' : 'black',
    fontWeight:typography.value.fontWeight,
    fontSize: typography.value.fontSize,
    textAlign: 'left', // Align text to the left
    alignSelf: 'flex-start',
  },


  colon: {
    width: 20, // Fixed width for the colon
    textAlign: 'center', // Center the colon
    color: isDark ? 'white' : 'black',
    fontWeight: '500',
    fontSize: 15,
    alignSelf: 'flex-start',

  },

});




export default CompanyJobListScreen










// import React, { useRef, useState } from 'react';
// import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
// import * as Animatable from 'react-native-animatable';
// import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// export default function AnimatedHeaderSearchScreen({ navigation }) {
//   const headerRef = useRef(null);
//   const searchInputRef = useRef(null);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [lastOffset, setLastOffset] = useState(0);
//   const [isHeaderVisible, setIsHeaderVisible] = useState(true);

//   // Example props
//   const isConnected = true; // Replace with your connectivity check
//   const userType = 'users'; // Replace with your state
//   const profileCreated = false; // Replace with your state
//   const isDark = false; // Replace with theme state

//   const handleDebouncedTextChange = (text) => setSearchQuery(text);

//   const handleSearch = (query) => {
//     console.log('Searching for:', query);
//   };

//   const handleScroll = (event) => {
//     const scrollY = event.nativeEvent.contentOffset.y;

//     if (scrollY > lastOffset && isHeaderVisible && scrollY > 50) {
//       headerRef.current?.slideOutUp(800); // hide slowly
//       setIsHeaderVisible(false);
//     } 
//     else if (scrollY < lastOffset && !isHeaderVisible) {
//       headerRef.current?.slideInDown(800); // show slowly
//       setIsHeaderVisible(true);
//     }

//     setLastOffset(scrollY);
//   };

//   return (
//     <View style={styles.container}>
//       {/* Animated Header */}
//       <Animatable.View
//         ref={headerRef}
//         animation="slideInDown"
//         duration={800}
//         easing="ease-in-out"
//         style={styles.header}
//       >
//         <View style={styles.headerContainer}>
//           {/* Search Bar */}
//           <View style={styles.searchContainer}>
//             <View style={styles.inputContainer}>
//               <TouchableOpacity onPress={() => searchInputRef.current?.focus()} activeOpacity={1}>
//                 <Icon name="magnify" size={20} color="gray" style={styles.icon1} />
//               </TouchableOpacity>
//               <TextInput
//                 ref={searchInputRef}
//                 style={styles.searchInput}
//                 placeholder="Search"
//                 placeholderTextColor="gray"
//                 value={searchQuery}
//                 onChangeText={handleDebouncedTextChange}
//                 autoCorrect={false}
//                 onSubmitEditing={() => handleSearch(searchQuery)}
//               />
//             </View>
//           </View>

//           {/* Action Button */}
//           <TouchableOpacity
//             onPress={() => {
//               if (!isConnected) return;
//               if (userType === 'company') {
//                 navigation.navigate('CompanyJobPost');
//               } else if (userType === 'users') {
//                 profileCreated
//                   ? navigation.navigate('UserJobProfile')
//                   : navigation.navigate('UserJobProfileCreate');
//               }
//             }}
//             style={styles.actionButton}
//             activeOpacity={0.8}
//           >
//             <Icon
//               name="plus-circle-outline"
//               size={18}
//               color={isDark ? 'white' : '#075cab'}
//               style={styles.actionIcon}
//             />
//             <Text style={styles.actionText}>
//               {userType === 'company' ? 'Post' : 'Job profile'}
//             </Text>
//           </TouchableOpacity>
//         </View>
//       </Animatable.View>

//       {/* Scrollable Content */}
//       <ScrollView
//         contentContainerStyle={{ paddingTop: 90 }}
//         onScroll={handleScroll}
//         scrollEventThrottle={16}
//       >
//         {[...Array(25)].map((_, i) => (
//           <Text key={i} style={styles.sampleText}>
//             Sample content line {i + 1}
//           </Text>
//         ))}
//       </ScrollView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#F5F6FA',
//   },
//   header: {
//     position: 'absolute',
//     top: 0,
//     width: '100%',
//     backgroundColor: '#3498db',
//     paddingVertical: 10,
//     paddingHorizontal: 10,
//     zIndex: 1,
//   },
//   headerContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//   },
//   searchContainer: {
//     flex: 1,
//     marginRight: 10,
//     backgroundColor: '#fff',
//     borderRadius: 8,
//     paddingHorizontal: 5,
//     paddingVertical: 5,
//   },
//   inputContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 16,
//     paddingVertical: 0,
//   },
//   icon1: {
//     marginRight: 5,
//   },
//   actionButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#eaf2ff',
//     paddingHorizontal: 8,
//     paddingVertical: 6,
//     borderRadius: 6,
//   },
//   actionIcon: {
//     marginRight: 4,
//   },
//   actionText: {
//     fontSize: 14,
//     color: '#075cab',
//     fontWeight: '500',
//   },
//   sampleText: {
//     fontSize: 16,
//     marginHorizontal: 20,
//     marginVertical: 15,
//     color: '#333',
//     lineHeight: 22,
//   },
// });


