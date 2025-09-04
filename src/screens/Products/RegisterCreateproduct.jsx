import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TextInput, Button, Alert, ToastAndroid, StyleSheet, ScrollView, TouchableOpacity, Image, SafeAreaView, Keyboard, ActivityIndicator, BackHandler, Dimensions } from 'react-native';
import DocumentPicker from 'react-native-document-picker';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import RNFS from 'react-native-fs';
import ImageResizer from 'react-native-image-resizer';
import Compressor from 'react-native-compressor';
import ReactNativeBlobUtil from 'react-native-blob-util';
import Icon1 from 'react-native-vector-icons/FontAwesome';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CustomDropDownMenu from '../../components/ProductMenu';
import { getVideoMetaData } from 'react-native-create-thumbnail';
import { Buffer } from 'buffer';
import { after_sales_service, applications, availability, certifications, installation_support, operation_mode, power_supply, product_category, products, types } from '../../assets/Constants';

import Video from 'react-native-video';
import CustomDropdown from '../../components/CustomDropdown';
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

const MAX_VIDEO_SIZE = 10; // 50MB
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Message3 from '../../components/Message3';
import api from '../../apiClient';

import { useDispatch } from 'react-redux';

import { useTheme } from '../ThemeContext';
import MediaPickerSheet from '../../components/MediaPickerSheet';
import fetchSignedUrls from '../../components/fetchSignedUrls';
import Message1 from '../../components/Message1';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { checkCameraPermission } from '../../components/Utils';


const RegisterCreateproduct = () => {
  const [selectedFileName, setSelectedFileName] = useState(null);
  const [file, setFile] = useState(null);
  const [fileKeypdf, setFileKey] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const {theme } = useTheme(); // get current theme and toggle function
      const insets=useSafeAreaInsets()
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);

  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');


const [userid, setUserid] = useState('');
useEffect(() => {
  const getData = async () => {
    try {
      const keys = ['CompanyUserData', 'company', 'normalUserData', 'NormalUserlogintimeData', 'AdminUserData'];
      for (const key of keys) {
        const storedData = await AsyncStorage.getItem(key);
        if (storedData) {
          const userData = JSON.parse(storedData);
          
          setUserid(userData.company_contact_number);
   
          break;
        }
      }
    } catch (error) {
     
    }
  };
  getData();
}, []);

const [modalTitle, setModalTitle] = useState('');
const [modalMessage, setModalMessage] = useState('');
const [modalIcon, setModalIcon] = useState('');

const handleSkip = () => {

              setModalTitle('🎉 Enjoy Your 30-Days Free Trial 🎉');
setModalMessage(
  'Experience all the premium features of our app at no cost for 30 days. Dive in and explore everything we have to offer.'
);
setModalIcon('congratulations');
setModalVisible(true);
};


const validateFields = () => {
  let newErrors = {};
  
  if (!productData?.title?.trim()) newErrors.title = true;
  if (!productData?.description?.trim()) newErrors.description = true;
  if (!productData?.specifications?.model_name?.trim()) newErrors.model_name = true;
  if (!productData?.specifications?.brand?.trim()) newErrors.brand = true;
  if (!productData?.specifications?.country_of_origin?.trim()) newErrors.country_of_origin = true;
  if (!productData?.tags?.trim()) newErrors.tags = true;
  if (!productData?.category?.trim()) newErrors.category = true;
  if (!productData?.subcategory?.trim()) newErrors.subcategory = true;
  if (!selectedFiles?.images?.length) newErrors.images = true;

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};

const navigation=useNavigation()

  const state = Object.keys(products);
  const cities = selectedState ? products[selectedState] : [];

  const removeImage = (uri) => {
    setSelectedFiles(prevState => {
        const updatedImages = prevState.images.filter(image => image !== uri);
        
        // If no images are left, reset textEntered to false
        if (updatedImages.length === 0) {
            setTextEntered(false);
        }

        return { ...prevState, images: updatedImages };
    });
};


// Handle close action for video
const removeVideo = () => {
  setVideoUri(null);
  setMediaType(null);
  setTextEntered(false);

  // Clear video from selectedFiles state
  setSelectedFiles(prev => ({
    ...prev,
    videos: [],
  }));
};

    
    const [selectedFiles, setSelectedFiles] = useState({
        images: [],
        videos: [],
        documents: []
    });


    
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
  
    const MAX_IMAGES = 4; // Maximum number of images allowed
    const actionSheetRef = useRef(null);
    const pdfPickerRef=useRef(null)
    const actionSheetRefVideo = useRef(null);

    const handleFileChange = () => {
      actionSheetRef.current?.show();
    };

    
    const openGallery1 = () => {
      // Prevent selecting a new video if one is already uploaded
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
  const handleFileChangeVideo = () => {
    actionSheetRefVideo.current?.show();
  };
  const handleFileChangePdf = () => {
    pdfPickerRef.current?.show();
  };

  const MAX_VIDEO_DURATION = 30 * 60;

  const [modalVisible1, setModalVisible1] = useState(false);
     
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
            // ToastAndroid.show('Please grant camera permission to use this feature', ToastAndroid.LONG);
            return;
          }
      launchCamera(
        {
          mediaType: 'video',
          videoQuality: 'high',
          durationLimit: 1800, // 30 minutes max
          saveToPhotos: false,
        },
        async (response) => {
                 if (response?.errorCode ) {
                  // ToastAndroid.show('Please grant camera permission to use this feature', ToastAndroid.LONG);
                  return;
                }
          if (response.didCancel || response.errorMessage) return;
    
          const selectedFile = response.assets?.[0];
          if (!selectedFile?.type) {
            ToastAndroid.show("Invalid file selected or missing type.", ToastAndroid.SHORT);
            return;
          }
    
          try {
            if (selectedFile.type.startsWith('video')) {
              let durationInSeconds = selectedFile.duration;
    
              // fallback for missing duration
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
            } else {
              ToastAndroid.show("Please capture a valid video.", ToastAndroid.SHORT);
            }
          } catch (err) {
            ToastAndroid.show("Error processing recorded video.", ToastAndroid.SHORT);
          }
        }
      );
    };
  const openCamera = async() => {
         const granted = await checkCameraPermission();
          if (!granted) {
            // ToastAndroid.show('Please grant camera permission to use this feature', ToastAndroid.LONG);
            return;
          }
    launchCamera(
      {
        mediaType: 'photo',
        cameraType: 'back',
        quality: 0.8,
        saveToPhotos: false,
      },
      async (response) => {
               if (response?.errorCode ) {
                // ToastAndroid.show('Please grant camera permission to use this feature', ToastAndroid.LONG);
                return;
              }
        if (response.didCancel || response.errorMessage) return;
  
        const capturedFile = response.assets?.[0];
  
        if (!capturedFile?.type || !capturedFile.type.startsWith('image')) {
          ToastAndroid.show("Captured file is not a valid image.", ToastAndroid.SHORT);
          return;
        }
  
        processImage(capturedFile);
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
     
                 processImage(selectedFile);
             }
         );
     };
    
    
     const handleDeleteOldMedia = async (fileUri, fileKeypdf) => {
      try {
          // First remove from local state immediately for better UX
          setSelectedFiles(prev => ({
              ...prev,
              documents: prev.documents.filter(doc => doc.uri !== fileUri)
          }));
          
          setTextEntered(false);
          
          // If you have a fileKeypdf, proceed with server deletion
          if (fileKeypdf) {
              const response = await api.post('/deleteFileFromS3', {
                  command: 'deleteFileFromS3',
                  key: fileKeypdf,
              });
              
              if (response.data.statusCode === 200) {
                  ToastAndroid.show("Media deleted successfully.", ToastAndroid.SHORT);
                  setFileKey(null);
                  setSelectedFileName(null);
              } else {
                  throw new Error('Failed to delete media');
              }
          }
      } catch (error) {
          console.error('Delete Error:', error);
          ToastAndroid.show("Error deleting media.", ToastAndroid.SHORT);
          // Optionally add the file back to state if deletion failed
      }
  };
      

  const processImage = async (file) => {
    try {
        const originalFileStat = await RNFS.stat(file.uri);
    
        const maxWidth = Math.min(file.width, 1080);
        const maxHeight = Math.min(file.height, 1080);

        const resizedImage = await ImageResizer.createResizedImage(
            file.uri, maxWidth, maxHeight, 'JPEG', 100, 0 
        );

        setTextEntered(true);
        const compressedFileStat = await RNFS.stat(resizedImage.uri);
   

        if (compressedFileStat.size > MAX_IMAGE_SIZE) {
          ToastAndroid.show("Image too large,uplaod 5MB less ", ToastAndroid.SHORT);
            return;
        }

        setSelectedFiles(prev => {
            if (prev.images.length >= MAX_IMAGES) {
                ToastAndroid.show("Maximum 4 images allowed.", ToastAndroid.SHORT);
                return prev;
            }
            
            const updatedImages = [...prev.images, resizedImage.uri];
    
            return { ...prev, images: updatedImages };
        });

    } catch (error) {
        console.error('Error processing image:', error);
    }
};
  const [mediaType, setMediaType] = useState(null);
    const [isCompressing, setIsCompressing] = useState(false);
   const [videoUri, setVideoUri] = useState(null);
     const [fileType, setFileType] = useState('');

     const compressVideo = async (videoUri, video = null) => {
        setIsCompressing(true);
     
        try {
            // Get the original size of the video
            const originalFileStat = await RNFS.stat(videoUri);
            const originalSizeMB = (originalFileStat.size / (1024 * 1024)).toFixed(2);

    
            // Compress the video
            const compressedUri = await Compressor.Video.compress(videoUri, {
                compressionMethod: 'auto', 
                progressDivider: 5, // Divides the progress updates
            }, (progress) => {
              
                // Optionally update UI with progress (e.g., setting state to show a progress bar)
            });
    
            const compressedFileStat = await RNFS.stat(compressedUri);
            const compressedSizeMB = (compressedFileStat.size / (1024 * 1024)).toFixed(2);


            // If compressed video still exceeds size limit, show an error
            if (parseFloat(compressedSizeMB) > MAX_VIDEO_SIZE) {
              ToastAndroid.show("Video too large,uplaod 10MB less ", ToastAndroid.SHORT);
              // Clear everything related to the selected video
  setVideoUri(null);
  setFileType('');
  setSelectedFiles(prev => ({
    ...prev,
    videos: [],
  }));
  setMediaType(null);
  setTextEntered(false);
  return;
            }
    
            // Use compressed video for upload
            setFile({
                uri: compressedUri,
                type: video?.type || 'video/mp4',
                name: video?.name || 'compressed_video.mp4',
            });
            setFileType(video?.type || 'video/mp4');
            setVideoUri(compressedUri);  // Update the video URI with the compressed one
    
        } catch (error) {

            // Alert.alert('Error', 'Video compression failed. Please try again.');
        } finally {
            setIsCompressing(false);
        }
    };
    

    const handleVideoSelection = async (selectedFile) => {

    
        setTextEntered(true);
        // Clear previous video selection and set the new one
        setSelectedFiles(prevState => ({
            ...prevState,
            videos: [selectedFile.uri]  // Set only the new selected video
        }));
    
        setVideoUri(selectedFile.uri);
        setMediaType('video');
    
        // Call compressVideo after selecting the video
        await compressVideo(selectedFile.uri, selectedFile);
    };
    
  
    const pickPdf = async () => {
      if (selectedFiles.documents.length > 0) {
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
        if (!fileExists) throw new Error('File copy failed');
    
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
    
        // Update state
        setSelectedFiles(prev => ({
          ...prev,
          documents: [...prev.documents, pdfFile],
        }));
      } catch (err) {
        if (!DocumentPicker.isCancel(err)) {
          console.error('Document picker error:', err);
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
        const fileData = await ReactNativeBlobUtil.fs.readFile(file.uri, 'base64');
    
        const uploadRes = await fetch(uploadUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': fileType,
          },
          body: Buffer.from(fileData, 'base64'),
        });
    
        if (!uploadRes.ok) {
          throw new Error(`S3 upload failed with status ${uploadRes.status}`);
        }
    
        return fileKey;
      } catch (error) {
        console.error('Upload failed:', error);
        Alert.alert('Upload Failed', error.message);
        return null;
      }
    };
    
    

  
 
      const dispatch=useDispatch()
   
   
    
    
  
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
                    // ToastAndroid.show("File uploaded successfully", ToastAndroid.SHORT);
                   
                    return fileKey;
                } else {
                    throw new Error('Failed to upload file to S3');
                }
            } else {
                throw new Error(res.data.errorMessage || 'Failed to get upload URL');
            }
        } catch (error) {
            
            ToastAndroid.show("An error occurred during file upload", ToastAndroid.SHORT);
            return null;
        } finally {
            setLoading(false);
        }
    };


    const [productData, setProductData] = useState({
      title: '',
      description: '',
      price: '',
      discount_price: '',
      offer: '',
      subcategory: '',
      category: '',
      specifications: {
          model_name: '',
          application: '',
          operation_mode: '',
          types: '',
          brand:'',
          weight: '',
          dimensions: '',
          power_supply: '',
          certifications: '',
          warranty: '',
          country_of_origin: '',
          minimum_order_quantity: '',
          package_contents: '',
          availability: '',
          delivery_time: '',
          installation_support: '',
          after_sales_service: '',
          regulatory_and_compliance:''
      },
      accessories: '',
      status: 'Available',
      tags: ''
  });



  const handleInputChange = (field, value, isNested = false) => {
    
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
  
    // Check if value is empty, reset state and stop further execution
    if (value === "") {
      setProductData(prevData => {
        return isNested
          ? { ...prevData, specifications: { ...prevData.specifications, [field]: "" } }
          : { ...prevData, [field]: "" };
      });
  
      setTextEntered(false); // Reset text entered state if empty
      return; // Stop further execution
    }
  
    // Set text entered state for valid input
    setTextEntered(true);
  
    // Update state with new value
    setProductData(prevData => {
      return isNested
        ? { ...prevData, specifications: { ...prevData.specifications, [field]: trimmedValue } }
        : { ...prevData, [field]: trimmedValue };
    });
  };
  

    const [textEntered, setTextEntered] = useState(false);
const handleBackPress = () => {
    setModalVisible2(true); // Open the modal when back is pressed
    return true; // Prevent default back behavior
};

useEffect(() => {
    const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        handleBackPress
    );

    return () => backHandler.remove();
}, []); // No dependency needed if we always want the same behavior


    const [modalVisible, setModalVisible] = useState(false);
const [modalVisible2, setModalVisible2] = useState(false);
    const handleSelect = (field) => (selectedItem) => {
      if (!selectedItem || !selectedItem.label) {  
      
          return;
      }
      setTextEntered(true);  // Mark dropdown selection as entered
      setProductData(prevState => ({
          ...prevState,
          specifications: {
              ...prevState.specifications,
              [field]: selectedItem.label
          }
      }));
  };
  

  async function uriToBlob(uri) {
    const response = await fetch(uri);
    const blob = await response.blob();
    return blob;
  }
  useEffect(() => {
  validateFields();
}, []);
 
  const handleStateSelect = (item) => {

    if (selectedState !== item) {
      setSelectedState(item);
 setTextEntered(true)
      setSelectedCity('');
      handleInputChange('category', item);
    }
  };

    const handleCitySelect = (item) => {

setTextEntered(true)
    setSelectedCity(item);
    handleInputChange('subcategory', item);
  };

const [resendToastShown, setResendToastShown] = useState(false);
const [isLoading, setIsLoading] = useState(false);
    const [fetchLimit, setFetchLimit] = useState(3);
    const [imageUrls, setImageUrls] = useState({});
 
    
    
  
    const handleCreateProduct = async () => {
      if (resendToastShown) return; // prevent repeated messages
      setIsLoading(true);
      setResendToastShown(true);
      setTimeout(() => setResendToastShown(false), 5000); // allow next toast after 5 sec
    
      try {
               if (!validateFields()) {
                 ToastAndroid.show("Please fill all mandatory required fields!", ToastAndroid.SHORT);
                 return;
             }
  
          // Upload Images
          const uploadedImageKeys = await Promise.all(
              selectedFiles.images.map(imageUri => uploadFile({ uri: imageUri }, 'image/jpeg'))
          );
  
          // Upload Videos
          const uploadedVideoKeys = await Promise.all(
              selectedFiles.videos.map(async (uri) => {
                  const videoKey = await uploadFile({ uri }, 'video/mp4');
          
                  return videoKey;
              })
          );
  
          // Upload Documents
          const uploadedPdfKeys = await Promise.all(
              selectedFiles.documents.map(uri => handleUploadPdf(uri, 'application/pdf'))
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
              command: "createProductByAdmin",
              company_contact_number: userid,
              title: productData.title,
              description: productData.description,
              price: productData.price,
              discount_price: productData.discount_price,
              offer: productData.offer,
              category: productData.category,
              subcategory: productData.subcategory,
              images: uploadedImageKeys.filter(Boolean),
              videos: uploadedVideoKeys.filter(Boolean),
              files: uploadedPdfKeys.filter(Boolean),
              specifications: { ...productData.specifications },
              accessories: productData.accessories,
              status: productData.status,
              tags: productData.tags
            });
  
          const res = await api.post("/createProductByAdmin", productPayload);
  
          if (res.data.status === 'success') {
            await clearCacheDirectory();
                setModalTitle('🎉 Enjoy Your 30-Days Free Trial 🎉');
setModalMessage(
  'Experience all the premium features of our app at no cost for 30 days. Dive in and explore everything we have to offer.'
);
              setModalIcon('congratulations');
              setModalVisible(true);
              ToastAndroid.show("Product created successfully!", ToastAndroid.SHORT);
          } else {
       
          }
      } catch (error) {
        
      } finally {
        setIsLoading(false);
      }
  };
  
  
  

    return (
    <View style={[styles.safeArea, {  }]}>
         <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
           <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"}  />
         </TouchableOpacity>
<View style={styles.dividerMain} />

<ScrollView   showsVerticalScrollIndicator={false}  onScrollBeginDrag={()=>Keyboard.dismiss()} style={{elevation:1,    backgroundColor:isDark?"black":"whitesmoke",}}>


   <Text  style={{textAlign:'center',fontSize:19,fontWeight:"500", color: isDark?"white":"#075cab",marginVertical:10}}>Add a product</Text>
 <View style={styles.container}>

 <Text style={styles.label}>Product name: {<Text style={{  color: isDark?"white":"red" }}>*</Text>}</Text>
 <View style={styles.inputContainer}>
     <TextInput
         placeholderTextColor='gray'
         multiline
         value={productData.title}
  
 style={[styles.input, errors.title && { borderColor: 'red' }]}
 onChangeText={(text) => handleInputChange('title', text)}
     />
     </View>

<View style={styles.inputContainer}>
<Text style={styles.label}>Product description: {<Text style={{  color: isDark?"white":"red" }}>*</Text>}</Text>
     <TextInput
         style={styles.input}
         multiline
         value={productData.description}
           placeholderTextColor='gray'
           onChangeText={(text) => handleInputChange('description', text)}
      
     />
     </View>


     <View style={styles.inputContainer}>
     <Text style={styles.label}>Price:</Text>
     <TextInput
         
              placeholderTextColor='gray'
         // placeholder="Price"
         value={productData.price}
         
         style={styles.input}
         multiline
         keyboardType="numeric"  // Opens numeric keyboard
         inputMode="numeric"  // Ensures numeric input
    

         onChangeText={(text) => handleInputChange('price', text)}
     />
     </View>

              
     <View style={[styles.inputContainer]}>
   <Text style={[styles.label]}>Category: {<Text style={{  color: isDark?"white":"red" }}>*</Text>}</Text>
       <CustomDropdown
              label="Select"
              data={state}
            onSelect={handleStateSelect}
            selectedItem={selectedState}
            setSelectedItem={setSelectedState}


            />
 </View>


 <View style={[styles.inputContainer]}>
 <Text style={[styles.label]}>Sub category: {<Text style={{  color: isDark?"white":"red" }}>*</Text>}</Text>

 
            <CustomDropdown
              label="Select"

              data={cities}
               onSelect={handleCitySelect}
            selectedItem={selectedCity}
            setSelectedItem={setSelectedCity}
            disabled={!selectedState}

            />
 </View>



     <View style={styles.inputContainer}>
    
     <Text style={styles.label}>Brand: {<Text style={{  color: isDark?"white":"red" }}>*</Text>}</Text>
         <TextInput
      style={[styles.input,{height:40}]}
         multiline
              placeholderTextColor='gray'
         value={productData.specifications.brand}
  
         onChangeText={(text) => handleInputChange('brand', text, true)}
     />
     </View>


     <View style={styles.inputContainer}>
    
     <Text style={styles.label}>Model name: {<Text style={{  color: isDark?"white":"red"}}>*</Text>}</Text>
         <TextInput
      style={[styles.input,{height:40}]}
         multiline
              placeholderTextColor='gray'
         value={productData.specifications.model_name}
  
         onChangeText={(text) => handleInputChange('model_name', text, true)}
     />
     </View>

     <View style={styles.inputContainer}>
     <Text style={styles.label}>Weight:</Text>
           <TextInput
      style={[styles.input,{height:40}]}
         // placeholder="Weight"
         multiline
              placeholderTextColor='gray'
         value={productData.specifications.weight}
         onChangeText={(text) => handleInputChange('weight', text, true)}
     />
     </View>

     <View style={styles.inputContainer}>
     <Text style={styles.label}>Dimensions:</Text>
  <TextInput
       style={[styles.input,{height:40}]}
         multiline
         // placeholder="Dimensions"
              placeholderTextColor='gray'
         value={productData.specifications.dimensions}
         onChangeText={(text) => handleInputChange('dimensions', text, true)}
     />
     </View>



 <View style={styles.inputContainer}>
   <Text style={styles.label} >Application:</Text>
   <CustomDropDownMenu
     items={applications}
     onSelect={handleSelect('application')}
     buttonStyle={styles.dropdownButton}
     buttonTextStyle={styles.dropdownButtonText}
     itemStyle={styles.dropdownItem}
     itemTextStyle={styles.dropdownItemText}
placeholder='Select'
     placeholderTextColor="gray"

   />
 </View>


 <View style={styles.inputContainer}>
   <Text style={styles.label} >Operation mode:</Text>
   <CustomDropDownMenu
     items={operation_mode}
     onSelect={handleSelect('operation_mode')}
     buttonStyle={styles.dropdownButton}
     buttonTextStyle={styles.dropdownButtonText}
     itemStyle={styles.dropdownItem}
     itemTextStyle={styles.dropdownItemText}
placeholder='Select'
     placeholderTextColor="gray"

   />
 </View>



 <View style={styles.inputContainer}>
   <Text style={styles.label} >Types:</Text>
   <CustomDropDownMenu
     items={types}
     onSelect={handleSelect('types')}
     buttonStyle={styles.dropdownButton}
     buttonTextStyle={styles.dropdownButtonText}
     itemStyle={styles.dropdownItem}
     itemTextStyle={styles.dropdownItemText}
placeholder='Select'
     placeholderTextColor="gray"

   />
 </View>


 <View style={styles.inputContainer}>
   <Text style={styles.label} >Power supply:</Text>
   <CustomDropDownMenu
     items={power_supply}
     onSelect={handleSelect('power_supply')}
     buttonStyle={styles.dropdownButton}
     buttonTextStyle={styles.dropdownButtonText}
     itemStyle={styles.dropdownItem}
     itemTextStyle={styles.dropdownItemText}
placeholder='Select'
     placeholderTextColor="gray"

   />
 </View>




 

     <View style={styles.inputContainer}>
   <Text style={styles.label} >Certification:</Text>
   <CustomDropDownMenu
     items={certifications}
     onSelect={handleSelect('certifications')}
     buttonStyle={styles.dropdownButton}
     buttonTextStyle={styles.dropdownButtonText}
     itemStyle={styles.dropdownItem}
     itemTextStyle={styles.dropdownItemText}
placeholder='Select'
     placeholderTextColor="gray"

   />
 </View>

 <View style={styles.inputContainer}>
     <Text style={styles.label}>Warranty:</Text>
      <TextInput
     style={[styles.input,{height:40}]}
         multiline
              placeholderTextColor='gray'
         // placeholder="Warranty"
         value={productData.specifications.warranty}
         onChangeText={(text) => handleInputChange('warranty', text, true)}
     />
     </View>


     

     <View style={styles.inputContainer}>
     <Text style={styles.label}>Country of origin: {<Text style={{  color: isDark?"white":"red"}}>*</Text>}</Text>
         <TextInput
         style={styles.input}
         multiline
              placeholderTextColor='gray'
         // placeholder="Manufacturer Country"
         value={productData.specifications.country_of_origin}
     
         onChangeText={(text) => handleInputChange('country_of_origin', text, true)}
     />
     </View>


  
  

     <View style={styles.inputContainer}>
     <Text style={styles.label}>Package contents:</Text>
          <TextInput
         style={styles.input}
         multiline
              placeholderTextColor='gray'
         // placeholder="Package Contents"
         value={productData.specifications.package_contents}
     

         onChangeText={(text) => handleInputChange('package_contents', text, true)}
     />
     </View>

 



 <View style={styles.inputContainer}>
   <Text style={styles.label} >After sale service:</Text>
   <CustomDropDownMenu
     items={installation_support}
     onSelect={handleSelect('after_sales_service')}
     buttonStyle={styles.dropdownButton}
     buttonTextStyle={styles.dropdownButtonText}
     itemStyle={styles.dropdownItem}
     itemTextStyle={styles.dropdownItemText}

placeholder='Select'
     placeholderTextColor="gray"

   />
 </View>



 <View style={styles.inputContainer}>
     <Text style={styles.label}>Accessories:</Text>
         <TextInput
         style={styles.input}
         multiline
         // placeholder="Accessories"
              placeholderTextColor='gray'
         value={productData.accessories}
         onChangeText={(text) => handleInputChange('accessories', text)}
     />
     </View>



     <View style={styles.inputContainer}>
     <Text style={styles.label}>Tags: {<Text style={{  color: isDark?"white":"red"}}>*</Text>}</Text>
          <TextInput
         style={styles.input}
         multiline
         // placeholder="Tags"
         value={productData.tags}
              placeholderTextColor='gray'
              onChangeText={(text) => handleInputChange('tags', text)}
     />
  
  </View>



  <View style={styles.inputContainer}>
     <Text style={styles.label}>Regulatory and compliance:</Text>
          <TextInput
         style={styles.input}
         multiline
              placeholderTextColor='gray'
         // placeholder="Package Contents"
         value={productData.specifications.regulatory_and_compliance}
     

         onChangeText={(text) => handleInputChange('regulatory_and_compliance', text, true)}
     />
     </View>

 <View>

 <View style={[styles.uploadContainer, { backgroundColor:isDark?"black":"whitesmoke", marginLeft: -10 }]}>
<Text style={[styles.uploadHeader]}>
 Upload product images: {<Text style={{  color: isDark?"white":"red"}}>*</Text>} <Text style={{ fontSize: 10, color: isDark?"white":"gray",}}>(Max 4 images upload)</Text>

</Text>

<MediaPickerSheet
  ref={actionSheetRef}
  type="image"
  hasFile={selectedFiles.images.length > 0}
  maxReached={selectedFiles.images.length >= MAX_IMAGES}
  onSelect={openGallery}
  onCamera={openCamera}
  onCancel={() => {}}
/>


{(!selectedFiles?.documents?.length) && (
  <MediaPickerSheet
    ref={pdfPickerRef}
    type="pdf"
    hasFile={!!selectedFiles.documents.length}
    onSelect={pickPdf}
  />
)}
<MediaPickerSheet
  ref={actionSheetRefVideo}
  type="video"
  hasFile={!!videoUri}
  onSelect={openGallery1}
  onCamera={openCameraVideo}

  onCancel={() => {}}
/>




<TouchableOpacity onPress={handleFileChange}>
 <Text style={styles.uploadText}>Add images</Text>
</TouchableOpacity>

<View style={{ flexDirection: 'row', marginTop: 10, alignItems: 'center' }}>
 {selectedFiles.images.map((uri, index) => (
     <View key={index} style={{ position: 'relative' }}>
         <Image
             source={{ uri }}
             style={{ width: 80, height: 80, marginRight: 10, borderRadius: 10 }}
         />
         <TouchableOpacity
             onPress={() => removeImage(uri)}
             style={{
                 position: 'absolute',
                 top: -5,
                 right: -5,
                 backgroundColor:isDark?"black":"#fff",
                 borderRadius: 15,
                 padding: 2,
             }}
         >
             <Icon name="close" size={18} 
color={isDark?"white":"black"}  />
         </TouchableOpacity>
     </View>
 ))}
</View>

{selectedFiles.images.length > 0 && selectedFiles.images.length < 4 && (
 <TouchableOpacity onPress={handleFileChange} style={{ marginTop: 5 }}>
     <Text style={{ color: isDark?"white":"gray", fontSize: 12 }}>
         Add {4 - selectedFiles.images.length} more image{selectedFiles.images.length === 3 ? "" : "s"}
     </Text>
 </TouchableOpacity>
)}
</View>



<View style={[styles.uploadContainer, {     backgroundColor:isDark?"black":"whitesmoke", marginTop: 20,marginLeft:-10  }]}>
 <Text style={styles.uploadHeader}>Upload product video</Text>
 <TouchableOpacity onPress={handleFileChangeVideo}>
     <Text style={styles.uploadText}>Add video</Text>
 </TouchableOpacity>



{isCompressing ? (
  <ActivityIndicator size="large" color={isDark ? "white" : "#075cab"} style={{ marginTop: 10 }} />
) : (
  mediaType === 'video' && videoUri && (
    <View
      style={[
        styles.previewContainer,
        {
          width: videoDimensions.width || screenWidth - 40,
          height: videoDimensions.height || 220,
          backgroundColor: '#000',
          alignSelf: 'center',
          borderRadius: 10,
          overflow: 'hidden',
        },
      ]}
    >
      <Video
        source={{ uri: videoUri }}
        style={{ width: '100%', height: '100%' }}
        muted
        resizeMode="contain"
        onLoad={handleLoad} // 👈 triggers dimension detection
      />
      <TouchableOpacity
        onPress={removeVideo}
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          backgroundColor: 'white',
          borderRadius: 15,
          padding: 5,
        }}
      >
        <Icon name="close" size={20} color="black" />
      </TouchableOpacity>
    </View>
  )
)}

</View>

<View style={[styles.uploadContainer, {     backgroundColor:isDark?"black":"whitesmoke", marginTop: 20,marginLeft:-10  }]}>
 <Text style={styles.uploadHeader}>Upload product catalogue</Text>
 <TouchableOpacity onPress={handleFileChangePdf}>
     <Text style={styles.uploadText}>Upload product catalogue</Text>
 </TouchableOpacity>
 {/* Show Video Preview */}



 {selectedFiles.documents.length > 0 &&selectedFiles.documents.map((file, index) => (

<View key={index} style={styles.previewContainerpdf}>
{/* Display PDF icon */}
<Icon1 name="file-pdf-o" size={40} color="red" />

<TouchableOpacity
  onPress={() => handleDeleteOldMedia(file.uri, fileKeypdf)}  // Add a function to remove the file
 style={{
   position: 'absolute',
   top: -20,
   right: 10,
   backgroundColor: 'white',
   borderRadius: 15,
   padding: 5,
 }}
>
 <Icon name="close" size={20} color="black" />
</TouchableOpacity>
</View>
))}

</View>
</View>
<View style={styles.buttonContainer}>
  <TouchableOpacity
    onPress={handleCreateProduct}
    style={[
      styles.applyButton,
      (resendToastShown || isLoading) && { opacity: 0.7 }
    ]}
    disabled={resendToastShown || isLoading}
  >
    {isLoading ? (
      <ActivityIndicator size="small" color={isDark ? "white" : "#075cab"} />
    ) : (
      <Text style={styles.buttonText}>Submit</Text>
    )}
  </TouchableOpacity>

  <TouchableOpacity
    onPress={handleSkip}
    style={[
      styles.applyButton,
      isLoading && { opacity: 0.7 }
    ]}
    disabled={isLoading}
  >
    <Text style={styles.buttonText}>Skip</Text>
  </TouchableOpacity>
</View>

        </View>
        </ScrollView>

      
        <Message1
  visible={modalVisible}
  onClose={() => setModalVisible(false)} // Closes the modal when the "Close" button is pressed
  onOk={() => {
    setModalVisible(false); // Close modal
    navigation.reset({
      index: 0,
      routes: [{ name: 'CompanyBottom' }],
    }); // Fully reset navigation stack
  }}
  title={modalTitle}
  message={modalMessage}
  iconType={modalIcon}
/>



      
        <Message1
  visible={modalVisible2}
  onClose={() => setModalVisible2(false)} // Closes the modal when the "Close" button is pressed
  onOk={() => {
    setModalVisible2(false); // Close modal
    navigation.reset({
      index: 0,
      routes: [{ name: 'CompanyBottom' }],
    }); // Fully reset navigation stack
  }}
  title={'🎉 Enjoy Your 30-Days Free Trial 🎉'}
  message={"Experience all the premium features of our app at no cost for 30 days. Dive in and explore everything we have to offer"}
  iconType={"congratulations"}
/>




        </View>
    
    );
};


const getStyles = (isDark) =>StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:isDark?"black":"whitesmoke",
    padding: 10,
  },
  input: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 5,
    color: isDark ? 'white' : 'black',
  backgroundColor: isDark ? '#2c2c2e' : 'white', 

    fontSize: 15,
    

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
     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},



  safeArea: {
    flex: 1,
    backgroundColor: 'whitesmoke',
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
    fontWeight: '400',
    marginBottom: 10,
       color: isDark?"#ddd":"black",

  },
  uploadText: {
    fontSize: 16,
    color: '#007bff',
    color: isDark?"white":"#007bff",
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
  buttonContainer:{
    flexDirection:'row',
    justifyContent:'space-around'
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


export default RegisterCreateproduct

