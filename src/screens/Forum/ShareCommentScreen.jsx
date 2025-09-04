


import React, { useEffect, useState, useCallback, useRef, useMemo, useContext } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  Modal,
  SafeAreaView,


  Share,


  Keyboard,
  Linking,
  ActivityIndicator,
  Animated,
  Pressable,
  Dimensions,
  Easing
} from 'react-native';

import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import default_image from '../../images/homepage/image.jpg';
import Ionicons from 'react-native-vector-icons/Ionicons';

import FastImage from 'react-native-fast-image';
import NetInfo from '@react-native-community/netinfo';


import { BackHandler } from 'react-native';

import api from '../../apiClient';
import { UserContext } from '../../UserContext';
import { useBottomSheet } from '../../components/Sheetprovider';
import { openCommentSheet } from '../../components/openCommentSheet';

import { useTheme } from '../ThemeContext';

import ImagePreviewModal from '../../components/ImagePreviewModal';

import ReactionsWrapper from './ForumReactionwrapper';
import { ForumBody, normalizeHtml } from './forumBody';
import { fetchMediaForPost } from './forumViewableItems';
import Video from 'react-native-video';

import { getColorForInitial, getInitials } from '../../assets/DefaultNames';
import { getTimeDisplay } from '../../components/Utils';

const ShareCommentScreen = ({ route }) => {
  const [post, setPost] = useState(null);

  const scrollViewRef = useRef(null);

  const opacity = useRef(new Animated.Value(1)).current;

  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaUrl1, setMediaUrl1] = useState('');
  const [isModalVisible, setModalVisible] = useState(false);
  const { highlightCommentId: routeHighlightId, forum_id ,reactor_id,user_type} = route.params || {};

 const [isFullScreen, setIsFullScreen] = useState(false);

  const [highlightCommentId, setHighlightCommentId] = useState(routeHighlightId || null);
  const {userId,userProfileData}=useContext(UserContext)

    const { openSheet } = useBottomSheet();
  const commentRefs = useRef({});


  const [isModalVisible1, setModalVisible1] = useState(false);

  const navigation = useNavigation();


  




const [currentImagePreview, setCurrentImagePreview] = useState({
  visible: false,
  imageUrl: null
});


  // Function to determine the image source based on network speed
  const determineImageSource = (connectionType) => {
    if (connectionType === 'wifi') {
      return mediaUrl; // Load original image
    } else if (connectionType === 'cellular') {
      return mediaUrl + '?quality=720p'; // Load 720p image
    } else {
      return mediaUrl + '?quality=360p'; // Load 360p image
    }
  };



  const [isVideoPlaying, setIsVideoPlaying] = useState(false);


  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
const [thumbnailUrl, setthumbnailUrl] = useState('');
  // Focus effect: start video when screen is focused
  useFocusEffect(
    useCallback(() => {
      if (isVideo) {
        setIsVideoPlaying(true);
      }
  
      return () => {
        setIsVideoPlaying(false);
     
      };
    }, [isVideo])
  );
  

  const handleVideoLoad = () => {
    setIsVideoLoaded(true);
    setIsVideoPlaying(true); // 🔥 start playing!
  };
  



  




const[loading,setLoading]=useState(false)
  // Fetch posts function
const fetchPosts = async () => {
  setLoading(true);
  try {
    const res = await api.post('/getForumPost', {
      command: 'getForumPost',
      user_id: userId,
      forum_id,
    });

    if (res.data.status === 'success') {
      const postData = res.data.response[0];

      // Fetch media-enhanced post
      const mediaEnhancedPost = await fetchMediaForPost(postData);

      setPost(mediaEnhancedPost);

      // Optional: if you need separate state values
      setMediaUrl(mediaEnhancedPost.videoUrl || mediaEnhancedPost.imageUrl || null);
      setthumbnailUrl(mediaEnhancedPost.thumbnailUrl || null);
      setMediaUrl1(mediaEnhancedPost.authorImageUrl || null);
    }
  } catch (error) {
    console.error('Error fetching post:', error);
  } finally {
    setLoading(false);
  }
};






useEffect(()=>{
  if (userId) {
    fetchPosts(); // Fetch posts when the screen comes into focus
  }
},[userId, forum_id])


  const [commentCount, setCommentCount] = useState(0); 

  const fetchCommentsCount = async (forum_id) => {
    try {
      const res = await api.post(
        '/getForumCommentsCount',
        { command: 'getForumCommentsCount', forum_id },
     
      );
  
      if (res.data.status === 'success') {
        const commentCount = res.data.count;
        // console.log(`Comment Count: ${commentCount}`);
        setCommentCount(commentCount); // Store the comment count in state
      } else {
        // console.error('Failed to fetch comment count');
      }
    } catch (error) {
      // console.error('Error fetching comment count:', error);
    }
  };
  
const [activeReactionPanelId, setActiveReactionPanelId] = useState(null);

// Example of polling every 10 seconds to update the comment count
useEffect(() => {
  const interval = setInterval(() => {
    if (forum_id) {
      fetchCommentsCount(forum_id);
    }
  }, 1000); // 10 seconds interval

  return () => clearInterval(interval); // Cleanup on component unmount
}, [forum_id]);




let lastShareTime = 0;
  const shareJob = async (forum_id) => {
            const now = Date.now();
  if (now - lastShareTime < 1000) return; // Prevent sharing within 1 second
  lastShareTime = now;
    try {
      const baseUrl = 'https://bmebharat.com/latest/comment/'; // Replace with your actual base URL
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
      // console.log('Error sharing the job:', error); // Check for errors
    }
  };

const { width: deviceWidth, height: deviceHeight } = Dimensions.get('window');
const maxAllowedHeight = Math.round(deviceHeight * 0.6);

let height;
if (post?.extraData?.aspectRatio) {
    const aspectRatioHeight = Math.round(deviceWidth / post?.extraData?.aspectRatio);
    height = aspectRatioHeight > maxAllowedHeight ? maxAllowedHeight : aspectRatioHeight;
} else {
    height = deviceWidth;
}

  const toggleFullText = (forumId) => {
    setExpandedPosts((prev) => ({
      ...prev,
      [forumId]: !prev[forumId], // Toggle only the selected post
    }));
  };


  
   const [expandedPosts, setExpandedPosts] = useState({});

  useEffect(() => {
    return () => {
      // Cleanup references if needed
      commentRefs.current = {};
    };
  }, []);

  const { theme } = useTheme(); // get current theme and toggle function

  const isDark = theme === 'dark';
  // console.log("isDark",isDark)
  const styles = useMemo(() => getStyles(isDark), [isDark]);


    const [fadingOut, setFadingOut] = useState(false);
   
const handleBack = () => {
  // Pause video if playing
  setIsVideoPlaying(false);

  // Reset navigation stack if needed
  navigation.reset({
    index: 0,
    routes: [{ name: 'Feed' }],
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



 



  const commentSectionRef = useRef(); // For scrolling/highlight control




useEffect(() => {
  if (routeHighlightId && post && userId && userProfileData) {
    openCommentSheet({
      forum_id: post.forum_id,
      user_id: post.user_id,
      currentUserId: userId,
      openSheet,
      commentSectionRef,
      highlightCommentId: routeHighlightId,
      navigation,
      authorName: post.author,
      gender: userProfileData,
    });
  }
}, [routeHighlightId, post, userId, userProfileData]);




      useEffect(() => {
        if (!loading && (!post || Object.keys(post).length === 0)) {
          const timer = setTimeout(() => {
            setShowPostNotFound(true);
          }, 1000); // 1 second delay
          return () => clearTimeout(timer);
        }
      }, [loading, post]);
      
    
      const [showPostNotFound, setShowPostNotFound] = useState(false);
  






const handleNavigate = (item) => {
  setIsVideoPlaying(false); // ⏸ Pause video before navigating

  if (item.user_type === "company") {
    navigation.navigate('CompanyDetailsPage', { userId: item.user_id });
  } else if (item.user_type === "users") {
    navigation.navigate('UserDetailsPage', { userId: item.user_id });
  }
};



  const handleRemove = () => {
    setModalVisible1(false)
    setIsVideoPlaying(false); // Pause main screen video
    navigation.navigate('UserForumDetails', { forum_id });
  };


  useEffect(() => {
    const handleBackPress = () => {
      if (isModalVisible) {
        setModalVisible(false); // Close the modal
        return true; // Prevent the default back action when modal is visible
      }
      return false; // Allow default back action when modal is not visible
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackPress);

    return () => {
      backHandler.remove(); // Cleanup listener
    };
  }, [isModalVisible]);





  
  
  const videoExtensions = ['.mp4', '.mov', '.quicktime', '.avi', '.flv', '.wmv', '.mkv', '.webm', '.mpeg'];

  const isVideo = post?.fileKey && videoExtensions.some(ext => post?.fileKey.endsWith(ext));
  return (
    <SafeAreaView style={styles.outerContainer}>
  <Pressable
    onPress={() => {
      if (activeReactionPanelId !== null) {
        setActiveReactionPanelId(null); // Close the open reaction panel
      }
    }}
    style={{ flex: 1 }}
  >
{


    loading?(
      <View style={{ flex:1,justifyContent:'center',alignContent:'center'}}>
        <ActivityIndicator    size="large" color={isDark?"#fff":"#075cab"} />
      </View>
    ) : post && Object.keys(post).length > 0 ? (
   <Animated.View style={[styles.outerContainer, { opacity: fadingOut ? 0 : 1 }]}>
       <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Icon name="arrow-left" size={24} color={isDark?"#fff":"#075cab"}  />
        </TouchableOpacity>

<View style={styles.dividerMain} />
        <ScrollView onScrollBeginDrag={()=>Keyboard.dismiss()}  style={{backgroundColor:'white'}} contentContainerStyle={styles.scrollViewContent} showsVerticalScrollIndicator={false} ref={scrollViewRef}  >

          <View style={styles.headerContainer}>

            <View style={styles.leftHeader}>






            <TouchableOpacity  onPress={() => handleNavigate(post)} >
    {mediaUrl1 ? (
    <FastImage
      source={{ uri: mediaUrl1 }}
      style={styles.profileIcon}
      resizeMode="cover"
      onError={() => setImageUrl(null)}
    />
  ) : (
   <View style={[
  styles.profileIcon, 
  styles.initialsContainer,
  { backgroundColor: getColorForInitial(getInitials(post.author)) }
]}>
  <Text style={styles.initialsText}> 
    {getInitials(post.author)}
  </Text>
</View>
  )}
</TouchableOpacity>
              <View style={styles.authorInfo}>
                <Text style={styles.author} onPress={() => handleNavigate(post)}>{post?.author || ''}</Text>
                <Text style={styles.authorCategory}>{post?.author_category || ''}</Text>
              </View>
            </View>

            <View style={styles.rightHeader}>
              <Text style={styles.timeText}>
                {getTimeDisplay(post?.posted_on)}
              </Text>
            </View>
          </View>

     <View style={{paddingHorizontal:10}}>


              <ForumBody
        html={normalizeHtml(post?.forum_body || '', '')}
        forumId={post?.forum_id}
        isExpanded={expandedPosts[post?.forum_id]}
        toggleFullText={toggleFullText}
        isDark={isDark}
      />
     </View>
      


       {mediaUrl ? (
                    <View  style={{backgroundColor:"white", paddingHorizontal:5}}>
                      {isVideo ? (
                       
                     

                          <Video
                            source={{ uri: mediaUrl }}

                            style={[
                       
                              { backgroundColor: isDark ? 'white' : 'white', 
              width: "100%",
          height:height },
                            ]}
                         resizeMode={isFullScreen ? "contain" : "cover"}
                            poster={thumbnailUrl}
                            posterResizeMode="cover"
                            onLoad={handleVideoLoad}
                            paused={!isVideoPlaying}
                            repeat
                         onFullscreenPlayerWillPresent={() => setIsFullScreen(true)}
            onFullscreenPlayerWillDismiss={() => setIsFullScreen(false)}
                            controls
                          
                          />

                         
                    
                      ) : (
                        <TouchableOpacity
                        
                                     onPress={() => setCurrentImagePreview({
        visible: true,
        imageUrl: mediaUrl
      })}
                          activeOpacity={0.8}
                        >
                          <FastImage
                            source={{ uri: mediaUrl }}
                            style={{width:'100%',height:height,borderRadius:10}}
                            resizeMode="cover"
                          />
                        </TouchableOpacity>
                      )}
                    </View>
                  ) : null}

<View style={styles.divider} />

<ReactionsWrapper
  forum_id={forum_id}
  userId={userId}
  api={api}
  isDark={isDark}
  reactor_id={reactor_id} 
    activeReactionPanelId={activeReactionPanelId}
    setActiveReactionPanelId={setActiveReactionPanelId}
/>





<View style={styles.divider1} />
<View style={styles.iconContainer}>

  {/* Comment Button */}
  <TouchableOpacity
    style={styles.commentButton}
    onPress={() =>
      openCommentSheet({
        forum_id: post.forum_id,
        user_id: post.user_id,
        currentUserId: userId,
        openSheet,
        commentSectionRef,
        navigation,
        authorName: post.author,
        gender: userProfileData,
        isDark:isDark
      })
    }
  >
    <Icon name="comment" size={18} color={isDark ? "#fff" : "#075cab"} />
    <Text style={styles.iconText}> Comments {commentCount || ''}</Text>
  </TouchableOpacity>

  {/* Share Button */}
  <TouchableOpacity onPress={() => shareJob(post.forum_id)} style={styles.dropdownItem}>
    <Icon name="share-variant" size={18} color={isDark ? "#fff" : "#075cab"} />
    <Text style={styles.iconText}> Share</Text>
  </TouchableOpacity>
</View>








    <ImagePreviewModal
      isVisible={currentImagePreview.visible}
      onClose={() => setCurrentImagePreview({ visible: false, imageUrl: null })}
      imageUrl={currentImagePreview.imageUrl}
    />


        
        </ScrollView>


 


<Modal visible={isModalVisible1} transparent={true} animationType='slide' onRequestClose={handleRemove}>
  <View style={styles.modalContainer1}>
    <FastImage
      source={mediaUrl ? { uri: mediaUrl } : default_image}
      style={styles.modalImage}
      resizeMode='contain'
    />
    <TouchableOpacity onPress={handleRemove} style={styles.closeButton1}>
      <Ionicons name="close" size={24} color="black" />
    </TouchableOpacity>
  </View>
</Modal>

      </Animated.View>
    ) : showPostNotFound ? (
    <View style={{ alignItems: 'center', flex: 1, justifyContent: 'center' }}>
      <Text style={{ fontSize: 18, color: 'black' }}>This post was removed by the author</Text>
    </View>
  ) : null
}
 </Pressable>
 </SafeAreaView>
  );
};

const getStyles = (isDark) => StyleSheet.create({


  outerContainer: {
    flex: 1,
    backgroundColor:isDark?'black':'white'
  },
     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},

  scrollViewContent: {
    // padding: 15,
    flexGrow: 1,
    paddingTop: 20,
       paddingBottom:"20%",
        backgroundColor:isDark?'black':'white'
  },
  readMore: {
    color: 'gray', // Blue color for "Read More"
    fontWeight: '300', // Make it bold if needed
    fontSize: 13,
  },

  headerContainer: {
    flexDirection: 'row', // Row layout for left and right sections
    justifyContent: 'space-between', // Space between left and right
    alignItems: 'flex-start', // Align vertically at the top
    // marginBottom: 15,
 paddingHorizontal:5
  },
  backButton: {
    alignSelf: 'flex-start',
    padding:10
    
  },
  leftHeader: {
    flexDirection: 'row', // Row layout for profile icon and text
    alignItems: 'flex-start', // Align items at the top
  },

  profileIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
 paddingHorizontal:5
  },
  authorInfo: {
    flexDirection: 'column', // Stack author name and category vertically
  },



  // Author styling
  author: {
    fontSize: 15,
    fontWeight: '500',
    alignSelf: 'flex-start',
marginLeft:10,
        color:isDark?'white':'black'
  },

reactionContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
},

reactionRow: {
flexDirection: 'row',
alignItems: 'center',
},
  fullscreenButton: {
  position: 'absolute',
  bottom: 10,
  right: 10,
  backgroundColor: 'rgba(0,0,0,0.6)',
  borderRadius: 20,
  padding: 8,
  zIndex: 10,
},
  

reactionItem: {
width: 32,
height: 32,
borderRadius: 16,
backgroundColor: '#eee',
justifyContent: 'center',
alignItems: 'center',
marginLeft: -8, // Negative margin for overlap
borderWidth: 1,
borderColor: '#fff', // Optional: adds a clean border
zIndex: 1, // Keep overlapping order
},


emoji: {
fontSize: 16,
},

totalCount: {
marginLeft: 8,
fontSize: 14,
color: isDark?"white":'#333',
},




  // Author Category Styling
  authorCategory: {
    fontSize: 13,
    fontWeight: '300',
    marginLeft:10,
    alignSelf: 'flex-start',
     color:isDark?'white':'black'
  },


  rightHeader: {
    alignItems: 'flex-end', // Align time to the right
  },




  divider1: {
    // height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
    // backgroundColor: '#ccc',          // Softer gray for a cleaner look
    marginVertical: 8,                // Optional: tweak spacing as needed
    // width: '100%',                    // Ensures it spans full width
  },



  divider: {
    height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
    backgroundColor: '#ccc',          // Softer gray for a cleaner look
    marginVertical: 8,                // Optional: tweak spacing as needed
    width: '100%',
    marginTop:10                    // Ensures it spans full width
  },
  mediaContainer: {
    width: '100%',
    marginVertical: 8,
    borderRadius: 8,
    overflow: 'hidden',
    // backgroundColor: isDark ? '#1e1e1e' : '#f5f5f5',
  },

  videoContainer: {
    width: '100%',
    aspectRatio: 16/9, // Standard video aspect ratio
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  videoPlayer: {
    width: '100%',
    height: '100%',
  },
  
  thumbnailOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    zIndex: 1,
  },

imageContainer: {
  width: '100%',
  justifyContent: 'center',
  alignItems: 'center',
  // backgroundColor: isDark ? '#2a2a2a' : '#f5f5f5',
},
  
image: {
  width: '100%',
  height: undefined,
  maxHeight: 550,
},


  iconContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
paddingHorizontal:10,
  marginTop:-15
  },

  commentButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  // Icon styling for buttons
  icon: {
    marginRight: 5,
    marginLeft: 3
  },

  iconText: {
    fontSize: 13,
   
         color:isDark?'white':'#075cab',
    textAlign: "left",
    fontWeight: '500',
  },

  dropdownText: {
    fontSize: 13,

    color:isDark?'white':'#075cab',
    fontWeight: '500',
  },

  textContainer: {
  
    // marginVertical:-30
  },

  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5
  },
  body: {
    fontSize: 15,
    color: 'black',
    paddingLeft: 0,
    paddingRight: 0,
    marginLeft: 0,
    marginRight: 0,
    fontWeight: '400',
    // alignItems: 'center',
    lineHeight: 23,
  },

videoContainer: {
  width: '100%',
  height: 250, // or '100%' based on screen space
  justifyContent: 'center',
  alignItems: 'center',
 
},

  button: {
    padding: 10,
    backgroundColor: 'gray',
    borderRadius: 5,
  },
  timeText: {
    marginLeft: 10,

    fontSize: 13,
   color: isDark ? '#999' : '#666',
    // marginBottom: 5,
    fontWeight: '300',
  },

       initialsContainer: {
    backgroundColor: '#cccccc', // or any color you prefer
    justifyContent: 'center',
    alignItems: 'center',
  
  },
  initialsText: {
    fontSize: 24, // adjust as needed
    fontWeight: 'bold',
    color: '#ffffff', // text color
  },

});



export default ShareCommentScreen

