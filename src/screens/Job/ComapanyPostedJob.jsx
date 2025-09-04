


import React, { useState, useEffect, useCallback, useRef, useContext, useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView, ToastAndroid, TouchableOpacity, Alert, RefreshControl, SafeAreaView, FlatList, ActivityIndicator, TextInput, Keyboard } from 'react-native';

import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import Message from '../../components/Message';
import api from '../../apiClient';
import { UserContext } from '../../UserContext';

import { useTheme } from '../ThemeContext';

import { EventRegister } from 'react-native-event-listeners';
const YourComapanyPostedJob = () => {
  const navigation = useNavigation();
  const [posts, setPosts] = useState([]);
  const {userId}=useContext(UserContext)
  const [postToDelete, setPostToDelete] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDeleteAlertVisible, setDeleteAlertVisible] = useState(false);
  const scrollViewRef = useRef(null);

   const {theme } = useTheme(); // get current theme and toggle function
      
        const isDark = theme === 'dark';
  
        const styles = useMemo(() => getStyles(isDark), [isDark]);


  const [hasMoreJobs, setHasMoreJobs] = useState(true);
  const [loading, setLoading] = useState(false);

  const [loadingMore, setLoadingMore] = useState(false); // State for loading more jobs
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);



  const fetchCompanyJobPosts = async (lastEvaluatedKey = null) => {
    if (!userId || loading || loadingMore) return;
  
    lastEvaluatedKey ? setLoadingMore(true) : setLoading(true);
  
    try {
      const requestData = {
        command: "getCompanyAllJobPosts",
        company_id: userId,
        limit: 10,
      };
  
      if (lastEvaluatedKey) {
        requestData.lastEvaluatedKey = lastEvaluatedKey;
      }
  
      const response = await api.post('/getCompanyAllJobPosts', requestData);
      const jobs = response.data.response || [];
  
      const sortedJobs = jobs.sort(
        (a, b) => b.job_post_created_on - a.job_post_created_on
      );
  
      setPosts((prevPosts) => [...prevPosts, ...sortedJobs]);
  

      if (response.data.lastEvaluatedKey) {
        setLastEvaluatedKey(response.data.lastEvaluatedKey);
        setHasMoreJobs(true);
      } else {
        setHasMoreJobs(false);
      }
  
    } catch (error) {
      console.error('Failed to fetch job posts:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setIsRefreshing(false);
    }
  };
  



  useFocusEffect(
    useCallback(() => {
      if (userId) {
        setPosts([]); // Clear previous posts before fetching
        fetchCompanyJobPosts();
      }
    }, [userId]) // Depend on userId
  );
  

  const handleEdit = (post) => {
    navigation.navigate('CompanyJobEdit', { post });
  };


 






  const searchInputRef = useRef(null);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);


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
             // Emit delete event
  EventRegister.emit('jobPosted', {
    type: 'delete',
    post_id: postToDelete.post_id,
  });

        ToastAndroid.show("Job Post deleted successfully!",ToastAndroid.LONG)

     
      } else {

     
        ToastAndroid.show(response.data.errorMessage, ToastAndroid.LONG)

      }
    } catch (error) {



    } finally {
      setDeleteAlertVisible(false); // Close the alert after attempting to delete
    }
  };

  const renderJob = ({ item: post }) => (
    <TouchableOpacity
    key={post.post_id}
    activeOpacity={1}
    style={styles.postContainer}
    onPress={() =>
      navigation.navigate('UserJobDetail', {
     
        post_id:post.post_id,
        
      })
    }
  >
      <View style={styles.textContainer}>
   
          <View style={styles.detail}>
            <Text style={styles.label}>Job title</Text>
            <Text style={styles.colon}>:</Text>
            <Text style={styles.value} numberOfLines={1} ellipsizeMode='tail' >{((post.job_title || '')).trimStart().trimEnd()}</Text>
          </View>
          <View style={styles.detail}>
            <Text style={styles.label}>Industry type</Text>
            <Text style={styles.colon}>:</Text>
            <Text style={styles.value}  numberOfLines={1} ellipsizeMode='tail'>{(post.industry_type || '').trimStart().trimEnd()}</Text>
          </View>
          <View style={styles.detail}>
            <Text style={styles.label}>Package</Text>
            <Text style={styles.colon}>:</Text>
            <Text style={styles.value}  numberOfLines={1} ellipsizeMode='tail'>{(post.Package || '').trimStart().trimEnd()}</Text>
          </View>
    
        <View style={styles.textContainer1}>
 
            <TouchableOpacity onPress={() => navigation.navigate("CompanyAppliedJob", { post })} style={styles.iconContainer}>
              <Text style={styles.applyButton}>View Applications</Text>
            </TouchableOpacity>
         


               <View style={styles.buttonContainer}>
                        <TouchableOpacity
                            style={[styles.button, styles.editButton]}
                            onPress={() => handleEdit(post)} // Pass null if fileKey is missing
                        >
                          <View style={styles.buttonContent}>
                          <Icon name="pencil" size={18} style={styles.editIcon} />
                                       <Text style={styles.buttonText}>Edit</Text>
                            
                                     </View>
                        </TouchableOpacity>
          
                        <TouchableOpacity
                         style={[styles.button, styles.deleteButton]}
                         onPress={() => confirmDelete(post)}
                        >
                          <Icon name="delete" size={20}  color={isDark?"white":"#FF0000"}  />
                          <Text style={styles.deleteButtonText}>Delete</Text>
                        </TouchableOpacity>
                      </View>

       
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
 
       <View style={styles.headerContainer}>

        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"} 
 />
        </TouchableOpacity>
      

      
      
      
      
        <TouchableOpacity
                      style={[styles.button1]}
                      onPress={() => navigation.navigate('CompanyJobPost')}
                    >
                     
                     <View style={styles.iconContainerpost}>
                                             <Icon name="plus-circle-outline" size={18} color={isDark?"white":"#075cab"} 
 />
                                             </View>
                        <Text style={styles.addProductText}>Post</Text>
             
                    </TouchableOpacity>
      </View>
<View style={styles.dividerMain} />

         {posts.length === 0 && !loading ? (
              <View style={styles.centeredContainer}>
                <Text style={styles.noPostsText}>No jobs posted</Text>
              </View>
            ) : (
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
   
      />
            )}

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
  
   
    </SafeAreaView>
  );
};




const getStyles = (isDark) =>StyleSheet.create({
  container: {
    flex: 1,

    backgroundColor:isDark?"black":"whitesmoke",
  },

  container1: {
    flex: 1,
    padding: 10,
    marginTop:3,
    backgroundColor:isDark?"black":"whitesmoke",
  },
  buttonContainer:{
    flexDirection: 'row',
      justifyContent: 'flex-end',
      // marginTop: 10,
  },
     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},

  backButton: {
    alignSelf: 'flex-start',
    // padding: 10,
  },
  button1:{
    flexDirection: 'row',
    alignItems: 'center',

    borderRadius: 5,

    backgroundColor:isDark?"black":"whitesmoke",
  
  },

  button:{
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 5,
    marginLeft: 10,
    backgroundColor:isDark?"black":"white",
    elevation: 2, 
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
color: isDark?"white":"#075cab",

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
 
    backgroundColor:isDark?"black":"#075cab",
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
    justifyContent: 'space-between',
    backgroundColor:isDark?"black":"whitesmoke",
    padding:10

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
  },
  loaderContainer: {
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noPostsText: {
    color: isDark?"white":"black",

    fontSize: 18,

  },
  postContainer: {
    marginBottom: 5,
    backgroundColor:isDark?"black":"white",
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
    marginVertical: 0,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor:isDark?"black":"white",


  },
  label: {
    flex: 1, // Take up available space
    color: isDark?"white":"black",
    fontWeight: '500',
    fontSize: 15,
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
  value: {
    flex: 2, // Take the remaining space
    flexShrink: 1,
    color: isDark?"white":"black",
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

  applyButton: {
    marginTop: 8,
    color: isDark?"white":"#075cab",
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
backgroundColor:isDark?"black":"#075cab",
  },
  editButton: {
backgroundColor:isDark?"black":"#fff",
  },
  deleteButton: {
backgroundColor:isDark?"black":"#fff",
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonText: {
    color: isDark?"white":"#075cab",
    fontSize: 15,
    marginRight: 5,
   fontWeight: '400', 
  textAlign: 'center',
  transition: 'color 0.3s ease', 
  },

  deleteButtonText:{
color:isDark?"white":"#FF0000"
  },
  editIcon: {
    color: isDark?"white":"#075cab",
    marginRight: 5,
  },

});

export default YourComapanyPostedJob;