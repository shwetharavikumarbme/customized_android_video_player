

import React, { useState, useEffect, useRef, useCallback, useContext, useMemo } from 'react';
import { View, Image, StyleSheet, TouchableOpacity, Text, ScrollView, TextInput, Alert, ToastAndroid, SafeAreaView, ActivityIndicator, Keyboard, Dimensions } from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';

import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';

import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';

import { createThumbnail } from "react-native-create-thumbnail";
import Video1 from 'react-native-video';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Message1 from '../../../components/Message1';

import { getVideoMetaData } from 'react-native-create-thumbnail'; 
import Message3 from '../../../components/Message3';

import ImageResizer from 'react-native-image-resizer';
import defaultImage from '../../../images/homepage/dummy.png'; // Default image in case the profile picture is missing
import { Video } from 'react-native-compressor';
import defaultImageFemale from '../../../images/homepage/female.jpg';
import defaultImagecompany from '../../../images/homepage/buliding.jpg';
import RNFS from 'react-native-fs';
import FastImage from 'react-native-fast-image';

import api from '../../../apiClient';
import { UserContext } from '../../../UserContext';

import { useTheme } from '../../ThemeContext';
import ImagePickerSheet from '../../../components/ImagePickerSheet';
import fetchSignedUrls from '../../../components/fetchSignedUrls';
import { Modal } from 'react-native';
import { EventRegister } from 'react-native-event-listeners';

import { getColorForInitial, getInitials } from '../../../assets/DefaultNames';
import ThumbnailWithPlay from '../../Forum/videoplay';
import { cleanForumBody } from '../../../components/Utils';



const AdminForumEditScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { post, imageUrl } = route.params;

  const [uploadedFile, setUploadedFile] = useState(imageUrl ? imageUrl : null);
const [videoDimensions, setVideoDimensions] = useState({ width: 0, height: 0 });
const screenWidth = Dimensions.get('window').width;
const handleLoad = (data) => {
  const { width, height } = data.naturalSize;

  if (height > width) {
    // Portrait video
    setVideoDimensions({ width: 200, height: 300 });
  } else {
    // Landscape video
    setVideoDimensions({
      width: screenWidth - 40,
      height: (screenWidth - 40) * (9 / 16),
    });
  }
};

  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);


  const [imageUri, setImageUri] = useState(null);
  const [videoUri, setVideoUri] = useState(null);
  const [mediaType, setMediaType] = useState(''); // 'image' or 'video'
  const scrollViewRef = useRef(null)
  const [file, setFile] = useState(null);
  const [fileType, setFileType] = useState('');
  const [loading, setLoading] = useState(false);
          
  const [isLoading, setIsLoading] = useState(false);
          
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMessage, setModalMessage] = useState('');
  const [modalIconType, setModalIconType] = useState('');

  const handleOk = () => {
    setModalVisible(false);
  };
 const { userId,userType} = useContext(UserContext);
  const [hasChanges, setHasChanges] = useState(false);  // Track if there are changes


  // Handle delete confirmation




  const [postData, setPostData] = useState({
    title: post.title || '',
    forum_body: post.forum_body || '',
    extraData:post.extraData|| '',
    conclusion: post.conclusion || '',
    fileKey: post.fileKey || '',
    thumbnail_fileKey:post.thumbnail_fileKey||''
  });
  const [editorHeight, setEditorHeight] = useState(450);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const richTextRef = useRef(null);


  
  const [editorReady, setEditorReady] = useState(false);

  const handleInsertLink = () => {
    setShowLinkModal(true);
  };

  const handleLinkSubmit = () => {
    if (linkUrl && (linkUrl.startsWith('http://') || linkUrl.startsWith('https://'))) {
      richTextRef.current?.insertLink(linkUrl, linkUrl);
      setLinkUrl('');
      setShowLinkModal(false);
    } else {
      ToastAndroid.show("Please enter a valid URL starting with http:// or https://", ToastAndroid.SHORT);
    }
  };




  const [showModal, setShowModal] = useState(false);   // Track visibility of your custom alert


const handleLeave = () => {
  setHasChanges(false); // Reset changes flag
  setShowModal(false); // Close the modal immediately
  
  // Navigate back to the previous screen
  setTimeout(() => {
    // If you're just going back to the previous screen:
    navigation.goBack();

    // Alternatively, if you need to dispatch a specific action:
    // navigation.dispatch(navigation.getActionForPathAndParams('YourScreenName'));
  }, 0); // Ensure the action happens after the modal closes
};

  // Function to handle Stay action
  const handleStay = () => {
    setShowModal(false);  // Close the modal if user chooses to stay
  };

  useEffect(() => {
    // Listener for preventing navigation using the bottom tab bar
    const preventTabSwitch = navigation.addListener('tabPress', (e) => {
      if (hasChanges) {
        // Prevent tab switch if there are unsaved changes
        e.preventDefault();
        setShowModal(true);  // Show custom modal
      }
    });

    // Listener for preventing navigation using the back button
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (!hasChanges) {
        return; // Allow navigation if no changes
      }

      e.preventDefault(); // Prevent the default action
      setShowModal(true);  // Show custom modal
    });

    return () => {
      preventTabSwitch();
      unsubscribe();
    };
  }, [navigation, hasChanges]);


  const onCamera = (type) => {
    if (type === 'photo') {
      launchCamera(
        {
          mediaType: 'photo',
          cameraType: 'back',
          quality: 0.8,
          saveToPhotos: false,
        },
        async (response) => {


                 if (response?.errorCode === 'camera_unavailable' || 
                    response?.errorCode === 'permission' || 
                    response?.errorMessage?.toLowerCase().includes('permission')) {
                  ToastAndroid.show('Please grant camera permission to use this feature', ToastAndroid.LONG);
                  return;
                }
          if (!response.didCancel && !response.errorMessage) {
            await handleFileSelection(response);
          } else if (response.errorMessage) {
            ToastAndroid.show(response.errorMessage, ToastAndroid.SHORT);
          }
        }
      );
    } else if (type === 'video') {
      launchCamera(
        {
          mediaType: 'video',
          videoQuality: 'high',
          durationLimit: 1800, // 30 minutes
          saveToPhotos: false,
        },
        async (response) => {
                 if (response?.errorCode === 'camera_unavailable' || 
                    response?.errorCode === 'permission' || 
                    response?.errorMessage?.toLowerCase().includes('permission')) {
                  ToastAndroid.show('Please grant camera permission to use this feature', ToastAndroid.LONG);
                  return;
                }
          if (!response.didCancel && !response.errorMessage) {
            await handleFileSelection(response);
          } else if (response.errorMessage) {
            ToastAndroid.show(response.errorMessage, ToastAndroid.SHORT);
          }
        }
      );
    }
  };
  

  useEffect(() => {
    const initialPostData = {
      title: post.title || '',
      forum_body: post.forum_body || '',
      conclusion: post.conclusion || '',
      fileKey: post.fileKey || '',
      extraData:post.extraData
    };

    const checkChanges = () => {
      const hasAnyChanges =
        postData.title !== initialPostData.title ||
        postData.forum_body !== initialPostData.forum_body ||
        postData.conclusion !== initialPostData.conclusion ||
        postData.fileKey !== initialPostData.fileKey||
        

      setHasChanges(hasAnyChanges);  // Set changes state accordingly
    };

    checkChanges();  // Check if there are any changes when postData is updated
  }, [postData, post]); // Run whenever postData or post prop changes



  useFocusEffect(
    useCallback(() => {
      if (scrollViewRef.current) {
        scrollViewRef.current.scrollTo({ offset: 0, animated: false });
      }

    }, [])
  );




const actionSheetRef = useRef();
const handleFileChange = () => {
  actionSheetRef.current?.show();
};

  


// Function to open the gallery
const openGallery = () => {
  launchImageLibrary({ mediaType: 'mixed', selectionLimit: 1 }, async (response) => {
    if (response.didCancel) {
      // ('User cancelled image picker');
    } else if (response.errorMessage) {
      // console.error(response.errorMessage);
    } else {
      handleFileSelection(response);
    }
  });
};

// Function to handle file selection (for both camera and gallery)
const MAX_SIZE = 10 * 1024 * 1024; 

const MAX_SIZE1 = 50 * 1024 * 1024; 
const MAX_VIDEO_DURATION = 30 * 60; // 30 minutes in seconds
const maxWidth = 1080; // Set max width
const maxHeight = 1080; // Set max height
const handleFileSelection = async (response) => {
  const selectedFile = response.assets[0];
  setFile(selectedFile);
  setFileType(selectedFile.type);
setSelectedFileMeta(selectedFile); // ✅ full metadata object
  try {
    const originalFileStat = await RNFS.stat(selectedFile.uri);
    const originalFileSizeMB = (originalFileStat.size / (1024 * 1024)).toFixed(2);

    // ✅ Video Processing First
    if (selectedFile.type.startsWith('video')) {
      actionSheetRef.current?.hide();
      let durationInSeconds = selectedFile.duration;

      // ⛔ Fallback if duration is not available
      if (!durationInSeconds) {
        try {
          const meta = await getVideoMetaData({ url: selectedFile.uri });
          durationInSeconds = meta.duration ? meta.duration / 1000 : 0;
        } catch (e) {
          ToastAndroid.show("Couldn't read video duration.", ToastAndroid.SHORT);
          setFile(null);
          return;
        }
      }

      // Check video duration
      if (durationInSeconds > MAX_VIDEO_DURATION) {
        ToastAndroid.show("Video duration must be less than 30 minutes.", ToastAndroid.SHORT);
        setFile(null);
        actionSheetRef.current?.hide(); // 👈 Close sheet here
        return;
      }

      try {
        setLoadingvideo(true);
        ToastAndroid.show("Uploading video...", ToastAndroid.SHORT);

        const compressedVideoUri = await Video.compress(selectedFile.uri, {
          compressionMethod: 'auto',
          keepOriginalResolution: true,
          minimumBitrate: 3000000,
        });

        const compressedFileStat = await RNFS.stat(compressedVideoUri);
        const compressedVideoSizeMB = (compressedFileStat.size / (1024 * 1024)).toFixed(2);

        setLoadingvideo(false);

        // Check video size
        if (compressedFileStat.size > MAX_SIZE) {
          ToastAndroid.show("Compressed video size shouldn't exceed 10MB.", ToastAndroid.SHORT);
          setFile(null);
          return;
        }

        setVideoUri(compressedVideoUri);
        setFile({ uri: compressedVideoUri, type: 'video/mp4' });
        setMediaType('video');
        actionSheetRef.current?.hide(); // 👈 Close sheet here
      } catch (error) {
        setLoadingvideo(false);
        ToastAndroid.show("Error processing video.", ToastAndroid.SHORT);
      }
    }
    // ✅ Image Processing Next
    else if (selectedFile.type.startsWith('image')) {
      try {
        setLoading(true);

        const compressedImage = await ImageResizer.createResizedImage(
          selectedFile.uri,
          Math.min(selectedFile.width, maxWidth),
          Math.min(selectedFile.height, maxHeight),
          'JPEG',
          100,
          0
        );

        const compressedStat = await RNFS.stat(compressedImage.uri);
        const compressedSize = compressedStat.size;
        const compressedSizeMB = (compressedSize / (1024 * 1024)).toFixed(2);
   
  
        setLoading(false);

        // Check image size
        if (compressedSize > MAX_SIZE1) {
          ToastAndroid.show("Image size shouldn't exceed 5MB.", ToastAndroid.SHORT);
          setFile(null);
          return;
        }

        setImageUri(compressedImage.uri);
        setFile(compressedImage);
        setMediaType('image');
        setFileType('image/jpeg');
        actionSheetRef.current?.hide(); // 👈 Close sheet here
      } catch (error) {
        setLoading(false);
        ToastAndroid.show("Error processing image.", ToastAndroid.SHORT);
      }
    }
    // ❌ Reject if the file is neither image nor video
    else {
      ToastAndroid.show("Unsupported file type. Please select a video or image.", ToastAndroid.SHORT);
      setFile(null);
    }
  } catch (error) {
    ToastAndroid.show("Error reading file.", ToastAndroid.SHORT);
  }
};



  





const handleDeleteOldMedia = async (fileKey, thumbnailFileKey) => {
  try {
    if (fileKey) {
  
      const response = await api.post('/deleteFileFromS3', {
        command: 'deleteFileFromS3',
        key: fileKey,
      });

      if (response.data.statusCode !== 200) {
        throw new Error('Failed to delete main media');
      }
    }

    if (thumbnailFileKey) {
   
      const response = await api.post('/deleteFileFromS3', {
        command: 'deleteFileFromS3',
        key: thumbnailFileKey,
      });

      if (response.data.statusCode !== 200) {
        throw new Error('Failed to delete thumbnail media');
      }
    }
  } catch (error) {
  
    // ToastAndroid.show("Error deleting media from server.", ToastAndroid.LONG);
  }
};

const handleDeleteMedia = async () => {
  try {
    // Remove media locally but keep fileKey for backend deletion later
    setImageUri(null);
    setVideoUri(null);
    setFile(null);
    setUploadedFile(null);
    setFileType(null);
    setMediaType(null);

    // Mark media as removed but keep fileKey for backend deletion later
    setPostData(prevPostData => ({
      ...prevPostData,
      fileKey: prevPostData.fileKey,  // Keep existing fileKey
      isMediaRemoved: true,  // New flag to track removal
    }));

    await clearCacheDirectory();
  } catch (error) {

  }
};

const openCamera = () => {
  launchCamera(
    {
      mediaType: 'mixed',
      cameraType: 'back',
      quality: 0.8,
      videoQuality: 'high',
      saveToPhotos: true,
      durationLimit: 1800, // 30 minutes
    },
    async (response) => {
      if (response.didCancel) {
        // User cancelled the camera
      } else if (response.errorMessage) {
        ToastAndroid.show(response.errorMessage, ToastAndroid.SHORT);
      } else {
        await handleFileSelection(response);
      }
    }
  );
};

  

  // File selection handler (for both image and video)
 
  async function uriToBlob(uri) {
    const response = await fetch(uri);
    const blob = await response.blob();
    return blob;
  }


  const [overlayThumbnail, setOverlayThumbnail] = useState(null);


  const generateVideoThumbnail = async (videoUri) => {
    const baseThumbResponse = await createThumbnail({
      url: videoUri,
      timeStamp: 2000,
      format: 'jpeg',
    });
  
    return new Promise((resolve) => {
      const handleCapture = async (uriWithIcon) => {
    
  
        const blob = await uriToBlob(uriWithIcon);
        resolve(blob);
      };
  
      // Render the thumbnail and capture
      // You’ll render this somewhere temporary
      setOverlayThumbnail(
        <ThumbnailWithPlay
          thumbnailUri={baseThumbResponse.path}
          onCapture={handleCapture}
      
  
        />
      );
    });
  };

const [selectedFileMeta, setSelectedFileMeta] = useState(null);
  const handleUploadFile = async (fileUri, isVideo = false) => {
    setLoading(true);
  
    if (!fileUri) {
      setLoading(false);
      return null;
    }
  
    try {
      const fileStat = await RNFS.stat(fileUri);
      const fileSize = fileStat.size;
      
      // ✅ Dynamically determine the correct MIME type
      const fileExtension = fileUri.split('.').pop().toLowerCase();
      const fileType = isVideo
        ? (fileExtension === "mp4" ? "video/mp4" : "video/quicktime") // Support MP4 & MOV
        : (fileExtension === "jpg" || fileExtension === "jpeg" ? "image/jpeg" : "image/png");
  
 
  
      // Get pre-signed URL for file upload
      const res = await api.post("/uploadFileToS3", {
        command: "uploadFileToS3",
        headers: {
          "Content-Type": fileType,
          "Content-Length": fileSize,
        },
      });
  
      if (res.data.status !== "success") {
        throw new Error(res.data.errorMessage || "Failed to get upload URL");
      }
  
      const { url: uploadUrl, fileKey } = res.data;
  
      // Convert file to Blob and upload
      const fileBlob = await uriToBlob(fileUri);
      const uploadRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": fileType },
        body: fileBlob,
      });
  
      if (uploadRes.status !== 200) {
        throw new Error("Failed to upload file to S3");
      }
  
      let thumbnailFileKey = null;
  
      // ✅ Generate and upload thumbnail for videos
      if (isVideo) {
        const thumbnailBlob = await generateVideoThumbnail(fileUri);
        if (thumbnailBlob) {
          thumbnailFileKey = `thumbnail-${fileKey}`;
  
          // Get pre-signed URL for thumbnail upload
          const thumbnailRes = await api.post("/uploadFileToS3", {
            command: "uploadFileToS3",
            fileKey: thumbnailFileKey,
            headers: {
              "Content-Type": "image/jpeg",
              "Content-Length": thumbnailBlob.size,
            },
          });
  
          if (thumbnailRes.data.status === "success") {
            const { url: thumbnailUrl } = thumbnailRes.data;
            await fetch(thumbnailUrl, {
              method: "PUT",
              headers: { "Content-Type": "image/jpeg" },
              body: thumbnailBlob,
            });
  
        
          }
        }
      }
  
      return { fileKey, thumbnailFileKey };
    } catch (error) {
     
      // ToastAndroid.show("An error occurred during file upload", ToastAndroid.SHORT);
      return null;
    } finally {
      setLoading(false);
    }
  };
  





  const [imageUrl1, setImageUrl1] = useState(null);
 const [profile, setProfile] = useState(null);
  const fetchProfile = async () => {
  setLoading1(true);

  try {
    let response;

    if (userType === 'company') {
    
      response = await api.post('/getCompanyDetails', {
        command: 'getCompanyDetails',
        company_id: userId,
      });
    } else {
 
      response = await api.post('/getUserDetails', {
        command: 'getUserDetails',
        user_id: userId,
      });
    }

    if (response.data.status === 'success') {
      const profileData = response.data.status_message;

      setProfile(profileData);

      if (profileData.fileKey && profileData.fileKey !== 'null') {
        const urls = await fetchSignedUrls(
          [profileData],
          userType === 'company' ? 'company_id' : 'user_id',
          'fileKey'
        );

        const key = userType === 'company' ? profileData.company_id : profileData.user_id;

        if (urls[key]) {
          setImageUrl1(urls[key]);
        } else {
          setImageUrl1(null);
        }
      } else {
        setImageUrl1(null);
      }
    }
  } catch (error) {
    console.error('Error fetching profile:', error);
    setImageUrl1(null);
  } finally {
    setLoading1(false);
  }
};
 useEffect(() => {
      if (userId) {
        fetchProfile();
      }
    }, [userId]); 
  
  
    const [isFormValid, setIsFormValid] = useState(false); // Track form validity
  
const stripHtmlAndCheckContent = (htmlString) => {
  const plainText = htmlString
    .replace(/<[^>]+>/g, "")      // Remove HTML tags
    .replace(/&nbsp;/g, " ")      // Replace non-breaking spaces
    .replace(/\s/g, '')           // Remove all whitespace (spaces, tabs, line breaks)
    .trim();                      // Final trim

  return plainText.length > 0;
};


useEffect(() => {
  const isValid = stripHtmlAndCheckContent(postData.forum_body);
  setIsFormValid(isValid);
}, [postData.forum_body]);
  

  
 
 const handleChange = (key, value) => {
   // Reject if the first character is a space
   if (value.length === 1 && value.startsWith(" ")) {
     ToastAndroid.show("Leading spaces are not allowed!", ToastAndroid.SHORT);
     return;
   }
 
   // Reject if input is only spaces
   if (value.trim().length === 0 && value.length > 0) {
     ToastAndroid.show("Only spaces are not allowed!", ToastAndroid.SHORT);
     return;
   }
 
   setPostData((prevState) => ({
     ...prevState,
     [key]: value, // Store original value to allow typing freely
   }));
 };
 


  const clearCacheDirectory = async () => {
    try {
      const cacheDir = RNFS.CachesDirectoryPath;  // Get the cache directory path
      const files = await RNFS.readDir(cacheDir); // List all files in the cache directory

      // Loop through all the files in the cache and delete them
      for (const file of files) {
        await RNFS.unlink(file.path);

      }
    } catch (error) {

    }
  };


  useFocusEffect(
    React.useCallback(() => {
      return () => {
        // Clean up cache when leaving the screen or tab
        clearCacheDirectory();
       
      };
    }, [])
  );


  const handlePostSubmission = async () => {
    setIsLoading(true);
    try {
      let finalFileKey = postData.fileKey;
      let thumbnailFileKey = postData.thumbnail_fileKey;
      // If media was removed, delete from backend during update
      if (postData.isMediaRemoved && postData.fileKey) {
      
        await handleDeleteOldMedia(postData.fileKey, postData.thumbnail_fileKey);

        finalFileKey = null;  // Clear file key after deletion
        thumbnailFileKey=null
      }
    
        const currentTimestampInSeconds = Math.floor(Date.now() / 1000);
   // Prepare extraData object if file exists
  let extraData = post.extraData || null; // Preserve existing extraData by default

    if (file) {
      extraData = {
        aspectRatio: selectedFileMeta?.width && selectedFileMeta?.height 
          ? selectedFileMeta.width / selectedFileMeta.height 
          : null,

     
        height: selectedFileMeta?.height || null,
      
        type: file.type || null,
        width: selectedFileMeta?.width || null
      };

    }


        
    const cleanedBody = cleanForumBody(postData.forum_body);

      // Upload new media only if selected
   // Upload new media only if selected
   if (imageUri && mediaType === 'image') {
    const uploadResult = await handleUploadFile(imageUri);
    if (!uploadResult || !uploadResult.fileKey) throw new Error('Failed to upload image');
    
    finalFileKey = uploadResult.fileKey;  // ✅ Extract only fileKey
    thumbnailFileKey = null; // ✅ Ensure thumbnail key is not sent
  
} else if (videoUri && mediaType === 'video') {
  const uploadResult = await handleUploadFile(videoUri, true); // Pass `true` to indicate video
  if (!uploadResult || !uploadResult.fileKey) throw new Error('Failed to upload video');
  
  finalFileKey = uploadResult.fileKey;
  thumbnailFileKey = uploadResult.thumbnailFileKey || null;  // Store the thumbnail key if available
}

  
      setHasChanges(false);
  
      const payload = {
        command: "updateForumPost",
        user_id: userId,
        forum_id: post.forum_id,
        title: postData.title.trimStart().trimEnd(),
         forum_body: cleanedBody, // ✅ use cleaned content
     
    fileKey: finalFileKey !== null ? finalFileKey : "", // Send an empty string explicitly
   thumbnail_fileKey: thumbnailFileKey || "",
     posted_on: currentTimestampInSeconds,
     extraData:extraData

      };

  
      const response = await api.post('/updateForumPost', payload);
  
      if (response.data.status === 'SUCCESS') {
       


const updatedPostData = {
        ...post,
       forum_body: cleanedBody,
        fileKey:finalFileKey,
        thumbnail_fileKey: thumbnailFileKey,
        posted_on: currentTimestampInSeconds,
        extraData:extraData
      };




        await clearCacheDirectory();
        ToastAndroid.show('Post updated successfully', ToastAndroid.SHORT);
  
     
        navigation.goBack();
      } else {

        throw new Error(response.data.errorMessage || 'Failed to update forum post');
      }
    } catch (error) {

      ToastAndroid.show("Error\nfailed to update forum post.", ToastAndroid.SHORT);
    } finally {
    
    }
  };
   const [loading1, setLoading1] = useState(false);
  
  const [loadingvideo, setLoadingvideo] = useState(false);

  const fetchMediaForPost = async (post) => {
    const mediaData = { forum_id: post.forum_id };
  
    const keysToFetch = [
      { id: 'main', fileKey: post.fileKey },
      { id: 'thumbnail', fileKey: post.thumbnail_fileKey },
      { id: 'author', fileKey: post.author_fileKey }
    ].filter(item => item.fileKey);
  
    const signedUrls = await fetchSignedUrls(keysToFetch, 'id', 'fileKey');
  
    const imageUrl = signedUrls.main;
    const videoUrl = signedUrls.main;
    const thumbnailUrl = signedUrls.thumbnail;
    const authorImageUrl = signedUrls.author;
  
    if (imageUrl) {
      mediaData.imageUrl = imageUrl;
  
      if (videoExtensions.some(ext => post.fileKey.toLowerCase().endsWith(ext))) {
        mediaData.videoUrl = videoUrl;
  
        if (thumbnailUrl) {
          mediaData.thumbnailUrl = thumbnailUrl;
          await new Promise(resolve => {
            Image.getSize(thumbnailUrl, (w, h) => {
              mediaData.aspectRatio = w / h;
              resolve();
            }, resolve);
          });
        } else {
          mediaData.thumbnailUrl = null;
          mediaData.aspectRatio = 1;
        }
  
      } else {
        // Not a video, so use the imageUrl to get aspect ratio
        await new Promise(resolve => {
          Image.getSize(imageUrl, (w, h) => {
            mediaData.aspectRatio = w / h;
            resolve();
          }, resolve);
        });
      }
    }
  
    if (authorImageUrl) {
      mediaData.authorImageUrl = authorImageUrl;
    }
  
    return { ...post, ...mediaData };
  };

  

  const videoExtensions = ['.mp4', '.mov', '.quicktime', '.avi', '.flv', '.wmv', '.mkv', '.webm', '.mpeg'];

  // const isVideo = (postData.fileKey && postData.fileKey.endsWith('.mp4'));
 
  const getDefaultImage = () => {
    if (userType=== "company") {
      return defaultImagecompany;
    } else if (profile?.gender === "Female") {
      return defaultImageFemale;
    } else {
      return defaultImage;
    }
  };
  
  const isVideo = fileType && fileType.startsWith('video');
  return (

    <>
                   {loading1 ? (

                      <View style={styles.noResultContainer}>
                      <ActivityIndicator size="large" color={isDark?"white":"#075cab"} 
 />
                            </View>

                ) : (
    <SafeAreaView   style={styles.container1} >

<View style={styles.header}>
    {/* Back Button */}
    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
      <Icon name="arrow-left" size={24}color={isDark?"white":"#075cab"} 
 />
    </TouchableOpacity>

    {/* Update Post Button */}
<TouchableOpacity 
  onPress={handlePostSubmission} 
  disabled={isLoading || loading || !isFormValid}
  style={[
    styles.buttonContainer,
    (!isFormValid || loading || isLoading) && styles.disabledButton // <- this ensures correct styling when disabled
  ]}
>
  {isLoading ? (
    <ActivityIndicator size="small" color="#fff" />
  ) : (
    <Text 
      style={[
        styles.button,
        (!isFormValid || loading || isLoading) && styles.disabledButtonText // <- disables text styling too
      ]}
    >
      Update
    </Text>
  )}
</TouchableOpacity>


  </View>
<View style={styles.dividerMain} />


  <ScrollView 
          showsVerticalScrollIndicator={false} 
          style={styles.scrollView}  
          onScrollBeginDrag={()=>Keyboard.dismiss()}
          contentContainerStyle={{paddingBottom: "100%" }} 
      
        >





   {overlayThumbnail && (
  <View style={{ position: 'absolute', top: -9999, left: -9999 }}>
    {overlayThumbnail}
  </View>
)}


     <View style={styles.profileContainer}>
  {imageUrl1 ? (
    <FastImage
      source={{ uri: imageUrl1 }}
      style={styles.profileImage}
      resizeMode={FastImage.resizeMode.cover}
    />
  ) : (
    <View style={[
      styles.profileImage,
      styles.profileInitialsContainer,
      { 
        backgroundColor: getColorForInitial(
          userType === 'company' 
            ? (profile?.company_name ? profile.company_name.charAt(0).toUpperCase() : '')
            : getInitials(profile?.first_name)
        )
      }
    ]}>
      <Text style={styles.profileInitialsText}>
        {userType === 'company'
          ? (profile?.company_name ? profile.company_name.charAt(0).toUpperCase() : '')
          : getInitials(profile?.first_name)}
      </Text>
    </View>
  )}
  <View style={styles.profileTextContainer}>
    <Text style={styles.profileName} numberOfLines={1} ellipsizeMode='tail'>
      {userType === 'company'
        ? profile?.company_name || ''
        : `${profile?.first_name || ''}`}
    </Text>
    <Text style={styles.profileCategory}>{profile?.category ||profile?.user_type }</Text>
  </View>
</View>
     






         <View style={styles.editorContainer}>
          <RichEditor
            ref={richTextRef}
            style={styles.editor}
            useContainer={false}
            scrollEnabled={true}
            initialContentHTML={postData.forum_body}
            placeholder="Share your thoughts, questions, or ideas..."
            onChange={(text) => handleChange("forum_body", text)}
            editorInitializedCallback={() => setEditorReady(true)} 
              editorStyle={{
                  cssText: `
                    * {
                      font-size: 15px !important;
                      line-height: 20px !important;
                      color: ${isDark ? 'white' : 'black'} !important;
                    }
                    p, div, ul, li, ol, h1, h2, h3, h4, h5, h6 {
                      margin: 0 !important;
                      padding: 2px !important;
                      color: ${isDark ? 'white' : 'black'} !important;
                    }
                    body {
                      padding: 0px !important;
                      margin: 0 !important;
                      background-color: ${isDark ? '#2c2c2e' : 'white'} !important;
                      color: ${isDark ? 'white' : 'black'} !important;
                    }
                    a {
                      color: ${isDark ? '#4da6ff' : 'blue'} !important;
                      text-decoration: underline !important;
                    }
                                        ol {
      list-style-type: decimal !important;
      margin-left: 20px !important;
    }
    ul {
      list-style-type: disc !important;
      margin-left: 20px !important;
    }
    li {
      margin-left: 10px !important;
    }
                  `
                }}
          />
          
                {editorReady && (
          <RichToolbar
            editor={richTextRef}
            iconTint={isDark ? 'white' : 'black'}
            selectedIconTint="#075cab"
            actions={[
              actions.setBold,
              actions.setItalic,
              actions.setUnderline,
              actions.insertBulletsList,
              actions.insertOrderedList,
              actions.insertLink,
            ]}
            onInsertLink={handleInsertLink}
            style={{
              backgroundColor: isDark ? '#222' : '#f5f5f5',
            }}
          />
        )}
     
        </View>
  
        {/* Custom Link Modal */}
        <Modal visible={showLinkModal} transparent={true} animationType="slide">
          <View style={[styles.modalContainer, { backgroundColor: isDark ? 'rgba(0,0,0,0.7)' : 'rgba(0,0,0,0.5)' }]}>
            <View style={[styles.modalContent, { backgroundColor: isDark ? '#333' : '#fff' }]}>
              <Text style={{ color: isDark ? 'white' : 'black', fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>
                Insert Link
              </Text>
              <Text style={{ color: isDark ? '#ccc' : '#666', marginBottom: 15 }}>
                Enter URL (must start with http:// or https://)
              </Text>
              <TextInput
                style={[styles.input, { 
                  color: isDark ? 'white' : 'black',
                  backgroundColor: isDark ? '#444' : '#f0f0f0'
                }]}
                value={linkUrl}
                onChangeText={setLinkUrl}
                autoFocus={true}
                keyboardType="url"
                placeholder="https://example.com"
                placeholderTextColor={isDark ? '#888' : '#999'}
              />
              <View style={styles.buttonRow}>
              <TouchableOpacity
    onPress={() => setShowLinkModal(false)}
    underlayColor={isDark ? '#444' : '#eee'}
    style={[styles.button, { backgroundColor: isDark ? '#555' : '#ddd' }]}
  >
    <Text style={{ color: isDark ? 'white' : 'black' }}>Cancel</Text>
  </TouchableOpacity>
  
  <TouchableOpacity 
    onPress={handleLinkSubmit}
    underlayColor="#0a7ac4"
    style={[styles.button, { backgroundColor: '#075cab' }]}
  >
    <Text style={{ color: 'white' }}>Insert</Text>
  </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

<ImagePickerSheet
        ref={actionSheetRef}
        fileKey={file || uploadedFile}
        onGallery={openGallery}
           onCamera={onCamera}
        onCancel={() => actionSheetRef.current?.hide()}
      
      />


{!(file || uploadedFile) && (
  <TouchableOpacity
    activeOpacity={1}
    style={styles.uploadButton}
    onPress={handleFileChange}
  >
        <Icon name="cloud-upload-outline" size={30} color={isDark?"white":"#000"}  />
                      <Text style={{  color: isDark ? 'white' : 'black',fontSize:11 }}>Click to upload </Text>
                  <Text style={{  color: isDark ? 'white' : 'black',fontSize:11 }}>Supported formats JPG, PNG, WEBP, MP4 </Text>
                   <Text style={{  color: isDark ? 'white' : 'black',fontSize:11 }}>(images 5MB, videos 10MB)</Text>
  </TouchableOpacity>
)}






<TouchableOpacity
  style={[
    styles.imageContainer,
    !(file || uploadedFile || loading || loadingvideo) && { height: 0 },
    (file || uploadedFile || loading || loadingvideo) && { height: 300 },
  ]}
  activeOpacity={1}
>
  {loading ? (
    <View style={styles.loaderOverlay}>
      <ActivityIndicator size="large" color="#fff" />
      <Text style={styles.loaderText}>
        {fileType?.startsWith('video') ? 'Uploading Video...' : 'Uploading Image...'}
      </Text>
    </View>
  ) : file || uploadedFile ? (
    <>
      {/* Delete Button */}
      <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteMedia}>
        <Icon name="close" size={20} color={isDark ? '#fff' : '#000'} />
      </TouchableOpacity>

      {/* Media Preview */}
 {mediaType === 'video' ? (

  <View
          style={{
            width: videoDimensions.width,
            height: videoDimensions.height,
            borderRadius: 10,
            overflow: 'hidden',
            backgroundColor: '#000',
            alignSelf: 'center',
            // marginTop: 20,
          }}
        >
  <Video1
    source={{ uri: videoUri || uploadedFile }}
      style={{ width: '100%', height: '100%' }}
     
    resizeMode="contain"
    muted
    onLoad={handleLoad}
  />
  </View>
) : (
  <FastImage
    source={{ uri: imageUri || uploadedFile }}
    style={styles.mediaPreview}
    resizeMode="contain"
  />
)}
    </>
  ) : null}


</TouchableOpacity>


<View style={{ flexDirection: 'row', justifyContent: 'space-around',marginTop:10}}>
<TouchableOpacity 
  onPress={handlePostSubmission} 
  disabled={isLoading || loading || !isFormValid}
  style={[
    styles.buttonContainer1, 
    (isLoading || loading || !isFormValid) && styles.disabledButton
  ]}
>
  {isLoading  ? (
    <ActivityIndicator size="small" color="#fff" />
  ) : (
    <Text  style={[
    styles.buttonTextdown,
    (!isFormValid || loading || isLoading) && styles.disabledButtonText,
  ]} >Update</Text>
  )}
</TouchableOpacity>


       
  <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.buttonContainer1,{borderColor:'#FF0000', borderColor: isDark?"white":"#FF0000", borderColor: isDark?"white":"#FF0000",

}]}>
    <Text style={[styles.buttonTextdown,{color:'#FF0000', color: isDark?"white":"#FF0000",
}]}  >Cancel</Text>
  </TouchableOpacity>



</View>


   
    

<Message1
  visible={modalVisible}
  onClose={() => setModalVisible(false)}

  onOk={handleOk}
  title={modalTitle}
  message={modalMessage}
  iconType={modalIconType}
/>



<Message3
  visible={showModal}
  onClose={() => setShowModal(false)}  // Optional if you want to close it from outside
  onCancel={handleStay}  // Stay button action
  onOk={handleLeave}  // Leave button action
  title="Are you sure?"
  message="Your updates will be lost if you leave this page. This action cannot be undone."
  iconType="warning"  // You can change this to any appropriate icon type
/>
</ScrollView>
    </SafeAreaView>



                )}
                </>         
  );
};

const getStyles = (isDark) =>StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor:isDark?"black":"whitesmoke",
       elevation:1
  },
buttonContainer1: {
  borderColor: isDark?"white":"#ccc",
  width: 80,
  paddingVertical: 4,
  paddingHorizontal: 5,
  borderRadius: 20,
  alignItems: 'center',
  alignSelf: 'center',
  borderColor: '#075cab',
  borderWidth: 0.5,
  backgroundColor:isDark?"black":"#fff",

  // iOS shadow
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.25,
  shadowRadius: 4,

  // Android shadow
  elevation: 6,
  
},
editorContainer: {
  marginBottom: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  button1: {
  paddingVertical: 10,
  paddingHorizontal: 20,
  borderRadius: 5,
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 100,
  marginTop:10
},
  editor: {
    borderRadius: 20,
  marginBottom: 5,
  minHeight: 200,
  maxHeight: 200,
  overflow: 'hidden', // important for rounded corners
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    padding: 20,
    borderRadius: 10,
  },
disabledButton: {
  backgroundColor:isDark?"black":"#fff",

  borderColor: isDark?"white":"#ccc",
  shadowOpacity: 0,
  elevation: 0,
},
  disabledButton1: {
    backgroundColor:isDark?"black":"#fff",
    borderColor: '#ccc',
    shadowOpacity: 0,
    elevation: 0,
  },
  disabledButtonText: {
    color: '#ccc',
  },
  buttonTextdown:{
    textAlign: 'center',
    fontSize: 15,
    color: isDark?"white":"#075cab",
    fontWeight: '500',
  },

  container1: {
    flex: 1,

    backgroundColor:isDark?"black":"whitesmoke",
  },
  noResultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor:isDark?"black":"whitesmoke",
  },
  uploadButton: {
  justifyContent: 'center',
  alignItems: 'center',
  padding: 20,
  marginTop: 10,
  borderWidth: 1,
  borderColor: 'gray',
  borderStyle: 'dotted', // 🔹 makes the border dotted
  backgroundColor: isDark ? '#2c2c2e' : 'white', 
  borderRadius: 15
}
,
  title: {
    marginBottom: 5,

    color: isDark?"white":"black",
    fontSize: 15,
    fontWeight: '500',
  },
  inputContainer: {
    marginBottom: 15,
    color: isDark?"white":"black",
  },
  input: {
    borderWidth: 1,

    borderColor: isDark ? '#2c2c2e' : '#ccc', 
    borderRadius: 15,
    padding: 10,
    fontSize: 16,
    textAlignVertical: 'top', // Align text to the top for multiline
    color: 'black',
    textAlign: 'justify',
    color: isDark ? 'white' : 'black',
    backgroundColor: isDark ? '#2c2c2e' : 'white', 

  },
  cancel: {
    color: "black"
  },

  heading: {
    fontSize: 20,
    fontWeight: '500',
    marginBottom: 20,
    color: "#075cab",
  },



  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',

    backgroundColor: isDark?"black":"whitesmoke",
    marginBottom: 20,
  },
    scrollView: {
    flex: 1,
    padding: 10
  },

   dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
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
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 25,
    marginRight: 10,
  },
    initialsContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 50, // adjust based on your image style
  },
  initialsText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },

  profileTextContainer: {
    justifyContent: 'center',
  },
  profileName: {
   fontSize: 16,
    color: isDark?"white":"black",
       fontWeight: "500",
    
        color: isDark ? "white" : 'black',
        flexShrink: 1, // Allow text to shrink
        marginRight: 8, // Add some space between name and timestamp
        maxWidth: '100%', // Limit width to prevent timestamp from being pushed out
  
  },
  profileCategory: {
    fontSize: 13,
    color: isDark?"white":"#777",
    fontWeight: '300'
  },
  title: {
    fontSize: 15,
    fontWeight: '500',
    marginVertical: 10,
  },
  mediaPreview: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
    resizeMode: 'cover',
  },
  deleteButton: {
    position: 'absolute',
    top: 0,
    right: 10,
   backgroundColor:isDark?"black":"#fff",
    borderRadius: 20,
    padding: 4,
    zIndex: 2,
  },
  loaderOverlay: {
    position: 'absolute',
    zIndex: 3,
 
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  loaderText: {
    color:isDark?"white":'#000',
    marginTop: 6,
    fontSize: 16,
    fontWeight: 'bold',
  },
imageContainer: {
  width: '100%',
  height: 220,
  borderRadius: 12,


  justifyContent: 'center',
  alignItems: 'center',
  marginTop: 20,
  position: 'relative',
  overflow: 'hidden',

},
  buttonContainer: {
    backgroundColor: '#075cab',

    backgroundColor:isDark?"black":"#075cab",
    paddingVertical: 5,
    borderRadius: 6,


    alignItems: 'center',
    paddingHorizontal: 20,
  },
  button: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '500',
  },
  buttonText: {
    color: '#FF0000',
    fontWeight: '600',
    fontSize: 16,
  },

  butttonDelte: {
    alignSelf: 'center', // Centers the button
    width: 90, // Adjusts the button width to be smaller
    paddingVertical: 5,

    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#FF0000',
    borderWidth: 1,
    marginVertical: 10,
   
  },
  backButton: {
    paddingVertical: 5,
    borderRadius: 6,


    alignItems: 'center',
    paddingHorizontal: 0,
    
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,

    paddingVertical: 5,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },

});

export default AdminForumEditScreen

