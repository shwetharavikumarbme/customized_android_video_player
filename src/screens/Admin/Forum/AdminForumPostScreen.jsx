

import React, { useState, useEffect, useCallback, useRef, useContext, useMemo } from 'react';
import { View, Image, StyleSheet, ToastAndroid, TouchableOpacity, Text, ScrollView, TextInput, Alert, SafeAreaView, ActivityIndicator, Modal, Keyboard, InteractionManager, TouchableHighlight, KeyboardAvoidingView, Dimensions } from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';

import { useFocusEffect, useNavigation } from '@react-navigation/native';

import { actions, RichEditor, RichToolbar } from 'react-native-pell-rich-editor';
import RNFS from 'react-native-fs';

import Video from 'react-native-video';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getVideoMetaData } from 'react-native-create-thumbnail';
import Message3 from '../../../components/Message3';
import FastImage from 'react-native-fast-image';
import ImagePicker from 'react-native-image-crop-picker';
import ImageResizer from 'react-native-image-resizer';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { createThumbnail } from "react-native-create-thumbnail";

import defaultImageFemale from '../../../images/homepage/female.jpg';
import defaultImagecompany from '../../../images/homepage/buliding.jpg'
import defaultImage from '../../../images/homepage/dummy.png';

import * as Compressor from 'react-native-compressor';
import Icon1 from 'react-native-vector-icons/MaterialCommunityIcons';
import ThumbnailWithPlay from '../../Forum/videoplay';
import api from '../../../apiClient';
import { UserContext } from '../../../UserContext';



import { useTheme } from '../../ThemeContext';
import ImagePickerSheet from '../../../components/ImagePickerSheet';
import fetchSignedUrls from '../../../components/fetchSignedUrls';
import { EventRegister } from 'react-native-event-listeners';
import { getColorForInitial, getInitials } from '../../../assets/DefaultNames';
import { cleanForumBody } from '../../../components/Utils';
// Function to convert a local URI to a Blob
async function uriToBlob(uri) {
  const response = await fetch(uri);
  const blob = await response.blob();
  return blob;
}

const AdminForumPostScreen = () => {
  const navigation = useNavigation();
  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);

  // Media states
  const [mediaUri, setMediaUri] = useState(null);
  const [mediaType, setMediaType] = useState(null);
  const [profile, setProfile] = useState(null);
  const [imageUri, setImageUri] = useState(null);
  const [videoUri, setVideoUri] = useState(null);

  const [imageUrl, setImageUrl] = useState(null);
  // Form data state
  const [postData, setPostData] = useState({
    forum_body: '',
    fileKey: '',
    extraData:'',
    thumbnail_fileKey:''
  });
 
  const [selectedFileName, setSelectedFileName] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);  // Track if there are changes
  const [showModal, setShowModal] = useState(false);

  const scrollViewRef = useRef(null); // Create a ref for the ScrollView

  const [isModalVisibleImage, setModalVisibleImage] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [file, setFile] = useState(null);
  const [fileType, setFileType] = useState('');

  const [loading1, setLoading1] = useState(false);
  const [loading, setLoading] = useState(false);
const {userId,userType}=useContext(UserContext)

  useEffect(() => {
    const bodyChanged = postData.forum_body.trim() !== '';
    const filekey = postData.fileKey.trim() !== ''; // This line is most likely the issue
    const thumbnail_fileKey = postData.thumbnail_fileKey.trim() !== ''; // This line is most likely the issue
    setHasChanges(  bodyChanged || filekey || thumbnail_fileKey);
  }, [postData]);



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
          setImageUrl(urls[key]);
        } else {
          setImageUrl(null);
        }
      } else {
        setImageUrl(null);
      }
    }
  } catch (error) {
    console.error('Error fetching profile:', error);
    setImageUrl(null);
  } finally {
    setLoading1(false);
  }
};

     useEffect(() => {
       if (userId) {
         fetchProfile();
       }
     }, [userId]); // Runs when userid changes
   
   


  useEffect(() => {

  }, [imageUrl]);
  const toggleModal = useCallback(() => setModalVisibleImage(!isModalVisibleImage), [isModalVisibleImage]);

  const handleCancel = () => {
    toggleModal();
    navigation.navigate('ForumPost', { postData, mediaUri });
  };



  const [isFormValid, setIsFormValid] = useState(false); // Track form validity
const stripHtmlAndCheckContent = (htmlString) => {
  const plainText = htmlString
    .replace(/<[^>]+>/g, "")       // Remove HTML tags
    .replace(/&nbsp;/g, " ")       // Replace non-breaking spaces with normal spaces
    .trim();                       // Trim normal spaces
  return plainText.length > 0;
};

useEffect(() => {
  const isValid = stripHtmlAndCheckContent(postData.forum_body);
  setIsFormValid(isValid);
}, [postData.forum_body]);


  const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB in bytes
  const MAX_VIDEO_SIZE = 10 * 1024 * 1024; // 10MB in bytes

  


 
  





const handleVideoSelection = async (selectedFile) => {
  setVideoUri(selectedFile.uri);
  setMediaType('video');


    compressVideo(selectedFile.uri, selectedFile);

};
const openGallery = () => {
  launchImageLibrary(
    {
      mediaType: 'mixed',
      selectionLimit: 1,
      includeExtra: true,
    },
    async (response) => {
      if (response.didCancel || response.errorMessage) return;

      const selectedFile = response.assets?.[0];
setSelectedFileMeta(selectedFile); // ✅ full metadata object

      if (!selectedFile?.type) {
        ToastAndroid.show('Invalid file selected.', ToastAndroid.SHORT);
        return;
      }

      try {
        // ✅ Handle Video First
        if (selectedFile.type.startsWith('video')) {
          let durationInSeconds = selectedFile.duration;

          // Fallback for iOS where duration may be undefined
          if (!durationInSeconds) {
            try {
              const meta = await getVideoMetaData({ url: selectedFile.uri });
              durationInSeconds = meta.duration ? meta.duration / 1000 : 0;
            } catch (e) {
              ToastAndroid.show("Couldn't determine video duration.", ToastAndroid.SHORT);
              return;
            }
          }

          if (durationInSeconds > MAX_VIDEO_DURATION) {
            ToastAndroid.show('Video must be 30 minutes or less.', ToastAndroid.SHORT);
            actionSheetRef.current?.hide(); // 👈 Close sheet here

            return;
          }

          handleVideoSelection(selectedFile);
          actionSheetRef.current?.hide(); // 👈 Close sheet here
        }
        // ✅ Handle Image Next
        else if (selectedFile.type.startsWith('image')) {
          try {
            const originalFileStat = await RNFS.stat(selectedFile.uri);
            const maxWidth = 1080;
            const maxHeight = 1080;

            const compressedImage = await ImageResizer.createResizedImage(
              selectedFile.uri,
              Math.min(selectedFile.width, maxWidth),
              Math.min(selectedFile.height, maxHeight),
              'JPEG',
              100,
              0
            );

            const compressedFileStat = await RNFS.stat(compressedImage.uri);
            const compressedFileSizeMB = (compressedFileStat.size / (1024 * 1024)).toFixed(2);

            if (compressedFileStat.size > MAX_IMAGE_SIZE) {
              ToastAndroid.show("Compressed image size shouldn't exceed 5MB.", ToastAndroid.SHORT);
              await cleanUpFile(compressedImage.uri);
              return;
            }

            setFile({ ...selectedFile, uri: compressedImage.uri });
            setFileType('image/jpeg');
            setImageUri(compressedImage.uri);
            actionSheetRef.current?.hide(); // 👈 Close sheet here
          } catch (error) {
            ToastAndroid.show('Failed to process image.', ToastAndroid.SHORT);
          }
        }
        // ❌ Unsupported file type
        else {
          ToastAndroid.show('Unsupported file type. Please select an image or video.', ToastAndroid.SHORT);
        }
      } catch (error) {
     
        ToastAndroid.show('Something went wrong. Please try again.', ToastAndroid.SHORT);
      }
    }
  );
};




const MAX_VIDEO_DURATION = 30 * 60; // 30 minutes in seconds
const onCamera = (type = 'mixed') => {
  launchCamera(
    {
      mediaType: type, // 'photo' or 'video'
      cameraType: 'back',
      quality: 0.8,
      videoQuality: 'high',
      saveToPhotos: false,
      durationLimit: 1800,
    },
    async (response) => {
          if (response?.errorCode === 'camera_unavailable' || 
          response?.errorCode === 'permission' || 
          response?.errorMessage?.toLowerCase().includes('permission')) {
        ToastAndroid.show('Please grant camera permission to use this feature', ToastAndroid.LONG);
        return;
      }
      if (response.didCancel || response.errorMessage) return;

      const capturedFile = response.assets?.[0];
      if (!capturedFile?.type) {
        ToastAndroid.show('Invalid capture.', ToastAndroid.SHORT);
        return;
      }

      try {
        if (capturedFile.type.startsWith('video')) {
          // Handle video
          const stat = await RNFS.stat(capturedFile.uri);
          const sizeMB = (stat.size / (1024 * 1024)).toFixed(2);

          let duration = capturedFile.duration;
          if (!duration) {
            const meta = await getVideoMetaData({ url: capturedFile.uri });
            duration = meta.duration ? meta.duration / 1000 : 0;
          }

          if (duration > MAX_VIDEO_DURATION) {
            ToastAndroid.show('Video must be 30 minutes or less.', ToastAndroid.SHORT);
            return;
          }

          handleVideoSelection(capturedFile);
        } else if (capturedFile.type.startsWith('image')) {
          // Handle image
          const stat = await RNFS.stat(capturedFile.uri);
          const compressed = await ImageResizer.createResizedImage(
            capturedFile.uri,
            Math.min(capturedFile.width, 1080),
            Math.min(capturedFile.height, 1080),
            'JPEG',
            100,
            0
          );

          const compressedStat = await RNFS.stat(compressed.uri);
          if (compressedStat.size > MAX_IMAGE_SIZE) {
            ToastAndroid.show("Compressed image size shouldn't exceed 5MB.", ToastAndroid.SHORT);
            await cleanUpFile(compressed.uri);
            return;
          }

          setFile({ ...capturedFile, uri: compressed.uri });
          setFileType('image/jpeg');
          setImageUri(compressed.uri);
        } else {
          ToastAndroid.show('Unsupported file type.', ToastAndroid.SHORT);
        }

        actionSheetRef.current?.hide();
      } catch (err) {
        console.error(err);
        ToastAndroid.show('Error capturing media.', ToastAndroid.SHORT);
      }
    }
  );
};




// Updated video compression function
const compressVideo = async (videoUri, video = null) => {
  setIsCompressing(true);
  setLoading(true);

        ToastAndroid.show("Uploading video, please wait...",ToastAndroid.SHORT)

  try {
    const originalFileStat = await RNFS.stat(videoUri);
    const originalSizeMB = (originalFileStat.size / (1024 * 1024)).toFixed(2);
 
    const compressedUri = await Compressor.Video.compress(videoUri, {
      compressionMethod: 'auto',
      quality: 'high',
    });

    const compressedFileStat = await RNFS.stat(compressedUri);
    const compressedSizeMB = (compressedFileStat.size / (1024 * 1024)).toFixed(2);
    
    if (compressedFileStat.size > MAX_VIDEO_SIZE) {

      ToastAndroid.show("Video too large, upload 10MB or less", ToastAndroid.SHORT);
      setFile(null);
      return;
    }

    setFile({
      uri: compressedUri,
      type: video?.type || 'video/mp4',
      name: video?.name || 'compressed_video.mp4',
    });
    setFileType(video?.type || 'video/mp4');

  } catch (error) {
    console.error('Compression error:', error);
  } finally {
    
    setIsCompressing(false);
    setLoading(false);
  }
};


  

const actionSheetRef = useRef();
const handleFileChange = () => {
  actionSheetRef.current?.show();
};

  
  
  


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

const handleUploadFile = async () => {
  setLoading(true);

  if (!file) {
    // ToastAndroid.show("No file selected.", ToastAndroid.SHORT);
    setLoading(false);
    return null;
  }

  try {
    const fileStat = await RNFS.stat(file.uri);
    const fileSize = fileStat.size;
    const fileType = file.type || "application/octet-stream";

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
    const fileBlob = await uriToBlob(file.uri);
    const uploadRes = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": fileType },
      body: fileBlob,
    });

    if (uploadRes.status !== 200) {
      throw new Error("Failed to upload file to S3");
    }

    let thumbnailFileKey = null;

    // Upload thumbnail only for videos
    if (fileType.startsWith("video/")) {
      const thumbnailBlob = await generateVideoThumbnail(file.uri);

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


  const cleanUpFile = async (uri) => {
    try {
      const fileStat = await RNFS.stat(uri);
      const fileSize = fileStat.size;
      const isFileExists = await RNFS.exists(uri);

      if (isFileExists) {
        // Clean up the individual file first
        await RNFS.unlink(uri);
  
      } else {
    
      }
    } catch (error) {

    }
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


  const getDefaultImage = () => {
    if (userType === "company") {
      return defaultImagecompany;
    } else if (profile?.gender === "Female") {
      return defaultImageFemale;
    } else {
      return defaultImage;
    }
  };
  
 const [loadingvideo, setLoadingvideo] = useState(false);








const handlePostSubmission = async () => {
  setHasChanges(true);
  setLoading(true);

  try {
    setHasChanges(false);
    const uploadedFileKey = await handleUploadFile();
    const cleanedBody = cleanForumBody(postData.forum_body);

    // Prepare extraData object if file exists
    let extraData = null;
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

    const postPayload = {
      command: "postInForum",
      user_id: userId,
      forum_body: cleanedBody,
      fileKey: uploadedFileKey?.fileKey || null,
      thumbnail_fileKey: uploadedFileKey?.thumbnailFileKey || null,
      extraData: extraData
    };


    const res = await api.post('/postInForum', postPayload);

    if (res.data.status === 'success') {
      await clearCacheDirectory();
      setTimeout(() => {
        setPostData({ title: '', resource_body: '', fileKey: '', thumbnail_fileKey: '' });
        setFile(null);
        setImageUri(null);
        setVideoUri(null);
        setMediaUri(null);
        setMediaType(null);
        setProfile(null);
        setImageUrl(null);
      }, 500);
      ToastAndroid.show("Post submitted successfully", ToastAndroid.SHORT);
      navigation.goBack('')
    } else {
      ToastAndroid.show("Failed to submit post", ToastAndroid.SHORT);
    }
  } catch (error) {

    ToastAndroid.show("You might not have internet access", ToastAndroid.SHORT);
  } finally {
    setLoading(false);
    setHasChanges(false);
  }
};


  



  
  const [editorReady, setEditorReady] = useState(false);

  const richTextRef = useRef(null);

  const [useContainer, setUseContainer] = useState(true);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkUrl, setLinkUrl] = useState('https://example.com');

  const handleInsertLink = () => {
    setShowLinkModal(true);
  };

  const handleLinkSubmit = () => {
    insertLink(linkUrl);
    setShowLinkModal(false);
  };

  const insertLink = (url) => {
    if (!url) return;
    let formattedUrl = url.trim();
    if (!formattedUrl.match(/^https?:\/\//i)) {
      formattedUrl = 'https://' + formattedUrl;
    }
    richTextRef.current?.insertLink(formattedUrl, formattedUrl);
  };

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

  useFocusEffect(
    React.useCallback(() => {
      if (scrollViewRef.current) {
        scrollViewRef.current.scrollTo({ y: 0, animated: true });
      }
    }, [])
  );


  const clearFile = () => {
    setFile(null);
  };


    const [videoDimensions, setVideoDimensions] = useState({ width: 0, height: 0 });

  const screenWidth = Dimensions.get('window').width;

  const handleLoad = (data) => {
    const { width, height } = data.naturalSize;

    // If vertical
    if (height > width) {
      setVideoDimensions({
        width: 200,
        height: 300,
      });
    } else {
      // Horizontal
      setVideoDimensions({
        width: screenWidth - 40, // Full width with padding
        height: (screenWidth - 40) * (9 / 16), // 16:9 ratio
      });
    }
  };


  return (

    <>
    {loading1 ? (
      <View style={styles.noResultContainer}>
        <ActivityIndicator size="large" color={isDark ? "white" : "#075cab"} />
      </View>
    ) : (
      <SafeAreaView style={styles.container}>
        {/* Post Button */}
        <View style={styles.headerContainer}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="close" size={24} color={isDark ? "white" : "#075cab"} />
          </TouchableOpacity>
          <TouchableOpacity
  onPress={handlePostSubmission}
  style={[
    styles.buttonContainer,
    (!isFormValid || loading || isCompressing) ? styles.disabledButton : null,
  ]}
  disabled={!isFormValid || loading || isCompressing}
>
  {loading ? (
    <ActivityIndicator size="small" color="#ffffff" />
  ) : (
    <Text style={styles.buttonText}>Post</Text>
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
  {imageUrl ? (
    <FastImage
      source={{ uri: imageUrl }}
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
        : `${profile?.first_name || ''} ${profile?.last_name || ''}`}
    </Text>
    <Text style={styles.profileCategory}>{profile?.user_type}</Text>
  </View>
</View>
  
          <View>
            <View style={styles.editorContainer}>
              <RichEditor
                ref={richTextRef}
                useContainer={false}
                        scrollEnabled={true} // Enable internal scrolling
                style={[styles.editor]}
                pasteAsPlainText={false}
                initialContentHTML={postData.forum_body}
                editorInitializedCallback={() => setEditorReady(true)} 
                placeholder="Share your thoughts, questions, or ideas..."
                onChange={(text) => handleChange("forum_body", text)}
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
  
            {!file && (
              <TouchableOpacity
                onPress={handleFileChange}
                style={[styles.mediaContainer, selectedFileName && { display: 'none' }]}
              >
                <Icon1 name="cloud-upload-outline" size={30} color={isDark ? "white" : "#000"} />
                <Text style={{ color: isDark ? 'white' : 'black', fontSize: 11 }}>Click to upload </Text>
                <Text style={{ color: isDark ? 'white' : 'black', fontSize: 11 }}>Supported formats JPG, PNG, WEBP, MP4 </Text>
                <Text style={{ color: isDark ? 'white' : 'black', fontSize: 11 }}>(images 5MB, videos 10MB)</Text>
              </TouchableOpacity>
            )}
          </View>
     
<View style={{ marginVertical: 0, width: '100%', height: '100%' }}>

            {file && (
              <TouchableOpacity onPress={clearFile}>
                <Text style={[styles.clear, { textAlign: 'right' }]}>
                  <Ionicons name="close" size={24} color={isDark ? "white" : "black"} />
                </Text>
              </TouchableOpacity>
            )}
  
            {file && fileType.startsWith('image') && (
              <FastImage
                source={{ uri: file.uri }}
    style={{ width: '100%', height: 300 }} 
                resizeMode={FastImage.resizeMode.contain}
              />
            )}
{file && fileType.startsWith('video') && (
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
        <Video
          source={{ uri: file.uri }}
          style={{ width: '100%', height: '100%' }}
          resizeMode="contain"
   muted={true}
          onLoad={handleLoad} // detects video dimensions
        />
      </View>
)}

  
       
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 10 }}>
              <TouchableOpacity
                onPress={handlePostSubmission}
                style={[
                  styles.buttonContainer1,
                  (!isFormValid || loading || isCompressing) ? styles.disabledButton1 : null,
                ]}
                disabled={!isFormValid || loading || isCompressing}
              >
                {loading ? (
                  <ActivityIndicator size="small" color={isDark ? "white" : "#ffffff"} />
                ) : (
                  <Text style={[
                    styles.buttonTextdown,
                    (!isFormValid || loading || isCompressing) && styles.disabledButtonText,
                  ]}>Post</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => navigation.goBack()} 
                style={[styles.buttonContainer1, {borderColor: isDark ? "white" : "#FF0000"}]}
              >
                <Text style={[styles.buttonTextdown, {color: isDark ? "white" : "#FF0000"}]}>Cancel</Text>
              </TouchableOpacity>
  
              {loadingvideo && (
                <View style={{
                  position: 'absolute',
                  top: 0, left: 0, right: 0, bottom: 0,
                  justifyContent: 'center',
                  alignItems: 'center',
                  zIndex: 999,
                }}>
                  <ActivityIndicator size="small" color="gray" />
                  <Text style={{ color: 'gray', marginTop: 10 }}>Uploading...</Text>
                </View>
              )}
            </View>
          </View>
        </ScrollView>
       
        <ImagePickerSheet
          ref={actionSheetRef}
          fileKey={file}
          onGallery={openGallery}
          onCamera={onCamera}
          onCancel={() => actionSheetRef.current?.hide()}
        />
        
    
        
        <Message3
          visible={showModal}
          onClose={() => setShowModal(false)}
          onCancel={handleStay}
          onOk={handleLeave}
          title="Are you sure ?"
          message="Your updates will be lost if you leave this page. This action cannot be undone."
          iconType="warning"
        />
      </SafeAreaView>
    )}
  </>

  );
};

const getStyles = (isDark) =>StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:isDark?"black":"whitesmoke",
  //  padding:10
  },
  mediaIconContainer: {
    position: 'absolute',
    top: 10, // Adjust based on your design
    right: 10, // Adjust based on your design
    zIndex: 10, // Ensure the icon is above the TextInput
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},

  modalContent: {
    width: '100%',
    padding: 20,
    borderRadius: 10,
  },
  input: {
    height: 40,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  button: {
  paddingVertical: 10,
  paddingHorizontal: 20,
  borderRadius: 5,
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 100,
  marginTop:10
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
  noResultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor:isDark?"black":"whitesmoke",
  },
  inputContainer: {
    position: 'relative', // Enables absolute positioning for child elements
  },
  fileKeyContainer: {
    flexDirection: 'row',             // Aligns the text and delete icon horizontally
    justifyContent: 'space-between',  // Space between the file key text and delete icon
    alignItems: 'center',             // Centers the items vertically
    marginVertical: 10,               // Adds vertical space between the file key and other elements
    paddingHorizontal: 15,            // Adds padding to the left and right sides for better spacing
  },

  disabledButton1: {
    backgroundColor: '#fff',
    borderColor: '#ccc',
    shadowOpacity: 0,
    elevation: 0,
  },
  disabledButtonText: {
    color: '#ccc',
  },

  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 6,
},
  fileKeyText: {
    fontSize: 13,
    color: '#333',
    flex: 1,                           // Ensures text takes available space, pushing delete icon to the right
    marginRight: 10,
  },
  loaderContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center', // Centers the content vertically
    alignItems: 'center', // Centers the content horizontally
    // backgroundColor: 'rgba(0, 0, 0, 0.5)', // Optional: Adds a semi-transparent overlay
  },
  buttonTextdown:{
    textAlign: 'center',
    fontSize: 15,
    color: isDark?"white":"#075cab",

    fontWeight: '500',
  },
  loaderText: {
    marginTop: 10, // Adds space between the loader and the text
    color: 'black', // Change the text color to be visible on the overlay
    fontSize: 16,
    fontWeight: 'bold',
  },

  buttonContainer1: {
    width: 80,
    paddingVertical: 4,
    paddingHorizontal: 5,
    borderRadius: 20,
    alignItems: 'center',
    alignSelf: 'center',
    borderColor: '#075cab',
    borderColor:isDark?"white":"#075cab",
    borderWidth: 0.5,
   backgroundColor:isDark?"black":"white",
  
    // iOS shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  
    // Android shadow
    elevation: 6,
    
  },
editorContainer: {
  padding:10,
  marginBottom: 20,
  backgroundColor:isDark?"black":"white",
},
editor: {
  borderRadius: 20,
  marginBottom: 5,

  minHeight: 200,
  maxHeight: 200,
  overflow: 'hidden', // important for rounded corners

},
  deleteIcon: {
    padding: 5,
    marginLeft: 10,
  },
  scrollView: {
    flex: 1,
    padding: 10
  },
  mediatext: {
    color: 'gray',
    fontWeight: '500',
    fontSize: 16,
    marginHorizontal: 5,
    color: 'black',
  },
  mediaContainer1: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  mediaContainer: {
    justifyContent: 'center',
  alignItems: 'center',
  padding: 20,
  marginTop: 10,
  borderWidth: 1,
  borderColor: 'gray',
  borderStyle: 'dotted', // 🔹 makes the border dotted
 
  backgroundColor: isDark ? '#2c2c2e' : 'white', 
  borderRadius: 15
  },
  backButton: {
    // backgroundColor: '#075cab',
    // backgroundColor:isDark?"black":"#075cab",
    paddingVertical: 5,
    borderRadius: 6,


    alignItems: 'center',
    paddingHorizontal: 0,


  }
  ,

  mediaPreviewContainer: {
    position: 'relative',
    width: '100%',
    backgroundColor: 'white',
    alignItems: 'center',
    marginBottom: 50,  // Adjust the bottom margin if needed
  },
  modalContainerImage: {
    flex: 1,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',

  },
  closeButton1: {
    position: 'absolute',
    top: 60,
    right: 20,
    
  },
  modalImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  mediaWrapper: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mediaPreview: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',

  },
  spaceAtBottom: {
    height: 20,  // Space at the bottom (adjust as needed)
  },
  deleteIcon: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 25,
    marginRight: 10,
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
  // input: {
  //   borderColor: '#ccc',
  //   // borderWidth: 1,
  //   borderRadius: 6,
  //   padding: 10,
  //   marginBottom: 10,
  //   fontSize: 16,
  //   color: 'black',
  // },

  input: {
    borderWidth: 1,

    borderColor: isDark ? '#2c2c2e' : '#ccc', 
    borderRadius: 15,
    padding: 10,
    fontSize: 15,
    textAlignVertical: 'top', // Align text to the top for multiline
    color: 'black',
    textAlign: 'justify',
    color: isDark ? 'white' : 'black',
    backgroundColor: isDark ? '#2c2c2e' : 'white', 

  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,

    paddingVertical: 5,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  
  },

  buttonContainer: {
    backgroundColor: '#075cab',

    backgroundColor:isDark?"black":"#075cab",
    paddingVertical: 5,
    borderRadius: 6,


    alignItems: 'center',
    paddingHorizontal: 20,
  },
  disabledButton: {
    backgroundColor: '#ccc',

  },
  buttonText: {
    fontSize: 15,
    fontWeight:'500',
    color: isDark?"white":"white",
  },
  
  selectedFileContainer: {

  alignItems: 'center',
  alignSelf: 'center',
  marginTop: 20,
  padding: 10, // Add padding for better spacing
  borderRadius: 8, // Rounded corners
  width: '100%', // Make the file display container responsive
  maxWidth: 350, // Max width for large screens
},

fileInfoContainer: {
  flexDirection: 'row', // Align file description icon and text in a row
  alignItems: 'center',

},

iconStyle: {
  marginRight: 10, // Space between the icon and text
  color: 'black', // Icon color matching the border and background
},

selectedFileText: {
  fontSize: 16,
  fontWeight: '500', // Medium weight for the text
  color: 'black', // A darker shade of blue for the file name
  flexShrink: 1, // Allow text to wrap if it's too long
},

deleteIconContainer: {
  padding: 5,
  marginLeft: 10, // Add some space between the text and the close icon
  alignSelf: 'flex-end', // Align the close icon to the right
},
selectedFileContainer: {
  flex: 1,  // Ensure it fills the screen
  justifyContent: 'center',  // Center content vertically
  alignItems: 'center',  // Center content horizontally
  position: 'relative',  // Position delete icon at the top
  padding: 20,
},
fileInfoContainer: {
  alignItems: 'center',  // Center the file info and icon
},
selectedFileText: {
  marginTop: 10,
  fontSize: 16,
  color: '#333',
},
deleteIconContainer: {
  position: 'absolute',
  top: 10, // Place delete icon at the top
  right: 10, // Right-aligned
  backgroundColor: 'white',  // Optional: to create contrast
  padding: 5,
  borderRadius: 20,
},

});










export default AdminForumPostScreen

