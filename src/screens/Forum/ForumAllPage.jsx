

import React, { useState, useEffect, useCallback, useRef, Profiler, useMemo, useContext } from "react";
import { View, Text, FlatList, Image, TouchableOpacity, TextInput, Dimensions, StyleSheet,  Keyboard, SafeAreaView, ActivityIndicator, RefreshControl, Animated, InteractionManager } from "react-native";

import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useIsFocused } from "@react-navigation/native";
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { openCommentSheet } from '../../components/openCommentSheet';

import apiClient from '../../apiClient';



import { EventRegister } from "react-native-event-listeners";



import { useForumMedia } from './forumViewableItems';
import { fetchCommentCount } from "../../components/CommentCount";
import useRenderForumItem from './useRenderForumItem';

import useForumFetcher, { enrichForumPost } from './useForumFetcher';





import { UserContext } from '../../UserContext';
import { useTheme } from '../ThemeContext';
import { getInitials } from '../../assets/DefaultNames';
import { getSignedUrl } from '../../components/Utils';




const JobListScreen = React.lazy(() => import('../Job/CompanyJobListScreen'));
const ProductsList = React.lazy(() => import('../Products/AllproductsUserScreen'));
const CompanySettingScreen = React.lazy(() => import('../Profile/CompanySettingScreen'));
const HomeScreen = React.lazy(() => import('../HomeScreen'));


const ForumAllPage = () => {
  const navigation = useNavigation();

  const tabConfig = [
    { name: "Home", component: HomeScreen, focusedIcon: 'home', unfocusedIcon: 'home-outline', iconComponent: Icon },
    { name: "Jobs", component: JobListScreen, focusedIcon: 'briefcase', unfocusedIcon: 'briefcase-outline', iconComponent: Icon },
    { name: "Feed", component: ForumAllPage, focusedIcon: 'rss', unfocusedIcon: 'rss-box', iconComponent: Icon },
    { name: "Products", component: ProductsList, focusedIcon: 'shopping', unfocusedIcon: 'shopping-outline', iconComponent: Icon },
    { name: "Settings", component: CompanySettingScreen, focusedIcon: 'cog', unfocusedIcon: 'cog-outline', iconComponent: Icon },
  ];
    const { theme } = useTheme(); // get current theme and toggle function

    const isDark = theme === 'dark';
    // console.log("isDark",isDark)
    const styles = useMemo(() => getStyles(isDark), [isDark]);
  const parentNavigation = navigation.getParent();
  const currentRouteName = parentNavigation?.getState()?.routes[parentNavigation.getState().index]?.name;

  const [index, setIndex] = useState(0);
// Remove tab-related state and refs
const videoRefs = useRef({});

// Function to pause all videos
const pauseVideos = () => {
  Object.values(videoRefs.current || {}).forEach(videoRef => {
    if (videoRef && typeof videoRef.setNativeProps === 'function') {
      videoRef.setNativeProps({ paused: true });
    }
  });
};

useEffect(() => {
  const listener = EventRegister.addEventListener('navigateToAllTab', () => {
    // Pause any videos
    pauseVideos();
  });

  return () => {
    EventRegister.removeEventListener(listener);
  };
}, []);




  return (
    <SafeAreaView style={styles.container}>
       <AllPosts
      videoRefs={videoRefs.current}
      isTabActive={true}
      key="all"
    />
      <View style={styles.bottomNavContainer}>
        {tabConfig.map((tab, index) => {
          const isFocused = currentRouteName === tab.name;

          return (
            <TouchableOpacity
              key={index}
              onPress={() => navigation.navigate(tab.name)}
              style={styles.navItem}
              activeOpacity={0.8}
            >
              <tab.iconComponent
                name={isFocused ? tab.focusedIcon : tab.unfocusedIcon}
                size={22}
                         color={isFocused ? (isDark ? '#075cab' : '#075cab') : (isDark ? '#ccc' : 'black')} // Adjust color based on dark mode
              />
              <Text        style={[
                     styles.navText,
                     {
                       color: isFocused
                         ? '#075cab' // Blue color when focused
                         : isDark
                         ? '#fff' // White color for dark mode when unfocused
                         : 'black', // Black color for light mode when unfocused
                     },
                   ]}>
                {tab.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
};


const AllPosts = ({ scrollRef, videoRefs, isTabActive }) => {

    const { userId } = useContext(UserContext);
const navigation=useNavigation()
  const [scrollY, setScrollY] = useState(0);
  const [hasFetchedPosts, setHasFetchedPosts] = useState(false);

    const { theme } = useTheme(); // get current theme and toggle function

    const isDark = theme === 'dark';
    // console.log("isDark",isDark)
    const styles = useMemo(() => getStyles(isDark), [isDark]);



  const [searchQuery, setSearchQuery] = useState('');
  const [activeVideo, setActiveVideo] = useState(null);
  const isFocused = useIsFocused();

  const [videoEndStates, setVideoEndStates] = useState({});

  const [searchResults, setSearchResults] = useState(false);
  const isRefreshingRef = useRef(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTriggered, setSearchTriggered] = useState(false);
  const searchInputRef = useRef(null);

  const listRef = useRef(null);

  const withTimeout = (promise, timeout = 10000) => {
    return Promise.race([
      promise,
      new Promise((_, reject) => setTimeout(() => reject(new Error("Request timed out")), timeout)),
    ]);
  };

  const reactionSheetRef = useRef(null);
  const [activeReactionForumId, setActiveReactionForumId] = useState(null);



  const {
    localPosts,
    fetchPosts,
    loading,
    loadingMore,
    hasMorePosts,
    lastEvaluatedKey,
    setLocalPosts,
  } = useForumFetcher({
    command: 'getAllForumPosts',
    type: 'All',
    fetchLimit: 10,
 
    userId
  });

  const {
    getMediaForItem,
    getAuthorImage,

    onViewableItemsChanged,
    viewabilityConfig,

  } = useForumMedia(localPosts, isTabActive, isFocused, setActiveVideo);

  const missedEventsRef = useRef({
    created: [],
    deleted: [],
    updated: [],
    commentAdded: [],
    commentDeleted: [],
  });

  useEffect(() => {
    const listener = EventRegister.addEventListener('onForumPostCreated', async ({ newPost }) => {
      if (!isFocused) {
        missedEventsRef.current.created.push(newPost);
        return;
      }
    
      try {
        const enrichedPost = await enrichForumPost(newPost, userId);
        setLocalPosts((prev) => [enrichedPost, ...prev]);
      } catch (error) {
        setLocalPosts((prev) => [newPost, ...prev]);
      }
    
      setTimeout(() => {
        listRef.current?.scrollToOffset({ offset: 0, animated: true });
      }, 1000);
    });
    

    const deleteListener = EventRegister.addEventListener('onForumPostDeleted', ({ forum_id }) => {
      if (!isFocused) {
        missedEventsRef.current.deleted.push(forum_id);
        return;
      }
      

      setLocalPosts((prev) => prev.filter((post) => post.forum_id !== forum_id));
    });

    const updateListener = EventRegister.addEventListener('onForumPostUpdated', async ({ updatedPost }) => {
      if (!isFocused) {
        missedEventsRef.current.updated.push(updatedPost);
        return;
      }
    
      try {
        const enrichedPost = await enrichForumPost(updatedPost, userId);
        setLocalPosts((prev) =>
          prev.map((post) =>
            post.forum_id === enrichedPost.forum_id ? enrichedPost : post
          )
        );
      } catch {
        setLocalPosts((prev) =>
          prev.map((post) =>
            post.forum_id === updatedPost.forum_id ? updatedPost : post
          )
        );
      }
    });
    

    // 🔻 Listener to DECREASE comment count on deletion
    const commentDeletedListener = EventRegister.addEventListener('onCommentDeleted', ({ forum_id }) => {
      if (!isFocused) return;

      setLocalPosts(prev =>
        prev.map(post => {
          if (post.forum_id === forum_id) {
            return {
              ...post,
              commentCount: Math.max((post.commentCount || 0) - 1, 0),
              comments_count: Math.max((post.comments_count || 0) - 1, 0),
            };
          }
          return post;
        })
      );
    });

    // 🔺 Listener to INCREASE comment count on comment added
    const commentAddedListener = EventRegister.addEventListener('onCommentAdded', ({ forum_id }) => {
      setLocalPosts(prev =>
        prev.map(post => {
          if (post.forum_id === forum_id) {
            return {
              ...post,
              commentCount: (post.commentCount || 0) + 1,
              comments_count: (post.comments_count || 0) + 1,
            };
          }
          return post;
        })
      );
    });

    return () => {
      EventRegister.removeEventListener(listener);
      EventRegister.removeEventListener(deleteListener);
      EventRegister.removeEventListener(updateListener);
      EventRegister.removeEventListener(commentDeletedListener);
      EventRegister.removeEventListener(commentAddedListener);
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      const processMissedEvents = async () => {
        for (const newPost of missedEventsRef.current.created) {
          try {
            const enrichedPost = await enrichForumPost(newPost, userId);
            setLocalPosts((prev) => [enrichedPost, ...prev]);
          } catch {
            setLocalPosts((prev) => [newPost, ...prev]);
          }
        }
        
        for (const updatedPost of missedEventsRef.current.updated) {
          try {
            const enrichedPost = await enrichForumPost(updatedPost, userId);
            setLocalPosts((prev) =>
              prev.map((post) =>
                post.forum_id === enrichedPost.forum_id ? enrichedPost : post
              )
            );
          } catch {
            setLocalPosts((prev) =>
              prev.map((post) =>
                post.forum_id === updatedPost.forum_id ? updatedPost : post
              )
            );
          }
        }        
  
        // Clear the missed events after handling
        missedEventsRef.current = {
          created: [],
          deleted: [],
          updated: [],
          commentAdded: [],
          commentDeleted: [],
        };
      };
  
      processMissedEvents();
    }, [])
  );
  
  
  useEffect(() => {
    if (!hasFetchedPosts) {
      fetchPosts();
      setHasFetchedPosts(true);
    }
  }, [hasFetchedPosts]);


  const handleEndReached = useCallback(() => {
    if (loading || loadingMore || !hasMorePosts) return;
    fetchPosts(lastEvaluatedKey);
  }, [loading, loadingMore, hasMorePosts, lastEvaluatedKey, fetchPosts]);






  const renderItem = useRenderForumItem({
    localPosts,
    setLocalPosts,
    searchResults,        // Add this
    setSearchResults,
    isTabActive: isTabActive && isFocused,
    activeVideo,
    videoEndStates,
    setVideoEndStates,
    isFocused,
    videoRefs,
    activeReactionForumId,
    setActiveReactionForumId,
    openCommentSheet,
    userId,
    isDark,
    searchQuery,
    getMediaForItem,
    getAuthorImage,

    reactionSheetRef,
    styles,
  });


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
      checkForNewJobs();
    }, 10000); // every 10 seconds

    return () => clearInterval(interval);
  }, []);

  const checkForNewJobs = async () => {
    const now = Math.floor(Date.now() / 1000);

    try {
      const response = await apiClient.post('/getNewLatestForumPostsCount', {
        command: 'getNewLatestForumPostsCount',
        user_id: userId,
        lastVisitedTime: lastCheckedTimeRef.current,
      });

      const { count = 0, user_ids = [] } = response?.data || {};
      const filteredUserIds = user_ids.filter(id => id !== userId);
      const filteredCount = filteredUserIds.length;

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



    if (isRefreshingRef.current) {

      return;
    }

    try {

      isRefreshingRef.current = true;
      setIsRefreshing(true);

      setLocalPosts([])

      setSearchQuery('');
      setSearchTriggered(false);
      setSearchResults([]);
      setActiveVideo(null);
      setVideoEndStates({});
      searchInputRef.current?.blur();

      setNewJobCount(0);
      setShowNewJobAlert(false);
      const newCheckTime = Math.floor(Date.now() / 1000);
      updateLastCheckedTime(newCheckTime);

      await fetchPosts(null, true);

    } catch (error) {

    } finally {
      setIsRefreshing(false);

      setTimeout(() => {
        isRefreshingRef.current = false;

      }, 300);
    }
  }, [
    fetchPosts,

  
    searchQuery,
    activeVideo,
    updateLastCheckedTime,
  ]);

  const debounceTimeout = useRef(null);

  const handleDebouncedTextChange = useCallback((text) => {
    setSearchQuery(text);

    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    const trimmedText = text.trim();

    if (trimmedText === '') {
      setSearchTriggered(false);
      setSearchResults([]);
      return;
    }

    debounceTimeout.current = setTimeout(() => {
      handleSearch(trimmedText);
    }, 300);
  }, [handleSearch]);


  const handleSearch = useCallback(async (text) => {


    setSearchQuery(text);
    const trimmedText = text.trim();

    if (trimmedText === '') {
      setSearchResults([]);
      return;
    }

    try {
      const requestData = {
        command: 'searchForumPosts',
        searchQuery: trimmedText,
      };

      const res = await withTimeout(apiClient.post('/searchForumPosts', requestData), 10000);
      const forumPosts = res.data.response || [];
      const count = res.data.count || forumPosts.length;

      // Match the same enrichment pattern as useForumFetcher
      const postsWithMedia = await Promise.all(
        forumPosts.map(async post => {
          const forumId = post.forum_id;
          const fileKey = post?.fileKey;
          const authorFileKey = post?.author_fileKey;
          const thumbnailFileKey = post?.thumbnail_fileKey;

          const [ commentCount, fileKeySignedUrl, authorSignedUrl, thumbnailSignedUrl] = await Promise.all([
          
            fetchCommentCount(forumId),
            fileKey ? getSignedUrl(forumId, fileKey) : Promise.resolve({}),
            authorFileKey ? getSignedUrl(forumId, authorFileKey) : Promise.resolve({}),
            thumbnailFileKey ? getSignedUrl(forumId, thumbnailFileKey) : Promise.resolve({}),
          ]);

          const authorImageUri = authorFileKey
            ? authorSignedUrl[forumId] || ''
            : getInitials(post.author || 'U');

          return {
            ...post,
            commentCount: commentCount || 0,
            
            fileKeySignedUrl: fileKeySignedUrl[forumId] || '',
            thumbnailSignedUrl: thumbnailSignedUrl[forumId] || '',
            authorSignedUrl: authorSignedUrl[forumId] || '',
            authorImageUri,
          };
        })
      );

      setSearchResults(postsWithMedia);

      // ✅ Scroll to top of list
      listRef.current?.scrollToOffset({ offset: 0, animated: true });

    } catch (error) {
      console.error('[handleSearch] Failed to search posts:', error);
    } finally {
      setSearchTriggered(true);
    }
  }, [userId]);






  return (

      <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? 'black' : 'whitesmoke' }}>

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
   
        style={styles.actionButton}
        activeOpacity={0.8}
        onPress={()=>{navigation.navigate('ForumPost')}}
      >
        <Icon 
          name="plus-circle-outline" 
          size={18} 
          color={isDark ? 'white' : '#075cab'} 
          style={styles.actionIcon} 
        />
        <Text style={styles.actionText}>
    Post
        </Text>
      </TouchableOpacity>
      
            </View>

        {showNewJobAlert && (
          <TouchableOpacity onPress={handleRefresh} style={{ position: 'absolute', top: 10, alignSelf: 'center', backgroundColor: '#075cab', padding: 10, borderRadius: 10, zIndex: 10 }}>
            <Text style={{ color: 'white', fontWeight: '500' }}>{newJobCount} new post{newJobCount > 1 ? 's' : ''} available — Tap to refresh</Text>
          </TouchableOpacity>
        )}
        <View style={styles.dividerMain} />
        <View style={styles.container}>




          <FlatList
            data={!searchTriggered || searchQuery.trim() === '' ? localPosts : searchResults}
            renderItem={renderItem}
            ref={listRef}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            onScrollBeginDrag={() => {
              Keyboard.dismiss();
              searchInputRef.current?.blur?.();

      

            }}
            onScroll={(e) => {
              const currentScrollY = e.nativeEvent.contentOffset.y;
              if (Math.abs(currentScrollY - scrollY) > 5 && activeReactionForumId) {
                setActiveReactionForumId(null);
              }
              setScrollY(currentScrollY);
            }}
            scrollEventThrottle={16}

            keyExtractor={(item, index) => `${item.forum_id}-${index}`}
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={viewabilityConfig}


            refreshControl={
              <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
            }

            onEndReached={handleEndReached}
            onEndReachedThreshold={0.5}
            contentContainerStyle={{ flexGrow: 1, paddingBottom: '10%' }}
            ListHeaderComponent={
              <>
                {searchTriggered && searchResults.length > 0 && (
                  <Text style={styles.companyCount}>
                    {searchResults.length} results found
                  </Text>
                )}
              </>
            }
            ListEmptyComponent={
              (searchTriggered && searchResults.length === 0) ? (
                <View style={{ alignItems: 'center', marginTop: 40 }}>
                  <Text style={{ fontSize: 16, color: '#666' }}>No posts found</Text>
                </View>
              ) : null
            }

            ListFooterComponent={
              loadingMore ? (
                <View style={{ paddingVertical: 20 }}>
                  <ActivityIndicator size="small" color="#075cab" />
                </View>
              ) : null
            }

          />



        </View>
     

      </SafeAreaView>

  );
};



const getStyles = (isDark) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: isDark ? '#121212' : 'whitesmoke',
    },
    searchHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        backgroundColor: isDark ? '#1E1E1E' : 'white',
        borderBottomWidth: 1,
        borderBottomColor: isDark ? '#333' : '#e0e0e0',
    },
    searchContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: isDark ? '#2D2D2D' : '#f5f5f5',
        borderRadius: 20,
        paddingHorizontal: 15,
        height: 40,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: isDark ? 'white' : 'black',
        marginRight: 10,
    },
    tabBar: {
        backgroundColor: isDark ? '#1E1E1E' : 'white',
        backgroundColor: 'transparent',
        elevation: 0, // Remove shadow on Android
        shadowOpacity: 0, // Remove shadow on iOS
        borderBottomWidth: 0,
    },
    indicator: {
        backgroundColor: '#075cab',
        height: 2,
        borderRadius: 10,
        flex: 1
    },

    companyCount: {
        fontSize: 13,
        fontWeight: '400',
        color: isDark ? 'white' : 'black',
        paddingHorizontal: 15,
        paddingVertical: 5,
    },
    comments: {
        marginBottom: 5, // 👈 Gap between cards
        paddingHorizontal: 5,
        //   borderTopWidth: 1,
        //   borderColor: isDark ? '#333' : '#ccc',
        paddingVertical: 10,
        backgroundColor: isDark ? '#121212' : 'white',
        minHeight: 120,
        borderRadius: 8, // optional, for better look
        shadowColor: '#000', // optional, for iOS shadow
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2, // optional, for Android shadow
    },

    image1: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
        borderRadius: 100,
        backgroundColor: isDark ? '#333' : '#eee'
    },
    title: {
        fontSize: 13,
        color: isDark ? 'white' : 'black',
        fontWeight: '300',
        textAlign: 'justify',
        alignItems: 'center',
    },
    title3: {
        fontSize: 15,
        color: isDark ? 'white' : 'black',
        fontWeight: '500',
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
         dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},

    date1: {
        fontSize: 13,
        color: isDark ? '#999' : '#666',
        fontWeight: '300',
    },
    title1: {
        backgroundColor: 'red'
    },
    readMore: {
        color: isDark ? '#999' : 'gray',
        fontWeight: '300',
        fontSize: 13,
    },
    dpContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 5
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
        trendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDark ? '#FF3B30' : '#f42e24ff',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 0,
  },
  
  trendingText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
    marginRight: 4,
  },
    divider1: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: isDark ? '#333' : '#ccc',
        width: '100%',
    },
    dpContainer1: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center'
    },
    initialsContainer: {
        width: '100%',
        height: '100%',
        borderRadius: 25, // or whatever matches your image style
        justifyContent: 'center',
        alignItems: 'center',
    },
    initialsText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    authorname: {
        flex: 1, alignSelf: 'flex-start', color: isDark ? 'white' : "black", fontSize: 15, fontWeight: '500'
    },
    textContainer: {
        flex: 1,
        justifyContent: 'space-between',
        marginLeft: 10,
    },
    iconContainer: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 5,
        marginTop: -5
    },
    iconButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 5,
    },
    iconText: {
        fontSize: 12,
        color: '#075cab',
    },
 
    iconTextUnderlined: {
        fontSize: 13,
        fontWeight: '500',

        color: isDark ? "white" : "#075cab",
        marginLeft: 3,
        marginRight: 3
    },
    bottomNavContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingVertical: 10,
        paddingBottom: 2,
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
        color: isDark ? 'white' : 'black',
        marginTop: 2,
    },
  

});

export default ForumAllPage
