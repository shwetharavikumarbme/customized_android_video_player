

import React, { useState, useEffect, useCallback, useRef, useMemo, useContext } from "react";
import { View, Text, FlatList, Image, TouchableOpacity, TextInput,  StyleSheet, Keyboard, SafeAreaView, ActivityIndicator, RefreshControl, Share, useWindowDimensions, Dimensions, DeviceEventEmitter } from "react-native";

import { useScrollToTop } from '@react-navigation/native';

import { useIsFocused } from "@react-navigation/native";
import { scale } from 'react-native-size-matters';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';


import FastImage from "react-native-fast-image";
import Video from 'react-native-video';
import NetInfo from '@react-native-community/netinfo';

const videoExtensions = ['.mp4', '.mov', '.quicktime', '.avi', '.flv', '.wmv', '.mkv', '.webm', '.mpeg'];
;
import api from "../../apiClient";


import { useTheme } from "../ThemeContext";

import fetchSignedUrls from "../../components/fetchSignedUrls";


import { ForumBody, normalizeHtml } from "../Forum/forumBody";
import { useFileOpener } from "../../components/fileViewer";
import { getColorForInitial, getInitials } from "../../assets/DefaultNames";

import ImagePreviewModal from "../../components/ImagePreviewModal";
import { getTimeDisplay,highlightText } from "../../components/Utils";



const AllResourcesList = ({ navigation, route }) => {


  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);
  
  const videoRefs = useRef({});


  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeVideo, setActiveVideo] = useState(null);
  const [showControls, setShowControls] = useState(false);
  const isFocused = useIsFocused();
  
  const [searchCount, setSearchCount] = useState(false);

  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [hasMorePosts, setHasMorePosts] = useState(true);

const [posts,setPosts]=useState([])

  
  const [isModalVisible, setModalVisible] = useState(false);
  const [mediaUrl, setMediaUrl] = useState(null);
  const [mediaType, setMediaType] = useState(null);
  


  const scrollViewRef = useRef(null); // For preloading next batch



    const { openFile } = useFileOpener();
    const [loading1, setLoading1] = useState(false);

    const handleOpenResume = async (fileKey) => {
        if (!fileKey) return;
        setLoading1(true);
        try {
            await openFile(fileKey);
        } finally {
            setLoading1(false);
        }
    };


  useScrollToTop(scrollViewRef);

  useScrollToTop(
    useRef({
      scrollToTop: () => {

        handleRefresh();
      },
    })
  );
    const [expandedTexts, setExpandedTexts] = useState({});



  const [connectionType, setConnectionType] = useState(null);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected);
      setConnectionType(state.details?.cellularGeneration || state.type); // 2g, 3g, 4g, wifi
    });

    return () => unsubscribe();
  }, []);




    const toggleFullText = (id) => {
        setExpandedTexts(prev => ({
            ...prev,
            [id]: !prev[id],
        }));
    };

    const [isConnected, setIsConnected] = useState(true);
    const [initialLoadDone, setInitialLoadDone] = useState(false); // Add this state
  
 const fetchPosts = async (lastKey = null) => {
  if (loading || isRefreshing) return;
  lastKey ? null : setLoading(true);

  const limit = 4; // Fixed limit of 4 for all connections

  try {
    const requestData = {
      command: "getAllResourcePosts",
      limit: limit,
      ...(lastKey && { lastEvaluatedKey: lastKey }),
    };

    const response = await api.post('/getAllResourcePosts', requestData);
    const newPosts = response?.data?.response || [];

    const sortedNewPosts = newPosts.sort((a, b) => b.posted_on - a.posted_on);
    const postsWithMedia = await Promise.all(sortedNewPosts.map(fetchMediaForPost));

    if (lastKey) {
      // Append to existing posts in store
      setPosts([...posts, ...postsWithMedia])
    } else {
      // First load or refresh: replace posts
      setPosts(postsWithMedia)
    }

    setHasMorePosts(!!response.data.lastEvaluatedKey);
    setLastEvaluatedKey(response.data.lastEvaluatedKey || null);
  } catch (error) {

  } finally {
    setLoading(false);
    setIsRefreshing(false);
  }
};



  const documentExtensions = [
    ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".txt",".plain",
    "vnd.openxmlformats-officedocument.wordprocessingml.document",
    "vnd.openxmlformats-officedocument.presentationml.presentation",
    "vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "vnd.ms-excel",
    "msword"
  ];



  
const fetchMediaForPost = async (post) => {
  const mediaData = { resource_id: post.resource_id };

  const fileKeysToFetch = [];
  const fileKeyMap = {};

  if (post.fileKey) {
    fileKeysToFetch.push({ id: 'main', fileKey: post.fileKey });
    fileKeyMap['main'] = 'fileKey';
  }

  if (post.thumbnail_fileKey) {
    fileKeysToFetch.push({ id: 'thumbnail', fileKey: post.thumbnail_fileKey });
    fileKeyMap['thumbnail'] = 'thumbnail_fileKey';
  }

  if (post.author_fileKey) {
    fileKeysToFetch.push({ id: 'author', fileKey: post.author_fileKey });
    fileKeyMap['author'] = 'author_fileKey';
  }

  const signedUrls = await fetchSignedUrls(fileKeysToFetch, 'id');

  const mainUrl = signedUrls['main'];
  const thumbnailUrl = signedUrls['thumbnail'];
  const authorImageUrl = signedUrls['author'];

  if (mainUrl) {
    mediaData.fileUrl = mainUrl;
    const fileKey = post.fileKey.toLowerCase();

    // Use existing extraData if available
    if (post.extraData?.aspectRatio) {
      mediaData.aspectRatio = post.extraData.aspectRatio;
    }

    if (videoExtensions.some(ext => fileKey.endsWith(ext))) {
      mediaData.videoUrl = mainUrl;

      if (thumbnailUrl) {
        mediaData.thumbnailUrl = thumbnailUrl;
        // Only calculate aspect ratio if not already in extraData
        if (!mediaData.aspectRatio) {
          await new Promise((resolve) => {
            Image.getSize(thumbnailUrl, (width, height) => {
              mediaData.aspectRatio = width / height;
              resolve();
            }, resolve);
          });
        }
      } else {
        mediaData.thumbnailUrl = null;
        mediaData.aspectRatio = mediaData.aspectRatio || 1; // Fallback to 1 if no aspect ratio
      }

    } else if (documentExtensions.some(ext => fileKey.endsWith(ext))) {
      mediaData.documentUrl = mainUrl;
    } else {
      // Image
      mediaData.imageUrl = mainUrl;
      // Only calculate aspect ratio if not already in extraData
      if (!mediaData.aspectRatio) {
        await new Promise((resolve) => {
          Image.getSize(mainUrl, (width, height) => {
            mediaData.aspectRatio = width / height;
            resolve();
          }, resolve);
        });
      }
    }
  }

  mediaData.authorImageUrl = authorImageUrl || null;

  return { ...post, ...mediaData };
};



  const [previewVisible, setPreviewVisible] = useState(false);
  const [currentImage, setCurrentImage] = useState(null);

  const openImagePreview = (imageUrl) => {
    setCurrentImage(imageUrl);
    setPreviewVisible(true);
  };

  const closeImagePreview = () => {
    setPreviewVisible(false);
    setCurrentImage(null);
  };



  useEffect(()=>{
     fetchPosts();
  },[ isConnected])
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (!isFocused || viewableItems.length === 0) {
      return;
    }
  
    const visibleVideos = viewableItems
      .filter((item) => item.item.videoUrl && item.item.resource_id)
      .sort((a, b) => a.index - b.index);
  
    if (visibleVideos.length > 0) {
      const firstVisibleVideo = visibleVideos[0];
  
      // If currently playing video is no longer visible, stop it
      if (activeVideo && !viewableItems.some((item) => item.item.resource_id === activeVideo)) {
        setActiveVideo(null);
        setShowControls(null); // Close controls only when video stops
      }
  
      // Start the first visible video if none is playing
      if (!activeVideo || firstVisibleVideo.item.resource_id !== activeVideo) {
        setActiveVideo(firstVisibleVideo.item.resource_id);
      }
    } else {
      // If no videos are visible, stop playback but do NOT close controls
      setActiveVideo(null);
    }
  }).current;
  




  useEffect(() => {
    if (!isFocused) {
      setActiveVideo(null);
    }
  }, [isFocused]);

  const bottomSheetRef = useRef(null);


  const [authorImageUrls, setAuthorImageUrls] = useState({});
  const [expandedPosts, setExpandedPosts] = useState({});







  const handleNavigate = (item) => {
    if (bottomSheetRef.current) {
      bottomSheetRef.current.close(); // Close the RBSheet before navigating
    }

    if (item.user_type === "company") {
      navigation.navigate('CompanyDetailsPage', { userId: item.user_id });
    } else if (item.user_type === "users") {
      navigation.navigate('UserDetailsPage', { userId: item.user_id });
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






  
 



const extensionMap = {
    'vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
    'vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
    'vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
    'application/pdf': 'pdf',
    'vnd.ms-excel': 'xls',
    'application/msword': 'doc',
    'application/vnd.ms-excel': 'xls',
    'application/vnd.ms-powerpoint': 'ppt',
    'text/plain': 'txt',
    'image/webp': 'webp',
    'sheet': 'xlsx',
    'presentation': 'pptx',
    'msword': 'doc',
    'document': 'docx',
    'ms-excel': 'xls',
    'ms-powerpoint': 'ppt',
    'plain':'txt',
};

const fileIcons = {
    pdf: 'file-pdf-box',
    doc: 'file-word-box',
    docx: 'file-word-box',
    xls: 'file-excel-box',
    xlsx: 'file-excel-box',
    ppt: 'file-powerpoint-box',
    pptx: 'file-powerpoint-box',
    txt: 'file-document-outline',
    jpeg: 'file-image',
    jpg: 'file-image',
    png: 'file-image',
    webp: 'file-image',
};


const [isFullScreen, setIsFullScreen] = useState(false);
const { width: deviceWidth, height: deviceHeight } = Dimensions.get('window');

useEffect(() => {
  // Existing new post listener
  const newPostSubscription = DeviceEventEmitter.addListener('newPostAdded', (newPost) => {
    // Only reset if the new post is being added at the top and we're currently playing a video
    if (activeVideo) {
      setActiveVideo(null);
    }
    setPosts(prevPosts => [newPost, ...prevPosts]);
  });

  // Existing delete post listener
  const deletePostSubscription = DeviceEventEmitter.addListener('postDeleted', (deletedPostId) => {
    // Only reset if the deleted post was the one playing
    if (activeVideo === deletedPostId) {
      setActiveVideo(null);
    }
    setPosts(prevPosts => prevPosts.filter(post => post.resource_id !== deletedPostId));
  });

  // NEW: Add update post listener
  const updatePostSubscription = DeviceEventEmitter.addListener('postUpdated', (updatedPost) => {
    setPosts(prevPosts => {
      const updatedPosts = prevPosts.map(post => 
        post.resource_id === updatedPost.resource_id ? updatedPost : post
      );
      
      // If the updated post is the currently playing video, check if it still has a video
      if (activeVideo === updatedPost.resource_id && !updatedPost.videoUrl) {
        setActiveVideo(null); // Pause if video was removed
      }
      
      return updatedPosts;
    });
  });

  return () => {
    newPostSubscription.remove();
    deletePostSubscription.remove();
    updatePostSubscription.remove(); // Clean up the new listener
  };
}, [activeVideo]); // activeVideo is already in dependencies
const renderItem = useCallback(({ item }) => {
 const maxAllowedHeight = Math.round(deviceHeight * 0.6);


  // Calculate height based on aspect ratio (or fallback)
  let height;
  if (item.extraData?.aspectRatio) {
    const aspectRatioHeight = Math.round(deviceWidth / item.extraData?.aspectRatio);
    height = aspectRatioHeight > maxAllowedHeight ? maxAllowedHeight : aspectRatioHeight;
  } else {
    height = 0;
  }

  const urlWithoutQuery = item.fileKey?.split('?')[0];
  let fileExtension = urlWithoutQuery?.split('.').pop()?.toLowerCase();

  const getFileIcon = (fileKey) => {
    if (!fileKey) return 'file-document';
    const parts = fileKey.split('.');
    let extension = parts.length > 1 ? parts.pop().toLowerCase() : '';
    extension = extensionMap[extension] || extension;
    const icon = fileIcons[extension] || 'file-document';
    return icon;
  };

  const isValidFileKey = (fileKey = '') => {
    if (!fileKey) return false;
    
    // Explicitly exclude WebP files
    if (fileKey.toLowerCase().endsWith('.webp') || fileKey.toLowerCase().includes('.webp?')) {
      return false;
    }
    if (fileKey.toLowerCase().endsWith('.plain') || fileKey.toLowerCase().includes('.plain?')) {
      return true;
    }

    const validExtensions = new Set(Object.values(extensionMap));
    return [...validExtensions].some(ext => fileKey.toLowerCase().endsWith(`.${ext}`));
  };

  if (extensionMap[fileExtension]) {
    fileExtension = extensionMap[fileExtension];
  }


  return (
    <View style={styles.comments}>
      {/* Author Information */}
      <View style={styles.dpContainer}>
        <TouchableOpacity style={styles.dpContainer1} onPress={() => handleNavigate(item)}>
          {item.author_fileKey ? (
            <FastImage
              source={{ uri: authorImageUrls[item.resource_id] || item.authorImageUrl }}
              style={styles.image1}
              resizeMode={FastImage.resizeMode.cover}
            />
          ) : (
            <View style={[
              styles.image1, 
              styles.initialsContainer, 
              { backgroundColor: getColorForInitial(getInitials(item?.author)) }
            ]}>
              <Text style={styles.initialsText}>
                {getInitials(item?.author)}
              </Text>
            </View>
          )}
        </TouchableOpacity>
        <View style={styles.textContainer}>
          <View style={styles.title3}>
            <TouchableOpacity onPress={() => handleNavigate(item)}>
              <Text style={{ flex: 1, alignSelf: 'flex-start', color: isDark?"white":"black", fontSize: 15, fontWeight: '500' }}>
                {highlightText((item.author || '').trimStart().trimEnd(), searchQuery)}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <View>
              <Text style={styles.title}>{item.author_category || ''}</Text>
            </View>
            <View>
              <Text style={[styles.titletime]}>{getTimeDisplay(item.posted_on)}</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.title2}>
        <Text style={[styles.heading]}>
          {highlightText((item.title || '').trimStart().trimEnd(), searchQuery)}
        </Text>
      </View>
      
     <View style={{ paddingHorizontal: 10, marginBottom: 10 }}>
        <ForumBody
          html={normalizeHtml(item.resource_body, searchQuery)}
          forumId={item.resource_id}
          isExpanded={expandedTexts[item.resource_id]}
          toggleFullText={toggleFullText}
          isDark={isDark}
        />
      </View>

      {item?.fileKey && isValidFileKey(item.fileKey) && (
        <TouchableOpacity
          style={[styles.centeredFileContainer]}
          onPress={() => handleOpenResume(item.fileKey)}
        >
          <Icon name={getFileIcon(item.fileKey)} size={50} color="#075cab" />
          {loading1 ? (
            <ActivityIndicator size="small" color="#075cab" style={styles.viewResumeText} />
          ) : (
            <Text style={styles.viewResumeText}>View / Download</Text>
          )}
        </TouchableOpacity>
      )}

      {/* Video Display */}
      {item.videoUrl && (
 
          <Video
            ref={(ref) => { 
              if (ref) videoRefs.current[item.resource_id] = ref; 
            }}
            source={{ uri: item.videoUrl }}
            style={{ 
              width: '100%',
              backgroundColor: isDark ? "black" : "transparent",
              height: height,
       
            }}
          paused={!isFocused || activeVideo !== item.resource_id}
            resizeMode={isFullScreen ? "contain" : "cover"}
            poster={item.thumbnailUrl}
            posterResizeMode="cover"
            repeat={true}
            controls={true}
            onFullscreenPlayerWillPresent={() => setIsFullScreen(true)}
            onFullscreenPlayerWillDismiss={() => setIsFullScreen(false)}
            onError={(error) => console.error('Video error:', error)}
              playInBackground={false}
  playWhenInactive={false}
  ignoreSilentSwitch="obey"
          />
     
      )}

      {/* Image Display */}
      {item.imageUrl && !item.videoUrl && (
        <TouchableOpacity onPress={() => openImagePreview(item.imageUrl)} 
        
          activeOpacity={1}
        >
            <FastImage source={{ uri: item.imageUrl }} style={[
      
            {
              width: "100%",
          height:height,
           
            }
          ]}
          resizeMode="cover"/>
        </TouchableOpacity>
      )}

      {/* Action Buttons */}
      <View style={styles.iconContainer}>
        <TouchableOpacity style={styles.iconButton} onPress={() => shareJob(item.resource_id)}>
          <Icon name="share" size={22} color={isDark?"white":"#075cab"} />
          <Text style={styles.iconTextUnderlined}>Share</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}, [activeVideo, expandedPosts, isModalVisible, isDark, searchQuery,isFullScreen]);


  const searchInputRef = useRef(null);
  const isRefreshingRef = useRef(false);
  const [isRefreshing, setIsRefreshing] = useState(false);


  const [searchResults, setSearchResults] = useState(false);


  const handleRefresh = useCallback(async () => {
    if (isRefreshing || isRefreshingRef.current) {
   
      return;
    }


    isRefreshingRef.current = true;
    setIsRefreshing(true);

    // Reset state
    setSearchQuery('');
    if (searchInputRef.current) {
      searchInputRef.current.blur(); // Remove focus
    }


    setSuggestions([])
    setPosts([]);
    setHasMorePosts(true);
    setExpandedPosts({})
    setLastEvaluatedKey(null);

    try {
      // Update last focused time to prevent duplicate alerts


      await fetchPosts(null);
    } catch (error) {

    }

    setIsRefreshing(false);
  

    // Stall for 15 seconds before allowing another refresh
    setTimeout(() => {
      isRefreshingRef.current = false;
      
    }, 1000);
  }, [fetchPosts]);

  const timeoutId = useRef(null);
  const [suggestions, setSuggestions] = useState([]);










 
         
  const handleSearch = async (text) => {
    setSearchQuery(text);


    if (timeoutId.current) {
      clearTimeout(timeoutId.current);
    }

    timeoutId.current = setTimeout(async () => {
      const trimmedText = text.trim(); // Removed .toLowerCase()

      if (trimmedText === '') {
        setSearchResults([]);
        setSearchCount(0);
        setLoading(false);
        return;
      }

      try {
        const requestData = {
          command: 'searchResources',
          searchQuery: trimmedText, // Sending exact input
        };

        const res = await api.post(
          '/searchResources',
          requestData
        );
     
        const forumPosts = res.data.response || [];
        const count = res.data.count || forumPosts.length;
setSuggestions([])
const postsWithMedia = await Promise.all(
  forumPosts.map((post) => fetchMediaForPost(post))
);

        setSearchResults(postsWithMedia);
        setSearchCount(count);
      } catch (error) {
       
      } 
    }, 500);
  };



  return (

      <SafeAreaView style={{ flex: 1,   backgroundColor:isDark?"black":"whitesmoke",}}>
        <View style={styles.searchContainer}>
       
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"}  />
          </TouchableOpacity>


            <View style={styles.searchContainer1}>
                      <View style={styles.inputContainer}>
          
                   
                                    <TouchableOpacity onPress={() => searchInputRef.current?.focus()} activeOpacity={1}  >
                                              <Icon name="magnify" size={20} color="gray" style={styles.icon} />
                                            </TouchableOpacity>
                                            <TextInput
                                              style={styles.searchInput}
                                              placeholder='Search'
                                              ref={searchInputRef}
                                              placeholderTextColor="gray"
                                              value={searchQuery}
                                              onChangeText={handleSearch}
                                            />
                              
                      </View>
          
                
                    </View>
          <TouchableOpacity style={styles.circle}
            onPress={() => navigation.navigate("ResourcesPost")} activeOpacity={0.8}>
            <Icon name="plus-circle-outline" size={18} color={isDark?"white":"#075cab"}  style={styles.postIcon} />
            <Text style={styles.postText}>Contribute</Text>
          </TouchableOpacity>


        </View>
<View style={styles.dividerMain} />

        {!loading && !isRefreshing ? (
          <FlatList
            data={searchQuery.trim() !== '' ? searchResults : posts} // Use searchResults if searching, else posts
            renderItem={renderItem}

            showsVerticalScrollIndicator={false}
            onScrollBeginDrag={() => {Keyboard.dismiss()
              setSuggestions([])
            setShowControls(null)}}
            keyExtractor={(item, index) => `${item.resource_id}-${index}`} // Ensure unique key
            onViewableItemsChanged={onViewableItemsChanged}

            ListHeaderComponent={
              searchQuery.trim() !== '' && (
                <View style={styles.headerContainer}>
                  <Text style={styles.companyCount}>{searchCount} Posts found</Text>
                </View>
              )
            }

            viewabilityConfig={{ itemVisiblePercentThreshold: 50 }} // Play video if at least 50% visible
            refreshControl={
              <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} colors={[isDark?'black':'#075cab']} />
            }
            onEndReached={() => hasMorePosts && fetchPosts(lastEvaluatedKey)}

            onEndReachedThreshold={0.5} // Prevent excessive reloading
            initialNumToRender={10} // Avoid initial reset issues
          />

        ) : (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color={isDark?"white":"#075cab"} />
          </View>
        )}


    <ImagePreviewModal
        isVisible={previewVisible}
        onClose={closeImagePreview}
        imageUrl={currentImage}
        isDark={true} // or based on your theme
     
      />

      </SafeAreaView>
  
  );
};


const getStyles = (isDark) => StyleSheet.create({

  playButton: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -30 }, { translateY: -30 }],
    zIndex: 1,
  },
  muteButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    transform: [{ translateX: -30 }, { translateY: -30 }],
    zIndex: 1,
  },
  activeToggleButton: {
    borderBottomWidth: 1,


  },
  toggleButtonText: {
    fontWeight: '500',
    fontSize: 15,
    color: 'black',
    textAlign: 'center',
  },
  activeToggleButtonText: {
    color: '#075cab',
  },
  divider: {
  borderBottomWidth: 0.5,
  borderBottomColor: "#ccc",
  marginVertical: 5,
},

  footerLoaderContainer: { // Renamed Footer Loader
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 10,
  },

  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 60,
    height: 60,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    margin: 20,
  },


  scrollView: {
    flex: 1,
    backgroundColor: "#f9f9f9", // Light background for better readability
    // paddingHorizontal: 10,
  },

  sectionHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    marginVertical: 10,
    marginLeft: 15,
    color: '#075cab'
  },
  highlightedPost: {
    borderWidth: 0.2,
    borderColor: '#075cab',
    padding: 10,
    marginBottom: 10,
    borderRadius: 5,
    backgroundColor: 'white',
  },

  viewResumeText:{
    color: isDark?"white":"#075cab",
    fontWeight:'500',
    fontSize:15
  },
  newJobAlert: {
    position: 'absolute',
    top: 50,
    alignSelf: 'center',
    backgroundColor: '#0088cc',
    //  paddingHorizontal: 30,
    borderRadius: 20,
    zIndex: 10,
  },
  newJobText: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,

  },

  buttonHovered: {
    opacity: 0.7,  // Effect when hovered
  },
  tooltip: {
    backgroundColor: 'whitesmoke',
    padding: 10,
    borderRadius: 5,
    position: 'absolute',
    bottom: 40,
    right: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tooltipText: {
    color: 'black',
    fontSize: 15,
    fontWeight: "500"
  },

  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',


  },

  comments: {
    // paddingHorizontal: windowWidth > 600 ? 20 : 15,
    borderBottomWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    // marginHorizontal: windowWidth > 600 ? 20 : 10,
    paddingVertical: 10, // Ensures better space at the bottom
        paddingHorizontal: 5,
    backgroundColor:isDark?"black":"#fff",
    minHeight: 120,
    marginBottom: 15,
  },
  postspace: {
    paddingHorizontal: 10,
  },
  readMoreText: {
    fontSize: 15,
    color: '#075cab',
    marginBottom: 5,
    fontWeight: '400',
    textAlign: 'justify',
    alignItems: 'center',
  },




  mediaContainer: {
    flex: 1,
    width: '100%',
    // backgroundColor: '#075cab',
    overflow: 'hidden',

  }, suggestionsContainer: {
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
  companyCount: {
    fontSize: 13,
    fontWeight: "400",
    marginLeft: 10,
    color: isDark?"white":"gray",
  },

  image: {
    resizeMode: 'contain', // Ensure the image fits without distortion
    backgroundColor: '#000',
  },


  videoContainer: {
    flex: 1,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoContainer1: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },




  video: {
    width: '100%',
    height: '100%',
    flex: 1,


  },
  media: {
    width: '100%',
    height: undefined,
  },
  playPauseButton: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -30 }, { translateY: -30 }], // Centers the button
    zIndex: 2, // Ensure the button is above the video
  },
  volumeControl: {
    position: 'absolute',
    bottom: 10, // Position the icon towards the bottom of the video container
    right: 10, // Position the icon to the right side
    padding: 5, // Add some padding around the icon
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent background for better visibility
    borderRadius: 25, // Rounded corners for the icon container
    justifyContent: 'center', // Center the icon inside the container
    alignItems: 'center', // Center the icon horizontally
    zIndex: 10, // Ensure it's above the video content
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },






  image1: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    borderRadius: 100,
  },

  profileInitialsContainer: {
  justifyContent: 'center',
  alignItems: 'center',
},
profileInitialsText: {
  color: 'white',
  fontWeight: 'bold',
  fontSize: 20, // adjust as needed
},


  title: {
    fontSize: 13,
   color: isDark ? '#999' : '#666',
    // marginBottom: 5,
    fontWeight: '300',
    textAlign: 'justify',
    alignItems: 'center',


  },

  titletime:{
    // marginBottom: 5,
    fontWeight: '300',
     fontSize: 13,
    textAlign: 'justify',
    alignItems: 'center',
      color: isDark ? '#999' : '#666',
  },


  title3: {
    fontSize: 15,
    color: isDark?"white":"black",
    // marginBottom: 5,
    fontWeight: '500',
    flexDirection: 'row',  // Use row to align items horizontally
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',


  },
  date1: {
    fontSize: 13,
    color: isDark?"white":"black",
    // marginBottom: 5,
    fontWeight: '300',


  },
  title1: {
    fontSize: 14,
    color: isDark?"white":"black",
    marginTop: 5,
    paddingHorizontal: scale(15),
    marginBottom: 10,
    fontWeight: '400',
  
    alignItems: 'center',
    lineHeight: 23,


  },
  title2: {
    // marginVertical: 10,
  paddingHorizontal: 10,
   marginBottom: 10 ,
  
    borderRadius: 8,
   
  
   
  },
  heading: {
    fontSize: 15,
    fontWeight: '500',
    color: isDark?"white":"black",
  //  marginLeft:10
  },

  readMore: {
    color: 'gray', // Blue color for "Read More"
    color: isDark?"white":"gray",
    fontWeight: '300', // Make it bold if needed
    fontSize: 13,
  },
  label: {
    fontWeight: '500',
    color: isDark?"white":"black",
  },
  underlinedText: {
    textDecorationLine: 'underline',
    color: isDark?"white":"black",
  },
  date: {
    fontSize: 10,
    color: isDark?"white":"black",
    marginBottom: 5,
    fontWeight: '200',
    // textAlign: 'left',
    alignSelf: 'flex-end',


  },


  dpContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    // marginBottom: 10,
paddingVertical:10,
paddingHorizontal:10

  },
  dpContainer1: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
    alignSelf: 'flex-start',
  },
  initialsContainer: {
  width: 40,         // Adjust to match your design
  height: 40,        // Should match width for a perfect circle
  borderRadius: 20,   // Half of width/height
  justifyContent: 'center',
  alignItems: 'center',
  overflow: 'hidden', // Ensures the background stays circular
},
initialsText: {
  color: 'white',
  fontWeight: '500',
  fontSize: 20,       // Adjust based on container size
},
  textContainer: {
    flex: 1,
    justifyContent: 'space-between',
    // marginHorizontal: 3
    // margin: 9,
    // marginLeft: -2
  },
  iconContainer: {
    flex: 1,
    // marginHorizontal:5,
    paddingHorizontal: scale(15),
    // marginTop: 5,
    flexDirection: 'row',
    marginTop: 20,
    justifyContent: 'flex-end',
    alignItems: 'center',
    // paddingHorizontal: 15,
    // borderTopWidth: 1,
    // borderColor: '#ccc',
    // paddingTop: 10,


  },

  centeredFileContainer:{
    alignItems: 'center',
     
  },
  iconButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // marginRight: 55,
  },
  iconText: {
    fontSize: 12,
     color: isDark?"white":"#075cab",
  },



  createPostButton: {
    position: 'absolute',
    bottom: 40,
    right: 10,
    width: 35,
    height: 35,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: "#075cab"
  },
  container: {
    flex: 1,
    backgroundColor:isDark?"black":"whitesmoke",
  },
  headerContainer: {
    flexDirection: 'row',
    // padding: 10,
    backgroundColor:isDark?"black":"whitesmoke",
  },
  backButton: {
    alignSelf: 'flex-start',


    padding: 10


  },


  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    backgroundColor:isDark?"black":"whitesmoke",

 
  },


   dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},




  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    width: "75%",
    borderRadius: 10,
    paddingHorizontal: 10,
    backgroundColor: '#f9f9f9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    // elevation: 2,
   
  },
  PostBox: {
    flexDirection: 'row',
    alignItems: 'center',


  },


  searchContainer1: {
    flex: 1,
    padding: 10,
    alignSelf: 'center',
  },
  circle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    // paddingVertical: 10,
    paddingHorizontal: 5,
    // marginTop: 10,
    borderRadius: 8,
  },
  postText: {
    color: isDark?"white":"#075cab",
    fontSize: 15,
    fontWeight: "500",
    marginRight: 5,


  },
  postIcon: {
    marginLeft: -10,
    marginRight: 2
  },
  shareText: {
    color: '#075cab',
    fontSize: 13,
    fontWeight: '500',
    marginLeft: 4,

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
        backgroundColor: isDark ? '#2c2c2e' : 'whitesmoke', 
        fontSize: 14,
        paddingTop: 0,
        paddingBottom: 0,
        lineHeight: 20,
  },
  icon: {
    backgroundColor: isDark ? '#2c2c2e' : 'whitesmoke',marginRight:10
  },
  searchInput1: {
    flex: 1,
    height: 30,
    fontSize: 16,
    color: 'black',
    paddingHorizontal: 20,
    // marginHorizontal:20,
  },


  searchIcon: {
    marginRight: 10,


  },
  plusicon: {
    left: -19,
    color: 'white',
    backgroundColor: '#075cab',
  },
  penIcon: {
    marginRight: 40,
  },
  noPostsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center', // Changed from alignContent to alignItems
  },
  noPostsText: {
    fontSize: 18,
    color: 'black',
    marginVertical: 100,
    marginHorizontal: 100,
    alignSelf: 'center',
  },
  countText: {
    fontSize: 16,
    marginVertical: 10,
    marginHorizontal: 10,
    color: 'black',
  },
  iconTextUnderlined: {
 fontSize: 13,
   
         color:isDark?'white':'#075cab',
    textAlign: "left",
    fontWeight: '500',
  
    marginLeft: 1
  },
  customControls: {
    position: 'absolute',
    top: '50%', // Center vertically
    left: '50%', // Center horizontally
    transform: [{ translateX: -50 }, { translateY: -50 }], // Adjust for the width and height of the controls
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0)', // Transparent background
    padding: 10,
  },


  modalContent: {
    flex: 1,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalMedia: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
    backgroundColor: 'white',
  },
  closeButton: {
    position: 'absolute',
    top: 70,
    left: 10,
    zIndex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 5,
    borderRadius: 30,
  },
  bottomSheetContainer: {
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    paddingHorizontal: 10,
    paddingTop: 10,
    backgroundColor: "#fff", // Ensuring a clean background
  },
  dragHandleContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 10,
  },

  bottomSheetContent: {
    flex: 1,
    padding: 10,
  },
  loadingText: {
    color: "#333",
    textAlign: "center",
    fontSize: 14,
    marginTop: 20,
  },
  commentItem: {
    flexDirection: "column",
    padding: 10,
    // borderBottomWidth: 1,
    // borderBottomColor: "#ddd",
    backgroundColor: "#fff",
    position: "relative",
  },
  commentHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  profileIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  authorContainer: {
    flexDirection: "row",  // Arrange items in a row
    alignItems: "center",  // Center vertically
    gap: 6,  // Space between author and time
  },
  authorText: {
    fontWeight: "500",
    color: "black",
    fontSize: 14,
  },
  timestampText: {
    fontSize: 12,
    fontWeight: "400",
    color: "gray",
  },
  commentTextContainer: {
    flex: 1,
    justifyContent: "center",
  },

  commentText: {
    fontSize: 14,
    color: "#333",
    marginTop: 4,
    lineHeight: 20,
  },

  menuButton: {
    padding: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    position: "absolute",
    top: 2,
    right: 8,
    backgroundColor: "#fff",
    borderRadius: 8,
    // paddingVertical: 5,
    // paddingHorizontal: 10,
    // shadowColor: "#000",
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.2,
    // shadowRadius: 4,
    // elevation: 5, 
    // zIndex: 10, 
  },
  deleteButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginHorizontal: 3,
    backgroundColor: "#ffe6e6",
    borderRadius: 5,
  },
  editButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginHorizontal: 3,
    backgroundColor: "#e6f0ff",
    borderRadius: 5,
  },
  blockButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginHorizontal: 3,
    backgroundColor: "#fff3e6",
    borderRadius: 5,
  },
  stickyContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  stickyContainer1: {
    flexDirection: "row",
    alignItems: "center",
    // paddingVertical: 8,
    backgroundColor: "#f9f9f9",
    borderWidth: 1,
    borderColor: "#ccc",
    flex: 1,
    height: 40,
    borderRadius: 25,
    fontSize: 16,
    paddingRight: 5,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    backgroundColor: "#fff",
  },

  sheetTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },

  closeButton1: {
    padding: 8,
  },

  input: {
    flex: 1,
    height: 40,
    borderRadius: 20,
    fontSize: 16,
    // backgroundColor: "#f9f9f9",
    paddingHorizontal: 15,
  },
  submitButton: {
    backgroundColor: "#075cab",
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    width: 30,
    height: 30,
  },


  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)', // Dark transparent background

  },
  closeButton3: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 2, // Ensure it's above media
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 10,
    borderRadius: 20,
  },
  modalImage: {
    width: '90%',
    height: '80%',
    resizeMode: 'contain', // Ensure full image is visible
    borderRadius: 10,
  },
  modalVideo: {
    width: '90%',
    aspectRatio: 16 / 9, // Standard video aspect ratio
    backgroundColor: 'black',
    borderRadius: 10,
  },


});



// Move static styles and configurations outside the component
const htmlTagsStyles = {
  a: { 
    color: '#075cab', 
    textDecorationLine: 'underline',
    fontSize: 15,
    lineHeight: 23,
  },
  u: { 
    textDecorationLine: 'underline',
    fontSize: 15,
    lineHeight: 23,
  },
  i: { 
    fontStyle: 'italic',
    fontSize: 15,
    lineHeight: 23,
  },
  b: { 
    fontWeight: 'bold',
    fontSize: 15,
    lineHeight: 23,
  },
  div: {
    fontSize: 15,
    lineHeight: 23,
  },
  ul: {
    fontSize: 15,
    lineHeight: 23,
    marginLeft: 20,
    marginVertical: 5,
  },
  ol: {
    fontSize: 15,
    lineHeight: 23,
    marginLeft: 20,
    marginVertical: 5,
  },
  li: {
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 3,
  }
};

export default AllResourcesList

