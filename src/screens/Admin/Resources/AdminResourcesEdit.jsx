




import React, { useState, useEffect, useRef, useCallback, useContext, useMemo } from 'react';
import { View, Image, StyleSheet, TouchableOpacity, Text, ScrollView, TextInput, Alert, ToastAndroid, SafeAreaView, ActivityIndicator, Keyboard, Dimensions, DeviceEventEmitter } from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { Buffer } from 'buffer';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { getVideoMetaData } from 'react-native-create-thumbnail';
import DocumentPicker from 'react-native-document-picker';
import { createThumbnail } from "react-native-create-thumbnail";
import Video1 from 'react-native-video';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Message1 from '../../../components/Message1';

import ReactNativeBlobUtil from 'react-native-blob-util';
import Message from '../../../components/Message';
import Message3 from '../../../components/Message3';

import defaultImageFemale from '../../../images/homepage/female.jpg';
import defaultImagecompany from '../../../images/homepage/buliding.jpg'
import ImageResizer from 'react-native-image-resizer';
import defaultImage from '../../../images/homepage/dummy.png'; // Default image in case the profile picture is missing
import { Video } from 'react-native-compressor';


import RNFS from 'react-native-fs';
import FastImage from 'react-native-fast-image';

import ThumbnailWithPlay from '../../Forum/videoplay';
import api from '../../../apiClient';
import { UserContext } from '../../../UserContext';

import { useTheme } from '../../ThemeContext';
import ImagePickerSheet from '../../../components/ImagePickerSheet';
import fetchSignedUrls from '../../../components/fetchSignedUrls';
import { actions, RichEditor, RichToolbar } from 'react-native-pell-rich-editor';
import { Modal } from 'react-native';
import { getColorForInitial, getInitials } from '../../../assets/DefaultNames';
import { cleanForumBody } from '../../../components/Utils';
const AdminResourcesEdit = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { post, imageUrl } = route.params;


  const [uploadedFile, setUploadedFile] = useState(imageUrl ? imageUrl : null);



  const fileTypeIconMap = {
    pdf: 'file-pdf-box',
    doc: 'file-word',
    docx: 'file-word',
    'application/msword': 'file-word',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'file-word',
    sheet:'file-excel',
    presentation:'file-powerpoint',
    ppt: 'file-powerpoint',
    pptx: 'file-powerpoint',
    'application/vnd.ms-powerpoint': 'file-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'file-powerpoint',
  'ms-excel': 'file-word', // ✅ corrected
    xls: 'file-excel',
    xlsx: 'file-excel',
    'application/vnd.ms-excel': 'file-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'file-excel',
  };
  
  const fileTypeedit = uploadedFile && uploadedFile.trim() !== "" ? uploadedFile.split('.').pop().toLowerCase() : null;
  
  const iconName = fileTypeIconMap[fileType] || fileTypeIconMap[fileTypeedit] || fileTypeIconMap[fileExtensionFromBrochureKey] || null
  const fileExtensionFromBrochureKey =
  brochureKey?.includes('.') ? brochureKey.split('.').pop().toLowerCase()
  : post?.fileKey?.includes('.') ? post.fileKey.split('.').pop().toLowerCase()
  : null;



  

const {userId,userType}=useContext(UserContext)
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

  const [modalVisible1, setModalVisible1] = useState(false); // State to control the modal visibility
  const [modalTitleDelete, setModalTitleDelete] = useState('');
  const [modalMessageDelete, setModalMessageDelte] = useState('');
  const [hasChanges, setHasChanges] = useState(false);  // Track if there are changes


  // Handle cancellation
  const onCancel = () => {
    setModalVisible1(false);
  };


const handleDelete = async () => {
  setHasChanges(false);
  try {
    // Delete the old image if it exists
    if (post.fileKey) {
      await handleDeleteOldMedia(post.fileKey);
    }

    // Call API to delete the forum post
    const response = await api.post('/deleteResourcePost', {
      command: "deleteResourcePost",
      user_id: userId,
      resource_id:post.resource_id, // Ensure this is correctly defined
    });

    if (response.data.status === 'success') {
      // Filter out the deleted post by comparing forum_id correctly
    
      // Show a success message using ToastAndroid
      ToastAndroid.showWithGravity(
        'Forum Post Deleted Successfully',
        ToastAndroid.SHORT,
        ToastAndroid.CENTER
      );
      navigation.goBack();
    } else {
      throw new Error(response.data.errorMessage || 'An unknown error occurred.');
    }
  } catch (error) {
    // Show error message using ToastAndroid
    ToastAndroid.showWithGravity(
      error.message || 'Network error',
      ToastAndroid.SHORT,
      ToastAndroid.CENTER
    );

  }

  setModalVisible1(false); // Close the modal after deletion
};


  const [postData, setPostData] = useState({
    title: post.title || '',
    resource_body: post.resource_body || '',
    conclusion: post.conclusion || '',
    fileKey: post.fileKey || '',
    thumbnail_fileKey:post.thumbnail_fileKey||''
  });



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




  // postData.title !== initialPostData.title ||
  //         postData.resource_body !== initialPostData.resource_body ||
  //         postData.conclusion !== initialPostData.conclusion ||
  //         postData.fileKey !== initialPostData.fileKey;
  
  useEffect(() => {
    const initialPostData = {
      title: post.title || '',
      resource_body: post.resource_body || '',
      conclusion: post.conclusion || '',
      fileKey: post.fileKey || '',
    };

    const checkChanges = () => {
      const hasAnyChanges =
        postData.title !== initialPostData.title ||
        postData.resource_body !== initialPostData.resource_body ||
        postData.conclusion !== initialPostData.conclusion ||
        postData.fileKey !== initialPostData.fileKey;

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


  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);



  const handleFileChange = () => {
    actionSheetRef.current?.show();
  };
  
  
  const documentExtensions = [DocumentPicker.types.pdf, DocumentPicker.types.doc, DocumentPicker.types.docx, DocumentPicker.types.ppt, DocumentPicker.types.pptx, DocumentPicker.types.xls, DocumentPicker.types.xlsx];

const [brochureKey, setBrochureKey] = useState(null);



const handleUploadpdf = async (uri, type) => {
  setLoading(true);
  try {
    const fileStat = await ReactNativeBlobUtil.fs.stat(uri);
    const fileSize = fileStat.size;
    const fileType = type || 'application/octet-stream';

    const res = await api.post('/uploadFileToS3', {
      command: 'uploadFileToS3',
      headers: {
        'Content-Type': fileType,
        'Content-Length': fileSize,
      },
    });

    if (res.data.status !== 'success') {
      throw new Error(res.data.errorMessage || 'Failed to get upload URL');
    }

    const { url: uploadUrl, fileKey } = res.data;
    const base64File = await ReactNativeBlobUtil.fs.readFile(uri, 'base64');

    const uploadRes = await fetch(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': fileType },
      body: Buffer.from(base64File, 'base64'),
    });

    if (!uploadRes.ok) {
      throw new Error('Failed to upload file to S3');
    }

    return fileKey;
  } catch (error) {
    console.error('handleUploadpdf error:', error);
    return null;
  } finally {
    setLoading(false);
  }
};


const selectDocument = async () => {
  try {
    const res = await DocumentPicker.pickSingle({
      type: [DocumentPicker.types.allFiles],
    });

    const originalUri = res.uri;
    const fileName = res.name;
    const fileType = res.type || 'application/octet-stream';

    const destPath = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/${Date.now()}_${fileName}`;
    await ReactNativeBlobUtil.fs.cp(originalUri, destPath);

    const fileExists = await ReactNativeBlobUtil.fs.exists(destPath);
    if (!fileExists) {
      throw new Error('Failed to copy file to cache');
    }

    setFile(destPath);
    setFileType(fileType);
    actionSheetRef.current?.hide();

    const documentFileKey = await handleUploadpdf(destPath, fileType);
    if (documentFileKey) {
      setBrochureKey(documentFileKey);

      const fileExtension = documentFileKey.split('.').pop().toLowerCase();
      const icon = fileTypeIconMap[fileExtension] || 'file-document-outline';
      setIconName(icon);

  
    }
  } catch (err) {
    if (!DocumentPicker.isCancel(err)) {
      
    }
  }
};

  const [iconName1, setIconName] = useState(null);

  

const actionSheetRef = useRef(null);


const onCamera = (type) => {
  openCamera(type);
  actionSheetRef.current?.hide();
};

const openCamera = (type) => {
  launchCamera(
    {
      mediaType: type === 'video' ? 'video' : 'photo',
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
      if (response.didCancel) {
        actionSheetRef.current?.hide();
      } else if (response.errorMessage) {
        ToastAndroid.show("Error accessing camera", ToastAndroid.SHORT);
      } else {
        setFile(null);
        setFileType('');
        handleFileSelection(response);
      }
    }
  );
};


const openGallery = () => {
  launchImageLibrary({ mediaType: 'mixed', selectionLimit: 1 }, async (response) => {
    if (response.didCancel) {
      actionSheetRef.current?.hide()
    } else if (response.errorMessage) {
    
    } else {
      setFile(null);
      setFileType('');

      handleFileSelection(response);
    }
  });
};

// Function to handle file selection (for both camera and gallery)
const MAX_SIZE = 10 * 1024 * 1024; 
const TARGET_SIZE = 5 * 1024 * 1024; // Target size after compression, for example, 5MB
const MAX_SIZE1 = 50 * 1024 * 1024; 

const MAX_VIDEO_DURATION = 30 * 60; // 30 minutes in seconds
const [selectedFileMeta, setSelectedFileMeta] = useState(null);
const handleFileSelection = async (response) => {
  const selectedFile = response.assets?.[0];
  setSelectedFileMeta(selectedFile)
  if (!selectedFile) return;


  try {
    setFileType(selectedFile.type);
    const originalStat = await RNFS.stat(selectedFile.uri);
    const originalSizeMB = (originalStat.size / (1024 * 1024)).toFixed(2);
    actionSheetRef.current?.hide()
    // 🔍 Video File First: Check Duration
    if (selectedFile.type?.startsWith('video')) {
      setIconName(null); // reset icon for media
        setMediaType('video'); // ✅ MOVE THIS UP before loading
      let durationInSeconds = selectedFile.duration;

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

      // ✅ Proceed with compression
      setLoading(true);
      ToastAndroid.show("Uploading video...", ToastAndroid.SHORT);

      try {
        const compressedUri = await Video.compress(selectedFile.uri, {
          compressionMethod: 'auto',
          keepOriginalResolution: true,
          minimumBitrate: 3000000,
        });

        const compressedStat = await RNFS.stat(compressedUri);
        const compressedSizeMB = (compressedStat.size / (1024 * 1024)).toFixed(2);

        setLoading(false);

        if (compressedStat.size > MAX_SIZE) {
          ToastAndroid.show("Compressed video size shouldn't exceed 10MB.", ToastAndroid.SHORT);
          return;
        }

        setVideoUri(compressedUri);
        setFile({ uri: compressedUri, type: 'video/mp4' });
        setMediaType('video');
      } catch (error) {
        setLoading(false);
        ToastAndroid.show("Error processing video.", ToastAndroid.SHORT);
      }

      return;
    }

    // 🖼️ Image Processing
    if (selectedFile.type?.startsWith('image')) {
      setIconName(null); // reset icon for media
        setMediaType('image'); // ✅ Move this BEFORE loading
      setLoading(true);

      try {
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

        const compressedStat = await RNFS.stat(compressedImage.uri);
        const compressedSizeMB = (compressedStat.size / (1024 * 1024)).toFixed(2);

        setLoading(false);

        if (compressedStat.size > MAX_SIZE1) {
          ToastAndroid.show("Image size shouldn't exceed 10MB.", ToastAndroid.SHORT);
          return;
        }

        setImageUri(compressedImage.uri);
        setFile(compressedImage);
        setMediaType('image');
        setFileType('image/jpeg');
      } catch (error) {
        setLoading(false);
        ToastAndroid.show("Error processing image.", ToastAndroid.SHORT);
      }

      return;
    }

    // ⚠️ Unsupported File Type
    ToastAndroid.show("Unsupported file type.", ToastAndroid.SHORT);
  } catch (error) {
    setLoading(false);
    ToastAndroid.show("Error reading file.", ToastAndroid.SHORT);
  }
};


  




const handleDeleteOldMedia = async (fileKey) => {
  if (!fileKey) return false; // Prevent unnecessary API calls

  try {
    const response = await api.post('/deleteFileFromS3', {
      command: 'deleteFileFromS3',
      key: fileKey,
    });

    if (response.data.statusCode === 200) {
  
      // ToastAndroid.show("Media deleted successfully.", ToastAndroid.SHORT);
      return true; // Indicate success
    } else {
      throw new Error("Failed to delete media");
    }
  } catch (error) {
    
    return false; // Indicate failure
  }
};

// Track media that should be deleted only on submission
const [markedForDeletion, setMarkedForDeletion] = useState(false);

const handleDeleteMedia = async () => {
  try {
    // Mark the media for deletion, but don't delete it from S3 yet
    setMarkedForDeletion(true);

    // Clear local states (UI updates)
    setImageUri(null);
    setVideoUri(null);
    setFile(null);
    setUploadedFile(null);
    setFileType('');
    setMediaType(null);
  

    // Update postData but keep the fileKey until submission
    setPostData(prevPostData => ({
      ...prevPostData,
      fileKey: prevPostData.fileKey, // Keep the file key for now
    }));

    // ToastAndroid.show("Media removed from preview.", ToastAndroid.SHORT);
  } catch (error) {

  }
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
  
      // ✅ Log MIME type for debugging
   ;
  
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
   
      ToastAndroid.show("An error occurred during file upload", ToastAndroid.SHORT);
      return null;
    } finally {
      setLoading(false);
    }
  };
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

const [loadingvideo, setLoadingvideo] = useState(false);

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


  const [loading1, setLoading1] = useState(false);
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
  }, [userId]); // Runs when userid changes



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

  const [editorReady, setEditorReady] = useState(false);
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

    
    const descriptionEditorRef = React.useRef(null);
    const [descriptionEditorAttached, setDescriptionEditorAttached] = React.useState(false);

       




  const handlePostSubmission = async () => {
    setIsLoading(true);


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

        const cleanedBody = cleanForumBody(postData.resource_body);
    try {
      let finalFileKey = postData.fileKey;
      let thumbnailFileKey = postData.thumbnail_fileKey;
      // If media was marked for deletion, delete it now
      if (markedForDeletion && postData.fileKey) {
        const deleteResponse = await handleDeleteOldMedia(postData.fileKey);
        if (!deleteResponse) throw new Error("Failed to delete previous media from S3.");
        finalFileKey = ""; // Reset fileKey after deletion
        thumbnailFileKey=""
        setMarkedForDeletion(false); // Reset deletion flag
      }
  
      if (!postData.resource_body || postData.resource_body.trim() === "") {
        ToastAndroid.show("Forum description field cannot be empty.", ToastAndroid.SHORT);
        return;
      }
  
      // Upload new media if available
      if (imageUri && mediaType === 'image') {
        const uploadResult = await handleUploadFile(imageUri);
        if (!uploadResult || !uploadResult.fileKey) throw new Error('Failed to upload image');
        
        finalFileKey = uploadResult.fileKey;  // ✅ Extract only fileKey
        thumbnailFileKey = null; // ✅ Ensure thumbnail key is not sent
      } else if (videoUri && mediaType === "video") {
        const uploadResult = await handleUploadFile(videoUri, true); // Pass `true` to indicate video
        if (!uploadResult || !uploadResult.fileKey) throw new Error('Failed to upload video');
        
        finalFileKey = uploadResult.fileKey;
        thumbnailFileKey = uploadResult.thumbnailFileKey || null;  // Store the thumbnail key if available
      } else if (brochureKey) {
        finalFileKey = brochureKey;
      }
  
      setHasChanges(false);
  
      // Prepare payload with final file key
      const payload = {
        command: "updateResourcePost",
        user_id: userId,
        resource_id: post.resource_id,
        title: postData.title.trim(),
        resource_body: cleanedBody,
        conclusion: postData.conclusion.trim(),
    fileKey: finalFileKey !== null ? finalFileKey : "", // Send an empty string explicitly
   thumbnail_fileKey: thumbnailFileKey || "",
   extraData:extraData
      };

      const response = await api.post("/updateResourcePost", payload);
  
      if (response.data.status === "success") {
        await clearCacheDirectory();
        ToastAndroid.show("Post updated successfully", ToastAndroid.SHORT);
  
     const updatedPost = {
          ...post, // existing post from props or state
          title: postData.title.trimStart().trimEnd(),
          resource_body: postData.resource_body.trimStart().trimEnd(),
          conclusion: postData.conclusion,
          fileKey: finalFileKey,
          thumbnail_fileKey: thumbnailFileKey,
          user_type:userType,
          user_id: userId, 
        posted_on: Math.floor(Date.now() / 1000), 
        extraData:extraData
        };
        const updatedPostWithMedia = await fetchMediaForPost(updatedPost); // add image/video URLs

DeviceEventEmitter.emit('postUpdated', updatedPostWithMedia);
        
        
        navigation.goBack();
      } else {
        throw new Error(response.data.errorMessage || "Failed to update forum post");
      }
    } catch (error) {
      ToastAndroid.show("Error\nfailed to update forum post.", ToastAndroid.SHORT);
    } finally {
      setIsLoading(false);
    }
  };
  const videoExtensions = ['.mp4', '.mov', '.quicktime', '.avi', '.flv', '.wmv', '.mkv', '.webm', '.mpeg'];
   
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
 
  const documentExtensionsPost = [
    ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".txt",
    "vnd.openxmlformats-officedocument.wordprocessingml.document",
    "vnd.openxmlformats-officedocument.presentationml.presentation",
    "vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "vnd.ms-excel",
    "msword"
  ];

  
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

  // const isVideo = (postData.fileKey && postData.fileKey.endsWith('.mp4'));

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
      <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"}  />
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
     <ActivityIndicator size="small" color="#075cab" />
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

   <ScrollView style={styles.container} showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} ref={scrollViewRef} contentContainerStyle={{paddingBottom:"100%"}} onScrollBeginDrag={() => Keyboard.dismiss()}>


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
        : `${profile?.first_name || ''} ${profile?.last_name || ''}`}
    </Text>
    <Text style={styles.profileCategory}>{profile?.category}</Text>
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
      actions={[actions.setBold, actions.setItalic, actions.setUnderline,actions.insertLink,  actions.insertBulletsList,
            actions.insertOrderedList,]}
      onInsertLink={handleInsertLink}
      style={{
        backgroundColor: isDark ? '#1c1c1e' : '#f8f8f8',
        borderColor: isDark ? '#2c2c2e' : '#ccc',
      }}
    />
  )}
</View>

{!(file || uploadedFile) && (
<TouchableOpacity
      activeOpacity={1}
      style={styles.uploadButton}
      onPress={handleFileChange}
    >
       <Icon name="cloud-upload-outline" size={30}  color={isDark?"white":"#000"}  />
                                   <Text style={{     color: isDark?"white":"black",fontSize:13 }}>Click to upload file </Text>
                               
    </TouchableOpacity>

)}


<TouchableOpacity style={styles.imageContainer} activeOpacity={1}>
{loading ? (
  <View style={{ justifyContent: 'center', alignItems: 'center' }}>
    <ActivityIndicator size="large" color="#075cab" />
    <Text style={{ color: 'gray', marginTop: 10 }}>
      {mediaType === 'video'
        ? 'Uploading Video...'
        : mediaType === 'image'
        ? 'Uploading Image...'
        : 'Uploading File...'}
    </Text>
  </View>
  ) : (file || uploadedFile) ? (
    <>
      {/* Delete Button */}
      <TouchableOpacity
        style={{ position: 'absolute', top: -30, right: 0, zIndex: 1 }}
        onPress={handleDeleteMedia}
      >
        <Icon name="close" size={24} color={isDark?"white":"#075cab"}  />
      </TouchableOpacity>

      {/* File Type Icons Inside imageContainer */}
{/* File Type Icons Inside imageContainer */}
{iconName || iconName1 ? (
  <Icon name={iconName || iconName1} size={50} color={isDark?"white":"#075cab"}  />
) : null}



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
  ) : (
    // If No File, Show Placeholder
 null
  )}
</TouchableOpacity>

<ImagePickerSheet
  ref={actionSheetRef}
  fileKey={file ? file.key : null}
  onGallery={openGallery}
  onDocument={selectDocument}
  onCamera={onCamera}
  onCancel={() => actionSheetRef.current?.hide()}
/>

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
<Message1
  visible={modalVisible}
  onClose={() => setModalVisible(false)}

  onOk={handleOk}
  title={modalTitle}
  message={modalMessage}
  iconType={modalIconType}
/>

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
      style={[styles.button1, { backgroundColor: isDark ? '#555' : '#ddd' }]}
    >
      <Text style={{ color: isDark ? 'white' : 'black' }}>Cancel</Text>
    </TouchableOpacity>
    
    <TouchableOpacity 
      onPress={handleLinkSubmit}
      underlayColor="#0a7ac4"
      style={[styles.button1, { backgroundColor: '#075cab' }]}
    >
      <Text style={{ color: 'white' }}>Insert</Text>
    </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
<Message
  visible={modalVisible1}
  onCancel={onCancel}
  onOk={handleDelete}
  title={modalTitleDelete}
  message={modalMessageDelete}
  iconType="warning"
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

   dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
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
   
  },
  label: {
    fontSize: 15,
    fontWeight: '500',

    color:isDark?"white":"#333",
    marginBottom: 6,
},
  input: {
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    textAlignVertical: 'top', // Align text to the top for multiline
    color: 'black',
    textAlign: 'justify',
    color: isDark ? 'white' : 'black',
    backgroundColor: isDark ? '#2c2c2e' : 'white',
    //   borderWidth: 1,
    //  borderColor: isDark ? '#2c2c2e' : '#ccc', 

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
  profileInitialsContainer: {
  justifyContent: 'center',
  alignItems: 'center',
},
profileInitialsText: {
  color: 'white',
  fontWeight: '500',
  fontSize: 20, // adjust as needed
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
   fontSize: 15,
    color: isDark?"white":"black",
       fontWeight: "500",
    
        color: isDark ? "white" : 'black',
        flexShrink: 1, // Allow text to shrink
        marginRight: 8, // Add some space between name and timestamp
        maxWidth: '90%', // Limit width to prevent timestamp from being pushed out
  
  },
  editor: {
fontSize:15,
  borderRadius: 20,
  marginBottom: 5,
  minHeight: 250,
  maxHeight: 250,
  overflow: 'hidden', // important for rounded corners
},

  profileCategory: {
    fontSize: 13,
    color: isDark?"white":"#777",
    fontWeight: '300'
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
    marginVertical: 10,
  },
  mediaPreview: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    resizeMode: 'cover',
  },
imageContainer: {
  // marginBottom: 20,
  marginTop:50,
  borderRadius: 10,
 
  alignItems: 'center',
  justifyContent: 'center',


},
  buttonContainer: {
    backgroundColor:isDark?"black":"#075cab",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 6,
    marginHorizontal:10
  },
  button: {
    fontSize: 15,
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
    alignSelf: 'flex-start',
    padding:10
    
  },
  header: {
    flexDirection: 'row', // Arrange children in a row
    justifyContent: 'space-between', // Space out items
    alignItems: 'center', // Align items vertically
   
    backgroundColor:isDark?"black":"whitesmoke",// Optional background color for the header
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
  button1: {
  paddingVertical: 10,
  paddingHorizontal: 20,
  borderRadius: 5,
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 100,
  marginTop:10
  },
});

export default AdminResourcesEdit

