




import { StyleSheet, Text, View, Button, TouchableOpacity, Linking, SafeAreaView, ActivityIndicator, ScrollView, Share, Dimensions, BackHandler, Animated, Easing } from 'react-native';
import React, { useState, useEffect, useCallback, useContext, useMemo, useRef } from 'react';
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import FastImage from 'react-native-fast-image';

import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
;
import maleImage from '../../images/homepage/dummy.png';
import femaleImage from '../../images/homepage/female.jpg';
import companyImage from '../../images/homepage/buliding.jpg';
import Video from 'react-native-video';
import ParsedText from 'react-native-parsed-text';
import api from '../../apiClient';
import { UserContext } from '../../UserContext';
import { useTheme } from '../ThemeContext';
import PdfPreviewCard from '../../components/PdfPreviewCard';
import DocumentPreview from '../../components/DocumentPreview';
import fetchSignedUrls from '../../components/fetchSignedUrls';

import { getColorForInitial, getInitials } from '../../assets/DefaultNames';
import ImagePreviewModal from '../../components/ImagePreviewModal';
import { ForumBody, normalizeHtml } from '../Forum/forumBody';
const ShareResourcesDetails = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { resourceID } = route.params || {};
  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);
  
  const [postData, setPostData] = useState(null);
  const [mediaUrl, setMediaUrl] = useState(null);
  const [authorImageUrl, setAuthorImageUrl] = useState(null);
  const [loadingMedia, setLoadingMedia] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [thumbnailUrl, setThumbnailUrl] = useState(null);  // Make sure it’s initialized

const opacity = useRef(new Animated.Value(1)).current;
   const [expandedPosts, setExpandedPosts] = useState({});
  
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
  
  const {userId}=useContext(UserContext)
  
  const [loading, setLoading] = useState(false);
  const [allLoading, setAllLoading] = useState(true);


  const fetchResourceDetails = async () => {
    setAllLoading(true);
    
    try {
      const res = await api.post(
        '/getResourcePost',
        { command: 'getResourcePost', user_id: userId, resource_id: resourceID },
       
      );
  
      const data = res.data;
 
      // If success and actual post exists
      if (data.status === 'success' && Array.isArray(data.response) && data.response.length > 0) {
        const post = data.response[0];

        setPostData(post);
        const promises = [];

        if (post?.fileKey) promises.push(fetchMediaUrl(post.fileKey, 'content'));
        if (post?.thumbnail_fileKey) promises.push(fetchMediaUrl(post.thumbnail_fileKey, 'thumbnail'));
        if (post?.author_fileKey) promises.push(fetchMediaUrl(post.author_fileKey, 'author'));
  
        await Promise.all(promises); 
      } else if (data?.errorMessage === 'No resource found for this resouce_id') {
        // Handles weird case: success but still has errorMessage
        setPostData(null);
    ;
      } else {
        setPostData(null);
       
      }
    } catch (error) {

  
      if (
        error.response?.data?.errorMessage === 'No resource found for this resouce_id'
      ) {
        setPostData(null);
   
      }
    } finally {
      setAllLoading(false);
    }
  };
  
      const handleBack = () => {
        // Pause video if playing
        setIsVideoPlaying(false);
      
        // Reset navigation stack if needed
        navigation.reset({
          index: 0,
          routes: [{ name: 'Home' }],
        });
      
        // Animate opacity
        Animated.timing(opacity, {
          toValue: 0,
          duration: 300,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }).start(() => {
          navigation.goBack();
        });
      };
      
      // Handle hardware back button
      const handleBackPress = () => {
        handleBack(); // Reuse the same logic
        return true; // Prevent default behavior
      };
      
      useEffect(() => {
        const backHandler = BackHandler.addEventListener(
          'hardwareBackPress', 
          handleBackPress
        );
      
        return () => backHandler.remove();
      }, []);
  useEffect(() => {
    if (resourceID && userId) {
      fetchResourceDetails();
    }
  }, [resourceID, userId]);

   
    const [isModalVisibleImage, setModalVisibleImage] = useState(false);
      const openImageModal = () => {
        if (mediaUrl) {
          setModalVisibleImage(true);
        }
      };


  


  const formatTimestamp = (timestamp) => {

 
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
    
    const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  
    // Focus effect: start video when screen is focused
    useFocusEffect(
      useCallback(() => {
        if (fileExtension) {
          setIsVideoPlaying(true);
        }
    
        return () => {
          setIsVideoPlaying(false);
       
        };
      }, [fileExtension])
    );
    
  
    const handleVideoLoad = () => {
      setIsVideoLoaded(true);
      setIsVideoPlaying(true); // 🔥 start playing!
    };
    
    const [isFullScreen, setIsFullScreen] = useState(false);
    const handleOptionClick = (option) => {
        if (option === 'Contact') {
          setModalVisible1(true);
        } else if (option === 'Share') {
          shareJob(postData?.resource_id);
        }
       
      };
    
let lastShareTime = 0;
      const shareJob = async (forum_id) => {
                const now = Date.now();
  if (now - lastShareTime < 1000) return; // Prevent sharing within 1 second
  lastShareTime = now;

        try {
          const baseUrl = 'https://bmebharat.com/Resource/'; // Replace with your actual base URL
          const jobUrl = `${baseUrl}${forum_id}`; // Assuming company.company_id is the unique identifier for the job
    
    
          const result = await Share.share({
            message: `Check out this article!\n${jobUrl}`, // Add job link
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


      const handleNavigate = (item) => {
        if (item.user_type === "company") {
    
          // Navigate to CompanyDetailsPage for company users
          navigation.navigate('CompanyDetailsPage', { userId: item.user_id });
        } else if (item.user_type === "users") {
          // Navigate to UserDetailsPage for regular users
          navigation.navigate('UserDetailsPage', { userId: item.user_id });
        }
      };
      const fetchMediaUrl = async (fileKey, type) => {
        try {
          setLoadingMedia(true);
      
          const dummyItem = [{ resource_id: 'temp', fileKey }];
          const urlsMap = await fetchSignedUrls(dummyItem, 'resource_id');
      
          const mediaData = urlsMap['temp'];
      
          if (mediaData && typeof mediaData === 'string') {
            if (type === 'author') {
              setAuthorImageUrl(mediaData);
            } else if (type === 'content') {
              setMediaUrl(mediaData);
            } else if (type === 'thumbnail') {
              setThumbnailUrl(mediaData);
            }
          }
        } catch (error) {
          // Optional: console.error('Failed to fetch media URL', error);
        } finally {
          setLoadingMedia(false);
        }
      };



  let authorImage = maleImage; // Default image
  if (postData?.author_gender === 'Female') {
    authorImage = femaleImage; // Female image
  } else if (postData?.user_type === 'company') {
    authorImage = companyImage; // Company image
  }
const { width: deviceWidth, height: deviceHeight } = Dimensions.get('window');
const maxAllowedHeight = Math.round(deviceHeight * 0.6);

let height;
if (postData?.extraData?.aspectRatio) {
    const aspectRatioHeight = Math.round(deviceWidth / postData?.extraData?.aspectRatio);
    height = aspectRatioHeight > maxAllowedHeight ? maxAllowedHeight : aspectRatioHeight;
} else {
    height = deviceWidth;
}

  const videoExtensions = ['mp4', 'mov', 'quicktime', 'avi', 'flv', 'wmv', 'mkv', 'webm', 'mpeg'];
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

  
    <SafeAreaView style={styles.mainContainer}>
 <View style={{ flexDirection: 'row', justifyContent: 'space-between', backgroundColor:isDark?"black":"white",
}}>
           <TouchableOpacity 
       style={styles.backButton}  
       onPress={handleBack} 
     >
        <Icon name="arrow-left" size={24} 
color={isDark?"white":"#075cab"} 
 />
      </TouchableOpacity>
 
  <TouchableOpacity onPress={() => handleOptionClick('Share')} style={styles.dropdownItem}>
                  <Icon name="share-variant" size={17} 
color={isDark?"white":"#075cab"} 
 style={styles.icon} />
                  <Text style={styles.dropdownText}>Share</Text>
                </TouchableOpacity>
                </View>
      <View style={styles.divider} />
      {allLoading ? (
  <View style={styles.loaderContainer}>
    <ActivityIndicator size="large" color={isDark?"white":"#075cab"}  />
  </View>
) : !postData ? (
        showRemovedMessage ? (
          <View style={styles.noDataContainer}>
            <Text style={{ fontSize: 18, color: 'black' }}>This post was removed by the author</Text>
          </View>
        ) : null
      ) : (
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
  { backgroundColor: getColorForInitial(getInitials(postData.author)) }
]}>
  <Text style={styles.initialsText}> 
    {getInitials(postData.author)}
  </Text>
</View>
          )}


     
</TouchableOpacity>
          <View style={styles.authorInfo}>
            <View style={styles.authorNameRow}>
              <Text style={styles.authorName}  onPress={() => handleNavigate(postData)}>{postData?.author}</Text>
           
              <Text style={styles.timeText}>
              {formatTimestamp(postData?.posted_on)}
            </Text>
            </View>
            <Text style={styles.authorCategory}>{postData?.author_category}</Text>
          </View>
        </View>

        {/* Content section */}
        <Text style={styles.title}>{postData?.title}</Text>
      


 

      <ForumBody
        html={normalizeHtml(postData?.resource_body || '', '')}
        forumId={postData?.resource_id}
        isExpanded={expandedPosts[postData?.resource_id]}
        toggleFullText={toggleFullText}
        isDark={isDark}
      />
        
       
 {loadingMedia ? (
  <ActivityIndicator size="large" color="#075cab" />
) : mediaUrl && fileExtension ? (
  <View style={styles.fileContainer}>
    {/* Images */}
  {['png', 'jpeg', 'jpg', 'webp'].includes(fileExtension) && (
      <TouchableOpacity onPress={openImageModal} activeOpacity={1}>
        <FastImage
          source={{ uri: mediaUrl }}
          style={[
      
            {
              width: "100%",
          height:height
            }
          ]}
          resizeMode="cover"
        />
      </TouchableOpacity>
    )}

   


  
{videoExtensions.includes(fileExtension) && (

<View style={{ width: "100%",
             height:height}}>
    <Video
      source={{ uri: mediaUrl }}
      style={[
      
        { 
          backgroundColor: "#fff",
        
            width: "100%",
             height:height
        }
      ]}
   resizeMode={isFullScreen ? "contain" : "cover"}
      onLoad={handleVideoLoad}
      paused={!isVideoPlaying}
      controls
      repeat
      onBack={() => null}
      poster={thumbnailUrl}
      posterResizeMode="cover"
      onFullscreenPlayerWillPresent={() => setIsFullScreen(true)}
            onFullscreenPlayerWillDismiss={() => setIsFullScreen(false)}
    />
 
</View>
)}


    {/* PDF and other document types */}
    {!['png', 'jpeg', 'jpg', 'webp', ...videoExtensions].includes(fileExtension) && (
      postData.fileKey.toLowerCase().endsWith('.pdf') ? (
        <PdfPreviewCard
          resumeUrl={mediaUrl}
          resumeKey={postData.fileKey}
        />
      ) : (
        <DocumentPreview
          documentUrl={mediaUrl}
          fileKey={postData.fileKey}
          isDark={isDark}
        />
      )
    )}
  </View>
) : null}

<ImagePreviewModal
  isVisible={isModalVisibleImage}
  onClose={() => setModalVisibleImage(false)}
  imageUrl={mediaUrl}
/>

</View>
</ScrollView>
      
    )}
    </SafeAreaView>
    </>
  );
};

const getStyles = (isDark) => StyleSheet.create({
  mainContainer: { flex: 1, 
    backgroundColor:isDark?"black":"#fff", },
  backButton: { padding: 10,alignSelf:'flex-start',backgroundColor:isDark?"black":"white",  },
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
    fontSize: 15,
    fontWeight:'500',
    color:isDark?"white":"#075cab"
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
    marginRight:5,
  },
divider: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',      
},
  authorImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 5,
  },
     initialsContainer: {
    backgroundColor: '#cccccc', // or any color you prefer
    justifyContent: 'center',
    alignItems: 'center',
  
  },
  initialsText: {
    fontSize: 20, // adjust as needed
    fontWeight: '500',
    color: '#ffffff', // text color
  },
  authorPlaceholder: {
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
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
    color: isDark?"white":"black",
    fontWeight:'300',
  },
  timeText: {

   color: isDark ? '#999' : '#666',
    marginTop: 2,
      fontSize: 13,
  fontWeight: '300',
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
    fontWeight: '400',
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








export default ShareResourcesDetails

