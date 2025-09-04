


import React, { useState, useEffect, useCallback, useRef } from 'react';
import { StyleSheet, Text, View, ScrollView, ToastAndroid, TouchableOpacity, Alert, RefreshControl, SafeAreaView, FlatList, ActivityIndicator, TextInput, Keyboard } from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import Message from '../../../components/Message';
import api from '../../../apiClient';
const AdminPostedJobsScreen = () => {
  const navigation = useNavigation();
  const [posts, setPosts] = useState([]);
  const [userId, setUserId] = useState('');
  const [postToDelete, setPostToDelete] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDeleteAlertVisible, setDeleteAlertVisible] = useState(false);
  const scrollViewRef = useRef(null);

  useEffect(() => {
    const getData = async () => {
      try {
        let jobApply = await AsyncStorage.getItem("AdminUserData") ||
          await AsyncStorage.getItem("CompanyUserlogintimeData");

        if (jobApply) {
          const jobApplyUser = JSON.parse(jobApply);
       
          if (jobApplyUser?.user_id) {
            setUserId(jobApplyUser.user_id);
          
          }
        }
      } catch (error) {
        // Handle error if needed
      }
    };

    getData();
  }, []);

  const [hasMoreJobs, setHasMoreJobs] = useState(true);
  const [loading, setLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false); // State for loading more jobs
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);


  const fetchCompanyJobPosts = async (lastEvaluatedKey = null) => {
    if (!userId || loading || loadingMore) return;

    lastEvaluatedKey ? setLoadingMore(true) : setLoading(true);

    try {
      const requestData = {
        command: "getAllJobPosts",
        limit: 10, // Adjust the limit as needed
      };

      if (lastEvaluatedKey) {
        requestData.lastEvaluatedKey = lastEvaluatedKey;
      }

      const response = await api.post(
        '/getAllJobPosts',
        requestData,
     
      );

      const jobs = response.data.response || [];

      const sortedJobs = jobs.sort((a, b) => b.job_post_created_on - a.job_post_created_on);

      setPosts((prevPosts) => [...prevPosts, ...sortedJobs]);

      if (response.data.lastEvaluatedKey) {
        setLastEvaluatedKey(response.data.lastEvaluatedKey);
        setHasMoreJobs(true);
      } else {
        setHasMoreJobs(false);
      }
    } catch (error) {
    
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setIsRefreshing(false);
    }
  };




  useEffect(()=>{
      if (userId) {
        setPosts([]); // Clear previous posts before fetching
        fetchCompanyJobPosts();
      }
  },[userId])

  const handleEdit = (post) => {
    navigation.navigate('CompanyJobEdit', { post });
  };









  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    setSearchQuery(''); // Reset the search query

    if (searchInputRef.current) {
      searchInputRef.current.blur(); // Remove focus from the TextInput
    }

    // Reset the jobs, filtered jobs, and pagination states
    setPosts([]);
   
    setHasMoreJobs(true); // Reset "Load More" visibility on refresh
    setLastEvaluatedKey(null); // Reset last evaluated key to fetch from the start

    // Fetch all jobs again (starting from the first page)
    await fetchCompanyJobPosts(); // Pass null to fetch from the start, not appending

    setIsRefreshing(false);
  }, [fetchCompanyJobPosts]);

  const getSlicedTitle = (title) => {
    const maxLength = 20;  // Define the maximum length including spaces
    if (title.length > maxLength) {
      return title.slice(0, maxLength).trim() + '...'; // Trim to the max length and add ellipsis
    }
    return title; // Return the original title if it's already within the length limit
  };



  const confirmDelete = (post) => {
    setPostToDelete(post); // Set the post to delete
    setDeleteAlertVisible(true); // Show the custom delete confirmation alert
  };

  const cancelDelete = () => {
    setDeleteAlertVisible(false); // Close the alert without deleting
  };



  useFocusEffect(
    useCallback(() => {

      if (scrollViewRef.current) {
        // Scroll to the top after fetching companies
        scrollViewRef.current.scrollTo({ x: 0, y: 0, animated: false });
      }
    }, [])
  );

  const handleDelete = async () => {
    if (!postToDelete) return;

    try {
      const response = await api.post('/deleteJobPost', {
        command: "deleteJobPost",
        company_id: postToDelete.company_id,
        post_id: postToDelete.post_id,
      
      });

      if (response.data.status === 'success') {
        setPosts(posts.filter(p => p.post_id !== postToDelete.post_id));
        ToastAndroid.show("Job Post deleted duccessfully!",ToastAndroid.LONG)

   
      } else {

        
        ToastAndroid.show(response.data.errorMessage, ToastAndroid.LONG)

      }
    } catch (error) {

    
      ToastAndroid.show("You don't have an internet connection", ToastAndroid.LONG)

      // ToastAndroid.show("You don't have an internet connection!",ToastAndroid.LONG)
    } finally {
      setDeleteAlertVisible(false); // Close the alert after attempting to delete
    }
  };

  const renderJob = ({ item }) => (
    <TouchableOpacity
      key={item.post_id}
      activeOpacity={1}
      style={styles.postContainer}
      onPress={() => navigation.navigate('AdminJobsDetails', { post_id:item.post_id })}
    >
      <View style={styles.textContainer}>
        <View>
          <View style={styles.detail}>
            <Text style={styles.label}>Job Title</Text>
            <Text style={styles.colon}>:</Text>
            <Text style={styles.value}>{(getSlicedTitle(item.job_title || '')).trimStart().trimEnd()}</Text>
          </View>
          <View style={styles.detail}>
            <Text style={styles.label}>Industry Type</Text>
            <Text style={styles.colon}>:</Text>
            <Text style={styles.value}>{(item.industry_type || '').trimStart().trimEnd()}</Text>
          </View>
          <View style={styles.detail}>
            <Text style={styles.label}>Package</Text>
            <Text style={styles.colon}>:</Text>
            <Text style={styles.value}>{(item.Package || '').trimStart().trimEnd()}</Text>
          </View>
        </View>
        <View style={styles.textContainer1}>
          <View>
            <TouchableOpacity onPress={() => navigation.navigate("CompanyAppliedJob", {post:item })} style={styles.iconContainer}>
              <Text style={styles.applyButton}>View Applications</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.iconContainer}>
            <TouchableOpacity style={{ alignSelf: 'flex-start' }} onPress={() => handleEdit(item)}>
              <Icon name="pencil" size={25} color="#075cab" style={styles.editIcon} />
            </TouchableOpacity>
            <TouchableOpacity style={{ alignSelf: 'flex-start' }} onPress={() => confirmDelete(item)}>
              <Icon name="delete" size={25} color="#FF6347" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
 
       <View style={styles.headerContainer}>
        {/* Back Button (Left Side) */}
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-left" size={24} color="#075cab" />
        </TouchableOpacity>
      
        {/* Spacer to push the right-side button */}
        <View style={{ flex: 1 }} />
      
        {/* Add Product Button (Right Side) */}
       
      
      
      
      
        <TouchableOpacity
                      style={[styles.button,{marginRight:10}]}
                      onPress={() => navigation.navigate('AdminJobpost')}
                    >
                      <View style={styles.buttonContent}>
                     <View style={styles.iconContainerpost}>
                                             <Icon name="plus-circle-outline" size={18} color="#075cab" />
                                             </View>
                        <Text style={styles.addProductText}>Post</Text>
                      </View>
                    </TouchableOpacity>
      </View>
      <FlatList
        style={styles.container1}
        data={posts}
        renderItem={renderJob}
        contentContainerStyle={{paddingBottom:'20%'}}
        onScrollBeginDrag={()=>Keyboard.dismiss()}
        keyExtractor={(item, index) => `${item.post_id}-${index}`}
        showsVerticalScrollIndicator={false}
        onEndReached={() => hasMoreJobs && fetchCompanyJobPosts(lastEvaluatedKey)}
        onEndReachedThreshold={0.5}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh}  colors={['#075cab']} />}
        ListFooterComponent={() =>
          loadingMore && (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="large" color="#075cab" />
            </View>
          )
        }
        // ListHeaderComponent={() => (
        //   <View style={styles.headerContainer}>
        //     <Text style={styles.headerText}>Your Jobs: {posts.length}</Text>
        //   </View>
        // )}
        ListEmptyComponent={

          !loading && posts.length === 0 && (
            <View style={styles.centeredContainer}>
              <Text style={styles.noPostsText}>No jobs posted</Text>
            </View>
          )

        }
      />

      <Message
        visible={isDeleteAlertVisible}
        onClose={cancelDelete}
        onCancel={cancelDelete}
        onOk={() => {
          setDeleteAlertVisible(false);
          handleDelete();
        }}
        title="Delete Confirmation"
        message="Are you sure you want to delete this job post? Deleting it will remove all job applications,this action cannot be undone"
        iconType="warning"
      />
  
      {/* Create Post Button */}
      {/* <TouchableOpacity
        style={styles.createPostButton}
        onPress={() => navigation.navigate('CompanyJobPost')}
      >
        <Icon name="add" size={30} color="white" />
      </TouchableOpacity> */}
    </SafeAreaView>
  );
};



// Updated Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,

    backgroundColor: 'whitesmoke',
  },

  container1: {
    flex: 1,
    padding: 10,
    marginTop:3,
    backgroundColor: 'whitesmoke',
  },
  backButton: {
    alignSelf: 'flex-start',
    padding: 10,
  },

  button:{
flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 5,
    marginLeft: 10,
        backgroundColor: 'whitesmoke',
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
  addProductText: {
    color: '#075cab',
    fontSize: 15,
    marginRight: 5,
   fontWeight: '400', 
  textAlign: 'center',
  transition: 'color 0.3s ease',
  },
  iconContainerpost: {
  
    marginRight: 3, // Space between icon and text
    // elevation: 3, // Adds shadow for Android
    // shadowColor: "#000",
    // shadowOffset: { width: 0, height: 1 },
    // shadowOpacity: 0.3,
    // shadowRadius: 2,
  },
  circle: {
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
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'whitesmoke',
elevation:1
  },
  searchContainer: {
    flex: 1,
    padding: 10,
    alignSelf: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    borderRadius: 10,
    paddingHorizontal: 10,
    backgroundColor: 'whitesmoke',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  icon1: {
    opacity: 0.8,

  },
  searchInput: {
    flex: 1,
    height: 30,
    marginHorizontal: 10,
    paddingHorizontal: 10,
    color: "black",
    fontSize: 14,
    paddingTop: 0,
    paddingBottom: 0,
    lineHeight: 20,
  },

  headerText: {
    color: 'black',
    fontSize: 15,
    fontWeight: '600'
  },
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 300,
  },
  loaderContainer: {
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noPostsText: {
    color: 'black',
    fontSize: 18,

  },
  postContainer: {
    marginBottom: 5,
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 10,
    borderWidth: 0.6,
    borderColor: '#ccc',


  },
  textContainer: {
    flex: 1,

  },
  textContainer1: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '490',
    color: '#333',
    marginBottom: 5,
  },
  detail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 2,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: 'white',


  },
  label: {
    flex: 1, // Take up available space
    color: 'black',
    fontWeight: '500',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
    alignSelf: 'flex-start',

  },
  colon: {
    width: 20, // Fixed width for the colon
    textAlign: 'center', // Center the colon
    color: 'black',
    fontWeight: '500',
    fontSize: 15,
    alignSelf: 'flex-start',

  },
  value: {
    flex: 2, // Take the remaining space
    flexShrink: 1,
    color: 'black',
    fontWeight: '400',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
    alignSelf: 'flex-start',
  },
  iconContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',


  },
  editIcon: {
    marginHorizontal: 20,
  },
  applyButton: {
    marginTop: 8,
    color: '#075cab',
    fontWeight: '500',
    fontSize: 16,
    // textDecorationLine: 'underline',
  },
  createPostButton: {
    position: 'absolute',
    bottom: 60, // Adjust this value to move the button up or down
    right: 30, // Adjust this value to move the button left or right
    width: 50, // Set the width of the button
    height: 50,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',

    backgroundColor: "#075cab"
  },
});


export default AdminPostedJobsScreen
