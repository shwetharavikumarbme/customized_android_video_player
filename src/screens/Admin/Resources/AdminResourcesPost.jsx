


import React, { useState, useEffect, useCallback, useRef, useContext, useMemo } from 'react';
import { View, Image, Button, StyleSheet, ToastAndroid, TouchableOpacity, Text, ScrollView, TextInput, Alert, SafeAreaView, ActivityIndicator, Modal, Keyboard, KeyboardAvoidingView, Dimensions, DeviceEventEmitter } from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';

import ReactNativeBlobUtil from 'react-native-blob-util';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

import { Buffer } from 'buffer';
import RNFS from 'react-native-fs';
import DocumentPicker from 'react-native-document-picker';
import Video from 'react-native-video';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getVideoMetaData } from 'react-native-create-thumbnail';
import Message3 from '../../../components/Message3';
import FastImage from 'react-native-fast-image';

import ImageResizer from 'react-native-image-resizer';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { createThumbnail } from "react-native-create-thumbnail";

import * as Compressor from 'react-native-compressor';
import Icon1 from 'react-native-vector-icons/MaterialCommunityIcons';
import ThumbnailWithPlay from '../../Forum/videoplay';
import api from '../../../apiClient';
import { UserContext } from '../../../UserContext';



import { useTheme } from '../../ThemeContext';
import ImagePickerSheet from '../../../components/ImagePickerSheet';
import fetchSignedUrls from '../../../components/fetchSignedUrls';
import { actions, RichEditor, RichToolbar } from 'react-native-pell-rich-editor';
import { getColorForInitial, getInitials } from '../../../assets/DefaultNames';
import { cleanForumBody } from '../../../components/Utils';
// Function to convert a local URI to a Blob
async function uriToBlob(uri) {
  const response = await fetch(uri);
  const blob = await response.blob();
  return blob;
}

const AdminResourcesPost = () => {
  const navigation = useNavigation();
 

  // Media states
  const [mediaUri, setMediaUri] = useState(null);
  const [mediaType, setMediaType] = useState(null);
  const [profile, setProfile] = useState(null);
  const [imageUri, setImageUri] = useState(null);
  const [videoUri, setVideoUri] = useState(null);

  const [imageUrl, setImageUrl] = useState(null);
  // Form data state
  const [postData, setPostData] = useState({
    title: '',
    resource_body: '',
    extraData:'',
    fileKey: '',
    thumbnail_fileKey:''
  });
  const [isMediaSelection, setIsMediaSelection] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);  // Track if there are changes
  const [showModal, setShowModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const scrollViewRef = useRef(null); // Create a ref for the ScrollView
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMessage, setModalMessage] = useState('');
  const [modalIconType, setModalIconType] = useState('');
  const [isModalVisibleImage, setModalVisibleImage] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [file, setFile] = useState(null);

  const [file2, setFile2] = useState(null);
  const [fileType, setFileType] = useState('');

  const [loading1, setLoading1] = useState(false);
  const [loading, setLoading] = useState(false);
const {userId,userType}=useContext(UserContext)

  useEffect(() => {
    const titleChanged = postData.title.trim() !== '';
    const bodyChanged = postData.resource_body.trim() !== '';
    const filekey = postData.fileKey.trim() !== ''; // This line is most likely the issue
    const thumbnail_fileKey = postData.thumbnail_fileKey.trim() !== ''; // This line is most likely the issue
    setHasChanges(titleChanged || bodyChanged || filekey || thumbnail_fileKey);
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
   
   

     const {theme } = useTheme(); // get current theme and toggle function
      
     const isDark = theme === 'dark';
    
     const styles = useMemo(() => getStyles(isDark), [isDark]);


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
  const isValid = stripHtmlAndCheckContent(postData.resource_body) && postData.title.trim().length > 0 ;
  setIsFormValid(isValid);
}, [postData.resource_body,postData.title,]);

  const [fileType1, setFileType1] = useState('');
  const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB in bytes
  const MAX_VIDEO_SIZE = 10 * 1024 * 1024; // 10MB in bytes
  const [fileKeypdf, setFileKey] = useState(null); // Store the fileKey for deletion

  


  const handleDeleteOldMedia = async (fileKeypdf) => {
    try {
      const response = await api.post('/deleteFileFromS3', {
        command: 'deleteFileFromS3',
        key: fileKeypdf,
      });
  
      if (response.data.statusCode === 200) {
        // ToastAndroid.show("Media deleted successfully.", ToastAndroid.SHORT);
        setFileKey(null); // Clear file key after deletion
        setSelectedFileName(null); // Clear file name or other state
      } else {
        throw new Error('Failed to delete media');
      }
    } catch (error) {
    
      // ToastAndroid.show("Error deleting media from server.", ToastAndroid.LONG);
     
    }
  };
  





const handleVideoSelection = async (selectedFile) => {
  setVideoUri(selectedFile.uri);
  setMediaType('video');

  // Compress video before checking the size
  await compressVideo(selectedFile.uri, selectedFile);
};
const actionSheetRef = useRef(null);


const onCamera = (mode) => {
  openCamera(mode);
  actionSheetRef.current?.hide();
};
const openCamera = (mode) => {
  const mediaType = mode === 'video' ? 'video' : 'photo';

  launchCamera(
    {
      mediaType,
      cameraType: 'back',
      quality: 0.8,
      videoQuality: 'high',
      saveToPhotos: false,
      durationLimit: 1800, // 30 minutes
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
          let durationInSeconds = capturedFile.duration;

          if (!durationInSeconds) {
            const meta = await getVideoMetaData({ url: capturedFile.uri });
            durationInSeconds = meta.duration ? meta.duration / 1000 : 0;
          }

          if (durationInSeconds > MAX_VIDEO_DURATION) {
            ToastAndroid.show('Video must be 30 minutes or less.', ToastAndroid.SHORT);
            return;
          }

          await compressVideo(capturedFile.uri, capturedFile);
          setMediaType('video');
          setVideoUri(capturedFile.uri);
        } else if (capturedFile.type.startsWith('image')) {
          try {
            const originalFileStat = await RNFS.stat(capturedFile.uri);
            const originalSizeMB = (originalFileStat.size / (1024 * 1024)).toFixed(2);
            ('Original image size:', originalSizeMB, 'MB');

            const maxWidth = 1080;
            const maxHeight = 1080;

            const compressedImage = await ImageResizer.createResizedImage(
              capturedFile.uri,
              Math.min(capturedFile.width || maxWidth, maxWidth),
              Math.min(capturedFile.height || maxHeight, maxHeight),
              'JPEG',
              100,
              0
            );

            const compressedFileStat = await RNFS.stat(compressedImage.uri);
            const compressedSizeMB = (compressedFileStat.size / (1024 * 1024)).toFixed(2);
       
            if (compressedFileStat.size > MAX_IMAGE_SIZE) {
              ToastAndroid.show("Compressed image size shouldn't exceed 5MB.", ToastAndroid.SHORT);
              await cleanUpFile(compressedImage.uri);
              return;
            }

            setFile({ ...capturedFile, uri: compressedImage.uri });
            setFileType('image/jpeg');
            setImageUri(compressedImage.uri);
            setMediaType('image');
          } catch (error) {
         
            ToastAndroid.show('Failed to process image.', ToastAndroid.SHORT);
          }
        } else {
          ToastAndroid.show('Unsupported file type.', ToastAndroid.SHORT);
        }
      } catch (error) {
    
        ToastAndroid.show('Something went wrong.', ToastAndroid.SHORT);
      }
    }
  );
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
      actionSheetRef.current?.hide()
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
            return;
          }

          handleVideoSelection(selectedFile);
        }
        // ✅ Handle Image Next
        else if (selectedFile.type.startsWith('image')) {
          try {
            const originalFileStat = await RNFS.stat(selectedFile.uri);
               const originalSizeMB = (originalFileStat.size / (1024 * 1024)).toFixed(2);
  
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
           const compressedSizeMB = (compressedFileStat.size / (1024 * 1024)).toFixed(2);
  
            if (compressedFileStat.size > MAX_IMAGE_SIZE) {
              ToastAndroid.show("Compressed image size shouldn't exceed 5MB.", ToastAndroid.SHORT);
              await cleanUpFile(compressedImage.uri);
              return;
            }

            setFile({ ...selectedFile, uri: compressedImage.uri });
            setFileType('image/jpeg');
            setImageUri(compressedImage.uri);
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


// Updated video compression function
  const compressVideo = async (videoUri, video = null) => {
  setIsCompressing(true);
  setLoading(true);


   
        ToastAndroid.show("Uploading video, please wait...",ToastAndroid.SHORT)

    try {
        // Get the original size of the video
        const originalFileStat = await RNFS.stat(videoUri);
        const originalSizeMB = (originalFileStat.size / (1024 * 1024)).toFixed(2);
   

        // Compress the video
        const compressedUri = await Compressor.Video.compress(videoUri, {
            compressionMethod: 'auto', 
            maxWidth: undefined,
            maxHeight: undefined,
            bitrate: undefined, // Leave undefined to avoid reducing
        }, (progress) => {
        
        });

        const compressedFileStat = await RNFS.stat(compressedUri);
        const compressedSizeMB = (compressedFileStat.size / (1024 * 1024)).toFixed(2);
    

        // If compressed video still exceeds 10MB, show an error
        if (compressedFileStat.size > MAX_VIDEO_SIZE) {
          ToastAndroid.show('Video must be 30 minutes or less.', ToastAndroid.SHORT);
            setFile(null);
            return;
        }

        // Use compressed video for upload
        setFile({
            uri: compressedUri,
            type: video?.type || 'video/mp4',
            name: video?.name || 'compressed_video.mp4',
        });
        setFileType(video?.type || 'video/mp4');

    } catch (error) {
    
        // Alert.alert('Error', 'Video compression failed');
    } finally {
        setIsCompressing(false);
              setLoading(false);
    }
};

const documentExtensions = [
  DocumentPicker.types.pdf, 
  DocumentPicker.types.doc, 
  DocumentPicker.types.docx, 
  DocumentPicker.types.plainText, 
  DocumentPicker.types.csv, 
  DocumentPicker.types.ppt,
  DocumentPicker.types.pptx,
  DocumentPicker.types.xls,
  DocumentPicker.types.xlsx
];

const handleFileChange = () => {
  actionSheetRef.current?.show();
};
const richText = useRef(null);
const openDocument = async () => {
  try {
    const res = await DocumentPicker.pickSingle({
      type: documentExtensions,
    });

    actionSheetRef.current?.hide();

    // Use the original URI (content:// URI) for Android
    const originalUri = res.uri;
    const fileName = res.name;
    const fileType = res.type || 'application/pdf';

    // Create a destination path we can reliably access
    const destPath = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/${Date.now()}_${fileName}`;

    try {
      // Copy the file to a location we control
      await ReactNativeBlobUtil.fs.cp(originalUri, destPath);
      
      // Verify the copy worked
      const fileExists = await ReactNativeBlobUtil.fs.exists(destPath);
      if (!fileExists) {
        throw new Error('File copy failed');
      }

      const fileStat = await ReactNativeBlobUtil.fs.stat(destPath);
 

      const file = {
        uri: destPath,
        name: fileName,
        type: fileType,
        size: fileStat.size
      };

      setFile2(file);
      setSelectedFileName(fileName);
      setFileType1(fileType);

      await handleUploadPdf(file);

    } catch (copyError) {
      console.error('File copy error:', copyError);
      ToastAndroid.show('Error processing file', ToastAndroid.SHORT);
    }

  } catch (err) {
    if (!DocumentPicker.isCancel(err)) {
      console.error('Document picker error:', err);
      ToastAndroid.show('Error selecting file', ToastAndroid.SHORT);
    }
  }
};

const handleUploadPdf = async (file) => {
  if (!file || !file.uri) {
    Alert.alert('No file selected', 'Please select a file first');
    return;
  }

  setLoading(true);

  try {
    // Verify file exists
    const fileExists = await ReactNativeBlobUtil.fs.exists(file.uri);
    if (!fileExists) {
      throw new Error('File does not exist at upload time');
    }

    // Read file as base64
    const fileData = await ReactNativeBlobUtil.fs.readFile(file.uri, 'base64');

    // Get presigned URL
    const res = await api.post('/uploadFileToS3', {
      command: 'uploadFileToS3',
      headers: {
        'Content-Type': file.type,
        'Content-Length': file.size,
      },
    });

    if (res.data.status !== 'success') {
      throw new Error(res.data.errorMessage || 'Failed to get upload URL');
    }

    const { url: uploadUrl, fileKey } = res.data;
    
    // Upload to S3
    const uploadRes = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': file.type,
      },
      body: Buffer.from(fileData, 'base64'),
    });

    if (!uploadRes.ok) {
      throw new Error(`S3 upload failed with status ${uploadRes.status}`);
    }

    setFileKey(fileKey);
  } catch (error) {
    console.error('Upload Error:', error);
    Alert.alert('Upload Failed', error.message);
  } finally {
    setLoading(false);
  }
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

  useFocusEffect(
    React.useCallback(() => {
      return () => {
        // Clean up cache when leaving the screen or tab
        clearCacheDirectory();

      };
    }, [])
  );


  
 const [loadingvideo, setLoadingvideo] = useState(false);

  const handlePostSubmission = async () => {
    setHasChanges(true);
    setLoading(true);
    const cleanedBody = cleanForumBody(postData.resource_body);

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

    try {
      setHasChanges(false); // Reset changes before submitting
      const uploadedFileKey = await handleUploadFile();

      const postPayload = {
                command: "postInResources",
                user_id: userId,
                title: postData.title.trimStart().trimEnd(),
                resource_body: cleanedBody,
                fileKey: uploadedFileKey?.fileKey || fileKeypdf, 
                thumbnail_fileKey: uploadedFileKey?.thumbnailFileKey || null, 
              extraData: extraData
              };



      const res = await api.post('/postInResources', postPayload);

      if (res.data.status === 'success') {

      const newPostData = {
        ...res.data.resource_details,
        user_id: userId, // manually include if missing
        user_type:userType,
           extraData: extraData
      };
  const postWithMedia = await fetchMediaForPost(newPostData); 
      DeviceEventEmitter.emit('newPostAdded', postWithMedia);

        await clearCacheDirectory();  // Call to clear cache

        setTimeout(() => {
        setPostData({ title: '', resource_body: '', fileKey: '',thumbnail_fileKey:'' }); // Reset post data
        setFile(null); 
        setImageUri(null);
        setVideoUri(null);
        setMediaUri(null); 
        setMediaType(null);
        setProfile(null); 
        setImageUrl(null); 
      }, 500);
        // Show success message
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
    descriptionEditorRef.current?.insertLink(formattedUrl, formattedUrl);
  };


  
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


 


  



  



  const videoExtensions = ['.mp4', '.mov', '.quicktime', '.avi', '.flv', '.wmv', '.mkv', '.webm', '.mpeg'];

      const handleChange = (key, value) => {
        if (value.startsWith(" ")) {
          ToastAndroid.show("Spaces are not allowed!", ToastAndroid.SHORT);
          return;
        }
      
        // Trim leading spaces but allow spaces within the text
        const trimmedValue = value.trimStart();
      
        // If input was only spaces, show a toast and return
        if (value.length > 0 && trimmedValue === "") {
          ToastAndroid.show("Spaces are not allowed!", ToastAndroid.SHORT);
          return;
        }
     
         setPostData((prevState) => ({
             ...prevState,
             [key]: trimmedValue , // Preserve spaces if the user has already started typing
         }));
     
       
     }
 

    //  const descriptionEditorRef = useRef();
    const descriptionEditorRef = React.useRef(null);
  const [editorReady, setEditorReady] = useState(false);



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


  return (

             <>
                           {loading1 ? (
                             <View style={styles.noResultContainer}>
                                                              <ActivityIndicator size="large" color={isDark?"white":"#075cab"} 
                                         />
                                                                    </View>
                        ) : (

    <SafeAreaView style={styles.container}>
      {/* Post Button */}
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="close" size={24}   color={isDark?"white":"black"} 
          />

        </TouchableOpacity>
         <TouchableOpacity
     onPress={handlePostSubmission}
     style={[
       styles.buttonContainer,
       !isFormValid || loading || isCompressing ? styles.disabledButton : null, // Apply disabled styles if form is invalid, loading, or compressing
     ]}
     disabled={!isFormValid || loading || isCompressing} // Disable button if form is invalid, loading, or compressing
   >
     {loading  ? (
       <ActivityIndicator size="small" color="#ffffff" /> // Show loading spinner when loading or compressing
     ) : (
       <Text style={styles.buttonText}>Post</Text> // Show "Post" text otherwise
     )}
   </TouchableOpacity>


      </View>

<View style={styles.dividerMain} />

      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}  contentContainerStyle={{paddingBottom:"100%"}} onScrollBeginDrag={() => Keyboard.dismiss()}>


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



        <View style={[styles.inputContainer]}>
    <Text style={styles.label}>Title:</Text>
            <TextInput
              style={[styles.input, { height: 50 }]} // Add padding to avoid overlapping with the icon
              value={postData.title}
              multiline
           
                 placeholder="Enter a title"
              placeholderTextColor="gray"
              onChangeText={(text) => handleChange("title", text)}
            />

          </View>
          <View style={[styles.inputContainer]}>
  <Text style={styles.label}>Description:</Text>
  <RichEditor
    ref={descriptionEditorRef}
    style={[styles.editor]}
    useContainer={false}
    scrollEnabled={true}
    initialContentHTML={postData.resource_body}
    onChange={(text) => handleChange("resource_body", text)}
    placeholder="Describe your resource in detail"
    androidHardwareAccelerationDisabled={true}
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
    onFocus={() => {
      descriptionEditorRef.current?.registerToolbar(function (items) {
        setDescriptionEditorAttached(true);
      });
    }}
  />
   {editorReady && (
 <RichToolbar
  editor={descriptionEditorRef}
  selectedIconTint="#075cab"
  iconTint={isDark ? "white" : "black"}
  actions={[
    actions.setBold,
    actions.setItalic,
    actions.setUnderline,
    actions.insertLink,
    actions.insertBulletsList,
    actions.insertOrderedList,
  ]}
  onInsertLink={handleInsertLink}
  style={{
    backgroundColor: isDark ? '#1c1c1e' : '#f8f8f8',
    borderColor: isDark ? '#2c2c2e' : '#ccc',
  }}
  onPressAddImage={() => {}}
  onPressAdd={() => {}}
  onPress={(action) => {
    descriptionEditorRef.current?.focus();
    setTimeout(() => {
      descriptionEditorRef.current?.command(action);
      setTimeout(() => {
        descriptionEditorRef.current?.blur();
        setTimeout(() => {
          descriptionEditorRef.current?.focus();
        }, 100);
      }, 100);
    }, 100);
  }}
/>

  )}
</View>






        {!file && (
          <TouchableOpacity
            onPress={handleFileChange}
            style={[styles.mediaContainer, selectedFileName && { display: 'none' }]}
          >
                <Icon1 name="cloud-upload-outline" size={30} color={isDark?"white":"#000"}  />
                                   <Text style={{     color: isDark?"white":"black",
fontSize:13 }}>Click to upload file </Text>
                            
          </TouchableOpacity>
          )}
   
           <View style={[styles.view, { marginVertical: 0, width: '100%', height: 200, marginBottom: 200 }]}>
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


   
          {selectedFileName  && (
  <View style={styles.selectedFileContainer}>
    <View style={styles.fileInfoContainer}>
      {fileType1 === 'application/pdf' ? (
        <>
          <Icon1 name="file-pdf-box" size={50} color="#075cab" />
        </>
      ) : fileType1 === 'application/vnd.openxmlformats-officedocument.presentationml.presentation' ||
         fileType1 === 'application/vnd.ms-powerpoint' ? (
        <>
          <Icon1 name="file-powerpoint" size={50} color="#075cab" />
        </>
      ) : fileType1 === 'application/msword' ||
         fileType1 === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ? (
        <>
          <Icon1 name="file-word" size={50} color="#075cab" />
        </>
      ) : fileType1 === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
         fileType1 === 'application/vnd.ms-excel' ? ( // Updated condition for Excel files
        <>
          <Icon1 name="file-excel" size={50} color="#075cab" />
        </>
      ) : null}

  

     
    </View>
    <TouchableOpacity
      onPress={() => handleDeleteOldMedia(fileKeypdf)} // Pass fileKey to delete
      style={styles.deleteIconContainer}
    >
      <Ionicons name="close" size={24} color="black" />
    </TouchableOpacity>
  </View>
)}


<View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 10 }}>
          <TouchableOpacity
  onPress={handlePostSubmission}
  style={[
    styles.buttonContainer1,
    !isFormValid || loading || isCompressing ? styles.disabledButton1 : null, // Apply disabled styles if form is invalid, loading, or compressing
  ]}
  disabled={!isFormValid || loading || isCompressing} // Disable button if form is invalid, loading, or compressing
>
  {loading ? (
    <ActivityIndicator size="small" color="#ffffff" /> // Show loading spinner when loading or compressing
  ) : (
    <Text   style={[
    styles.buttonTextdown,
    (!isFormValid || loading || isCompressing) && styles.disabledButtonText,
  ]}  >Post</Text> // Show "Post" text otherwise
  )}
</TouchableOpacity>
  <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.buttonContainer1,{borderColor: isDark?"white":"#FF0000"}]}>
    <Text style={[styles.buttonTextdown,{color:'#FF0000',color: isDark?"white":"#FF0000"}]}  >Cancel</Text>
  </TouchableOpacity>

  {loadingvideo && (
  <View style={{
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    // backgroundColor: 'rgba(0,0,0,0.4)',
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

          {/* Custom Link Modal */}
          <Modal visible={showLinkModal}   onRequestClose={() => setShowLinkModal(false)} transparent={true} animationType="slide" >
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
      fileKey={file ? file.key : null}  // or however you track file presence
      onGallery={openGallery}
      onCamera={onCamera}
      onDocument={openDocument}
   
      onCancel={() => actionSheetRef.current?.hide()}
    />
      <Modal visible={isModalVisibleImage} transparent={true}>
        <View style={styles.modalContainerImage}>
          {mediaUri && (
            <>
              {mediaType === 'image' ? (
                <FastImage
                  source={{ uri: mediaUri }}
                  style={styles.mediaPreview}
                  resizeMode="contain"
                />
              ) : (
                <Video
                  source={{ uri: mediaUri }}
                  style={styles.mediaPreview}
                  controls
                  resizeMode="contain"
                />
              )}
              {/* Close button */}
              <TouchableOpacity onPress={handleCancel} style={styles.closeButton1}>
                <Icon name="close" size={25} color="#075cab" />
              </TouchableOpacity>
            </>
          )}
        </View>
      </Modal>
      <Message3
        visible={showModal}
        onClose={() => setShowModal(false)}  // Optional if you want to close it from outside
        onCancel={handleStay}  // Stay button action
        onOk={handleLeave}  // Leave button action
        title="Are you sure ?"
        message="Your updates will be lost if you leave this page. This action cannot be undone."
        iconType="warning"  // You can change this to any appropriate icon type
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
  noResultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor:isDark?"black":"whitesmoke",
  },
  label: {
    fontSize: 15,
    fontWeight: '500',

    color:isDark?"#ddd":"#333",
    marginBottom: 6,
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
  mediaIconContainer: {
    position: 'absolute',
    top: 10, // Adjust based on your design
    right: 10, // Adjust based on your design
    zIndex: 10, // Ensure the icon is above the TextInput
  },

  inputContainer: {
    marginBottom: 15,
    color: "black"
  },
  fileKeyContainer: {
    flexDirection: 'row',             // Aligns the text and delete icon horizontally
    justifyContent: 'space-between',  // Space between the file key text and delete icon
    alignItems: 'center',             // Centers the items vertically
    marginVertical: 10,               // Adds vertical space between the file key and other elements
    paddingHorizontal: 15,            // Adds padding to the left and right sides for better spacing
  },
  editorContainer: {
  // flex: 1,
  marginBottom: 20,
},
editor: {

  borderRadius: 20,
  marginBottom: 5,
  minHeight: 200,
  maxHeight: 200,
  overflow: 'hidden', // important for rounded corners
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
 
  richEditor: {
    borderWidth: 1,
    borderColor: isDark ? '#2c2c2e' : '#ccc',
    borderRadius: 15,
    borderRadius: 15,
    padding: 10,
    fontSize: 16,
    textAlignVertical: 'top', // Align text to the top for multiline
    backgroundColor: isDark ? '#2c2c2e' : 'white',
 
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

  deleteIcon: {
    padding: 5,
    marginLeft: 10,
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
    alignSelf: 'flex-start',
    padding: 10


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
    height: undefined,
    resizeMode: 'contain',
    aspectRatio: 16 / 9,  // This is just an example; it keeps a typical video aspect ratio. Adjust it if needed.
    marginBottom: 10,   // This ensures the aspect ratio is preserved for images and videos
    marginBottom: 10, // Optional: Adds some space below the media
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
  profileInitialsContainer: {
  justifyContent: 'center',
  alignItems: 'center',
},
profileInitialsText: {
  color: 'white',
  fontWeight: '500',
  fontSize: 20, // adjust as needed
},
  profileTextContainer: {
    justifyContent: 'center',
  },
  profileName: { 
      fontSize: 15,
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
    // borderWidth: 1,
    // borderColor: isDark ? '#2c2c2e' : '#ccc', 
    // borderRadius: 15,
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
    // paddingHorizontal: 10,
    // paddingTop: 10,
    paddingBottom: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    bottom: 0,
  },

  buttonContainer: {
    backgroundColor: '#075cab',
    backgroundColor:isDark?"black":"#075cab",
    paddingVertical: 5,
left:-10,
    borderRadius: 6,


    alignItems: 'center',
    paddingHorizontal: 20,
  },
  disabledButton: {
    backgroundColor: '#ccc',
    

  },
  buttonText: {
    fontSize: 18,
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






export default AdminResourcesPost
