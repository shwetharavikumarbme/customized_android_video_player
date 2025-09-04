import { useCallback, useContext, useMemo, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, TouchableWithoutFeedback, Share, Dimensions, StyleSheet, Pressable, Alert, ToastAndroid } from 'react-native';
import FastImage from 'react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';


import { useNavigation } from '@react-navigation/native';

import Video from 'react-native-video';
import { UserContext } from '../../../UserContext';


import api from '../../../apiClient';
import { useBottomSheet } from '../../../components/Sheetprovider';
import ImagePreviewModal from '../../../components/ImagePreviewModal';
import ReactionsWrapper from '../../Forum/ForumReactionwrapper';
import { ForumBody,normalizeHtml } from '../../Forum/forumBody';
import { getTimeDisplay } from '../../../components/Utils';

const { width: deviceWidth, height: deviceHeight } = Dimensions.get('window');
const maxAllowedHeight = Math.round(deviceHeight * 0.6);

export default function useRenderForumItemAdmin({
  localPosts,
tabName,
  isTabActive,
  activeVideo,
  isDark,
  videoEndStates,
  setVideoEndStates,
  isFocused,
  videoRefs,
  activeReactionForumId,
  setActiveReactionForumId,
  openCommentSheet,
  searchQuery,
  getMediaForItem,
  getAuthorImage,
    
  
  reactionSheetRef,
    styles,

}) {

  const navigation = useNavigation();
  const [expandedTexts, setExpandedTexts] = useState({});
  const { userId ,userProfileData} = useContext(UserContext);

const [activeReactionPanelId, setActiveReactionPanelId] = useState(null);


const openImageModal = (imageUrl) => {
  setCurrentImagePreview({
    visible: true,
    imageUrl: imageUrl
  });
};

    const { openSheet } = useBottomSheet();
  const handleNavigate = (item) => {
    setTimeout(() => {
      if (item.user_type === "company") {
        navigation.navigate('CompanyDetailsPage', { userId: item.user_id });
      } else if (item.user_type === "users") {
        navigation.navigate('UserDetailsPage', { userId: item.user_id });
      }
    }, 100);
  };
    const [currentImagePreview, setCurrentImagePreview] = useState({
  visible: false,
  imageUrl: null
});
  const toggleFullText = (id) => {
    setExpandedTexts(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };


  const commentSectionRef = useRef();

  let lastShareTime = 0;
  const sharePost = async (item) => {
            const now = Date.now();
  if (now - lastShareTime < 1000) return; // Prevent sharing within 1 second
  lastShareTime = now;
    try {
      const baseUrl = 'https://bmebharat.com/latest/comment/';
      const jobUrl = `${baseUrl}${item.forum_id}`;

 const result = await Share.share({
        message: `Check out this article!\n${jobUrl}`, // Add job link
      });
      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // shared with activity type of result.activityType
        } else {
          // shared without specifying activity type
        }
      } else if (result.action === Share.dismissedAction) {
        // dismissed
      }
    } catch (error) {
      console.error('Error sharing post:', error);
    }
  };
    const [isFullScreen, setIsFullScreen] = useState(false);


  const renderItem = useCallback(({ item }) => {

   const addToTrendingOrLatest = (forumId, userId, currentTab) => {
  const isAddingToTrending = currentTab === 'latest'; // If we're in latest tab, button should say "Trending"
  const action = isAddingToTrending ? 'trending' : 'latest';
  const apiEndpoint = isAddingToTrending ? '/addForumToTrendingPost' : '/addForumToLatestPost';

  Alert.alert(
    "Confirm Action",
    `Are you sure you want to add this post to ${action}?`,
    [
      {
        text: "Cancel",
        style: "cancel"
      },
      {
        text: "OK",
        onPress: async () => {
          try {
            const response = await api.post(apiEndpoint, {
              command: `addForumTo${action.charAt(0).toUpperCase() + action.slice(1)}Post`,
              user_id: userId,
              forum_id: forumId,
            });

            const result = await response.data;

            
            if (result.status === 'SUCCESS') {
              ToastAndroid.show(
                `Your post has been successfully updated to ${action}`,
                ToastAndroid.LONG
              );
            } else {
              Alert.alert('Error', result.status_message || `Failed to update the post to ${action}.`);
            }
          } catch (error) {
            console.error('Error:', error);
            Alert.alert('Error', 'Something went wrong. Please try again.');
          }
        }
      }
    ]
  );
};

    let height;
    if (item.extraData?.aspectRatio) {
      const aspectRatioHeight = Math.round(deviceWidth / item.extraData?.aspectRatio);

      height = aspectRatioHeight > maxAllowedHeight ? maxAllowedHeight : aspectRatioHeight;
    } else {

      height = deviceWidth;
    }

    return (

          <Pressable
          onPress={() => {
            if (activeReactionPanelId !== null) {
              setActiveReactionPanelId(null); // Close the open reaction panel
            }
          }}
          style={{ flex: 1 }}
        >
      <View style={styles.comments}>
        {/* Author section */}
        <View style={styles.dpContainer}>
          <TouchableOpacity
            style={styles.dpContainer1}
            onPress={() => handleNavigate(item)}
            activeOpacity={0.8}
          >
            {item?.authorSignedUrl ? (
              <FastImage
                source={{ uri: item?.authorSignedUrl }}
                style={styles.image1}
              />
            ) : (
              <View style={[styles.dpContainer1, { backgroundColor: item?.authorImageUri?.backgroundColor }]}>
                <Text style={{ color: item?.authorImageUri?.textColor, fontWeight: 'bold' }}>
                  {item?.authorImageUri?.initials || '?'}
                </Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.textContainer}>
            <View style={styles.title3}>
              <TouchableOpacity onPress={() => handleNavigate(item)}>
                <Text style={{ flex: 1, alignSelf: 'flex-start', color:isDark?'white':'black', fontSize: 15, fontWeight: '500' }}>
                  {(item.author || '').trim()}
                </Text>
              </TouchableOpacity>
            </View>
            
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            
              <Text style={styles.title}>{item.author_category || ''}</Text>
              <Text style={styles.date1}>{getTimeDisplay(item.posted_on)}</Text>
            </View>
          </View>
        </View>
{tabName !== 'all' && (
  <TouchableOpacity 
    style={[styles.iconButton, {justifyContent: 'flex-end'}]} 
    onPress={() => addToTrendingOrLatest(item.forum_id, userId, tabName)}
  >
    <Text style={styles.iconTextUnderlined2}>
      {tabName === 'latest' ? 'Trending' : 'Latest'}
    </Text>
  </TouchableOpacity>
)}
        {/* Post content */}
        <View style={{ paddingHorizontal: 10, marginBottom: 10 }}>
          <ForumBody
            html={normalizeHtml(item?.forum_body, searchQuery)}
            forumId={item.forum_id}
            isExpanded={expandedTexts[item.forum_id]}
            toggleFullText={toggleFullText}
            isDark={isDark}
          />
        </View>

  
        {/* Media content */}
        {item.fileKey && (
          <TouchableOpacity style={{
            width: '100%', height: height,
            borderRadius: 6,
            overflow: 'hidden',
            backgroundColor: '#fff'

          }}
            activeOpacity={1} >
            {item?.extraData?.type?.startsWith('video/') ? (
              <View style={{ position: 'relative' }}>

                <Video
                  ref={(ref) => {
                    if (ref) {
                      videoRefs[item.forum_id] = ref;
                    } else {
                      delete videoRefs[item.forum_id];
                    }
                  }}
                  source={{ uri: item?.fileKeySignedUrl }}
                  style={{
                    width: '100%',
                    height: height,
                    backgroundColor: '#fff'
                  }}
                  controls
                  paused={!isTabActive || activeVideo !== item.forum_id || !isFocused}
             resizeMode={isFullScreen ? "contain" : "cover"}
                  poster={item?.thumbnailSignedUrl}
                  posterResizeMode='cover'
      onFullscreenPlayerWillPresent={() => setIsFullScreen(true)}
            onFullscreenPlayerWillDismiss={() => setIsFullScreen(false)}
              repeat

                />

                {videoEndStates[item.forum_id] && (
                  <TouchableOpacity
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      justifyContent: 'center',
                      alignItems: 'center',
                      backgroundColor: 'rgba(0,0,0,0.5)'
                    }}
                    activeOpacity={0.7}
                    onPress={() => {
                      // Update the state to hide the retry icon immediately
                      setVideoEndStates(prev => ({ ...prev, [item.forum_id]: false }));

                      if (videoRefs[item.forum_id]) {
                        videoRefs[item.forum_id].seek(0);
                        videoRefs[item.forum_id].resume();
                      }
                    }}
                  >
                    <Icon name="replay" size={34} color="#fff" />
                    <Text style={{ fontWeight: 'bold', fontSize: 16, color: '#fff' }}>watch again</Text>
                  </TouchableOpacity>
                )}

              </View>

            ) : (
              <TouchableOpacity   onPress={() => openImageModal(item.fileKeySignedUrl)}  activeOpacity={1}>
                <FastImage
                  source={{ uri: item?.fileKeySignedUrl }}
                  style={{ width: '100%', height: height }}
                  resizeMode={FastImage.resizeMode.cover}
                />
              </TouchableOpacity>
            )}
          </TouchableOpacity>
        )}
<ReactionsWrapper
  forum_id={item.forum_id}
  userId={userId}
  api={api}
  isDark={isDark}
  activeReactionPanelId={activeReactionPanelId}
    setActiveReactionPanelId={setActiveReactionPanelId}
   
/>


    <View style={styles.iconContainer}>
          <View>
            <TouchableOpacity
              style={styles.iconButton}
             onPress={() =>
                openCommentSheet({
                  forum_id: item.forum_id,
                  user_id: item.user_id,
                  currentUserId: userId,
                  openSheet,
                  commentSectionRef,
                  navigation,
                  authorName: item.author,
                  gender: userProfileData
                })
              }
            >
              <Icon name="comment-outline" size={17}     color={isDark?"white":"#075cab"}/>
              <Text style={styles.iconTextUnderlined}>
                Comments{item.commentCount > 0 ? ` ${item.commentCount}` : ''}
              </Text>
            </TouchableOpacity>
          </View>
          <View>
            <TouchableOpacity style={styles.iconButton}>
              <Icon name="eye-outline" size={20}     color={isDark?"white":"#075cab"}/>
              <Text style={styles.iconTextUnderlined}>Views {item.viewsCount || '0'}</Text>
            </TouchableOpacity>
          </View>
          <View>
            <TouchableOpacity style={styles.iconButton} onPress={() => sharePost(item)}>
              <Icon name="share-outline" size={21}     color={isDark?"white":"#075cab"}/>
              <Text style={styles.iconTextUnderlined}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>

    <ImagePreviewModal
  isVisible={currentImagePreview.visible}
  onClose={() => setCurrentImagePreview({ visible: false, imageUrl: null })}
  imageUrl={currentImagePreview.imageUrl}
/>

      </View>
      </Pressable>
    );
  }, [
    localPosts, activeVideo, isFocused, expandedTexts, activeReactionForumId, isTabActive,
    getMediaForItem, getAuthorImage, handleNavigate, reactionSheetRef, deviceWidth,currentImagePreview,tabName
  ]);

  return renderItem;
}

