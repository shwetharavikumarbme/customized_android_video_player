import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TextInput, Button, Alert, ToastAndroid, StyleSheet, ScrollView, TouchableOpacity, Image, SafeAreaView, Keyboard, ActivityIndicator, BackHandler, Dimensions } from 'react-native';
import DocumentPicker from 'react-native-document-picker';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import RNFS from 'react-native-fs';
import { Buffer } from 'buffer';
import ImageResizer from 'react-native-image-resizer';
import Compressor from 'react-native-compressor';
import ReactNativeBlobUtil from 'react-native-blob-util';

import Icon1 from 'react-native-vector-icons/FontAwesome';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {   products } from '../../assets/Constants';

import Video from 'react-native-video';
import CustomDropdown from '../../components/CustomDropdown';
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
import { getVideoMetaData } from 'react-native-create-thumbnail';
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import Message3 from '../../components/Message3';
import api from '../../apiClient';
import { UserContext } from '../../UserContext';
import Icon3 from 'react-native-vector-icons/MaterialIcons';
import { useDispatch } from 'react-redux';

import { useTheme } from '../ThemeContext';
import { updateService } from '../../ServiceSlice';
import MediaPickerSheet from '../../components/MediaPickerSheet';
import fetchSignedUrls from '../../components/fetchSignedUrls';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { checkCameraPermission } from '../../components/Utils';


const ServicesUpdateScreen = () => {
  const [selectedFileName, setSelectedFileName] = useState(null);
  const [file, setFile] = useState(null);

  const [loading, setLoading] = useState(false);
  const route = useRoute();
  const { post, images = [], videos = [] } = route.params || {}; // Ensure images and videos are at least empty arrays


  const [uploadedFile, setUploadedFile] = useState(post.files.length > 0 ? post.files[0] : null);

const [showUploadedFile, setShowUploadedFile] = useState(!!(post.files.length > 0));

  const [selectedState, setSelectedState] = useState(post.category || '');
  const [selectedCity, setSelectedCity] = useState(post.subcategory || '');
  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);


  const [isStateChanged, setIsStateChanged] = useState(false);
  const [isCityChanged, setIsCityChanged] = useState(false);
  const state = Object.keys(products).map((state) => state);

  const cities = selectedState && products[selectedState]
    ? products[selectedState]
    : [];






  const handleStateSelect = (item) => {

    if (selectedState !== item) {
      setSelectedState(item);
      setSelectedCity(""); // Reset subcategory when category changes
      setIsStateChanged(true);
      setIsCityChanged(false);

      handleInputChange("category", item); // Ensure category updates in productData
    }
  };

  const handleCitySelect = (item) => {

    setSelectedCity(item);
    setIsCityChanged(true);
    handleInputChange("subcategory", item); // Ensure subcategory updates in productData
  };


  useEffect(() => {

  }, [selectedState, selectedCity]);


  const navigation = useNavigation()

  const { userId } = useContext(UserContext)




  const [imageChanged, setImageChanged] = useState(false);
  const imageChangedRef = useRef(false);

  useEffect(() => {
    imageChangedRef.current = imageChanged; // Ensure ref is updated when state changes
  }, [imageChanged]);

  const [productData, setProductData] = useState({
    title: post.title || '',
    description: post.description || '',
    price: post.price || '',
    discount_price: post.discount_price || '',
    offer: post.offer || '',
    subcategory: post.subcategory || '',
    category: post.category || '',
    specifications: {
    
      warranty: post.specifications.warranty || '',
   
    },
    accessories: post.accessories || '',
    status: 'Available',
    tags: post.tags || ''
  });
  const originalProductData = useRef(null);

  useEffect(() => {
    if (!originalProductData.current) {
      originalProductData.current = JSON.stringify(productData);
    }
  }, [productData]);

  const isDataChanged = () => {
    const productChanged = originalProductData.current !== JSON.stringify(productData);

    return productChanged || textEntered || imageChangedRef.current;
  };




  const [textEntered, setTextEntered] = useState(false);




  const [modalVisible, setModalVisible] = useState(false)

  const handleBackAction = useCallback(() => {
    if (isDataChanged()) {
      setModalVisible(true); // Show confirmation modal
    } else {
      navigation.goBack();
    }
  }, [productData, selectedFiles]);

  useEffect(() => {

  }, [imageChangedRef.current]);
  useEffect(() => {
    const backAction = () => {
      handleBackAction();
      return true;
    };

    const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);
    return () => backHandler.remove();
  }, [handleBackAction]);


  const [selectedFiles, setSelectedFiles] = useState({
    images: images || [],
    videos: videos || [],
    documents: []
  });




   const handleInputChange = (field, value, isNested = false) => {
        if (value.startsWith(" ")) {
          ToastAndroid.show("Leading spaces are not allowed.", ToastAndroid.SHORT);
          return;
        }
      
        setTextEntered(true); // <-- Enable update button
      
        if (isNested) {
          setProductData((prevData) => ({
            ...prevData,
            specifications: {
              ...prevData.specifications,
              [field]: value,
            },
          }));
        } else {
          setProductData((prevData) => ({
            ...prevData,
            [field]: value,
          }));
        }
      };

  const openCameraVideo =async () => {
    if (videoUri || (selectedFiles.videos && selectedFiles.videos.length > 0)) {
      ToastAndroid.showWithGravity(
        "Video Selected! \nRemove it before recording a new one.",
        ToastAndroid.LONG,
        ToastAndroid.BOTTOM
      );
      return;
    }
       const granted = await checkCameraPermission();
    if (!granted) {
      // ToastAndroid.show("Please grant camera permission to record video", ToastAndroid.LONG);
      return;
    }
    launchCamera(
      {
        mediaType: 'video',
        videoQuality: 'high',
        durationLimit: 1800, // 30 min
        saveToPhotos: false,
      },
      async (response) => {
               if (response?.errorCode ) {
                // ToastAndroid.show('Please grant camera permission to use this feature', ToastAndroid.LONG);
                return;
              }
        if (response.didCancel || response.errorMessage) return;
  
        const selectedFile = response.assets?.[0];
        if (!selectedFile?.type || !selectedFile.type.startsWith('video')) {
          ToastAndroid.show("Captured file is not a video.", ToastAndroid.SHORT);
          return;
        }
  
        try {
          let durationInSeconds = selectedFile.duration;
  
          if (!durationInSeconds) {
            const meta = await getVideoMetaData({ url: selectedFile.uri });
            durationInSeconds = meta.duration ? meta.duration / 1000 : 0;
          }
  
          if (durationInSeconds > MAX_VIDEO_DURATION) {
            ToastAndroid.show('Video must be 30 minutes or less.', ToastAndroid.SHORT);
            return;
          }
  
          // ✅ Compress if needed — use a library like react-native-video-compressor
          // Example: const compressed = await compressVideo(selectedFile.uri);
  
          // ✅ Proceed with upload or handling
          handleVideoSelection(selectedFile); // or compressed
  
        } catch (err) {
          ToastAndroid.show("Error processing recorded video.", ToastAndroid.SHORT);
        }
      }
    );
  };

  const removeImage = (uri) => {
    // Add removed image to state if needed
    setRemovedImages((prev) => [...prev, uri]);

    // Update the images array in state
    setSelectedFiles((prevState) => {
      const updatedImages = prevState.images.filter((image) => image !== uri);

      // Use useRef to track image changes instead of state
      imageChangedRef.current = updatedImages.length !== prevState.images.length;
      setImageChanged(imageChangedRef.current);
      setTextEntered(true)
      return { ...prevState, images: updatedImages };
    });

    // Remove from `post.images` if necessary (assumed for saving)
    post.images = post.images?.filter((image) => image !== uri) || [];
  };

  useEffect(() => {
   
  }, [selectedFiles]);

  const [videoDimensions, setVideoDimensions] = useState({ width: 0, height: 0 });

const screenWidth = Dimensions.get('window').width;

const handleLoad = ({ naturalSize }) => {
  const { width, height } = naturalSize;

  if (height > width) {
    setVideoDimensions({ width: 200, height: 300 }); // Portrait
  } else {
    setVideoDimensions({
      width: screenWidth - 40,
      height: (screenWidth - 40) * (9 / 16), // Landscape
    });
  }
};

  const openCamera = async() => {

         const granted = await checkCameraPermission();
      if (!granted) {
        // ToastAndroid.show("Please grant camera permission to record video", ToastAndroid.LONG);
        return;
      }
    launchCamera(
      {
        mediaType: 'photo', // only allow image
        cameraType: 'back',
        quality: 0.8, // compression: 0 (max) to 1 (min)
        saveToPhotos: false,
      },
      async (response) => {
               if (response?.errorCode ) {
                // ToastAndroid.show('Please grant camera permission to use this feature', ToastAndroid.LONG);
                return;
              }
        if (response.didCancel || response.errorMessage) return;
  
        const selectedFile = response.assets?.[0];
  
        if (!selectedFile?.type || !selectedFile.type.startsWith('image')) {
          ToastAndroid.show("Captured file is not an image.", ToastAndroid.SHORT);
          return;
        }
  
        // Compress or resize here if needed
        await processImage(selectedFile);
      }
    );
  };
  const openGallery = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',  // Ensures only images are selected
        selectionLimit: 1
      },
      async (response) => {
        if (response.didCancel || response.errorMessage) return;

        const selectedFile = response.assets?.[0];

        if (!selectedFile?.type || !selectedFile.type.startsWith('image')) {
          ToastAndroid.show("Please select an image file.", ToastAndroid.SHORT);
          return;
        }

        // Process the image before adding it to the selected files state
        await processImage(selectedFile);
      }
    );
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


  const MAX_VIDEO_DURATION = 30 * 60;
  const openGallery1 = () => {

    if (videoUri || (selectedFiles.videos && selectedFiles.videos.length > 0)) {
      ToastAndroid.showWithGravity(
        "Video Selected! \nRemove it before selecting a new one.",
        ToastAndroid.LONG,
        ToastAndroid.BOTTOM
      );
      return;
    }

    launchImageLibrary({ mediaType: 'video', selectionLimit: 1 }, async (response) => {
      if (response.didCancel || response.errorMessage) return;

      const selectedFile = response.assets?.[0];

      if (!selectedFile?.type) {
        ToastAndroid.show("Invalid file selected or no type property available.", ToastAndroid.SHORT);
        return;
      }

      try {
        if (selectedFile.type.startsWith('video')) {
          let durationInSeconds = selectedFile.duration;

          // ⛔ Fallback if duration is undefined (usually iOS)
          if (!durationInSeconds) {
            try {
              const meta = await getVideoMetaData({ url: selectedFile.uri });
              durationInSeconds = meta.duration ? meta.duration / 1000 : 0;

            } catch (e) {
              ToastAndroid.show("Couldn't determine video duration.", ToastAndroid.SHORT);
              return;
            }
          }

          // ❌ Reject if over 30 minutes
          if (durationInSeconds > MAX_VIDEO_DURATION) {
            ToastAndroid.show('Video must be 30 minutes or less.', ToastAndroid.SHORT);
            return;
          }

          // Handle video selection
          handleVideoSelection(selectedFile);
        } else {
          ToastAndroid.show("Please select a video file.", ToastAndroid.SHORT);
        }
      } catch (error) {
        ToastAndroid.show("An error occurred while processing the video.", ToastAndroid.SHORT);
      }
    });
  };



  const processImage = async (file) => {
    try {
      // Log the original file size
      const originalFileStat = await RNFS.stat(file.uri);


      // Define a reasonable target width & height (e.g., max 1080px width)
      const maxWidth = Math.min(file.width, 1080);
      const maxHeight = Math.min(file.height, 1080);

      // Resize and compress image
      const resizedImage = await ImageResizer.createResizedImage(
        file.uri, maxWidth, maxHeight, 'JPEG', 100, 0 // Use 90% quality
      );

      // Log the compressed file size
      const compressedFileStat = await RNFS.stat(resizedImage.uri);


      // Check if the compressed file size exceeds the limit
      if (compressedFileStat.size > MAX_IMAGE_SIZE) {
        ToastAndroid.show("Compressed image too large!", ToastAndroid.SHORT);
        return;
      }

      // Update selected files state
      setSelectedFiles(prev => {
        // Avoid duplicate images by checking if the image is already in the list
        const updatedImages = prev.images.includes(resizedImage.uri)
          ? prev.images
          : [...prev.images, resizedImage.uri];

        setImageChanged(true);
        imageChangedRef.current = true;
        setTextEntered(true);

        return { ...prev, images: updatedImages };
      });

    } catch (error) {

    }
  };


  const MAX_IMAGES = 4; // Maximum number of images allowed
  const handleFileChange = () => {
    imagePickerRef.current?.show();
  };
  
  const handleFileChangeVideo = () => {
    videoPickerRef.current?.show();
  };
  
  const handleFileChangePdf = () => {
    pdfPickerRef.current?.show();
  };







  const [mediaType, setMediaType] = useState(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [videoUri, setVideoUri] = useState(null);
  const compressVideo = async (videoUri) => {
    setIsCompressing(true);
  
    try {
      const originalFileStat = await RNFS.stat(videoUri);
      const originalSizeMB = (originalFileStat.size / (1024 * 1024)).toFixed(2);
 
  
      const compressedUri = await Compressor.Video.compress(
        videoUri,
        { compressionMethod: 'auto', progressDivider: 5 },
        (progress) => console.log(`Compression Progress: ${progress}%`)
      );
  
      const compressedFileStat = await RNFS.stat(compressedUri);
      const compressedSizeMB = (compressedFileStat.size / (1024 * 1024)).toFixed(2);
  
      if (compressedFileStat.size > MAX_VIDEO_SIZE) {
             ToastAndroid.show("Video too large,uplaod 10MB less ", ToastAndroid.SHORT);
        return null;
      }
  
      return compressedUri;
    } catch (error) {
   
    
      return null;
    } finally {
      setIsCompressing(false);
    }
  };
  
  const handleVideoSelection = async (selectedFile) => {
    try {
      // Temporarily show original video while compressing
      setSelectedFiles((prev) => ({
        ...prev,
        videos: [selectedFile.uri],
      }));
      setVideoUri(selectedFile.uri);
      setTextEntered(true);
      setMediaType('video');
  
      // Compress video
      const compressedUri = await compressVideo(selectedFile.uri);
  
      if (compressedUri) {
        // Show compressed video
        setSelectedFiles((prev) => ({
          ...prev,
          videos: [compressedUri],
        }));
        setVideoUri(compressedUri);
        setImageChanged(true);
  
        // TODO: Call your backend upload function here with compressedUri
        // await uploadVideo(compressedUri);
  
      } else {
        // Compression failed or too big
        setSelectedFiles((prev) => ({
          ...prev,
          videos: [], // Clear video
        }));
        setVideoUri(null);
        setImageChanged(false);
      }
    } catch (e) {
     
    }
  };

  const [fileMarkedForDeletion, setFileMarkedForDeletion] = useState(false);



 
  const pickPdf = async () => {
    if ((selectedFiles?.documents?.length > 0) || showUploadedFile) {
      ToastAndroid.showWithGravity(
        "PDF already uploaded! Remove it before selecting a new one.",
        ToastAndroid.LONG,
        ToastAndroid.BOTTOM
      );
      return;
    }
  
    try {
      const res = await DocumentPicker.pickSingle({
        type: [DocumentPicker.types.pdf],
      });
  
      const originalUri = res.uri;
      const fileName = res.name;
      const fileType = res.type;
  
      const destPath = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/${Date.now()}_${fileName}`;
  
      await ReactNativeBlobUtil.fs.cp(originalUri, destPath);
      const fileExists = await ReactNativeBlobUtil.fs.exists(destPath);
      if (!fileExists) {
        throw new Error('File copy failed');
      }
  
      const fileStat = await ReactNativeBlobUtil.fs.stat(destPath);
      const fileSizeInMB = fileStat.size / (1024 * 1024);
      if (fileSizeInMB > 5) {
        ToastAndroid.show('PDF must be less than 5MB', ToastAndroid.SHORT);
        return;
      }
  
      const pdfFile = {
        ...res,
        uri: destPath,
        name: fileName,
        type: fileType,
        size: fileStat.size,
      };
  
      // Add to selected files
      setSelectedFiles(prev => ({
        ...prev,
        documents: [...prev.documents, pdfFile],
      }));
      setSelectedFileName(pdfFile);
      setTextEntered(true);
  
    } catch (err) {
      if (!DocumentPicker.isCancel(err)) {
        console.error('PDF pick error:', err);
      }
    }
  };
  
  
  const handleUploadPdf = async (file, fileType = 'application/pdf') => {
    try {
      const fileStat = await ReactNativeBlobUtil.fs.stat(file.uri);
      const fileSize = fileStat.size;
  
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
      const base64File = await ReactNativeBlobUtil.fs.readFile(file.uri, 'base64');
  
      const uploadRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': fileType },
        body: Buffer.from(base64File, 'base64'),
      });
  
      if (uploadRes.status !== 200) {
        throw new Error('Failed to upload PDF to S3');
      }
  
      return fileKey;
    } catch (error) {
      Alert.alert('Upload Failed', error.message);
      return null;
    }
  };
  


  const uploadFile = async (file, fileType) => {
    setLoading(true);

    if (!file) {
      ToastAndroid.show("No file selected.", ToastAndroid.SHORT);
      setLoading(false);
      return null;
    }

    try {
      const fileStat = await RNFS.stat(file.uri);
      const fileSize = fileStat.size;


      const res = await api.post('/uploadFileToS3', {
        command: 'uploadFileToS3',
        headers: {
          'Content-Type': fileType,
          'Content-Length': fileSize,
        },
      });

      if (res.data.status === 'success') {

        const uploadUrl = res.data.url;
        const fileKey = res.data.fileKey;

        if (!fileKey) {
          throw new Error('File key is null. Upload failed.');
        }

        const fileBlob = await uriToBlob(file.uri);

        const uploadRes = await fetch(uploadUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': fileType,
          },
          body: fileBlob,
        });

        if (uploadRes.status === 200) {

          return fileKey;
        } else {
          // throw new Error('Failed to upload file to S3');
        }
      } else {
        throw new Error(res.data.errorMessage || 'Failed to get upload URL');
      }
    } catch (error) {

      // ToastAndroid.show("An error occurred during file upload", ToastAndroid.SHORT);
      return null;
    } finally {
      setLoading(false);
    }
  };


  const tagsRef = useRef(null);

  const productRef = useRef(null);
  const priceRef = useRef(null);
  const descriptionRef = useRef(null);
  const warrantyref = useRef(null)




  // Helper function to extract file ke
  async function uriToBlob(uri) {
    const response = await fetch(uri);
    const blob = await response.blob();
    return blob;
  }
  const [removedImages, setRemovedImages] = useState([]);

  const handleDeleteOldMediaVideo = async (fileUri, fileKey) => {
    try {
      const response = await api.post('/deleteFileFromS3', {
        command: 'deleteFileFromS3',
        key: fileKey
      });



      if (response.data.statusCode === 200) {
        setSelectedFiles((prev) => {
          const updatedVideos = prev.videos.filter((uri) => uri !== fileUri);
          return { ...prev, videos: updatedVideos };
        });

        setRemovedVideos((prev) => [...prev, fileUri]);

        // Ensure state clears completely
        setVideoUri(null);
        setTextEntered(true)
        setSelectedFiles(prev => ({ ...prev }));
      } else {
        throw new Error('Failed to delete video');
      }
    } catch (error) {

      ToastAndroid.show("Failed to delete video. Try again.", ToastAndroid.SHORT);
    }
  };



  const imagePickerRef = useRef(null);
  const videoPickerRef = useRef(null);
  const pdfPickerRef = useRef(null);





  const handleDeleteOldMediaimage = async (fileUri, fileKey) => {
    try {
      const response = await api.post('/deleteFileFromS3', { command: 'deleteFileFromS3', key: fileKey });

      if (response.data.statusCode === 200) {
        // ToastAndroid.show("Media deleted successfully.", ToastAndroid.SHORT);

        // Remove from selectedFiles and removedImages
        setSelectedFiles((prev) => ({
          ...prev,
          images: prev.images.filter((uri) => uri !== fileUri)
        }));
        setRemovedImages((prev) => prev.filter((img) => img !== fileUri));
      } else {
        throw new Error('Failed to delete media');
      }
    } catch (error) {

    }
  };

  // Extract file key from URL
  const extractFileKey = (fileUrl) => fileUrl.split('/').pop();
  const [removedVideos, setRemovedVideos] = useState([]); // Track deleted videos
  const [errors, setErrors] = useState({});


  // Run validation when input changes


  const validateFields = () => {
    let newErrors = {};

    const requiredFields = [
      { key: 'title', path: productData?.title },
      { key: 'description', path: productData?.description },
      { key: 'tags', path: productData?.tags },
      { key: 'category', path: productData?.category },
      { key: 'subcategory', path: productData?.subcategory },
    ];

    requiredFields.forEach(field => {
      if (!field.path?.trim()) newErrors[field.key] = true;
    });

    if (!selectedFiles?.images?.length) newErrors.images = true;
    if (isStateChanged && !isCityChanged) newErrors.subcategory = true;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };



const [isLoading, setIsLoading] = useState(false);



const [imageUrls, setImageUrls] = useState({});
const fetchProductImageUrls= async (services) => {
    
  const cachedUrls = await AsyncStorage.getItem('cachedServicesImages');
  const parsedCachedUrls = cachedUrls ? JSON.parse(cachedUrls) : {};

  // Prepare items that are not in the cache
  const uncachedItems = services
    .filter(p => p.images?.[0] && !parsedCachedUrls[p.service_id])
    .map(p => ({
      service_id: p.service_id,
      fileKey: p.images[0], // First image
    }));

  // Fetch signed URLs only for uncached items
  const newUrls = await fetchSignedUrls(uncachedItems, 'service_id', 'fileKey');

  // Merge cached and newly fetched URLs
  const combinedUrls = { ...parsedCachedUrls, ...newUrls };

  // Update cache
  await AsyncStorage.setItem('cachedServicesImages', JSON.stringify(combinedUrls));

  // Update state
  setImageUrls(prevUrls => ({ ...prevUrls, ...combinedUrls }));
};








  const handleUpdateProduct = async () => {
    try {

      setIsLoading(true); // Show loader

      if (!validateFields()) {
        ToastAndroid.show("Please fill all mandatory fields!", ToastAndroid.SHORT);
        return;
      }


      // Delete explicitly removed images from S3
      for (const image of removedImages) {

        await handleDeleteOldMediaimage(image, extractFileKey(image));
      }

      // Retain images that were not explicitly removed
      let selectedImages = selectedFiles.images.filter((img) => !removedImages.includes(img));
      let retainedImages = post.images?.filter((img) => !removedImages.includes(img)) || [];

      // Upload new images only if they are not in retained images
      const uploadedImageKeys = await Promise.all(
        selectedImages.map(async (imageUri) =>
          retainedImages.includes(imageUri) ? imageUri : await uploadFile({ uri: imageUri }, 'image/jpeg')
        )
      );

      // Ensure correct final image handling
      // Convert removedImages (URLs) to file keys
      const removedImageKeys = removedImages.map(extractFileKey);

      if (!selectedFiles.images || selectedFiles.images.length === 0) {
        ToastAndroid.show("At least one image is required!", ToastAndroid.SHORT);
        return;
      }
      let finalImages = Array.from(
        new Set([...retainedImages, ...uploadedImageKeys.filter(Boolean)])
      ).filter(img => !removedImageKeys.includes(img)); // Now filtering by file keys correctly

      if (finalImages.length === 0 || selectedFiles.images.length === 0) {
        finalImages = []; // Ensure an empty array if all images are removed
      }

      if (finalImages.length === 0) {
        // ToastAndroid.show("At least one image is required!", ToastAndroid.SHORT);
        return;
      }




      // Upload Videos
      for (const video of removedVideos) {

        await handleDeleteOldMediaVideo(video, extractFileKey(video));
      }

      // Retain videos that were not explicitly removed
      // Use only compressed video for upload
      let selectedVideos = selectedFiles.videos.filter((vid) => !removedVideos.includes(vid));

      let retainedVideos = post.videos?.filter((vid) => !removedVideos.includes(vid)) || [];

      // Upload new videos only if they are not already retained
      const uploadedVideoKeys = await Promise.all(
        selectedVideos.map(async (videoUri) =>
          retainedVideos.includes(videoUri) ? videoUri : await uploadFile({ uri: videoUri }, 'video/mp4')
        )
      );

      // Ensure correct final video handling
      const removedVideoKeys = removedVideos.map(extractFileKey);
      let finalVideos = Array.from(
        new Set([...retainedVideos, ...uploadedVideoKeys.filter(Boolean)])
      ).filter(vid => !removedVideoKeys.includes(vid)); // Now filtering by file keys correctly

      if (finalVideos.length === 0 || selectedFiles.videos.length === 0) {
        finalVideos = []; // Ensure an empty array if all videos are removed
      }

      if (fileMarkedForDeletion && uploadedFile) {
        const key = uploadedFile?.fileKey || uploadedFile;
      
        try {
          const response = await api.post('/deleteFileFromS3', {
            command: 'deleteFileFromS3',
            key: key,
          });
      
        
          if (response.data.statusCode !== 200) {
            ToastAndroid.show("Failed to delete old file. Update aborted.", ToastAndroid.LONG);
            return;
          }
      
          setFileMarkedForDeletion(false);
          setUploadedFile(null);
          setSelectedFileName(null);
        } catch (err) {
          console.error("Deletion error during update:", err);
          ToastAndroid.show("Error deleting file. Try again.", ToastAndroid.LONG);
          return;
        }
      }
      
      let uploadedPdfKeys = [];

      if (selectedFiles.documents.length > 0) {
        uploadedPdfKeys = await Promise.all(
          selectedFiles.documents.map(file =>
            handleUploadPdf(file, 'application/pdf')
          )
        );
      } else if (uploadedFile && !fileMarkedForDeletion) {
        // Keep old file if not marked for deletion
        uploadedPdfKeys = [uploadedFile.fileKey || uploadedFile];
      }
      


      const trimObjectStrings = (obj) => {
        return Object.fromEntries(
          Object.entries(obj).map(([key, value]) => [
            key,
            typeof value === "string" ? value.trimStart().trimEnd() : value
          ])
        );
      };


      // Prepare Product Payload
      const productPayload = trimObjectStrings({
        command: "updateService",
        company_id: userId,
        service_id: post.service_id,
        title: productData.title,
        description: productData.description,
        price: productData.price,
      
        category: productData.category,
        subcategory: productData.subcategory,
        images: finalImages, // Ensure retained + new uploads
        videos: finalVideos,
        files: uploadedPdfKeys.filter(Boolean),
        specifications: { ...productData.specifications },
       
        tags: productData.tags
      });

      // Send API Request
      const res = await api.post("/updateService", productPayload);

      if (res.data.status === 'success') {



        const combinedProduct = {
          ...productPayload,
          ...res.data.product_details,
         
        };
         // Remove old cached image URL before fetching new one
  const cachedUrls = await AsyncStorage.getItem('cachedServicesImages');
  const parsedCachedUrls = cachedUrls ? JSON.parse(cachedUrls) : {};
  const productId = combinedProduct.service_id.toString();
  delete parsedCachedUrls[productId];
  await AsyncStorage.setItem('cachedServicesImages', JSON.stringify(parsedCachedUrls));

             dispatch(updateService(combinedProduct));
             await fetchProductImageUrls([combinedProduct]);
  
        await clearCacheDirectory();
        navigation.goBack();
        ToastAndroid.show("Service updated successfully!", ToastAndroid.SHORT);
      } else {
   
        throw new Error("Failed to update product");
      }
    } catch (error) {


      ToastAndroid.show("Error updating product. Please try again!", ToastAndroid.SHORT);
    }
    finally {
      setIsLoading(false); // Hide loader no matter success or failure
    }
  };

  const dispatch=useDispatch()






  return (
    <SafeAreaView style={{ flex: 1,   backgroundColor:isDark?"black":"whitesmoke",}}>
      <TouchableOpacity onPress={handleBackAction} style={styles.backButton}>
        <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"}  />
      </TouchableOpacity>



            <View style={styles.dividerMain} />
   <KeyboardAwareScrollView
showsVerticalScrollIndicator={false}

contentContainerStyle={{paddingBottom:20}}
style={[styles.container,{padding:10,elevation:1}]}
      extraScrollHeight={270} // Adjust as needed
      enableOnAndroid={true} // Important for Android
           keyboardShouldPersistTaps="always"
    >

       <Text  style={{textAlign:'center',fontSize:18,fontWeight:"600", color: isDark?"white":"#075cab",marginVertical:10}}>Edit a service</Text>
        <View style={styles.container}>




          <View style={styles.inputContainer}>
            <Text style={styles.label}>Service name: {<Text style={{color: isDark?"white":"red" }}>*</Text>}</Text>
            <View style={styles.inputWithIconContainer}>
              <TextInput
                ref={productRef}
                style={[styles.input, errors.title && { borderColor: 'red' }]}

                placeholderTextColor='gray'
                multiline={true}  // Allows text to wrap to the next line
                textBreakStrategy="simple"
                value={productData.title}

                onChangeText={(text) => handleInputChange("title", text, false)}
              />
              <TouchableOpacity
                style={styles.editIcon}
                onPress={() => productRef.current?.focus()}
              >
              <Icon3 name="edit" size={20} color={isDark?"#ddd":"#075cab"} />
              </TouchableOpacity>
            </View>
          </View>



          <View style={[styles.inputContainer]}>
            <Text style={styles.label}>Service description: {<Text style={{color: isDark?"white":"red" }}>*</Text>} </Text>
            <View style={styles.inputWithIconContainer}>
              <TextInput
                ref={descriptionRef}
                style={[styles.input, errors.description && { height: 200 }]}

                value={productData.description}
                multiline={true}  // Allows text to wrap to the next line
                textBreakStrategy="simple"
                placeholderTextColor='gray'
                onChangeText={(text) => handleInputChange("description", text, false)}
              />
              <TouchableOpacity
                style={styles.editIcon}
                onPress={() => descriptionRef.current?.focus()}
              >
              <Icon3 name="edit" size={20} color={isDark?"#ddd":"#075cab"} />
              </TouchableOpacity>
            </View>
          </View>



          <View style={styles.inputContainer}>
            <Text style={styles.label}>Price:</Text>
            <View style={styles.inputWithIconContainer}>
              <TextInput
                ref={priceRef}
                style={[styles.input, { height: 40 }]}
                placeholderTextColor='gray'

                keyboardType="numeric"  // Opens numeric keyboard
                inputMode="numeric"  // Ensures numeric input
                value={productData.price}
                multiline={true}  // Allows text to wrap to the next line
                textBreakStrategy="simple"
                onChangeText={(text) =>{ setProductData({ ...productData, price: text })
                setTextEntered(true)}}
              />
              <TouchableOpacity
                style={styles.editIcon}
                onPress={() => priceRef.current?.focus()}
              >
              <Icon3 name="edit" size={20} color={isDark?"#ddd":"#075cab"} />
              </TouchableOpacity>
            </View>
          </View>




          <Text style={[styles.label]}>Category: {<Text style={{color: isDark?"white":"red" }}>*</Text>} </Text>
          <View style={[styles.inputContainer]}>
            <CustomDropdown
              label={selectedState || ""}
              data={state}
              selectedItem={selectedState}
              setSelectedItem={setSelectedState}
              onSelect={handleStateSelect}
         
            />
          </View>



          <Text style={[styles.label ]}>Sub-category: {<Text style={{color: isDark?"white":"red" }}>*</Text>} </Text>
          <View style={[styles.inputContainer ]}>
            <CustomDropdown
              label={selectedCity || ""}
              data={cities}
              onSelect={handleCitySelect}
              selectedItem={selectedCity}
              setSelectedItem={setSelectedCity}
              disabled={!selectedState}
          

            />
          </View>

          <MediaPickerSheet
  ref={imagePickerRef}
  type="image"
  hasFile={selectedFiles.images.length > 0}
  maxReached={selectedFiles.images.length >= MAX_IMAGES}
  onSelect={openGallery}
  onCamera={openCamera}
  singleSelection={true} // Add this prop
/>
{selectedFiles.videos.length === 0 && (
  <MediaPickerSheet
    ref={videoPickerRef}
    type="video"
    hasFile={!!selectedFiles.videos.length}
    onSelect={openGallery1}
    onCamera={openCameraVideo} // Add this line
  />
)}

{(!selectedFiles?.documents?.length && !showUploadedFile) && (
  <MediaPickerSheet
    ref={pdfPickerRef}
    type="pdf"
    hasFile={!!selectedFiles.documents.length}
    onSelect={pickPdf}
  />
)}


          <View style={styles.inputContainer}>
            <Text style={styles.label}>Warranty:</Text>
            <View style={styles.inputWithIconContainer}>
              <TextInput
                ref={warrantyref}
                style={[styles.input, { height: 40 }]}
                placeholderTextColor='gray'

                multiline={true}  // Allows text to wrap to the next line
                textBreakStrategy="simple"
                value={productData.specifications.warranty}
                onChangeText={(text) => handleInputChange('warranty', text, true)}
              />
              <TouchableOpacity
                style={styles.editIcon}
                onPress={() => warrantyref.current?.focus()}
              >
              <Icon3 name="edit" size={20} color={isDark?"#ddd":"#075cab"} />
              </TouchableOpacity>
            </View>
          </View>


          <View style={styles.inputContainer}>

            <Text style={styles.label}>Tags: {<Text style={{color: isDark?"white":"red" }}>*</Text>}</Text>
            <View style={styles.inputWithIconContainer}>
              <TextInput
                ref={tagsRef}
                style={[styles.input, errors.tags && { borderColor: 'red' }]}
                placeholderTextColor='gray'
multiline

                value={productData.tags}
                onChangeText={(text) => handleInputChange("tags", text, false)}
              // onChangeText={(text) => setProductData({ ...productData, tags: text })}

              />

              <TouchableOpacity
                style={styles.editIcon}
                onPress={() => tagsRef.current?.focus()}
              >
              <Icon3 name="edit" size={20} color={isDark?"#ddd":"#075cab"} />
              </TouchableOpacity>
            </View>
          </View>













      
          <View>



            <View style={[styles.uploadContainer, { backgroundColor:isDark?"black":"whitesmoke", marginLeft: -10 }]}>
              <Text style={[styles.uploadHeader]}>
                Upload service images: {<Text style={{color: isDark?"white":"red" }}>*</Text>} <Text style={{ fontSize: 10, color: 'gray' }}>(Max 4 images upload)</Text>

              </Text>

              <TouchableOpacity onPress={handleFileChange}>
                <Text style={styles.uploadText}>Add images</Text>
              </TouchableOpacity>

              {/* Image Container with Right Alignment */}
              <View style={{ flexDirection: 'row', marginTop: 10, alignItems: 'center', justifyContent: 'flex-start' }}>
                {selectedFiles.images.map((uri, index) => (
                  <View key={index} style={{ position: 'relative', marginLeft: 10 }}>
                    <Image
                      source={{ uri }}
                      style={{ width: 80, height: 80, borderRadius: 10 }}
                    />
                    <TouchableOpacity
                      onPress={() => removeImage(uri)}
                      style={{
                        position: 'absolute',
                        top: -5,
                        right: -5,
                        backgroundColor: 'white',
                        borderRadius: 15,
                        padding: 2,
                      }}
                    >
                      <Icon name="close" size={18} color="black" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>

              {selectedFiles.images.length > 0 && selectedFiles.images.length < 4 && (
                <TouchableOpacity onPress={handleFileChange} style={{ marginTop: 15 }}>
                  <Text style={{ color: 'gray', fontSize: 12 }}>
                    Add {4 - selectedFiles.images.length} more image{selectedFiles.images.length === 3 ? "" : "s"}
                  </Text>
                </TouchableOpacity>
              )}
            </View>




            <View style={[styles.uploadContainer, {   backgroundColor:isDark?"black":"whitesmoke", marginTop: 20, marginLeft: -10 }]}>
              <Text style={styles.uploadHeader}>Upload service video</Text>


              <TouchableOpacity onPress={handleFileChangeVideo}>
                <Text style={styles.uploadText}>Add video</Text>
              </TouchableOpacity>



{selectedFiles.videos.length > 0 &&
  selectedFiles.videos.map((videoUri, index) => (
    <View
      key={index}
      style={{
        width: videoDimensions.width,
        height: videoDimensions.height,
        alignSelf: 'center',
        borderRadius: 10,
        overflow: 'hidden',
        marginBottom: 20,
      }}
    >
      {isCompressing ? (
        <ActivityIndicator size="large" color={isDark ? 'white' : '#075cab'} style={{ marginTop: 10 }} />
      ) : (
        <>
          <Video
            source={{ uri: videoUri }}
            style={{ width: '100%', height: '100%' }}
            paused={false}
            muted={true}
            resizeMode="contain"
            onLoad={handleLoad}
            controls={false} // 👈 disables native controls
          />
          {/* Show close icon only when not compressing */}
          <TouchableOpacity
            onPress={() => handleDeleteOldMediaVideo(videoUri, extractFileKey(videoUri))}
            style={{
              position: 'absolute',
              top: 10,
              right: 10,
              backgroundColor: 'white',
              borderRadius: 15,
              padding: 5,
              zIndex: 10,
            }}
          >
            <Icon name="close" size={20} color="black" />
          </TouchableOpacity>
        </>
      )}
    </View>
))}





            </View>





            <View
              style={[
                styles.uploadContainer,
                {    backgroundColor:isDark?"black":"whitesmoke", marginTop: 20, marginLeft: -10 },
              ]}
            >
              <Text style={styles.uploadHeader}>Upload service catalogue</Text>


              <TouchableOpacity onPress={handleFileChangePdf}>
                <Text style={styles.uploadText}>Upload service catalogue</Text>
              </TouchableOpacity>
              {(showUploadedFile || selectedFileName) && (
                <View style={styles.previewContainerpdf}>
                  <Icon1 name="file-pdf-o" size={40} color="red" />
                  <TouchableOpacity
  onPress={() => {
     setShowUploadedFile(null)
    setSelectedFileName(null);   // remove from UI
    setSelectedFiles(prev => ({
      ...prev,
      documents: [],            // clear selected files locally
    }));
    setFileMarkedForDeletion(true); // mark for backend deletion later
    setTextEntered(true)
  }}
  style={styles.deleteButton}
>
                    <Icon name="close" size={20} color="black" />
                  </TouchableOpacity>
                </View>
              )}

            </View>

          </View>



          <TouchableOpacity
  onPress={handleUpdateProduct}
  style={[
    styles.applyButton,
    (!textEntered || isCompressing || isLoading) && { opacity: 0.5 }
  ]}
  disabled={!textEntered || isCompressing || isLoading}
>
  {isLoading ? (
    <ActivityIndicator size="small" color={isDark?"white":"#075cab"} 
 />
  ) : (
    <Text style={styles.buttonText}>Update</Text>
  )}
</TouchableOpacity>


        </View>
      </KeyboardAwareScrollView>

      <Message3
        visible={modalVisible}
        title="Unsaved Changes"
        message="You have unsaved changes. Do you really want to leave?"
        onOk={() => {
          setModalVisible(false);
          navigation.goBack(); // Discard changes and go back
        }}
        onCancel={() => setModalVisible(false)} // Stay on the page
      />

    </SafeAreaView>

  );
};

const getStyles = (isDark) =>StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:isDark?"black":"whitesmoke",
    // padding: 10,
  },
  input: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 5,
    

    fontSize: 15,
    
    color: isDark ? 'white' : 'black',
    backgroundColor: isDark ? '#2c2c2e' : 'white', 
    textAlignVertical: 'top',
    flex:1


  },

  
  inputContainer: {
    marginBottom: 20,  // controls space between fields
  },
  previewContainer: {
    width: '100%',
    height: 200, // Set the height for video preview
    marginVertical: 10,
  },
  videoPreview: {
    width: '100%',
    height: '100%',
  },
  previewContainerpdf: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 5,

    marginTop: 10,
  },
  label: {
    marginBottom: 8, // ✅ Replace with proper spacing
    color: isDark?"#ddd":"black",

    fontSize: 15,
    fontWeight: '500',
  },
  
dropdownButton: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingHorizontal: 10,
  borderRadius: 5,

  color: isDark ? 'white' : 'black',
  backgroundColor: isDark ? '#2c2c2e' : 'white', 
  fontSize: 15,
  minHeight: 50, // Match approximate height of TextInput
},
  dropdownButtonText: {
    fontSize: 15,
    color: isDark?"white":"black",
  textAlign: 'left',

  },
  dropdownItem: {
    padding: 10,
    backgroundColor: '#fff',

  },
     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},


  dropdownItemText: {
    fontSize: 15,
    color: isDark?"white":"black",
  marginLeft: 5,


  },
  button: {
    backgroundColor: '#007bff',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  uploadContainer: {
    padding: 10,
    borderRadius: 10,
    marginBottom: 20,

  },
  backButton: {
    padding: 10,
  },
  uploadHeader: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 10,
       color: isDark?"#ddd":"black",

  },
  uploadText: {
    fontSize: 16,
    color: '#007bff',
    color: isDark?"white":"#075cab",
  },

  
  previewContainer: {
    width: '100%',
    height: 200,
    position: 'relative',
  },

  inputWithIconContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 8,
flex:1,
backgroundColor: isDark ? '#2c2c2e' : 'white', 


    padding: 5,
    position: 'relative',
  },

  editIcon: {
    marginLeft: 8,
    marginTop: 5,
  },
  applyButton: {
    alignSelf: 'center', // Centers the button horizontally
    width: 90, // Adjusted width for a more prominent button
    paddingVertical: 6, // Vertical padding inside the button
    paddingHorizontal: 10, // Increased horizontal padding for better touch target
    borderRadius: 15, // Slightly rounded corners for a modern look
    alignItems: 'center',
    justifyContent: 'flex-start',
    borderColor: '#075cab', // Border color for the button
    borderColor: isDark?"white":"#075cab",
    borderWidth: 1, // Increased border width for better visibility
    marginVertical: 10, // Vertical margin for spacing
    backgroundColor:isDark?"black":"#fff",
    elevation: 8, // More pronounced shadow on Android
    shadowColor: '#000', // Shadow color for iOS and Android
    shadowOpacity: 0.12, // Slight shadow opacity for better depth
    shadowRadius: 10, // Increased blur radius for softer shadow effect
    shadowOffset: { width: 0, height: 4 }, // Shadow offset for consistency
    marginLeft: 10
  },


  buttonText: {
  color: isDark?"white":"#075cab",
    fontSize: 15, // Font size (optimized for readability)
    fontWeight: '500', // Bold text for emphasis
    textAlign: 'center',
    transition: 'color 0.3s ease', // Smooth transition for color change
  },
  previewContainer: {
    width: '100%',
    height: 200, // Set the height for video preview
    marginVertical: 10,
  },
  videoPreview: {
    width: '100%',
    height: '100%',
  },
  deleteButton: {
    position: 'absolute',
    top: -40,
    right: -5,
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 5,
  },

  deleteButtonpdf: {
    marginLeft: 10,
    padding: 5,
  },
});





export default ServicesUpdateScreen

