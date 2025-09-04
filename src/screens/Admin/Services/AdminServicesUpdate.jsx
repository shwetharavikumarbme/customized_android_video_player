import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TextInput, Button, Alert, ToastAndroid, StyleSheet, ScrollView, TouchableOpacity, Image, SafeAreaView, Keyboard, ActivityIndicator, BackHandler } from 'react-native';
import DocumentPicker from 'react-native-document-picker';
import { launchImageLibrary } from 'react-native-image-picker';
import RNFS from 'react-native-fs';
import ImageResizer from 'react-native-image-resizer';
import Compressor from 'react-native-compressor';
import RNFetchBlob from 'rn-fetch-blob';

import Icon1 from 'react-native-vector-icons/FontAwesome';


import {   products } from '../../../assets/Constants';

import Video from 'react-native-video';
import CustomDropdown from '../../../components/CustomDropdown';
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
import { getVideoMetaData } from 'react-native-create-thumbnail';
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import Message3 from '../../../components/Message3';
import api from '../../../apiClient';
import { UserContext } from '../../../UserContext';
import Icon3 from 'react-native-vector-icons/MaterialIcons';


const AdminServicesUpdate = () => {
  const [selectedFileName, setSelectedFileName] = useState(null);
  const [file, setFile] = useState(null);
  const [fileKeypdf, setFileKey] = useState(null);
  const [loading, setLoading] = useState(false);
  const route = useRoute();
  const { post, images = [], videos = [] } = route.params || {}; // Ensure images and videos are at least empty arrays


  const [uploadedFile, setUploadedFile] = useState(post.files.length > 0 ? post.files[0] : null);

  const [selectedState, setSelectedState] = useState(post.category || '');
  const [selectedCity, setSelectedCity] = useState(post.subcategory || '');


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

    subcategory: post.subcategory || '',
    category: post.category || '',
    specifications: {
  
      warranty: post.specifications.warranty || '',
     
    },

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
      const maxWidth = Math.min(file.width, 720);
      const maxHeight = Math.min(file.height, 720);

      // Resize and compress image
      const resizedImage = await ImageResizer.createResizedImage(
        file.uri, maxWidth, maxHeight, 'JPEG', 90, 0 // Use 90% quality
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
    if (selectedFiles.images.length >= MAX_IMAGES) {
      ToastAndroid.show("You can upload a maximum of 4 images.", ToastAndroid.SHORT);
      return;
    }
    Alert.alert(
      "Select Media",
      "Choose an option to select your media.",
      [
        {
          text: "Gallery",
          onPress: () => {
            openGallery();
          },
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ],
      { cancelable: true } // Prevent dismissing by tapping outside
    );
  };


  const handleFileChangeVideo = () => {
    Alert.alert(
      "Select Media",
      "Choose an option to select your media.",
      [
        {
          text: "Gallery",
          onPress: () => {
            openGallery1();
          },
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ],
      { cancelable: true } // Prevent dismissing by tapping outside
    );
  };


  const handleFileChangePdf = () => {


    Alert.alert(
      "Select Document",
      "Choose an option to select your Document.",
      [
        {
          text: "Document",
          onPress: () => {
            pickDocument();
          },
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ],
      { cancelable: true }
    );
  };

  const handleSelect = (field) => (selectedItem) => {
    if (!selectedItem || !selectedItem.label) {

      return;
    }

    setProductData(prevState => {
      const updatedData = {
        ...prevState,
        specifications: {
          ...prevState.specifications,
          [field]: selectedItem.label
        }
      };

      setTextEntered(true)

      return updatedData;
    });
  };







  const [mediaType, setMediaType] = useState(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [videoUri, setVideoUri] = useState(null);

  const [fileType1, setFileType1] = useState('');
  const compressVideo = async (videoUri, video = null) => {
    setIsCompressing(true);
   

    try {
      const originalFileStat = await RNFS.stat(videoUri);
      const originalSizeMB = (originalFileStat.size / (1024 * 1024)).toFixed(2);


      // Compress video
      const compressedUri = await Compressor.Video.compress(videoUri, {
        compressionMethod: 'auto',
        progressDivider: 5,
      }, (progress) => console.log(`Compression Progress: ${progress}%`));

      const compressedFileStat = await RNFS.stat(compressedUri);
      const compressedSizeMB = (compressedFileStat.size / (1024 * 1024)).toFixed(2);


      if (compressedFileStat.size > MAX_VIDEO_SIZE) {
       
        return null;
      }

      return compressedUri; // Return compressed URI

    } catch (error) {

      // Alert.alert('Error', 'Video compression failed. Please try again.');
      return null;
    } finally {
      setIsCompressing(false);
    }
  };



  const handleVideoSelection = async (selectedFile) => {
    setSelectedFiles(prevState => ({
      ...prevState,
      videos: [selectedFile.uri] // Temporarily store original video
    }));

    setVideoUri(selectedFile.uri);
    setTextEntered(true);
    setMediaType('video');

    // Compress video
    const compressedUri = await compressVideo(selectedFile.uri, selectedFile);

    if (compressedUri) {
      setSelectedFiles(prevState => ({
        ...prevState,
        videos: [compressedUri] // Store the compressed video
      }));
      setVideoUri(compressedUri);
      setImageChanged(true);
    } else {


    }
  };




  const handleDeleteOldMedia = async (fileUri, fileKeypdf) => {
    try {
      // Ensure fileKey is valid before making API call
      const keyToDelete = fileKeypdf || fileUri;
      if (!keyToDelete) {

        ToastAndroid.show("Invalid file key. Cannot delete.", ToastAndroid.SHORT);
        return;
      }



      const response = await api.post('/deleteFileFromS3', {
        command: 'deleteFileFromS3',
        key: keyToDelete,
      });



      if (response.data.statusCode === 200) {
        // ToastAndroid.show("Media deleted successfully.", ToastAndroid.SHORT);

        // Clear state after deletion
        setFileKey(null);
        setSelectedFileName(null);
        setUploadedFile(null);
        setTextEntered(true)
        // Remove from selected files
        setSelectedFiles(prev => ({
          ...prev,
          documents: [], // Empty the documents array instead of filtering
        }));

        // ToastAndroid.show("PDF deleted successfully.", ToastAndroid.SHORT);

      } else {
        throw new Error(`Failed to delete media: ${response.data.message}`);
      }
    } catch (error) {

      ToastAndroid.show("Error deleting media from server.", ToastAndroid.LONG);
    }
  };

  const handleUploadpdf = async (uri, type) => {
    try {

      setFileType1(type);  // Store the file type
      const base64 = await RNFetchBlob.fs.readFile(uri, 'base64');
      const apiEndpoint = 'https://h7l1568kga.execute-api.ap-south-1.amazonaws.com/dev/uploadFile';

      const response = await api.post('/uploadFile', {
        command: 'uploadFile',
        headers: {
          'Content-Type': type,
        },
        fileBuffer: base64,
      });

      const uploadResult = response.data


      if (uploadResult.statusCode === 200) {
        const body = JSON.parse(uploadResult.body);
        if (body.fileKey) {
          setFileKey(body.fileKey); // Set the fileKey to state
          setSelectedFileName(body.fileKey); // Store the file name or file key (as you need it for deleting)
          setImageChanged(true);
          return body.fileKey; // Return the file key for further use
        }
      }
    } catch (error) {

    }
  };

  const pickDocument = async () => {


    if ((selectedFiles?.documents?.length > 0) || uploadedFile) {
      ToastAndroid.showWithGravity(
        "PDF already uploaded! Remove it before selecting a new one.",
        ToastAndroid.LONG,
        ToastAndroid.BOTTOM
      );
      return;
    }

    try {
      const res = await DocumentPicker.pick({
        type: [DocumentPicker.types.pdf],
      });

      const fileUri = res[0]?.uri;
      const fileSize = res[0]?.size;

      if (!fileUri) {
        ToastAndroid.show("Invalid file selection!", ToastAndroid.SHORT);
        return;
      }

      if (fileSize > 4 * 1024 * 1024) {
        ToastAndroid.show("File size exceeds 4MB!", ToastAndroid.SHORT);
        return;
      }

      // Upload PDF file
      await handleUploadpdf(fileUri, "application/pdf");
      setTextEntered(true);
      // Update state to store the uploaded file
      setSelectedFiles((prev) => ({
        ...prev,
        documents: [fileUri], // Ensuring only one PDF can be uploaded
      }));

    } catch (error) {
      if (!DocumentPicker.isCancel(error)) {

        ToastAndroid.show("Error picking document!", ToastAndroid.SHORT);
      }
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

  const accessoriesRef = useRef(null);
  const tagsRef = useRef(null);
  const regulatoryRef = useRef(null);
  const brandRef = useRef(null);
  const modelNameRef = useRef(null);
  const weightRef = useRef(null);
  const dimensionsRef = useRef(null);
  const productRef = useRef(null);
  const priceRef = useRef(null);
  const descriptionRef = useRef(null);
  const warrantyref = useRef(null)
  const Countryref = useRef(null)
  const packagesref = useRef(null)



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


  const handleUpdateProduct = async () => {
    try {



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


      // Upload Documents (PDFs)
      const uploadedPdfKeys = await Promise.all(
        selectedFiles.documents.map(uri => handleUploadpdf(uri, 'application/pdf'))
      );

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
        company_id:post.company_id,
        service_id: post.service_id,
        title: productData.title,
        description: productData.description,
        price: productData.price,
        discount_price: productData.discount_price,
        offer: productData.offer,
        category: productData.category,
        subcategory: productData.subcategory,
        images: finalImages, // Ensure retained + new uploads
        videos: finalVideos,
        files: uploadedPdfKeys.filter(Boolean),
        specifications: { ...productData.specifications },
        accessories: productData.accessories,
        status: productData.status,
        tags: productData.tags
      });

      // Send API Request
      const res = await api.post("/updateService", productPayload);

      if (res.data.status === 'success') {
        await clearCacheDirectory();
        navigation.goBack();
        ToastAndroid.show("Product updated successfully!", ToastAndroid.SHORT);
      } else {
     
        throw new Error("Failed to update product");
      }
    } catch (error) {


      ToastAndroid.show("Error updating product. Please try again!", ToastAndroid.SHORT);
    }
  };








  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'whitesmoke' }}>
      <TouchableOpacity onPress={handleBackAction} style={styles.backButton}>
        <Icon name="arrow-left" size={24} color="#075cab" />
      </TouchableOpacity>
      <ScrollView showsVerticalScrollIndicator={false} onScrollBeginDrag={() => Keyboard.dismiss()} style={{ elevation: 1, backgroundColor: 'whitesmoke' }}>
        <View style={styles.container}>




          <View style={styles.inputContainer}>
            <Text style={styles.label}>Service name: {<Text style={{ color: 'red' }}>*</Text>}</Text>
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
                <Icon3 name="edit" size={20} color="#075cab" />
              </TouchableOpacity>
            </View>
          </View>



          <View style={[styles.inputContainer]}>
            <Text style={styles.label}>Service description: {<Text style={{ color: 'red' }}>*</Text>} </Text>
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
                <Icon3 name="edit" size={20} color="#075cab" />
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
                <Icon3 name="edit" size={20} color="#075cab" />
              </TouchableOpacity>
            </View>
          </View>




          <Text style={[styles.label]}>Category: {<Text style={{ color: 'red' }}>*</Text>} </Text>
          <View style={[styles.inputContainer]}>
            <CustomDropdown
              label={selectedState || ""}
              data={state}
              selectedItem={selectedState}
              setSelectedItem={setSelectedState}
              onSelect={handleStateSelect}
         
            />
          </View>



          <Text style={[styles.label ]}>Sub-category: {<Text style={{ color: 'red' }}>*</Text>} </Text>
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
                <Icon3 name="edit" size={20} color="#075cab" />
              </TouchableOpacity>
            </View>
          </View>







          <View style={styles.inputContainer}>

            <Text style={styles.label}>Tags: {<Text style={{ color: 'red' }}>*</Text>}</Text>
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
                <Icon3 name="edit" size={20} color="#075cab" />
              </TouchableOpacity>
            </View>
          </View>















      
          <View>



            <View style={[styles.uploadContainer, { backgroundColor: 'whitesmoke', marginLeft: -10 }]}>
              <Text style={[styles.uploadHeader]}>
                Upload Service images: {<Text style={{ color: 'red' }}>*</Text>} <Text style={{ fontSize: 10, color: 'gray' }}>(Max 4 images upload)</Text>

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




            <View style={[styles.uploadContainer, { backgroundColor: 'whitesmoke', marginTop: 20, marginLeft: -10 }]}>
              <Text style={styles.uploadHeader}>Upload Service video</Text>


              <TouchableOpacity onPress={handleFileChangeVideo}>
                <Text style={styles.uploadText}>Add video</Text>
              </TouchableOpacity>



              {selectedFiles.videos.length > 0 &&
                selectedFiles.videos.map((videoUri, index) => (
                  <View key={index} style={styles.previewContainer}>
                    {isCompressing ? (
                      <ActivityIndicator size="large" color="#075cab" />
                    ) : (
                      <Video
                        source={{ uri: videoUri }}
                        style={styles.videoPreview}
                        paused={false}
                        muted={true}
                        resizeMode="contain"
                      />
                    )}

                    <TouchableOpacity
                      onPress={() => handleDeleteOldMediaVideo(videoUri, extractFileKey(videoUri))}
                      style={styles.deleteButton}
                    >
                      <Icon name="close" size={20} color="black" />
                    </TouchableOpacity>
                  </View>
                ))}




            </View>





            <View
              style={[
                styles.uploadContainer,
                { backgroundColor: "whitesmoke", marginTop: 20, marginLeft: -10 },
              ]}
            >
              <Text style={styles.uploadHeader}>Upload Service catalogue</Text>


              <TouchableOpacity onPress={handleFileChangePdf}>
                <Text style={styles.uploadText}>Upload Service catalogue</Text>
              </TouchableOpacity>
              {(uploadedFile || selectedFileName) && (
                <View style={styles.previewContainerpdf}>
                  <Icon1 name="file-pdf-o" size={40} color="red" />

                  <TouchableOpacity
                    onPress={() => handleDeleteOldMedia(uploadedFile, fileKeypdf)}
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
              (!textEntered || isCompressing) && { opacity: 0.5 }
            ]}

            disabled={!textEntered || isCompressing}
          >

            <Text style={styles.buttonText}>Update</Text>

          </TouchableOpacity>


        </View>
      </ScrollView>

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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'whitesmoke',
    padding: 16,
  },
  input: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 5,
    backgroundColor: 'white',
    fontSize: 15,
    color: 'black',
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
    color: 'black',
    fontSize: 15,
    fontWeight: '500',
  },
dropdownButton: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingHorizontal: 10,
  borderRadius: 5,
  backgroundColor: 'white',
  fontSize: 15,
  minHeight: 45, // Match approximate height of TextInput
},
  dropdownButtonText: {
    fontSize: 15,
  color: 'black',
  textAlign: 'left',

  },
  dropdownItem: {
    padding: 10,
    backgroundColor: '#fff',

  },
  dropdownItemText: {
    fontSize: 15,
  color: 'black',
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
    fontWeight: '400',
    marginBottom: 10,
    color: 'black'

  },
  uploadText: {
    fontSize: 16,
    color: '#007bff',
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
    backgroundColor: 'white',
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
    borderWidth: 1, // Increased border width for better visibility
    marginVertical: 10, // Vertical margin for spacing
    backgroundColor: '#ffffff', // White background for a clean look
    elevation: 8, // More pronounced shadow on Android
    shadowColor: '#000', // Shadow color for iOS and Android
    shadowOpacity: 0.12, // Slight shadow opacity for better depth
    shadowRadius: 10, // Increased blur radius for softer shadow effect
    shadowOffset: { width: 0, height: 4 }, // Shadow offset for consistency
    marginLeft: 10
  },


  buttonText: {
    color: '#075cab', // Text color (blue for default state)
    fontSize: 15, // Font size (optimized for readability)
    fontWeight: '400', // Bold text for emphasis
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








export default AdminServicesUpdate
