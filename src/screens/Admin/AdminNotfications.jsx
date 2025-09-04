import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator, 
  StyleSheet, 
  ToastAndroid, 
  Image, 
  ScrollView 
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import RNFS from 'react-native-fs';
import { launchImageLibrary } from 'react-native-image-picker';
import ImageResizer from 'react-native-image-resizer';
import api2 from '../../apiclient2';
import api from '../../apiClient';

const AdminCustomNotifications = () => {
    const navigation = useNavigation();
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [loading, setLoading] = useState(false);
    const [imageUri, setImageUri] = useState(null);
    const [imageUrl, setImageUrl] = useState(null);
    const [initialLoading, setInitialLoading] = useState(true);

    const FILE_SIZE_LIMIT_KB = 5000;

    useEffect(() => {
        const timer = setTimeout(() => {
            setInitialLoading(false);
        }, 1000);

        return () => clearTimeout(timer);
    }, []);

    const uriToBlob = async (uri) => {
      const response = await fetch(uri);
      const blob = await response.blob();
      return blob;
    };

    const selectImage = () => {
        launchImageLibrary({ mediaType: 'photo', quality: 0.8 }, async (response) => {
          if (response.didCancel) {
            // User cancelled image picker
          } else if (response.errorCode) {
            ToastAndroid.show('Error selecting image', ToastAndroid.LONG);
          } else {
            const { uri, width, height } = response.assets[0];
      
            const originalFileStat = await RNFS.stat(uri);
            const originalFileSize = originalFileStat.size;
           
            const resizedImage = await ImageResizer.createResizedImage(
              uri, 
              width * 0.8, 
              height * 0.8, 
              'JPEG', 
              80
            );
          
            const resizedFileStat = await RNFS.stat(resizedImage.uri);
            const resizedFileSize = resizedFileStat.size;
      
            setImageUri(resizedImage.uri);
      
            setLoading(true);
            const uploadedFileKey = await handleUploadImage(resizedImage.uri);
            setLoading(false);
      
            if (uploadedFileKey) {
              await getSignedUrl(uploadedFileKey);
            }
          }
        });
    };
      
    const handleUploadImage = async (uri) => {
        if (!uri) return null;
    
        try {
          const fileStat = await RNFS.stat(uri);
          const fileSize = fileStat.size;
    
          if (fileSize > FILE_SIZE_LIMIT_KB * 1024) {
            ToastAndroid.show("File size shouldn't exceed 5MB", ToastAndroid.LONG);
            return null;
          }
    
          const payload = {
            command: 'uploadFileToS3',
            headers: {
              'Content-Type': 'image/jpeg',
              'Content-Length': fileSize
            }
          };
    
          const uploadRes = await api.post('/uploadFileToS3', payload);
          const uploadUrl = uploadRes.data.url;
          const fileKey = uploadRes.data.fileKey;
    
          const blob = await uriToBlob(uri);
    
          await fetch(uploadUrl, {
            method: 'PUT',
            headers: {
              'Content-Type': 'image/jpeg'
            },
            body: blob,
          });
    
          return fileKey;
        } catch (error) {
          ToastAndroid.show("Image upload failed", ToastAndroid.LONG);
          return null;
        }
    };
    
    const getSignedUrl = async (fileKey) => {
        try {
          const imgResponse = await api.post('/getObjectSignedUrl', {
            command: 'getObjectSignedUrl',
            key: fileKey,
          });
    
          if (imgResponse.data && typeof imgResponse.data === 'string') {
            setImageUrl(imgResponse.data);
          } else {
            ToastAndroid.show('Failed to generate signed URL', ToastAndroid.LONG);
          }
        } catch (error) {
          ToastAndroid.show('Error generating signed URL', ToastAndroid.LONG);
        }
    };
    
    const handleSubmit = async () => {
        if (!title.trim() || !body.trim()) {
          ToastAndroid.show('Both title and body are required!', ToastAndroid.LONG);
          return;
        }
    
        if (!imageUrl) {
          ToastAndroid.show('Please upload an image first', ToastAndroid.LONG);
          return;
        }
    
        setLoading(true);
    
        try {
          const requestBody = {
            command: 'adminPushNotificationsToAllUsers',
            title: title,
            body: body,
            imageUrl: imageUrl,
          };
    
          const response = await api2.post('/adminPushNotificationsToAllUsers', requestBody);
    
          if (response.status === 200) {
            ToastAndroid.show('Notification sent to all users', ToastAndroid.LONG);
            setTitle('');
            setBody('');
            setImageUri(null);
            setImageUrl(null);
          } else {
            ToastAndroid.show('Failed to send notification', ToastAndroid.LONG);
          }
    
        } catch (error) {
          ToastAndroid.show('Error sending notification', ToastAndroid.LONG);
        } finally {
          setLoading(false);
        }
    };

    if (initialLoading) {
        return (
            <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color="#075cab" />
             
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity 
                    onPress={() => navigation.goBack()} 
                    style={styles.backButton}
                >
                    <Icon name="arrow-left" size={24} color="#075cab" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Notification Settings</Text>
            </View>

            <View style={styles.card}>
                <Text style={styles.cardTitle}>Notification Content</Text>
                
                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Title</Text>
                    <TextInput
                        value={title}
                        onChangeText={setTitle}
                        placeholder="Enter notification title"
                        placeholderTextColor="#999"
                        style={styles.input}
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Message</Text>
                    <TextInput
                        value={body}
                        onChangeText={setBody}
                        placeholder="Enter notification body"
                        placeholderTextColor="#999"
                        style={styles.textArea}
                        multiline
                        numberOfLines={4}
                    />
                </View>
            </View>

            <View style={styles.card}>
                <Text style={styles.cardTitle}>Notification Image</Text>
                
                <TouchableOpacity 
                    style={styles.imageButton} 
                    onPress={selectImage}
                >
                    <View style={styles.imageButtonContent}>
                        <Icon 
                            name={imageUri ? "image-edit" : "image-plus"} 
                            size={24} 
                            color="#075cab" 
                        />
                        <Text style={styles.imageButtonText}>
                            {imageUri ? "Change Image" : "Add Image"}
                        </Text>
                    </View>
                </TouchableOpacity>

                {imageUri && (
                    <Image
                        source={{ uri: imageUri }}
                        style={styles.imagePreview}
                    />
                )}
            </View>

            <TouchableOpacity 
                style={[
                    styles.submitButton,
                    (!title || !body || !imageUrl) && styles.disabledButton
                ]} 
                onPress={handleSubmit} 
                disabled={!title || !body || !imageUrl || loading}
            >
                {loading ? (
                    <ActivityIndicator size="small" color="#fff" />
                ) : (
                    <Text style={styles.submitButtonText}>Send Notification</Text>
                )}
            </TouchableOpacity>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
        padding: 16,
    },
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#075cab',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
        paddingTop: 8,
    },
    backButton: {
        padding: 8,
        marginRight: 8,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '600',
        color: '#075cab',
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#075cab',
        marginBottom: 16,
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#555',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#f8f9fa',
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        color: '#333',
    },
    textArea: {
        backgroundColor: '#f8f9fa',
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        color: '#333',
        height: 120,
        textAlignVertical: 'top',
    },
    imageButton: {
        borderWidth: 1,
        borderColor: '#075cab',
        borderRadius: 8,
        padding: 16,
        marginBottom: 16,
    },
    imageButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    imageButtonText: {
        color: '#075cab',
        fontSize: 16,
        fontWeight: '500',
        marginLeft: 12,
    },
    imagePreview: {
        width: '100%',
        height: 200,
        borderRadius: 8,
        resizeMode: 'contain',
    },
    submitButton: {
        backgroundColor: '#075cab',
        borderRadius: 8,
        padding: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
        marginBottom: 24,
    },
    disabledButton: {
        backgroundColor: '#a0a0a0',
        opacity: 0.7,
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default AdminCustomNotifications;