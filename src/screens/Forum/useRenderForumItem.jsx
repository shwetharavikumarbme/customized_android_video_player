import { useCallback, useContext, useMemo, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, TouchableWithoutFeedback, Share, Dimensions, StyleSheet, Pressable, InteractionManager } from 'react-native';
import FastImage from 'react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { ForumBody, normalizeHtml } from './forumBody';
import LinearGradient from "react-native-linear-gradient";

import { useNavigation } from '@react-navigation/native';

import Video from 'react-native-video';
import { UserContext } from '../../UserContext';
import ReactionsWrapper from './ForumReactionwrapper';
import api from '../../apiClient';
import { useBottomSheet } from '../../components/Sheetprovider';
import ImagePreviewModal from '../../components/ImagePreviewModal';
import { getTimeDisplay } from '../../components/Utils';
import BMEVideoPlayer from '../../BMEVideoPlayer';

const { width: deviceWidth, height: deviceHeight } = Dimensions.get('window');
const maxAllowedHeight = Math.round(deviceHeight * 0.6);

export default function useRenderForumItem({
  localPosts,

  isTabActive,
  activeVideo,
  isDark,

  isFocused,
  videoRefs,
  activeReactionForumId,

  openCommentSheet,
  searchQuery,
  getMediaForItem,
  getAuthorImage,

  reactionSheetRef,
  styles,

}) {

  const navigation = useNavigation();
  const [expandedTexts, setExpandedTexts] = useState({});
  const { userId, userProfileData } = useContext(UserContext);

  const [activeReactionPanelId, setActiveReactionPanelId] = useState(null);

  const openImageModal = useCallback(async (imageUrl) => {
    try {
      // Preload image before opening modal
      await FastImage.preload([{ uri: imageUrl }]);

      // Use InteractionManager to avoid blocking UI
      InteractionManager.runAfterInteractions(() => {
        setCurrentImagePreview({
          visible: true,
          imageUrl,
        });
      });
    } catch (err) {
      console.log('Image preload failed:', err);
      // Still open modal even if preload fails
      setCurrentImagePreview({
        visible: true,
        imageUrl,
      });
    }
  }, []);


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

    const isTrending = item.isTrending === "yes";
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
                  <Text style={{ color: "#fff", fontWeight: 'bold' }}>
                    {item?.authorImageUri?.initials || '?'}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <View style={[styles.textContainer, { flex: 1 }]}>
              {/* Author name and trending badge in same row */}
              <View style={[styles.title3, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
                <TouchableOpacity onPress={() => handleNavigate(item)} style={{ flex: 1 }}>
                  <Text style={{ color: isDark ? 'white' : 'black', fontSize: 15, fontWeight: '500' }}>
                    {(item.author || '').trim()}
                  </Text>
                </TouchableOpacity>


                {isTrending && (


                  <LinearGradient
                    colors={['#ff9966', '#ff5e62']} // smooth orange-red gradient
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.trendingBadge}
                  >

                    <Icon name="fire" size={15} color="#fff" style={styles.trendingIcon} />
                  </LinearGradient>
                )}

              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <Text style={styles.title}>{item.author_category || ''}</Text>
                <Text style={styles.date1}>{getTimeDisplay(item.posted_on)}</Text>
              </View>
            </View>
          </View>


          {/* Post content */}
          <View style={{ paddingHorizontal: 5 }}>
            <ForumBody
              html={normalizeHtml(item?.forum_body, searchQuery)}
              forumId={item.forum_id}
              isExpanded={expandedTexts[item.forum_id]}
              toggleFullText={toggleFullText}
              isDark={isDark}
            />
          </View>

          {(
            item?.extraData?.type?.startsWith('video/') ? (
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() =>
                  navigation.navigate("InlineVideo", {
                    source: item?.fileKeySignedUrl,   // video url
                    poster: item?.thumbnailSignedUrl, // thumbnail
                    videoHeight: item.extraData?.aspectRatio
                  })
                }
                
              >
                <BMEVideoPlayer
                  ref={(ref) => {
                    if (ref) {
                      videoRefs[item.forum_id] = ref;
                    } else {
                      delete videoRefs[item.forum_id];
                    }
                  }}
                  source={item?.fileKeySignedUrl}
                  style={{ width: "100%", height: height, }}
                  paused={!isTabActive || activeVideo !== item.forum_id || !isFocused}
                  resizeMode="contain"
                  poster={item?.thumbnailSignedUrl}
                  posterResizeMode='cover'
                  repeat
                  onEndReached={() => {
                    console.log("▶️ Video ended:");
                    // pause video explicitly
                    videoRefs[item.forum_id]?.stopPlayer();
                  }}
                />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={() => openImageModal(item.fileKeySignedUrl)}
                activeOpacity={1}
              >
                <FastImage
                  source={{
                    uri: item.fileKeySignedUrl,
                    priority: FastImage.priority.high,
                    cache: FastImage.cacheControl.immutable,
                  }}
                  style={{ width: '100%', height: height, backgroundColor: '#fff' }}
                  resizeMode={FastImage.resizeMode.cover}
                />
              </TouchableOpacity>
            )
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
                <Icon name="comment-outline" size={17} color={isDark ? "white" : "#075cab"} />
                <Text style={styles.iconTextUnderlined}>
                  Comments{item.commentCount > 0 ? ` ${item.commentCount}` : ''}
                </Text>
              </TouchableOpacity>
            </View>
            <View>
              <TouchableOpacity style={styles.iconButton}>
                <Icon name="eye-outline" size={20} color={isDark ? "white" : "#075cab"} />
                <Text style={styles.iconTextUnderlined}>Views {item.viewsCount || '0'}</Text>
              </TouchableOpacity>
            </View>
            <View>
              <TouchableOpacity style={styles.iconButton} onPress={() => sharePost(item)}>
                <Icon name="share-outline" size={21} color={isDark ? "white" : "#075cab"} />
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
    getMediaForItem, getAuthorImage, handleNavigate, reactionSheetRef, deviceWidth, currentImagePreview
  ]);

  return renderItem;
}

