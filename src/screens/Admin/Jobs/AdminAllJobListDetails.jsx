
import React, { useCallback, useContext, useMemo, useRef } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Image, Modal, ToastAndroid, Linking, RefreshControl, SafeAreaView, Pressable, TouchableWithoutFeedback, Share, ActivityIndicator, BackHandler } from 'react-native';

import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import Ionicons from 'react-native-vector-icons/Ionicons';
import FastImage from 'react-native-fast-image';
import default_image from '../../../images/homepage/buliding.jpg'
import Message from '../../../components/Message';
import ImageViewer from 'react-native-image-zoom-viewer';

import api from '../../../apiClient';


import fetchSignedUrls from '../../../components/fetchSignedUrls';
import { getColorForInitial, getInitials } from '../../../assets/DefaultNames';
import { useTheme } from '../../ThemeContext';

const defaultImageUri = Image.resolveAssetSource(default_image).uri;
const AdminAllJobListDetails = ({ route }) => {
  const { post_id} = route.params || {};



  const navigation = useNavigation();
const[post,setPost]=useState([])
const [jobImageUrls, setJobImageUrls] = useState({});

  const [isApplied, setIsApplied] = useState(false); // State to track if job is applied
  const [modalVisible, setModalVisible] = useState(false);
  const [isModalVisibleImage, setModalVisibleImage] = useState(false);
  const [appliedJobs, setAppliedJobs] = useState([]);

  const [isDropdownVisible, setDropdownVisible] = useState(false);
  const [showModal, setShowModal] = useState(false); 
 
 





const[loading,setLoading]=useState(false)
  const fetchJobs = async () => {
    setLoading(true)
    try {
      const requestData = {
        command: "getJobPost",
        post_id: post_id, 
      };
  
      const res = await api.post(
        '/getJobPost',
        requestData,
        
      );
  
      const jobData = res.data.response[0]; 
      setPost(jobData);

  
      // Fetch image if fileKey exists
       // Use fetchSignedUrls utility to handle image URL fetching
       if (jobData.fileKey) {
        const urlsObject = await fetchSignedUrls([jobData], 'post_id', 'fileKey');
        
        setJobImageUrls(prevUrls => ({
          ...prevUrls,
          ...urlsObject
        }));
      }
    } catch (error) {
      // ToastAndroid.show("Network Error", ToastAndroid.SHORT);
    }
    finally{
      setLoading(false)
    }
  };
  


  useEffect(()=>{
fetchJobs()
  },[])

  const handleOptionClick = (option) => {
    if (option === 'Contact') {
      setModalVisible(true)
    } else if (option === 'Share') {
      shareJob(post);
    }
    setDropdownVisible(false); // Hide the dropdown after selection
  };

  const handleNavigate = (company_id) => {

    navigation.navigate('CompanyDetailsPage', { userId: company_id });
  };


let lastShareTime = 0;
    const shareJob = async (post) => {
            const now = Date.now();
  if (now - lastShareTime < 1000) return; // Prevent sharing within 1 second
  lastShareTime = now;

      try {
        const baseUrl = 'https://bmebharat.com/jobs/post/'; // Replace with your actual base URL
        const jobUrl = `${baseUrl}${post.post_id}`; // Assuming company.company_id is the unique identifier for the job
  
    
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

      }
    };






    const {theme } = useTheme(); // get current theme and toggle function
      
    const isDark = theme === 'dark';

    const styles = useMemo(() => getStyles(isDark), [isDark]);




  





  



  const handleCancel1 = () => {
    setShowModal(false); // Close the modal without revoking
  };
  if (!post) {
    return <Text>No post data found</Text>;
  }



  const toggleModal = useCallback(() => setModalVisibleImage(!isModalVisibleImage), [isModalVisibleImage]);

  const handleCancel = () => {
    toggleModal();
    navigation.navigate('AdminJobsDetails', { post });
  };

const formatDate = (timestamp) => {
  const date = new Date(timestamp * 1000);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};
return (
  <>
    {loading ? (
      <View style={{ 
        backgroundColor: isDark ? "black" : "white",
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <ActivityIndicator size="large" color={isDark ? "white" : "#075cab"} />
      </View>
    ) : (
      <SafeAreaView style={styles.container}>
        {/* Header with back button and share option */}
        <View style={{ 
          flexDirection: 'row', 
          justifyContent: "space-between",
          backgroundColor: isDark ? "black" : "white",
        }}>
          <TouchableOpacity 
            style={styles.backButton}  
            onPress={() => navigation.goBack()} 
          >
            <Icon name="arrow-left" size={24} color={isDark ? "white" : "#075cab"} />
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => handleOptionClick('Share')} 
            style={styles.dropdownItem}
          >
            <Icon 
              name="share-variant" 
              size={20} 
              color={isDark ? "white" : "#075cab"}  
              style={styles.icon} 
            />
            <Text style={styles.dropdownText}>Share</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.dividerMain} />

        {/* Main Content */}
        {post && Object.keys(post).length > 0 ? (
          <>
            <ScrollView 
              showsVerticalScrollIndicator={false}  
              contentContainerStyle={{ 
                paddingBottom: "50%",
                paddingTop: 10
              }}
            >
              {/* Job Image or Initials */}
          {jobImageUrls[post?.post_id] ? (
  <TouchableOpacity
    style={{
      paddingHorizontal: 10,
      alignItems: "center",
      justifyContent: 'center'
    }}
    onPress={() => toggleModal()}
    activeOpacity={1}
  >
    <FastImage
      source={{ uri: jobImageUrls[post?.post_id] }}
      style={styles.detailImage}
      resizeMode='contain'
    />
  </TouchableOpacity>
) : (
  <View style={{
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20
  }}>
    <View style={[
      styles.detailImage1, 
      styles.initialsContainer, 
      { 
        backgroundColor: getColorForInitial(getInitials(post?.company_name)),
        alignItems: 'center',
        justifyContent: 'center'
      }
    ]}>
      <Text style={styles.initialsText}>
        {getInitials(post?.company_name)}
      </Text>
    </View>
  </View>
)}

              {/* Job Details */}
              <View style={styles.textContainer1}>
                <Text style={styles.title}>{post.job_title || 'No Title'}</Text>
              </View>

              {/* Company */}
              <View style={styles.detailContainer}>
                <View style={styles.lableIconContainer}>
                  <Text style={styles.label}>Company</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text 
                  style={styles.value} 
                  onPress={() => handleNavigate(post.company_id)}
                >
                  {post.company_name || ''}
                </Text>
              </View>

              {/* Category */}
              <View style={styles.detailContainer}>
                <View style={styles.lableIconContainer}>
                  <Text style={styles.label}>Category</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value}>{post.category || ''}</Text>
              </View>
              
              {/* Website - conditionally rendered */}
              {post.Website && (
                <View style={styles.detailContainer}>
                  <View style={styles.lableIconContainer}>
                    <Text style={styles.label}>Website</Text>
                  </View>
                  <Text style={styles.colon}>:</Text>
                  <Text style={styles.value}>{post.Website}</Text>
                </View>
              )}

              {/* Location Details */}
              <View style={styles.detailContainer}>
                <View style={styles.lableIconContainer}>
                  <Text style={styles.label}>City</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value}>{post.company_located_city || ''}</Text>
              </View>

              <View style={styles.detailContainer}>
                <View style={styles.lableIconContainer}>
                  <Text style={styles.label}>State</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value}>{post.company_located_state || ''}</Text>
              </View>

              {/* Package */}
              <View style={styles.detailContainer}>
                <View style={styles.lableIconContainer}>
                  <Text style={styles.label}>Package</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value}>{post.Package || ''}</Text>
              </View>

              {/* Industry Type */}
              <View style={styles.detailContainer}>
                <View style={styles.lableIconContainer}>
                  <Text style={styles.label}>Industry Type</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value}>{post.industry_type || ''}</Text>
              </View>

                   <View style={styles.detailContainer}>
                <View style={styles.lableIconContainer}>
                  <Text style={styles.label}>Required expertise</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value}>{post.required_expertise || ''}</Text>
              </View>

              {/* Working Location */}
              <View style={styles.detailContainer}>
                <View style={styles.lableIconContainer}>
                  <Text style={styles.label}>Working Location</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value}>{post.working_location || ''}</Text>
              </View>

              {/* Experience */}
              <View style={styles.detailContainer}>
                <View style={styles.lableIconContainer}>
                  <Text style={styles.label}>Required Experience</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value}>{post.experience_required || ''}</Text>
              </View>

              {/* Qualifications */}
              <View style={styles.detailContainer}>
                <View style={styles.lableIconContainer}>
                  <Text style={styles.label}>Required Qualification</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value}>{post.required_qualifications || ''}</Text>
              </View>

              {/* Posted Date */}
              <View style={styles.detailContainer}>
                <View style={styles.lableIconContainer}>
                  <Text style={styles.label}>Posted On</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value}>
                  {post.job_post_created_on ? formatDate(post.job_post_created_on) : ''}
                </Text>
              </View>

              {/* Description */}
              <View style={styles.detailContainer}>
                <View style={styles.lableIconContainer}>
                  <Text style={styles.label}>Description</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value}>{post.job_description || ''}</Text>
              </View>

              {/* Specializations */}
              <View style={styles.detailContainer}>
                <View style={styles.lableIconContainer}>
                  <Text style={styles.label}>Required Specializations</Text>
                </View>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value}>{post.speicializations_required || ''}</Text>
              </View>

              {/* Languages - conditionally rendered */}
              {post?.preferred_languages?.trim() && (
                <View style={styles.detailContainer}>
                  <View style={styles.lableIconContainer}>
                    <Text style={styles.label}>Required Languages</Text>
                  </View>
                  <Text style={styles.colon}>:</Text>
                  <Text style={styles.value}>{post.preferred_languages.trim()}</Text>
                </View>
              )}

       
           
            </ScrollView>

  
        
        
          </>
        ) : (
          <View style={{ 
            alignItems: 'center', 
            flex: 1,
            justifyContent: 'center',
            backgroundColor: isDark ? "black" : "white"
          }}>
            <Text style={{ 
              fontSize: 18, 
              color: isDark ? "white" : "black" 
            }}>
              This post was removed by the author
            </Text>
          </View>
        )}

        {/* Image Zoom Modal */}
        <Modal 
          visible={isModalVisibleImage} 
          transparent={true}   
          animationType="slide"
          onRequestClose={handleCancel}
        >
          <View style={styles.modalContainerImage}>
            <ImageViewer
              imageUrls={[{ url: jobImageUrls[post?.post_id] || defaultImageUri }]}
              enableSwipeDown={true}
              onSwipeDown={toggleModal}
              showIndicators={false}
              renderHeader={() => null}
              renderFooter={() => null}
              saveToLocalByLongPress={false}
            />
            <TouchableOpacity onPress={handleCancel} style={styles.closeButton1}>
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </Modal>

      
      </SafeAreaView>
    )}
  </>
);

}; 




const getStyles = (isDark) => StyleSheet.create({
  container: {
    flex: 1,
   
    // paddingVertical:5,
backgroundColor:isDark?"black":"white",

  },
   dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},

  backButton: {
    alignSelf: 'flex-start',
    padding:10
    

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
  stickyContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    backgroundColor: 'white',
    flexDirection: 'row',
    justifyContent: 'space-between', // Distribute the icons evenly
    alignItems: 'center',
    paddingHorizontal: 20,

    elevation: 5, // Optional, adds shadow for Android
  },

  stickyContactButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 50,

  },
  createPostButtonShare: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 50,

  },

 
  applyButtonText: {
    marginLeft: 5,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#075cab',
    bottom: -9
  },

  icon: {
    marginRight: 5,
  },
  textContainer1: {
    textAlign: 'center',
    padding: 10,

  },
  title: {
    color: 'black',
    fontWeight: '700',
    fontSize: 15,
    // paddingHorizontal: 12,
  },

  textContainer: {
    marginBottom: 12,
    flexDirection: 'row',
  },
  detailContainer: {
 
    flexDirection: 'row',  // Align label and detail in a row
    alignItems: 'flex-start',  // Center the items vertically
    marginVertical: 8,
    elevation: 3, // Android shadow
backgroundColor:isDark?"black":"white",
shadowColor: isDark ? '#888' : '#0d6efd',
shadowOffset: { width: 0, height: 2 },
shadowOpacity: 0.3,
shadowRadius: 4,

borderWidth: isDark ? 1 : 0,
borderColor: isDark ? '#333' : 'transparent',
   

    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    marginVertical: 5,
    marginHorizontal:10
  },
  lableIconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '35%', // Label and icon occupy 35% of the row
  },

  label: {
    flex: 1, // Take up available space
    color: isDark?"white":"black",
    fontWeight: '500',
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
  label1: {
    width: '35%', // Occupies 35% of the row
    color: isDark?"white":"black",
    fontWeight: '500',
    fontSize: 15,
    textAlign: 'justify',
  },
  value1: {
    flex: 1,
    flexShrink: 1, // Allows the text to wrap within available space
    color: isDark?"white":"black",
    fontWeight: '300',
    fontSize: 15,
    textAlign: 'justify',
    marginTop: 10,
    lineHeight: 23,
  },



  dropdownContainer1: {
    position: 'absolute',
    top: 45,
    right: 19,
    backgroundColor:isDark?"black":"#fff",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 10,
    elevation: 5,
    zIndex: 1,
  },

  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },


  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
paddingHorizontal:10
  },
  dropdownTextContact: {
    fontSize: 15,
    color: isDark?"white":"#075cab",
textDecorationLine:'underline',
textAlign:'center',
alignSelf:'center',
justifyContent:'center'
    
  },
  dropdownItemcontact:{
    flexDirection: 'row',

paddingVertical:20,
justifyContent:'center'
  },
  icon: {
    marginRight: 10,
  },

  dropdownText: {
    fontSize: 16,
    color: isDark?"white":"#075cab",
  },


  detailImage: {
   width: '100%',
    height: 250,
    borderRadius: 8,
    marginBottom: 20,
 
  
  },
    detailImage1:{
   width: 140,
    height: 140,
    borderRadius: 100,
        marginBottom: 20,
        backgroundColor: '#cccccc', // or any color you prefer
    justifyContent: 'center',
    alignItems:"center"
},

     initialsContainer: {
    backgroundColor: '#cccccc', // or any color you prefer
    justifyContent: 'center',
    alignItems: 'center',
  
  },
    initialsText: {
    fontSize: 40,
    fontWeight: '500',
    color: '#ffffff', // text color
  },
  body: {
    fontSize: 16,
   
    color: isDark?"white":"#333",
    textAlign: 'justify',
    lineHeight: 22

  },
  modalContainerImage: { flex: 1, backgroundColor: 'white' },
  closeButton1: { position: 'absolute', top: 30, right: 10 },
  modalImage: { width: '100%', height: '100%', resizeMode: 'contain' },


  createPostButton: {
    position: 'absolute',
    bottom: 80,
    right: 10,
    width: 35,
    height: 35,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',

    backgroundColor: "#075cab"
  },

  applyButton: {
    alignSelf: 'center', // Centers the button horizontally
    width: 90, // Adjusted width for a more prominent button
    paddingVertical: 6, // Vertical padding inside the button
    paddingHorizontal: 10, // Increased horizontal padding for better touch target
    borderRadius: 15, // Slightly rounded corners for a modern look
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#075cab', // Border color for the button
    borderWidth: 1, // Increased border width for better visibility
    marginVertical: 20, // Vertical margin for spacing
    backgroundColor: '#ffffff', // White background for a clean look
    elevation: 8, // More pronounced shadow on Android
    shadowColor: '#000', // Shadow color for iOS and Android
    shadowOpacity: 0.12, // Slight shadow opacity for better depth
    shadowRadius: 10, // Increased blur radius for softer shadow effect
    shadowOffset: { width: 0, height: 4 }, // Shadow offset for consistency
    // transform: [{ translateY: 2 }], // Slight 3D effect to elevate the button
    // transition: 'all 0.3s ease', // Smooth transition for hover/focus effects
  },

  applyButtonRevoke: {
    borderColor: '#FF0000', // Red border when Revoke is clicked
    // backgroundColor: '#FFDDDD', // Light red background when revoked
  },


  revokeText: {
    color: '#FF0000', // Red text color when Revoke is clicked
    color: isDark?"white":"#FF0000",
  },

  // Active/hover states for better interaction (optional)
  buttonActive: {
    opacity: 0.8, // Slight transparency when the button is pressed or focused
  },

  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent background
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'space-between', // Make sure the content is spaced properly
    height: '12%', // Adjust height based on the content
  },
  cancelButton: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: 'transparent',
    padding: 5,
  },
  modalText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#000',
    marginBottom: 10,
  },
  phoneNumber: {
    color: '#075cab',
    fontWeight: 'bold',
    top: 10,
  },

  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    padding: 5,

    borderRadius: 20,
  },
  closeButtonText: {
    color: '#075cab',
    fontSize: 16, 
  },
  button: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    backgroundColor: 'white', // Primary color
    paddingVertical: 5,
    paddingHorizontal: 25,
    borderRadius: 15, // Slightly rounded corners for a modern look
    alignItems: 'center',
    justifyContent: 'center',
    borderColor:isDark?"white":"#075cab",
    borderWidth: 1, // Increased border width for better visibility
backgroundColor:isDark?"black":"white",
    elevation: 2, // More pronounced shadow on Android
    shadowColor: '#000', // Shadow color for iOS and Android
    shadowOpacity: 0.12, // Slight shadow opacity for better depth
    shadowRadius: 10, // Increased blur radius for softer shadow effect
    shadowOffset: { width: 0, height: 4 }, // Shadow offset for consistency
    // transform: [{ translateY: 2 }], // Slight 3D effect to elevate the button
  },
  appliedButton: {
    
    borderColor: isDark?"white":"#FF0000",
    borderWidth: 1, // Increased border width for better visibility
  },
  createProfileButton: {
    backgroundColor: '#dc3545', // Red for "Create Profile"
  },
  buttonText: {
    color: isDark?"white":"#075cab",
    fontSize: 15, // Font size (optimized for readability)
    fontWeight: '400', // Bold text for emphasis
    textAlign: 'center',
    transition: 'color 0.3s ease', // Smooth transition for color change
  },  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: isDark ? '#2c2c2e' : 'white', 
    borderRadius: 20,
    padding: 30,
    width: '90%',
    elevation: 10,
    position: 'relative',
  },
  closeButtonContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 1,
  },
  companyName: {
    fontSize: 14,
    fontWeight: '500',
    color: isDark?"#ddd":"black",
    textAlign: 'center',
    marginBottom: 15,
  },
  
  
  linkText: {
    fontSize: 16,
    color: isDark?"#ddd":"#075cab",
  
    textAlign:'center',
    textDecorationLine: 'underline',
  },
  contactBlock: {
    marginBottom: 10,
  },
  label: {
    flex: 1, // Take up available space
    color: isDark?"white":"black",
    fontWeight: '500',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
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
  successText: {
    fontSize: 14,
    color: isDark?"#ddd":"black",
    textAlign: 'center',
    marginTop: 0,
  },
  closeIcon: {
    color: 'black',
  },
    cancelButton: {
      position: 'absolute',
      top: 2,
      right: 2,
      backgroundColor: 'transparent',
      padding: 5,
    },
  


});




export default AdminAllJobListDetails

