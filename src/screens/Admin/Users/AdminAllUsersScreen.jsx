


import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Image, Modal, Linking, Platform, Share, RefreshControl, Alert, SafeAreaView, Animated, FlatList, ActivityIndicator, Keyboard, ToastAndroid } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { useFocusEffect, useNavigation } from '@react-navigation/native';

import NetInfo from '@react-native-community/netinfo';
;

import api from '../../../apiClient';
import { useTheme } from '../../ThemeContext';
import femaleImage from '../../../images/homepage/female.jpg';
import default_image from '../../../images/homepage/dummy.png'

import { highlightText } from '../../../components/Utils';
import { getColorForInitial, getInitials, typography } from '../../../assets/DefaultNames';
import api2 from '../../../apiclient2';
import { getSignedUrl } from '../../../components/Utils';



const AdminAllUsersScreen = () => {
  const navigation = useNavigation();
 

  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);

  const [filteredCompanies, setFilteredCompanies] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [companyImageUrls, setCompanyImageUrls] = useState({});

  const [isRefreshing, setIsRefreshing] = useState(false);
  const scrollViewRef = useRef(null);



  const [loadingMore, setLoadingMore] = useState(false);



  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [hasMoreCompanies, setHasMoreCompanies] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchResults, setSearchResults] = useState([]);

  const [companyCount, setCompanyCount] = useState(0);


  const [isConnected, setIsConnected] = useState(true);


  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected);

    });
  
    return () => unsubscribe();
  }, []);

  const fetchCompanies = async (lastEvaluatedKey = null) => {
    if (!isConnected) return;
  
    lastEvaluatedKey ? setLoadingMore(true) : setLoading(true);
  
    try {
      const limit = 5; // fixed limit, no connectionType logic
  
      const requestData = {
        command: "adminGetAllUsers",
        limit,
        ...(lastEvaluatedKey && { lastEvaluatedKey }),
      };
  
      const res = await api2.post('/adminGetAllUsers', requestData);

      const companies = Array.isArray(res.data.response) ? res.data.response : [];
      const sortedCompanies = companies.sort((a, b) => b.profile_created_on - a.profile_created_on);
   setall(res.data.count);
   
      if (res.data.lastEvaluatedKey) {
        setLastEvaluatedKey(res.data.lastEvaluatedKey);
        setHasMoreCompanies(true);
      } else {
        setHasMoreCompanies(false);
      }
  
     // Generate URLs for each company
        const urlPromises = sortedCompanies.map(company => 
            getSignedUrl(company.user_id, company.fileKey)
        );
         const urlResults = await Promise.all(urlPromises);
        const newUrls = Object.assign({}, ...urlResults);
      
        setCompanyImageUrls((prevUrls) => ({ ...prevUrls, ...newUrls }));
        setFilteredCompanies((prev) => [...prev, ...sortedCompanies]);
    } catch (error) {
      ToastAndroid.show("Network error", ToastAndroid.SHORT);
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setIsRefreshing(false);
    }
  };
  const handleBackPress = useCallback(() => {
    setIsRefreshing(false); // Hide the refresh control
    navigation.goBack();    // Navigate back
  }, [navigation]);
  
  useFocusEffect(
    useCallback(() => {
      // Reset states when screen comes into focus
      return () => {
        // Cleanup when screen goes out of focus (like when pressing back)
        setIsRefreshing(false);
        setSearchQuery('');
      };
    }, [])
  );
  

  useEffect(() => {
    fetchCompanies(); // no connectionType dependency
  }, []);
  
    

  const flatListRef = useRef(null);

  const searchInputRef = useRef(null);  // Ref to the TextInput
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    setSearchQuery(''); // Reset the search query

    if (searchInputRef.current) {
      searchInputRef.current.blur(); // Remove focus from the TextInput
    }




    setFilteredCompanies([]);

    setHasMoreCompanies(true); // Reset "Load More" visibility on refresh
    setLastEvaluatedKey(null); // Reset last evaluated key to fetch from the start

    // Fetch all jobs again (starting from the first page)
    await fetchCompanies(); // Pass null to fetch from the start, not appending

    setIsRefreshing(false);
  }, []);


  const [searchCount, setSearchCount] = useState(0);

const [all,setall]=useState(0)
 
  const handleSearch = async (text) => {
    setSearchQuery(text);
  
    if (text.trim() === '') {
      setSearchResults([]);
      setSearchCount(0);
      return;
    }
  
 
    try {
      const requestData = {
        command: "searchUsers",
        searchQuery: text,
      };
  
      const res = await api.post(
        '/searchUsers',
        requestData,
      
      );
 
      const companies = res.data.response || [];
      const count = res.data.count || companies.length;
  
      setSearchResults(companies);
      setSearchCount(count);


      // 🔽 Fetch and set image URLs for search results
  

      const urlsObject = await fetchSignedUrls(companies, 'user_id');
      setCompanyImageUrls((prevUrls) => ({ ...prevUrls, ...urlsObject }));
  
    } catch (error) {
   
    } finally {
 
    }
  };
  // Delete account function
  const deleteAccount = async (deleteid) => {
    if (!deleteid) {
      ToastAndroid.show('User ID is missing!', ToastAndroid.SHORT);
      return;
    }
  
    try {
      const response = await api.post('/delete_account_dev', {
        command: 'delete_account_dev',
        user_phone_number: deleteid
      });
  
      if (response.data.status === 'success') {
        ToastAndroid.show('User account deleted successfully!', ToastAndroid.LONG);
        Alert.alert('Success', 'User account deleted successfully.', [
          { text: 'OK', onPress: () => fetchCompanies() },
        ]);
      } else {
        const message = response.data.status_message || 'Failed to delete the account.';
        ToastAndroid.show(message, ToastAndroid.LONG);
        Alert.alert('Error', message);
      }
    } catch (error) {
      ToastAndroid.show('An error occurred while deleting the account.', ToastAndroid.LONG);
      Alert.alert('Error', 'An error occurred while deleting the account.');
    }
  };
  


  const handleDeleteConfirmation = (deleteid) => {
    Alert.alert('Confirm Deletion', 'Are you sure you want to delete this account?', [
      { text: 'Cancel' },
      { text: 'Delete', onPress: () => deleteAccount(deleteid), style: 'destructive' },
    ]);
  };


const renderJob = ({ item }) => {
  const imageUrl = companyImageUrls[item.user_id];
  const genderImage = item.gender === 'Female' ? femaleImage : default_image;
  return (
    <TouchableOpacity
      key={item.user_id}
      style={styles.postContainer}
      activeOpacity={1}
      onPress={() => navigation.navigate('AllUserDetails', { Users: item.user_id })}
    >
      <View style={styles.cardContent}>
        {/* Image Container */}
        <View style={styles.imageContainer}>
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <View style={[
              styles.image, 
              styles.initialsContainer, 
              { backgroundColor: getColorForInitial(getInitials(item?.first_name)) }
            ]}>
              <Text style={styles.initialsText}>
                {getInitials(item?.first_name)}
              </Text>
            </View>
          )}
        </View>

        {/* Details Container */}
        <View style={styles.labelValueContainer}>
          <Text style={styles.name} numberOfLines={1} ellipsizeMode='tail'>
            {highlightText(
              (`${item.first_name || ""} ${item.last_name || ""}`),
              searchQuery
            )}
          </Text>
          <View style={styles.detailContainer}>
            <Text style={styles.label}>Category</Text>
            <Text style={styles.colon}>:</Text>
            <Text style={styles.value} numberOfLines={1} ellipsizeMode='tail'>
              {item.category}
            </Text>
          </View>
          <View style={styles.detailContainer}>
            <Text style={styles.label}>Email Id</Text>
            <Text style={styles.colon}>:</Text>
            <Text style={styles.value} numberOfLines={1} ellipsizeMode='tail'>
              {(item.user_email_id|| "")}
            </Text>
          </View>
          <View style={styles.detailContainer}>
            <Text style={styles.label}>Phone number</Text>
            <Text style={styles.colon}>:</Text>
            <Text style={styles.value} numberOfLines={1} ellipsizeMode='tail'>
              {item.user_phone_number|| ""}
            </Text>
          </View>
        </View>

        {/* Actions Container - Improved alignment */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleDeleteConfirmation(item.user_phone_number)}
          >
            <Icon name="trash-can" size={20} color="#FF0000" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, {marginLeft: 10}]}
            onPress={() => navigation.navigate('AdminAllUserEdit', { profile: item, imageUrl })}
          >
            <Icon name="account-edit" size={20} color="#075cab" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};



  return (
    <SafeAreaView style={styles.container1}>
         <View style={styles.headerContainer}>
        <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
            <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"}  />
          </TouchableOpacity>
          <View style={styles.searchContainer}>
            <View style={styles.inputContainer}>
  
              

            <TouchableOpacity onPress={() => searchInputRef.current?.focus()} activeOpacity={1}  >
                   <Icon name="magnify" size={20} color="gray" style={styles.icon} />
                                              </TouchableOpacity>
            <TextInput
              style={styles.searchInput}
              ref={searchInputRef}
              placeholder="Search"
              value={searchQuery}
              placeholderTextColor="gray"
              onChangeText={handleSearch}
            />

              
            </View>
          </View>
        </View>

<View style={styles.dividerMain} />


      <View style={styles.container} >
        {/* Search and Refresh */}
   



         { !loading ? (
          <FlatList
            data={searchQuery.trim() !== '' ? searchResults : filteredCompanies} // Use searchResults if searching, else filteredJobs
            renderItem={renderJob}
            ref={flatListRef}


            keyExtractor={(item, index) => item.user_id ? `${item.user_id}-${index}` : `item-${index}`}

            onEndReached={() => {
              if (!searchQuery && hasMoreCompanies && !loadingMore) {
                fetchCompanies(lastEvaluatedKey);
              }
            }}

            onEndReachedThreshold={0.5}
            contentContainerStyle={{paddingBottom:'20%'}}
            showsVerticalScrollIndicator={false}
            style={styles.scrollView}
            onScrollBeginDrag={() => Keyboard.dismiss()}
            ListFooterComponent={() =>
              loadingMore && (
                <View style={styles.loaderContainer}>
                  <ActivityIndicator size="small" color={isDark?"white":"#075cab"} />
                </View>
              )
            }
  ListHeaderComponent={
  <View style={{ paddingBottom: 10 }}>
    <Text style={styles.companyCount}>
      {searchQuery && searchQuery.trim() !== '' 
        ? `${searchCount} users found` 
        : `${all} users found`}
    </Text>
  </View>
}

             
                 

            refreshControl={
              <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh}   colors={[isDark?'black':'#075cab']} />
            }
            ListEmptyComponent={
              isRefreshing ? (
                <View style={styles.loaderContainer}>
                  <ActivityIndicator size="large" color={isDark?"white":"#075cab"} />
                </View>
              ) : (
                !loading &&
                (searchQuery.trim() !== '' ? searchResults : filteredCompanies).length === 0 && (
                  <View style={styles.noJobsContainer}>
                    {/* <Text style={{ color: 'black' }}>No companies found</Text> */}
                  </View>
                )
              )
            }
          />


        ) : (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color={isDark?"white":"#075cab"} />
          </View>
        )}

      </View>
    </SafeAreaView>
  )

}
const getStyles = (isDark) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:isDark?"black":"whitesmoke",


  },

  container1: {
    flex: 1,
  backgroundColor:isDark?"black":"#fff",

  },
     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},


  loaderContainer: {
    alignItems: 'center', // Center the loader horizontally
    justifyContent: 'center', // Center the loader vertically
    paddingVertical: 20, // Padding above and below the loader
    flex: 1,
  },

  icon1: {
    opacity: 0.8,

  },

  icon: {
    opacity: 0.8,
    marginRight: 10,
  },

  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor:isDark?"black":"whitesmoke",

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
  suggestiontitle:{
    fontSize: 13,
    fontWeight: '400',
    color: isDark?"white":"black",
  },
  suggestionLocation: {
  fontSize: 12,
  color: '#666',
  marginTop: 2,
},
loadMoreButton: {
  paddingVertical: 10,
  alignItems: 'center',
},
loadMoreText: {
  color: isDark?'white':'#075cab',
  fontWeight: 'bold',
},

  suggestionItem: {
    padding: 10,
    borderBottomColor: isDark?'gray':'#eee',

    borderBottomWidth: 1,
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
  name: {
    fontSize: typography.label.fontSize,
    fontWeight: typography.label.fontWeight,
    marginBottom: 10,
    color: "black",
    marginLeft: 9
  },


  scrollView: {
    flex: 1,
    padding: 10,
  },

  postContainer: {
    marginBottom: 5,
    backgroundColor:isDark?"black":"#fff",
    borderRadius: 10,
    padding: 10,
    borderWidth: 0.6,
    borderColor: '#ccc',

  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  image: {
    width: 140,
    height: 140,
    borderRadius: 100,
  },   initialsContainer: {
    backgroundColor: '#cccccc', // or any color you prefer
    justifyContent: 'center',
    alignItems: 'center',
  
  },
  initialsText: {
    fontSize: 40, // adjust as needed
    fontWeight: '500',
    color: '#ffffff', // text color
  },

  detailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
    // elevation: 3, // Android shadow
    backgroundColor:isDark?"black":"#fff",
    // shadowColor: '#0d6efd', // iOS shadow color
    // shadowOffset: { width: 0, height: 2 }, // iOS shadow offset
    // shadowOpacity: 0.2, // iOS shadow opacity
    // shadowRadius: 3, // iOS shadow radius
    borderRadius: 10,
    paddingHorizontal: 10,
    // paddingVertical: 10,

  },
  labelValueContainer: {
    flex: 1,
    width: '100%',
  },
  colon:{
    width: 20, // Fixed width for the colon
    textAlign: 'center', // Center the colon
 
    color:isDark?"#fff":"black",
    fontWeight: '500',
    fontSize: 15,
    alignSelf: 'flex-start',
  },
  label: {
    flex: 1, // Take up available space
    color:isDark?"#fff":"black",
    fontWeight: typography.label.fontWeight,
    fontSize: typography.label.fontSize,
    textAlign: 'left', // Align text to the left
    alignSelf: 'flex-start'

  },
  value: {
    flex: 2, // Take the remaining space
    flexShrink: 1,
    color:isDark?"#fff":"black",
    fontWeight: typography.value.fontWeight,
    fontSize: typography.value.fontSize,
    textAlign: 'left', // Align text to the left
    alignSelf: 'flex-start',
  },




  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: 5,
    marginLeft: 10,
  },

  actionButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: isDark ? '#333' : '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
});




export default AdminAllUsersScreen

