

import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Image, Modal, Linking, Platform, Share, RefreshControl, Alert, SafeAreaView, Animated, FlatList, ActivityIndicator, Keyboard, TouchableWithoutFeedback, Dimensions } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import { useNavigation, useFocusEffect, useScrollToTop } from '@react-navigation/native';
import { COLORS } from '../../assets/Constants';
import FastImage from 'react-native-fast-image';
import default_image from '../../../images/homepage/buliding.jpg'

import apiClient from '../../../apiClient';
import { UserContext } from '../../../UserContext';

import { getSignedUrl,highlightText } from '../../../components/Utils';
import { useTheme } from '../../ThemeContext';
import { getColorForInitial, typography } from '../../../assets/DefaultNames';

const { width } = Dimensions.get('window');
const defaultImage = Image.resolveAssetSource(default_image).uri;

const AdminCompanyListScreen = () => {
  const navigation = useNavigation();
  const { userId } = useContext(UserContext);
  const { theme } = useTheme(); // get current theme and toggle function
  const isDark = theme === 'dark';
  const styles = useMemo(() => getStyles(isDark), [isDark]);

  const [companies, setCompanies] = useState([]);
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

  const fetchCompanies = async (lastEvaluatedKey = null) => {
    lastEvaluatedKey ? setLoadingMore(true) : setLoading(true);

    try {
      const requestData = {
        command: "listAllCompanies",
          access: 'BME_ADMIN',
        limit: 5,
        ...(lastEvaluatedKey && { lastEvaluatedKey }),
      };

      const res = await withTimeout(apiClient.post('/listAllCompanies', requestData), 10000);

      const companies = res.data.response || [];
      setCompanyCount(res.data.count);

      const sortedCompanies = companies.sort((a, b) => b.company_created_on - a.company_created_on);
      setCompanies((prev) => [...prev, ...sortedCompanies]);
      setFilteredCompanies((prevFiltered) => [...prevFiltered, ...sortedCompanies]);

      if (res.data.lastEvaluatedKey) {
        setLastEvaluatedKey(res.data.lastEvaluatedKey);
        setHasMoreCompanies(true);
      } else {
        setHasMoreCompanies(false);
      }
      const urlPromises = companies.map(company =>
        getSignedUrl(company.company_id, company.fileKey)
      );
      const signedUrlsArray = await Promise.all(urlPromises);
      const rawSignedUrlMap = Object.assign({}, ...signedUrlsArray);

      const signedUrlMap = Object.entries(rawSignedUrlMap).reduce((acc, [id, url]) => {
        acc[id] = url || defaultImage;
        return acc;
      }, {});

      setCompanyImageUrls((prevUrls) => ({ ...prevUrls, ...signedUrlMap }));

    } catch (error) {
      console.error('[fetchCompanies] Error:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const searchInputRef = useRef(null);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    setSearchQuery('');

    if (searchInputRef.current) {
      searchInputRef.current.blur();
    }

    setCompanies([]);
    setFilteredCompanies([]);
    setCompanyImageUrls({});
    setHasMoreCompanies(true);
    setLastEvaluatedKey(null);

    await fetchCompanies();
    setIsRefreshing(false);
  }, []);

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
        command: 'searchCompanies',
        searchQuery: text.trim(),
      };

      const res = await withTimeout(apiClient.post('/searchCompanies', requestData), 10000);
      const companies = res?.data?.response || [];
      const count = res?.data?.count || companies.length;

      // Fetch signed URLs
      const urlPromises = companies.map(company =>
        getSignedUrl(company.company_id, company.fileKey)
      );
      const signedUrlsArray = await Promise.all(urlPromises);
      const signedUrlMap = Object.assign({}, ...signedUrlsArray);

      const companiesWithImage = companies.map(company => ({
        ...company,
        imageUrl: signedUrlMap[company.company_id] || defaultImage,
      }));

      setSearchResults(companiesWithImage);
      setSearchCount(count);

    } catch (error) {
      console.error('[handleSearch] Error searching companies:', error);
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
  const shareJob = async (company) => {


            const now = Date.now();
  if (now - lastShareTime < 1000) return; // Prevent sharing within 1 second
  lastShareTime = now;
    if (!company?.company_id) {
      return;
    }

    try {
      const baseUrl = 'https://bmebharat.com/company/';
      const companyUrl = `${baseUrl}${company.company_id}`;
      const result = await Share.share({
        message: `Check out this company!\n${companyUrl}`, // Add job link
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // Shared with activity type
        } else {
          // Shared
        }
      } else if (result.action === Share.dismissedAction) {
        // Dismissed
      }
    } catch (error) {
      console.error('[shareJob] Error:', error);
    }
  };

  const getSlicedTitle = (title) => {
    const maxLength = 28;
    if (title && title.length > maxLength) {
      return title.slice(0, maxLength).trim() + '...';
    }
    return title;
  };

  const navigateToDetails = (company) => {
    navigation.navigate('CompanyDetails', { userid: company.company_id });
  };


  
const renderCompanyItem = ({ item, index }) => {
  if (!item) return null;

  const imageUrl = companyImageUrls[item.company_id] || item.imageUrl;
  const isDefaultImage = imageUrl?.includes('buliding.jpg') || imageUrl === defaultImage;
  const companyName = item.company_name || ''; // Assuming the company name is in item.name
  const initials = companyName ? companyName.charAt(0).toUpperCase() : '';
  const initialColor = getColorForInitial(initials);

  return (
    <TouchableOpacity style={styles.card} activeOpacity={1}      onPress={() =>     navigation.navigate('CompanyDetails', { userid: item.company_id})}  >
      <TouchableOpacity 
        style={styles.cardImage1} 
        onPress={() =>     navigation.navigate('CompanyDetails', { userid: item.company_id })} 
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
            
              {/* <TouchableOpacity style={styles.createPostButton}>
                <Icon
              
                    onPress={() => navigation.navigate('AdminCompanyUpadte', { profile: item, imageUrl })}
                  name="pencil"
                  size={25}
                  color={isDark ? "white" : "#075cab"} 
                />
              </TouchableOpacity>
         */}
            
            {/* Company Name */}
            <View style={styles.row}>
              <View style={styles.labelAndIconContainer}>
                <Icon name='office-building-marker-outline' size={20} marginRight={5} color={isDark?"white":"black"} />
                <Text style={styles.label}>Company </Text>
              </View>
              <Text style={styles.colon}>:</Text>
              <Text 
                style={[styles.value, { flexShrink: 1 }]} 
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {highlightText(
                  getSlicedTitle(typeof item.company_name === 'object' ? item.company_name.value : item.company_name || ""),
                  searchQuery
                )}
              </Text>
            </View>
            
            {/* Category */}
            <View style={styles.row}>
              <View style={styles.labelAndIconContainer}>
                <Icon name="domain" size={20} color={isDark?"white":"black"} style={styles.icon} />
                <Text style={styles.label}>Category </Text>
              </View>
              <Text style={styles.colon}>:</Text>
              <Text 
                style={[styles.value, { flexShrink: 1 }]} 
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {highlightText(
                  getSlicedTitle(typeof item.category === 'object' ? item.category.value : item.category || ""),
                  searchQuery
                )}
              </Text>
            </View>
            
            {/* City */}
            <View style={styles.row}>
              <View style={styles.labelAndIconContainer}>
                <Icon name="map-marker" size={20} color={isDark?"white":"black"} style={styles.icon} />
                <Text style={styles.label}>City</Text>
              </View>
              <Text style={styles.colon}>:</Text>
              <Text 
                style={[styles.value, { flexShrink: 1 }]} 
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {highlightText(item.company_located_city || "", searchQuery)}
              </Text>
            </View>
            
            {/* State */}
            <View style={styles.row}>
              <View style={styles.labelAndIconContainer}>
                <Icon name="map-marker" size={20} color={isDark?"white":"black"} style={styles.icon} />
                <Text style={styles.label}>State</Text>
              </View>
              <Text style={styles.colon}>:</Text>
              <Text 
                style={[styles.value, { flexShrink: 1 }]} 
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {highlightText(item.company_located_state || "", searchQuery)}
              </Text>
            </View>
            
            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.viewMoreButton} onPress={() =>     navigation.navigate('CompanyDetails', {userid: item.company_id })}>
                <Text style={styles.viewMore}>See more...</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => shareJob(item)} style={styles.shareButton}>
                <Icon name="share" size={24}      color={isDark ? "white" : "#075cab"}  />
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
 
    );
  };

  const listToRender = searchTriggered || searchQuery.trim() === '' ? searchResults : filteredCompanies;

  return (
    <SafeAreaView style={styles.container1}>
         <View style={styles.headerContainer}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Icon name="arrow-left" size={24}       color={isDark ? "white" : "#075cab"}  />
          </TouchableOpacity>
          <View style={styles.searchContainer}>
  <View style={styles.inputContainer}>
    <Icon name="magnify" size={20} color="gray" style={styles.icon1} />
    <TextInput
      style={styles.searchInput}
      placeholder='Search'
      ref={searchInputRef}
      placeholderTextColor="gray"
      value={searchQuery}
      onChangeText={handleDebouncedTextChange}
      autoCorrect={false}
    
      onSubmitEditing={() => handleSearch(searchQuery)}
    />

  </View>
</View>
        </View>

<View style={styles.dividerMain} />


      <View style={styles.container}>
        {/* Search and Refresh */}
   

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
                    <ActivityIndicator size="small"       color={isDark ? "white" : "#075cab"}  />
                  </View>
                )
              }
              ListHeaderComponent={
                <View style={{ padding: 10 }}>
                  {searchQuery.trim() !== '' ? (
                    <Text style={styles.companyCount}>{searchCount} Companies found</Text>
                  ) : (
                    <Text style={styles.companyCount}>{companyCount} Companies found</Text>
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
              <ActivityIndicator size="large"       color={isDark ? "white" : "#075cab"}  />
            </View>
          )}
        </TouchableWithoutFeedback>
      </View>
    </SafeAreaView>
  );
};


const getStyles = (isDark) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:isDark?"black":"whitesmoke",


  },
     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},



  container1: {
    flex: 1,
  backgroundColor:isDark?"black":"#fff",

  },
  loaderContainer: {
    alignItems: 'center', // Center the loader horizontally
    justifyContent: 'center', // Center the loader vertically
    paddingVertical: 20, // Padding above and below the loader
    flex: 1,
  },

  icon1: {
    opacity: 0.8,
    marginRight:10
  },

  icon: {
    opacity: 0.8,
    marginRight: 5,
  },

  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor:isDark?"black":"whitesmoke",

  },
  backButton: {
    alignSelf: 'flex-start',

    padding: 10


  },
  searchContainer: {
    flex: 1,
    padding: 10,
    alignSelf: 'center',
    backgroundColor: isDark ? 'black' : 'whitesmoke', 
  },
  suggestionsContainer: {
    position: 'absolute',
    top: 50, // adjust based on your input height
    left: 0,
    right: 0,
    backgroundColor: isDark ? '#2c2c2e' : 'white',

    borderColor: isDark ? '#2c2c2e' : '#ddd',
    borderWidth: 1,
    zIndex: 10,
  },


  loadMoreButton: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  loadMoreText: {
    color: isDark?'white':'#075cab',
    
    fontWeight: 'bold',
  },
  
  suggestiontitle:{
    fontSize: 13,
    fontWeight: '400',
    color: isDark?"white":"black",
  },

  suggestioncategory:{
    fontSize: 13,
    color: isDark ? "#777" : "#777",

    // marginBottom: 5,
    fontWeight: '400',
    textAlign: 'justify',
    alignItems: 'center',

  },

  
  suggestionLocation: {
  fontSize: 12,
  color: '#666',
  marginTop: 2,
},

  suggestionItem: {
    padding: 10,
    borderBottomColor: isDark?'gray':'#eee',
    borderBottomWidth: 1,
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    borderRadius: 10,
    paddingHorizontal: 10,
    backgroundColor: isDark ? '#2c2c2e' : 'whitesmoke', 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    height: 30,
    // marginHorizontal: 10,
    // paddingHorizontal: 10,
    color: isDark ? 'white' : 'black',
// borderWidth:0.4,
// borderColor: isDark ? '#555' : 'white',
    fontSize: 14,
    paddingTop: 0,
    paddingBottom: 0,
    borderRadius:10,
    backgroundColor: isDark ? '#2c2c2e' : 'whitesmoke', 
    lineHeight: 20,
  },

  shareButton: {
    // marginTop: 15,
    // alignSelf: 'flex-end',
    padding: 10,
    marginLeft: 10,
  },

  labelAndIconContainer: {
    flexDirection: 'row',
    flex: 1, // Take up available space
    color: 'black',
    fontWeight: '500',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
    alignSelf: 'flex-start',
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 4,

  },

  value: {
    flex: 2, // Take the remaining space
    flexShrink: 1,
    color: isDark?"white":"black",




    fontWeight: typography.value.fontWeight,
    fontSize: typography.value.fontSize,

    textAlign: 'left', // Align text to the left
    alignSelf: 'flex-start',
  },

  label: {
    flex: 1, // Take up available space
    color: isDark?"white":"black",




  fontWeight: typography.label.fontWeight,
  fontSize: typography.label.fontSize,

    textAlign: 'left', // Align text to the left
    alignSelf: 'flex-start',

  },
  colon: {
    width: 20, // Fixed width for the colon
    textAlign: 'center', // Center the colon
    color: isDark?"white":"black",


    fontWeight: '500',
    fontSize: 15,
    alignSelf: 'flex-start',

  },

  title: {
    fontSize: 15,
    color: isDark?"white":"black",


    marginLeft: 8,
    lineHeight: 20,
    flexShrink: 1,
  },

  jobCount: {
    fontSize: 13,
    fontWeight: '300',
    marginVertical: 10,
    marginHorizontal: 10,
    color: isDark?"white":"black",


  },

  refreshIconContainer: {
    marginLeft: 10,
  },
  companyCount: {
    fontSize: 13,
    fontWeight:'300',
    color: isDark?"white":"black",

  },
  cardContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    top: -12
  },

  createPostButton: {
    position: 'absolute',
    top: -140,
    right: -5,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '100%',
    marginBottom: 15,
    backgroundColor:isDark?"black":"#fff",
borderWidth:0.5,
borderColor:isDark?"gray":"#fff",
    borderRadius: 10,
  
 
  },
    initialsContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  initialsText: {
    color: 'white',
    fontSize: 40,
    fontWeight: '500',
  },
  cardImage: {
    width: 140,
    height: 140,
    borderRadius: 100,
    margin: 'auto',
    top: 10,
    resizeMode: 'contain'
  },
  defaultImageStyle: {
    // These values might need adjustment based on your design
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  cardImage1: {
    width: 140,
    height: 140,
    borderRadius: 100,
    margin: 'auto',

  },

  textContainer: {
    padding: 16,
  },
  buttonContainer: {
    display: 'flex',
    flexDirection: 'row',        // Align buttons in a row
    justifyContent: 'space-between',  // Spread buttons across the row
    // marginTop: 10,               // Add top margin for some space
    alignItems: 'center',        // Vertically center buttons
  },
  viewMoreButton: {
    // marginTop: 10,
    backgroundColor:isDark?"black":"white",
    // borderRadius: 4,
    flex: 1,
    // marginRight: 10,
  },
  viewMore: {
    // padding: 20,
    color: isDark?"white":"#075cab",
    textAlign: 'left',
    fontSize: 16,
    fontWeight: '700',
  },
  noCompaniesText: {
  color: isDark?"white":"black",margin: 'auto', textAlign: "center", marginTop: 300, fontSize: 18, fontWeight: '400'
  },

  scrollView: {
    flex: 1,
   padding:10
  },
});



export default AdminCompanyListScreen

