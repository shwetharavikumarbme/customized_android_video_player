import React, { useState, useContext, useMemo, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  ToastAndroid,
  Alert,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import DocumentPicker from 'react-native-document-picker';

import Icon from 'react-native-vector-icons/Ionicons'; // Make sure this is installed
import api from '../../apiClient';
import { UserContext } from '../../UserContext';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon1 from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../ThemeContext';
import { KeyboardAvoidingView } from 'react-native';
import RNFetchBlob from 'rn-fetch-blob';

const ServiceenquiryPost = () => {
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [loadingservice, setLoadingservice] = useState(false);
const {userId}=useContext(UserContext)
const navigation=useNavigation()

const route=useRoute()
const {  company_id,

    service_id,}=route.params

      const searchInputRef = useRef(null);  // Ref to the TextInput
const pickDocument = async () => {
  try {
    const res = await DocumentPicker.pickSingle({
      type: [
        DocumentPicker.types.pdf,
        DocumentPicker.types.doc,
        DocumentPicker.types.docx,
        DocumentPicker.types.xls,
        DocumentPicker.types.xlsx,
        DocumentPicker.types.ppt,
        DocumentPicker.types.pptx,
        DocumentPicker.types.plainText,
      ],
    });

    // Check file extension to be extra sure
    const fileExt = res.name.split('.').pop().toLowerCase();
    const allowedExtensions = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt'];
    
    if (!allowedExtensions.includes(fileExt)) {
      ToastAndroid.show('Only document files are allowed (PDF, Word, Excel, PPT, TXT)', ToastAndroid.SHORT);
      return;
    }

    const fileSizeInMB = res.size / (1024 * 1024);
    if (fileSizeInMB > 5) {
      ToastAndroid.show('File must be less than 5MB', ToastAndroid.SHORT);
      return;
    }

    setFile(res);
  } catch (err) {
    if (!DocumentPicker.isCancel(err)) {
      Alert.alert('Error', 'File pick failed');
    }
  }
};
    
       const {theme } = useTheme(); // get current theme and toggle function
      
        const isDark = theme === 'dark';
      
        const styles = useMemo(() => getStyles(isDark), [isDark]);
  const handleUploadFile = async (uri, type) => {
    try {
      const base64 = await RNFetchBlob.fs.readFile(uri, 'base64');
      const response = await api.post('/uploadFile', {
        command: 'uploadFile',
        headers: {
          'Content-Type': type,
        },
        fileBuffer: base64,
      });

      const uploadResult = response.data;
      if (uploadResult.statusCode === 200) {
        const body = JSON.parse(uploadResult.body);
        return body.fileKey || null;
      }
      return null;
    } catch (error) {
      console.error('Upload failed', error);
      return null;
    }
  };

  const submitEnquiry = async () => {
    if (loadingservice) return;

    if (!description.trim()) {
      ToastAndroid.show("Please enter a description", ToastAndroid.SHORT);
      setLoadingservice(true);
      setTimeout(() => setLoadingservice(false), 3000);
      return;
    }
    searchInputRef.current.focus();
    setLoadingservice(true);

    try {
      let fileKey = null;

      if (file) {
        fileKey = await handleUploadFile(file.uri, file.type);
        if (!fileKey) {
          ToastAndroid.show("File upload failed", ToastAndroid.SHORT);
          setTimeout(() => setLoadingservice(false), 3000);
          return;
        }
      }

      const response = await api.post('/enquireService', {
        command: 'enquireService',
        company_id,
        user_id: userId,
        service_id,
        enquiry_fileKey: fileKey,
        enquiry_description: description.trim(),
      });

      if (response.data.status === 'success') {
        ToastAndroid.show("Enquiry sent successfully", ToastAndroid.SHORT);
        navigation.goBack()
        setDescription('');
    
        setFile(null);
      } else {
        ToastAndroid.show(response.data.errorMessage || 'Failed to submit', ToastAndroid.SHORT);
      }
    } catch (error) {
      ToastAndroid.show('Network error', ToastAndroid.SHORT);
    }
    setLoadingservice(false);
  };

  return (

    <KeyboardAvoidingView
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  style={{ flex: 1 }}
>

    <SafeAreaView style={styles.safeArea}>
       <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon1 name="arrow-left" size={24}  color={isDark?"#fff":"#075cab"} />
        </TouchableOpacity>
    
     
  <View style={styles.dividerMain} />

          <ScrollView
            contentContainerStyle={styles.scrollContent}
         style={styles.container}
          >
            <Text style={styles.heading}>Enquiry Description</Text>
  
            <TextInput
            ref={searchInputRef}
              value={description}
              onChangeText={(value) => {
                if (value.startsWith(" ")) {
                  ToastAndroid.show("Leading spaces are not allowed!", ToastAndroid.SHORT);
                  return;
                }
                setDescription(value.trimStart());
              }}
              multiline
              
              style={styles.textArea}
        
            
            />
  
            <TouchableOpacity onPress={pickDocument} style={styles.uploadBtn}>
              <Icon name="cloud-upload-outline" size={30} color={isDark?"#fff":"#000"}  />
              <Text style={styles.uploadText}>{file ? file.name : 'Click to upload file'}</Text>
            </TouchableOpacity>
  
            <TouchableOpacity
  style={[
    styles.submitBtn,
    (loadingservice || !description.trim()) && { opacity: 0.6 },
  ]}
  onPress={submitEnquiry}
  disabled={loadingservice || !description.trim()}
>
  {loadingservice ? (
    <ActivityIndicator size="small" color={isDark?"#fff":"#075cab"} /> // you can customize color
  ) : (
    <Text style={styles.submitText}>Submit</Text>
  )}
</TouchableOpacity>
          </ScrollView>
      
   
    </SafeAreaView>
    </KeyboardAvoidingView>
  );
  

     
}

export default ServiceenquiryPost;

const getStyles = (isDark) =>  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: isDark?'black':'whitesmoke',
    },
       dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},



    container: {
    elevation:1,
    backgroundColor: isDark?'black':'whitesmoke',
      padding: 10,
    },
    backButton: {
    padding:10
    },
 
    scrollContent: {
      paddingBottom: 20,
      backgroundColor: isDark?'black':'whitesmoke',
    },
    heading: {
      fontSize: 15,
      fontWeight: '500',
      marginBottom: 12,
  
      color: isDark?'white':'#075cab',
  
    },
    textArea: {
    
      borderColor: isDark?'#2c2c2e':'#ccc',
      borderWidth: 1,
      borderRadius: 8,
      padding: 10,
      fontSize:15,
      textAlignVertical: 'top',
      minHeight: 130,

      color:isDark?"white": "black",
      backgroundColor: isDark?'#2c2c2e':'white',
      marginBottom: 15,
    },
    uploadBtn: {

  backgroundColor: isDark?'#2c2c2e':'white',
paddingVertical:10,
borderWidth: 1,
borderColor: 'gray',
borderStyle: 'dotted', // 🔹 makes the border dotted

marginVertical:20,
  borderRadius: 10,
  alignItems: 'center',
    },
    uploadText: {

   color: isDark?'white':'black',
    },
    submitBtn: {
      alignSelf: 'center', // Centers the button
      width: 90, // Adjusts the button width to be smaller
      paddingVertical: 5,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    
      borderColor:isDark?"gray": "#075cab",
    
      borderWidth: 1,
      marginVertical: 10,
    },
    submitText: {


      color:isDark?"white": "#075cab",
  fontWeight: '500',
  fontSize: 15,
    },
  });
  
