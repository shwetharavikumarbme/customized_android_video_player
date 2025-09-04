

import { StyleSheet, Text, View, Button, TouchableOpacity, Linking, SafeAreaView, ActivityIndicator, ScrollView, Share } from 'react-native';
import React, { useState, useEffect, useCallback, useContext, useMemo } from 'react';
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import Video from 'react-native-video';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import maleImage from '../../images/homepage/dummy.png';
import femaleImage from '../../images/homepage/female.jpg';
import companyImage from '../../images/homepage/buliding.jpg';

import ParsedText from 'react-native-parsed-text';
import api from '../../apiClient';
import { UserContext } from '../../UserContext';
import { useTheme } from '../ThemeContext';
import PdfPreviewCard from '../../components/PdfPreviewCard';
import DocumentPreview from '../../components/DocumentPreview';
import fetchSignedUrls from '../../components/fetchSignedUrls';
import { getColorForInitial, getInitials } from '../../assets/DefaultNames';
import { getTimeDisplay } from '../../components/Utils';
const ServiceEnquirydetails = () => {
  const route = useRoute();
  const navigation = useNavigation();

 const { enquiry_id, user_id } = route.params || {};
  const [postData, setPostData] = useState([]);

  const [authorImageUrl, setAuthorImageUrl] = useState(null);


   const [expandedPosts, setExpandedPosts] = useState({});
  

   const {theme } = useTheme(); // get current theme and toggle function
      
        const isDark = theme === 'dark';

        const styles = useMemo(() => getStyles(isDark), [isDark]);

  useEffect(() => {
    fetchEnquiryDetails();
  }, []);

  const [enquiryFileUrl, setEnquiryFileUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const fetchEnquiryDetails = async () => {
    setLoading(true);
    try {
      const response = await api.post('/getEnquiryDetailsById', {
        command: 'getEnquiryDetailsById',
        enquiry_id,
        user_id,
      });
  
      const json = response.data.response;
      if (Array.isArray(json) && json.length > 0) {
        const item = json[0];
        setPostData(item);
  
        // 🔒 Fetch signed URL for enquiry file
        const enquiryFileUrlObj = await fetchSignedUrls([item], 'enquiry_id', 'enquiry_fileKey');
        if (enquiryFileUrlObj[item.enquiry_id]) {
          setEnquiryFileUrl(enquiryFileUrlObj[item.enquiry_id]);
        }
  
        // 🖼️ Fetch signed URL for user profile image
        const authorImageUrlObj = await fetchSignedUrls([item], 'enquiry_id', 'user_fileKey');
        if (authorImageUrlObj[item.enquiry_id]) {
          setAuthorImageUrl(authorImageUrlObj[item.enquiry_id]);
        }
  
      } else {
        console.error('No data found');
      }
    } catch (error) {
      console.error('Error fetching enquiry details:', error);
    } finally {
      setLoading(false);
    }
  };



    const toggleFullText = (forumId) => {
      setExpandedPosts((prev) => ({
        ...prev,
        [forumId]: !prev[forumId], // Toggle only the selected post
      }));
    };
  
    const getText1 = (text, forumId) => {
      if (expandedPosts[forumId] || text.length <= 200) {
        return text;
      }
      return text.slice(0, 200) + ' ...';
    };
  

  


  

    const handleUrlPress = (url) => {
      Linking.openURL(url)
        .catch((err) => {
          
        
        });
      };
  







      const handleNavigate = (item) => {
        if (item.user_type === "company") {
    
          // Navigate to CompanyDetailsPage for company users
          navigation.navigate('CompanyDetailsPage', { userId: item.user_id });
        } else if (item.user_type === "users") {
          // Navigate to UserDetailsPage for regular users
          navigation.navigate('UserDetailsPage', { userId: item.user_id });
        }
      };



  let authorImage = maleImage; // Default image
  if (postData?.author_gender === 'Female') {
    authorImage = femaleImage; // Female image
  } else if (postData?.user_type === 'company') {
    authorImage = companyImage; // Company image
  }


  const fileExtension = postData?.fileKey ? postData.fileKey.split('.').pop().toLowerCase() : '';
  const [showRemovedMessage, setShowRemovedMessage] = useState(false);

  useEffect(() => {
    if (!postData) {
      const timer = setTimeout(() => {
        setShowRemovedMessage(true);
      }, 2000);

      return () => clearTimeout(timer); // Cleanup on unmount
    }
  }, [postData]);



  return (
  <>
           {loading ? (
              <View style={{  color: 'black', flex:1, justifyContent:'center',
              alignContent:'center',backgroundColor:isDark?"black":"white",}}>
          <ActivityIndicator size="large" color={isDark?"white":"#075cab"}   />
          </View>
        ) : (

    
    <SafeAreaView style={styles.mainContainer}>
 <View style={{ flexDirection: 'row', justifyContent: 'space-between', 
backgroundColor:isDark?"black":"white",}}>
           <TouchableOpacity 
       style={styles.backButton}  
       onPress={() => {
       navigation.goBack()
       }} 
     >
        <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"} />
      </TouchableOpacity>
 

                </View>
      <View style={styles.divider} />
  
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        {/* Author section */}
        <View style={styles.authorContainer}>

        <TouchableOpacity  onPress={() => handleNavigate(postData)} >
        {authorImageUrl ? (
            <FastImage 
              source={{ uri: authorImageUrl }} 
              style={styles.authorImage} 
              resizeMode="cover"
            />
          ) : (
              <View style={[
  styles.authorImage, 
  styles.initialsContainer,
  { backgroundColor: getColorForInitial(getInitials(postData.first_name)) }
]}>
  <Text style={styles.initialsText}> 
    {getInitials(postData.first_name)}
  </Text>
</View>
          )}
          </TouchableOpacity>
          <View style={styles.authorInfo}>
            <View style={styles.authorNameRow}>
              <Text style={styles.authorName}  onPress={() => handleNavigate(postData)}>{postData?.first_name } {postData?.last_name || "" }</Text>
           
              <Text style={styles.timeText}>
              {getTimeDisplay(postData?.enquired_on)}
            </Text>
            </View>
            <Text style={styles.authorCategory}>{postData?.company_category}</Text>
          </View>
        </View>

        {/* Content section */}
        <Text style={styles.title}>{postData?.service_title}</Text>
      



 <TouchableOpacity onPress={() => toggleFullText(postData?.resource_id)} activeOpacity={1} style={styles.textContainer}>
        <Text style={styles.body}>
          <ParsedText
            style={{ color:isDark?'white':'black' }}
            parse={[
              {
                pattern: /(?:https?:\/\/[^\s/$.?#].[^\s]*|www\.[^\s]+)/g,
                style: { color: '#075cab', textDecorationLine: 'underline' },
                onPress: handleUrlPress,
                renderText: (matchingString) =>
                  matchingString.startsWith(' ') ? matchingString : ` ${matchingString}`,
              },
            ]}
          >
            {getText1((postData?.enquiry_description || '').trimStart().trimEnd(), postData?.resource_id)}
          </ParsedText>
          {postData?.enquiry_description?.length > 200 && !expandedPosts[postData?.resource_id] && (
            <Text style={styles.readMore}> Read More</Text>
          )}
        </Text>
      </TouchableOpacity>

{/* Document Display */}
{postData.enquiry_fileKey
  ? postData.enquiry_fileKey.toLowerCase().endsWith('.pdf') ? (
      <PdfPreviewCard
        resumeUrl={enquiryFileUrl}
        resumeKey={postData.enquiry_fileKey}
      />
    ) : (
      <DocumentPreview
        documentUrl={enquiryFileUrl}
        fileKey={postData.enquiry_fileKey}
        isDark={isDark}
      />
    )
  : null}




</View>
</ScrollView>
      

    </SafeAreaView>
   

        )}
        </>
  );
};

const getStyles = (isDark) => StyleSheet.create({
  mainContainer: { flex: 1, 
    backgroundColor:isDark?"black":"#fff", },
  backButton: { padding: 10,alignSelf:'flex-start' },
  container: { padding: 10,backgroundColor:isDark?"black":"white", },
  authorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    backgroundColor:isDark?"black":"white",
  
  },
  pdfButton: {
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 10,
  
  borderRadius: 5,
  marginTop: 10,
},

scrollContainer: {
  paddingBottom: "20%", // Prevent cut off at bottom
  backgroundColor:isDark?"black":"white",
},

pdfText: {
  marginLeft: 10,
  fontSize: 16,
  color: isDark?"white":"#075cab",
  fontWeight: 'bold',
},
dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  dropdownText: {
    fontSize: 16,
    color: '#075cab',
  },
  noDataContainer: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
  padding: 20,
},
noDataText: {
  fontSize: 18,
  color: '#555',
  textAlign: 'center',
},
loaderContainer: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
},

  icon: {
    marginRight: 10,
  },
divider: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},
  authorImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 5,
  },
  authorPlaceholder: {
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
      initialsContainer: {
    backgroundColor: '#cccccc', // or any color you prefer
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 50, // assuming your image is circular
  },
  initialsText: {
    fontSize: 20, // adjust as needed
    fontWeight: '500',
    color: '#ffffff', // text color
  },

  authorInfo: {
    flex: 1,
  },
  authorNameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  authorName: {
    fontSize: 15,
    color: isDark?"white":"black",
    fontWeight:'500',
  },
  authorCategory: {
    fontSize: 13,
 color: isDark?"white":"#999",
    fontWeight:'300',
  },
  timeText: {
    fontSize: 13,
    color: isDark?"white":"#999",
    marginTop: 2,
       fontWeight:'300',
  },
  title: { 
    fontSize: 15, 
    fontWeight: '500',
    marginBottom: 10,

    color: isDark?"white":"#333",
  },
  body: {
    fontSize: 15,
    color: isDark?"white":"black",
    marginTop: -5,
    marginBottom: 10,
  
    alignItems: 'center',
    lineHeight: 23,
  },

  readMore: {
    color: 'gray', // Blue color for "Read More"
    color: isDark?"white":"gray",
    fontWeight: '300', // Make it bold if needed
    fontSize: 13,
  },
  fileContainer: { 
    marginTop: 10,
    borderRadius: 8,
    overflow: 'hidden',
  },
  resourceImage: { 
    width: '100%', 
    height: 250,
  },
videoContainer: {
  width: '100%',
  height: 250, // or '100%' based on screen space
  justifyContent: 'center',
  alignItems: 'center',
  backgroundColor: '#fff', // white background
},
  video: {
  width: '100%',
  height: '100%',
},

  iconContainer: { 
    position: 'absolute', 
    top: '50%', 
    left: '50%', 
    transform: [{ translateX: -25 }, { translateY: -25 }],
  },
});






export default ServiceEnquirydetails

