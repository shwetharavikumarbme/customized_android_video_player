// Banner.js
import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Animated,
  Linking,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import Video from 'react-native-video';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import api from '../apiClient';
import FastImage from 'react-native-fast-image';
import BMEVideoPlayer from '../BMEVideoPlayer';


const { width: windowWidth } = Dimensions.get('window');

const Banner = ({ bannerId, isVisible }) => {
  const [bannerHomeFiles, setBannerHomeFiles] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState({});
  const videoRefs = useRef({});
  const flatListRef = useRef(null);
  const slideInterval = useRef(null);
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const scrollX = useRef(new Animated.Value(0)).current;

  const fetchHomeBannerFiles = useCallback(async () => {
    try {
      const response = await api.post('/getBannerImages', {
        command: 'getBannerImages',
        banners_id: bannerId, // ✅ dynamic
      });

      if (response.data.status === 'success') {
        const bannerData = response.data.response;
        const mediaUrls = [];

        await Promise.all(
          bannerData.map(async (banner) => {
            if (banner.files?.length > 0) {
              await Promise.all(
                banner.files.map(async (file) => {
                  try {
                    const res = await api.post('/getObjectSignedUrl', {
                      command: 'getObjectSignedUrl',
                      bucket_name: 'bme-app-admin-data',
                      key: file.fileKey,
                    });

                    if (res.data) {
                      const type = file.fileKey.endsWith('.mp4') ? 'video' : 'image';
                      mediaUrls.push({
                        url: res.data,
                        type,
                        redirect: file.redirect,
                      });
                    }
                  } catch (err) {
                    console.log('Signed URL fetch error:', err);
                  }
                })
              );
            }
          })
        );

        setBannerHomeFiles(mediaUrls);
        // console.log(`✅ Fetched Banners (${bannerId}):`, mediaUrls);
      }
    } catch (err) {
      // console.error(`❌ Banner fetch failed (${bannerId})`, err);
    }
  }, [bannerId]);

  const handleMediaPress = (redirect) => {
    if (!redirect) return;
    const { target_url, backup_url } = redirect;

    if (target_url?.includes("bmebharat.com/company/")) {
      const parts = target_url.split('/');
      const companyId = parts[parts.length - 1];
      if (companyId) {
        navigation.navigate('CompanyDetails', { userid: companyId });
        return;
      }
    }

    const fallbackUrl = target_url || backup_url;
    if (fallbackUrl) {
      Linking.openURL(fallbackUrl).catch(err =>
        console.error('❌ Failed to open URL:', err)
      );
    }
  };

  const startAutoSlide = () => {
    if (bannerHomeFiles.length > 0) {
      stopAutoSlide();
      slideInterval.current = setInterval(() => {
        let nextIndex = (currentIndex + 1) % bannerHomeFiles.length;
        setCurrentIndex(nextIndex);
        flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      }, 4000);
    }
  };

  const stopAutoSlide = () => {
    if (slideInterval.current) {
      clearInterval(slideInterval.current);
      slideInterval.current = null;
    }
  };

  useEffect(() => {
    fetchHomeBannerFiles();
  }, [fetchHomeBannerFiles]);

  useEffect(() => {
    if (!isFocused || !isVisible) {
      setIsPlaying({});
      stopAutoSlide();
    }
  }, [isFocused, isVisible]);

  useEffect(() => {
    if (!isVisible) return; // ✅ run only when visible

    if (bannerHomeFiles[currentIndex]?.type === 'video') {
      stopAutoSlide();
      setIsPlaying({ [currentIndex]: true });
    } else {
      startAutoSlide();
    }
  }, [bannerHomeFiles, currentIndex, isVisible]);

  return (
<View style={styles.carouselContainer}>
  {bannerHomeFiles.length === 0 ? (
    // ✅ Skeleton Placeholder when no banners
    <>
      <View
         style={[
          styles.mediaWrapper,
          { backgroundColor: '#e0e0e0' } // light gray for skeleton
        ]}
      />
    </>
  ) : (

      <FlatList
        ref={flatListRef}
        data={bannerHomeFiles}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(_, index) => index.toString()}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        onMomentumScrollEnd={(ev) => {
          const index = Math.round(ev.nativeEvent.contentOffset.x / windowWidth);
          setCurrentIndex(index);
        }}
        renderItem={({ item, index }) =>
          item.type === 'video' ? (
            <View style={styles.mediaWrapper}>
              <BMEVideoPlayer
                ref={(ref) => (videoRefs.current[index] = ref)}
                source={ item.url }
                style={styles.media}
                resizeMode="contain"
                controls={false}
                muted={true}
                paused={!isPlaying[index] || !isFocused || !isVisible}
                onEndReached={() => {
                  console.log('end reached')
                  setIsPlaying((prev) => ({ ...prev, [index]: false }));
                  videoRefs.current[index]?.seekTo(0);
              
                  // Move to next item immediately
                  const nextIndex = (index + 1) % bannerHomeFiles.length;
                  setCurrentIndex(nextIndex);
                  flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
              
                  // Resume auto-slide only if next is image
                  if (bannerHomeFiles[nextIndex]?.type === "image") startAutoSlide();
                }}
              

              />
              <TouchableOpacity
                style={styles.overlayButton}
                onPress={() => handleMediaPress(item.redirect)}
                activeOpacity={0.8}
              />
            </View>
          ) : (
            <TouchableOpacity
              style={styles.mediaWrapper}
              onPress={() => handleMediaPress(item.redirect)}
              activeOpacity={0.8}
            >
              <FastImage source={{ uri: item.url }} style={styles.media} resizeMode="contain" />
            </TouchableOpacity>
           )
        }
      />
    )}
  </View>
);
}
const styles = StyleSheet.create({
  carouselContainer: { 
    flex: 1, 
    overflow: 'hidden' 
  },
  mediaWrapper: {
    width: windowWidth - 10, // ✅ reduce width so we see left & right gaps
    marginHorizontal: 5,   // ✅ equal gap on left & right
    aspectRatio: 16 / 9,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',

    // ✅ Rounded corners
    borderRadius: 12,
    overflow: 'hidden', // important so children respect radius
  },


  media: { 
    width: '100%', 
    height: '100%',
    borderRadius: 10,
     backgroundColor: 'whitesmoke',
  },
  overlayButton: {
    position: 'absolute', 
    top: 0, 
    left: 0, 
    right: 0, 
    bottom: 0, 
    zIndex: 1,
  },
});



export default Banner;
