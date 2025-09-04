import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  Image, 
  FlatList, 
  ActivityIndicator, 
  TouchableOpacity, 
  SafeAreaView, 
  TextInput, 
  Alert,
  ScrollView,
  Dimensions
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import axios from 'axios';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import Video from 'react-native-video';
import RNFS from 'react-native-fs';
import FastImage from 'react-native-fast-image';
import { KeyboardAvoidingView } from 'react-native';
import api from '../../../apiClient';

const { width } = Dimensions.get('window');



const AdminAdsBannerDownscreen = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fileUri, setFileUri] = useState(null);
  const [fileType, setFileType] = useState('');
  const [uploadedFileKey, setUploadedFileKey] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [backupUrl, setBackupUrl] = useState('');
  const navigation = useNavigation();

  useEffect(() => {
    const fetchBannerFiles = async () => {
      try {
   
        const response = await api.post('/getBannerImages', {
          command: 'getBannerImages',
          banners_id: 'adban02',
        });


        if (response.data.status === 'success') {
          const bannerData = response.data.response;
          const bannersWithUrls = [];

          await Promise.all(
            bannerData.map(async (banner) => {
              const bannerObj = {
                banner_status: banner.banner_status,
                banners_id: banner.banners_id,
                files: []
              };

              await Promise.all(
                banner.files.map(async (file) => {
                  try {

                    const res = await api.post('/getObjectSignedUrl', {
                      command: 'getObjectSignedUrl',
                      bucket_name: 'bme-app-admin-data',
                      key: file.fileKey,
                    });


                    bannerObj.files.push({
                      fileKey: file.fileKey,
                      signedUrl: res.data,
                      redirect: file.redirect
                    });
                  } catch (error) {

                  }
                })
              );

              bannersWithUrls.push(bannerObj);
            })
          );

          setBanners(bannersWithUrls);

        } else {

        }
      } catch (error) {

      } finally {
        setLoading(false);
      }
    };

    fetchBannerFiles();
  }, []);

  const uriToBlob = async (uri) => {
    const response = await fetch(uri);
    const blob = await response.blob();
    return blob;
  };

const deleteBannerFile = async (fileKey) => {
  Alert.alert(
    "Confirm Delete",
    "Are you sure you want to delete this banner?",
    [
      {
        text: "Cancel",
        style: "cancel"
      },
      { 
        text: "Delete", 
        onPress: async () => {
          try {

            const response = await api.post('/deleteBannerImageFromS3', {
              command: 'deleteBannerImageFromS3',
              banners_id: 'adban02',
              key: fileKey,
            });


            
            if (response.data.statusCode === 200) {

              setBanners(prevBanners => 
                prevBanners.map(banner => ({
                  ...banner,
                  files: banner.files.filter(file => file.fileKey !== fileKey)
                }))
              );
              Alert.alert("Success", "Banner deleted successfully");
            }
          } catch (error) {

            Alert.alert("Error", "Failed to delete banner");
          }
        }
      }
    ]
  );
};

  const uploadFile = async () => {
    if (!fileUri || !fileType) {
   
      return;
    }

    setLoading(true);

    try {
      const fileStat = await RNFS.stat(fileUri);
      const fileSize = fileStat.size;

      // Step 1: Get signed URL and fileKey
      const res = await api.post('/uploadFileToS3', {
        command: 'uploadFileToS3',
        bucket_name: 'bme-app-admin-data',
        headers: {
          'Content-Type': fileType,
          'Content-Length': fileSize,
        },
      });

      if (res.data.status !== 'success' || !res.data.fileKey || !res.data.url) {
        throw new Error('Failed to get signed upload URL');
      }

      const uploadUrl = res.data.url;
      const fileKey = res.data.fileKey;

      // Step 2: Convert to Blob and upload to S3
      const blob = await uriToBlob(fileUri);

      const uploadRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': fileType,
        },
        body: blob,
      });

      if (uploadRes.status !== 200) {
        throw new Error('Upload to S3 failed');
      }

      // Step 3: Store fileKey and URLs in backend
      const payload = {
        command: "storeBannerFileKey",
        banners_id: 'adban02',
        fileKey: fileKey,
        target_url: targetUrl,
        backup_url: backupUrl,
      };

      const storeRes = await api.post('/storeBannerFileKey', payload);

      if (storeRes.data.statusCode === 200) {
        Alert.alert("Success", "File uploaded and saved.");
        setFileUri(null);
        setUploadedFileKey('');
        setTargetUrl('');
        setBackupUrl('');
      } else {
        throw new Error(storeRes.data.message || "Failed to store fileKey");
      }
    } catch (err) {
      console.error('Upload Error:', err.message);
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  };

  const selectFile = () => {

    launchImageLibrary({ mediaType: 'mixed' }, (response) => {
      if (response.didCancel) {
     
      } else if (response.errorCode) {

      } else if (response.assets && response.assets.length > 0) {
        const source = response.assets[0].uri;
        const type = response.assets[0].type;
        const fileName = response.assets[0].fileName || `file_${Date.now()}.${type.split('/')[1]}`;

     
        setFileUri(source);
        setFileType(type);
        setUploadedFileKey(fileName);
      }
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#075cab" />
      </View>
    );
  }

 return (
  <SafeAreaView style={styles.safeArea}>
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Icon name="arrow-back" size={24} color="#075cab" />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Banner Management</Text>
    </View>

    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
      keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 130}
    >
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Existing Banners</Text>
          <FlatList
            data={banners.flatMap(banner => banner.files)}
            keyExtractor={(item) => item.fileKey}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.bannerCard}>
                {item.fileKey.includes('.mp4') ? (
                  <Video
                    source={{ uri: item.signedUrl }}
                    style={styles.media}
                    controls
                    paused
                  />
                ) : (
                  <FastImage 
                    source={{ uri: item.signedUrl }} 
                    style={styles.media} 
                    resizeMode="contain" 
                  />
                )}
                <View style={styles.urlContainer}>
                  <Text style={styles.urlLabel}>Target URL:</Text>
                  <Text style={styles.urlText} numberOfLines={1} ellipsizeMode="tail">
                    {item.redirect?.target_url || 'None'}
                  </Text>
                  <Text style={styles.urlLabel}>Backup URL:</Text>
                  <Text style={styles.urlText} numberOfLines={1} ellipsizeMode="tail">
                    {item.redirect?.backup_url || 'None'}
                  </Text>
                </View>
                <TouchableOpacity 
                  onPress={() => deleteBannerFile(item.fileKey)} 
                  style={styles.deleteButton}
                >
                  <Text style={styles.deleteButtonText}>Delete Banner</Text>
                </TouchableOpacity>
              </View>
            )}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upload New Banner</Text>
          <View style={styles.uploadForm}>
            {fileUri && (
              <View style={styles.previewContainer}>
                {fileType.includes('video') ? (
                  <Video
                    source={{ uri: fileUri }}
                    style={styles.previewMedia}
                    controls
                    paused
                  />
                ) : (
                  <Image 
                    source={{ uri: fileUri }} 
                    style={styles.previewMedia} 
                    resizeMode="contain" 
                  />
                )}
              </View>
            )}
            
            <Text style={styles.inputLabel}>Target URL (required)</Text>
            <TextInput
              style={styles.input}
              placeholder="https://example.com"
              value={targetUrl}
              onChangeText={setTargetUrl}
              keyboardType="url"
              autoCapitalize="none"
            />
            
            <Text style={styles.inputLabel}>Backup URL (optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="https://backup.example.com"
              value={backupUrl}
              onChangeText={setBackupUrl}
              keyboardType="url"
              autoCapitalize="none"
            />
            
            <View style={styles.buttonContainer}>
              <TouchableOpacity onPress={selectFile} style={[styles.button, styles.selectButton]}>
                <Text style={styles.buttonText}>Select File</Text>
              </TouchableOpacity>
              {fileUri && (
                <TouchableOpacity 
                  onPress={uploadFile} 
                  style={[styles.button, styles.uploadButton]}
                  disabled={!targetUrl}
                >
                  <Text style={styles.buttonText}>Upload Banner</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>
);
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e1e5e8',
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#075cab',
  },
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  section: {
    marginBottom: 24,
    backgroundColor: '#fff',
    borderRadius: 8,
    margin: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#075cab',
    marginBottom: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e1e5e8',
  },
    scrollContent: {
    paddingBottom: 20, // Add some padding at the bottom
  },
  bannerCard: {
    marginBottom: 20,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e1e5e8',
  },
  media: {
    width: '100%',
    height: 200,
    backgroundColor: '#f5f5f5',
  },
  previewMedia: {
    width: '100%',
    height: 150,
    borderRadius: 4,
    backgroundColor: '#f5f5f5',
  },
  urlContainer: {
    padding: 12,
    backgroundColor: '#f8f9fa',
  },
  urlLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6c757d',
    marginBottom: 4,
  },
  urlText: {
    fontSize: 14,
    color: '#495057',
    marginBottom: 8,
  },
  deleteButton: {
    backgroundColor: '#dc3545',
    padding: 12,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  uploadForm: {
    marginTop: 8,
  },
  previewContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderColor: '#ced4da',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    marginBottom: 16,
    backgroundColor: '#fff',
    fontSize: 14,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  button: {
    flex: 1,
    padding: 14,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  selectButton: {
    backgroundColor: '#6c757d',
  },
  uploadButton: {
    backgroundColor: '#28a745',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});


export default AdminAdsBannerDownscreen

