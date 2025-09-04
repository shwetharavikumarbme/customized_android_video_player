import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TextInput, Button, Alert, ToastAndroid, StyleSheet, ScrollView, TouchableOpacity, Image, SafeAreaView, Keyboard, ActivityIndicator, BackHandler } from 'react-native';
import DocumentPicker from 'react-native-document-picker';
import { launchImageLibrary } from 'react-native-image-picker';
import RNFS from 'react-native-fs';
import ImageResizer from 'react-native-image-resizer';
import Compressor from 'react-native-compressor';
import RNFetchBlob from 'rn-fetch-blob';

import Icon1 from 'react-native-vector-icons/FontAwesome';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {   products } from '../../../assets/Constants';

import Video from 'react-native-video';
import CustomDropdown from '../../../components/CustomDropdown';
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB


const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import Message3 from '../../../components/Message3';
import api from '../../../apiClient';


const AdminServicesPostScreen = () => {
  const [selectedFileName, setSelectedFileName] = useState(null);
  const [file, setFile] = useState(null);
  const [fileKeypdf, setFileKey] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
 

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
      
          setUserid(userData.user_phone_number);
     
          break;
        }
      }
    } catch (error) {
      // console.error('Error fetching user data', error);
    }
  };
  getData();
}, []);
const navigation=useNavigation()


const validateFields = () => {
  let newErrors = {};
  
  if (!productData?.title?.trim()) newErrors.title = true;
  if (!productData?.description?.trim()) newErrors.description = true;
  if (!productData?.tags?.trim()) newErrors.tags = true;
  if (!productData?.category?.trim()) newErrors.category = true;
  if (!productData?.subcategory?.trim()) newErrors.subcategory = true;
  if (!selectedFiles?.images?.length) newErrors.images = true;

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};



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
};

 
    
    const [selectedFiles, setSelectedFiles] = useState({
        images: [],
        videos: [],
        documents: []
    });


    
  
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
            { cancelable: true }
        );
    };
    const openGallery1 = () => {
      // Prevent selecting a new video if one is already uploaded
      if (videoUri) {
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
  
          if (selectedFile.type.startsWith('video')) {
              handleVideoSelection(selectedFile);
          } else {
              ToastAndroid.show("Please select a video file.", ToastAndroid.SHORT);
          }
      });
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
          { cancelable: true } // Prevent dismissing by tapping outside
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
          const response = await api.post('/deleteFileFromS3', {
            command: 'deleteFileFromS3',
            key: fileKeypdf,
          });
      
          if (response.data.statusCode === 200) {
            ToastAndroid.show("Media deleted successfully.", ToastAndroid.SHORT);
            setFileKey(null); // Clear file key after deletion
            setSelectedFileName(null); // Clear file name or other state
            
            // Remove the file from selected files
            setSelectedFiles(prev => ({
              ...prev,
              documents: prev.documents.filter(uri => uri !== fileUri) // Remove deleted file from state
            }));
            setTextEntered(false)
          } else {
            throw new Error('Failed to delete media');
          }
        } catch (error) {
     
          ToastAndroid.show("Error deleting media from server.", ToastAndroid.LONG);
        
        }
      };
      

      const processImage = async (file) => {
        try {
            const originalFileStat = await RNFS.stat(file.uri);

    
            const maxWidth = Math.min(file.width, 720);
            const maxHeight = Math.min(file.height, 720);
    
            const resizedImage = await ImageResizer.createResizedImage(
                file.uri, maxWidth, maxHeight, 'JPEG', 90, 0 
            );
    
            setTextEntered(true);
            const compressedFileStat = await RNFS.stat(resizedImage.uri);

    
            if (compressedFileStat.size > MAX_IMAGE_SIZE) {
                ToastAndroid.show("Compressed image too large!", ToastAndroid.SHORT);
                return;
            }
    
            setSelectedFiles(prev => {
                if (prev.images.length >= MAX_IMAGES) {
                    ToastAndroid.show("Maximum 4 images allowed.", ToastAndroid.SHORT);
                    return prev; // Prevent adding more images
                }
                
                const updatedImages = [...prev.images, resizedImage.uri];
              
                return { ...prev, images: updatedImages };
            });
    
        } catch (error) {
          
        }
    };
  const [mediaType, setMediaType] = useState(null);
    const [isCompressing, setIsCompressing] = useState(false);
   const [videoUri, setVideoUri] = useState(null);
     const [fileType, setFileType] = useState('');
  const [fileType1, setFileType1] = useState('');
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
            if (compressedFileStat.size > MAX_VIDEO_SIZE) {
           
                setVideoUri(null);  // Clear video URI
                setFileType('');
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
       
            Alert.alert('Error', 'Video compression failed. Please try again.');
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
    
    
    
    const handleUploadpdf = async (uri, type) => {
        try {          setFileType1(type);  // Store the file type
          const base64 = await RNFetchBlob.fs.readFile(uri, 'base64');
          const apiEndpoint = '/uploadFile';
          
          const response = await api.axios(apiEndpoint, {
         
          
              command: 'uploadFile',
              headers: { 'Content-Type': type },
              fileBuffer: base64,
        
          });
          
          const uploadResult = await response.data();

      
          if (uploadResult.statusCode === 200) {
            const body = JSON.parse(uploadResult.body);
            if (body.fileKey) {
              setFileKey(body.fileKey); // Set the fileKey to state
              setSelectedFileName(body.fileKey); // Store the file name or file key (as you need it for deleting)
    
              return body.fileKey; // Return the file key for further use
            }
          }
        } catch (error) {
      
        }
      };
      
   
      const pickDocument = async () => {
        try {
            // If a PDF is already selected, prevent selecting another one
            if (selectedFiles.documents.length > 0) {
                ToastAndroid.showWithGravity(
                    "PDF already uploaded! Remove it before selecting a new one.",
                    ToastAndroid.LONG,
                    ToastAndroid.BOTTOM
                );
                return;
            }
    setTextEntered(true)
            const res = await DocumentPicker.pick({ type: [DocumentPicker.types.pdf] }); // Filter only PDFs
            const fileUri = res[0].uri;
    
            // Upload PDF file using handleUploadpdf
            await handleUploadpdf(fileUri, 'application/pdf');
    
            // Set only the new file (replaces previous PDFs)
            setSelectedFiles(prev => ({
                ...prev,
                documents: [fileUri]  // Only one PDF allowed
            }));
    
          
        } catch (error) {
            if (!DocumentPicker.isCancel(error)) console.error("Document picker error", error);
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

  const handleStateSelect = (item) => {

    if (selectedState !== item) {
      setSelectedState(item);
 setTextEntered(true)
      setSelectedCity('');
      handleInputChange('category', item);
    }
  };

  // Handle city selection
  const handleCitySelect = (item) => {

 setTextEntered(true)
    setSelectedCity(item);
    handleInputChange('subcategory', item);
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
        
          warranty: '',
    
        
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

    // Function to handle back action
    const handleBackPress = () => {
        if (textEntered) {
          setModalVisible1(true);
          return true; // Prevent default back behavior
        } else {
            navigation.goBack();
        }
    };

    useEffect(() => {
        const backAction = () => {
            handleBackPress();
            return true; // Prevent default back behavior
        };

        const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);

        return () => backHandler.remove(); // Cleanup
    }, [textEntered]);

    const [modalVisible, setModalVisible] = useState(false);
    const [modalVisible1, setModalVisible1] = useState(false);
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
 
  const handleCreateProduct = async () => {
    try {
             if (!validateFields()) {
               ToastAndroid.show("Please fill all required fields!", ToastAndroid.SHORT);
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
            command: "createServiceByAdmin",
            company_contact_number: "+91" + productData.company_contact_number.replace(/\D/g, "") ,
            title: productData.title,
            description: productData.description,
            price: productData.price,
      
            category: productData.category,
            subcategory: productData.subcategory,
            images: uploadedImageKeys.filter(Boolean),
            videos: uploadedVideoKeys.filter(Boolean),
            files: uploadedPdfKeys.filter(Boolean),
            specifications: { ...productData.specifications },
        
            tags: productData.tags
          });

        const res = await api.post("/createServiceByAdmin", productPayload);


        if (res.data.status === 'success') {
         navigation.goBack()
            ToastAndroid.show("Service created successfully!", ToastAndroid.SHORT);
        } else {
            
        }
    } catch (error) {
        
    }
};




    return (
      <SafeAreaView  style={{flex:1,backgroundColor:'whitesmoke'}}>
         <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
           <Icon name="arrow-left" size={24} color="#075cab" />
         </TouchableOpacity>
<ScrollView   showsVerticalScrollIndicator={false}  onScrollBeginDrag={()=>Keyboard.dismiss()} style={{elevation:1,backgroundColor:'whitesmoke'}}>


   <Text  style={{textAlign:'center',fontSize:19,fontWeight:"500",color:'#075cab',marginVertical:10}}>Add a service</Text>
 <View style={styles.container}>


 <View style={styles.inputContainer}>
 <Text style={styles.label}>Service Name: {<Text style={{ color: 'red' }}>*</Text>}</Text>
     <TextInput
      
         // placeholder="Title"
         placeholderTextColor='gray'
         multiline
         value={productData.title}
  
 style={[styles.input, errors.title && { borderColor: 'red' }]}
 onChangeText={(text) => handleInputChange('title', text)}
     />
     </View>

     <View style={styles.inputContainer}>
 <Text style={styles.label}>company contact number: {<Text style={{ color: 'red' }}>*</Text>}</Text>
     <TextInput
      
         // placeholder="Title"
         placeholderTextColor='gray'
         multiline
         value={productData.company_contact_number}
  maxLength={10}
  keyboardType='numeric'
 style={[styles.input, errors.title && { borderColor: 'red' }]}
 onChangeText={(text) => handleInputChange('company_contact_number', text)}
     />
     </View>

<View style={styles.inputContainer}>
<Text style={styles.label}>Description: {<Text style={{ color: 'red' }}>*</Text>}</Text>
     <TextInput
         style={[styles.input,{height:200}]}
         // placeholder="Description"
         multiline
         value={productData.description}
           placeholderTextColor='gray'
         
           onChangeText={(text) => handleInputChange('description', text)}
     />
     </View>


     <View style={styles.inputContainer}>
     <Text style={styles.label}>Price:</Text>
     <TextInput
         style={[styles.input,{height:40}]}
              placeholderTextColor='gray'
         // placeholder="Price"
         value={productData.price}
         
         multiline
         keyboardType="numeric"  // Opens numeric keyboard
         inputMode="numeric"  // Ensures numeric input
         onChangeText={(text) => {setProductData({ ...productData, price: text });  
         setTextEntered(text.length > 0);  
         }}
     />
     </View>

              
     <View style={[styles.inputContainer]}>
   <Text style={[styles.label]}>Category: {<Text style={{ color: 'red' }}>*</Text>}</Text>
   <CustomDropdown
     label="Select"
     data={state}
 
 
            onSelect={handleStateSelect}
            selectedItem={selectedState}
            setSelectedItem={setSelectedState}
   />
 </View>


 <View style={[styles.inputContainer]}>
 <Text style={[styles.label]}>Sub Category: {<Text style={{ color: 'red' }}>*</Text>}</Text>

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
     <Text style={styles.label}>Tags: {<Text style={{ color: 'red' }}>*</Text>}</Text>
          <TextInput
         style={styles.input}
         multiline
         // placeholder="Tags"
         value={productData.tags}
              placeholderTextColor='gray'
            
              onChangeText={(text) => handleInputChange('tags', text)}
     />
  
  </View>

 <View>

 <View style={[styles.uploadContainer, { backgroundColor: 'whitesmoke', marginLeft: -10 }]}>
<Text style={[styles.uploadHeader]}>
 Upload Images: {<Text style={{ color: 'red' }}>*</Text>} <Text style={{ fontSize: 10, color: 'gray' }}>(Max 4 images upload)</Text>

</Text>

<TouchableOpacity onPress={handleFileChange}>
 <Text style={styles.uploadText}>Add Images</Text>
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
 <TouchableOpacity onPress={handleFileChange} style={{ marginTop: 5 }}>
     <Text style={{ color: 'gray', fontSize: 12 }}>
         Add {4 - selectedFiles.images.length} more image{selectedFiles.images.length === 3 ? "" : "s"}
     </Text>
 </TouchableOpacity>
)}
</View>



<View style={[styles.uploadContainer, { backgroundColor: 'whitesmoke', marginTop: 20,marginLeft:-10  }]}>
 <Text style={styles.uploadHeader}>Upload Video</Text>
 <TouchableOpacity onPress={handleFileChangeVideo}>
     <Text style={styles.uploadText}>Add Video</Text>
 </TouchableOpacity>
 {/* Show Video Preview */}

 {isCompressing ? (
<ActivityIndicator size="large" color="#075cab" style={{ marginTop: 10 }} />
) : (
mediaType === 'video' && videoUri && (
 <View style={styles.previewContainer}>
     <Video
         source={{ uri: videoUri }}
         style={styles.videoPreview}
         muted={true}
         resizeMode="contain"
     />
     <TouchableOpacity
         onPress={removeVideo}
         style={{
             position: 'absolute',
             top: -10,
             right: 10,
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

<View style={[styles.uploadContainer, { backgroundColor: 'whitesmoke', marginTop: 20,marginLeft:-10  }]}>
 <Text style={styles.uploadHeader}>Upload PDF</Text>
 <TouchableOpacity onPress={handleFileChangePdf}>
     <Text style={styles.uploadText}>Upload Service catalogue</Text>
 </TouchableOpacity>
 {/* Show Video Preview */}



 {selectedFiles.documents.length > 0 && selectedFiles.documents.map((fileUri, index) => (
<View key={index} style={styles.previewContainerpdf}>
{/* Display PDF icon */}
<Icon1 name="file-pdf-o" size={40} color="red" />

<TouchableOpacity
 onPress={() => handleDeleteOldMedia(fileUri, fileKeypdf)}   // Add a function to remove the file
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
      isCompressing && { backgroundColor: 'gray' } // Disable button style
    ]}
    disabled={isCompressing} // Disable button during compression
  >
  
     <Text style={styles.buttonText}>Submit</Text>
   
  </TouchableOpacity>

</View>

        </View>
        </ScrollView>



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
        height: 60,
        // borderColor: '#ccc',
        // borderWidth: 1,
        borderRadius: 8,
        backgroundColor: '#fff',
        paddingHorizontal: 10,
        marginBottom: 5,
        fontSize: 16,
        color:'black',
        textAlignVertical:'top'
    },
    inputContainer: {
        marginBottom: 20,
    },
    previewContainer: {
        width: '100%',
        height: 200, // Set the height for video preview
        marginVertical: 10,
    },
    buttonContainer: {
        flexDirection: "row",
        justifyContent: "space-around", // Adjust spacing (use "space-between" if needed)
        alignItems: "center",
        marginTop: 10,
      },
    videoPreview: {
        width: '100%',
        height: '100%',
    },
    label: {
        fontSize: 16,
        fontWeight: '500',
        color: '#333',
        marginBottom: 6,
    },
    dropdownButton: {
      backgroundColor: '#fff',
      // borderWidth: 1,
      // borderColor: '#ccc',
      borderRadius: 8,
      paddingVertical: 12,
      paddingHorizontal: 12,
      marginTop:-5,
      marginBottom:5
    },
    dropdownButtonText: {
        fontSize: 16,
        color: '#333',
    },
    dropdownItem: {
        paddingVertical: 10,
        paddingHorizontal: 12,
    },
    dropdownItemText: {
        fontSize: 16,
        color: '#333',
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
        alignSelf:'flex-start'
      },
      previewContainerpdf:{
        flexDirection: "row",
        alignItems: "center",
        padding: 10,
        borderRadius: 5,
    justifyContent:'center',
        marginTop: 10,
      },
    uploadHeader: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
        color:'black'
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
    videoPreview: {
        width: '100%',
        height: '100%',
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
    marginLeft:10
      },
    
    
      buttonText: {
        color: '#075cab', // Text color (blue for default state)
        fontSize: 15, // Font size (optimized for readability)
        fontWeight: '400', // Bold text for emphasis
        textAlign: 'center',
        transition: 'color 0.3s ease', // Smooth transition for color change
      },
});






export default AdminServicesPostScreen
