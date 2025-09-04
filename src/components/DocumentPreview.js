import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActionSheetIOS, Platform, Alert, Modal, Linking, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../screens/ThemeContext';

const DocumentPreview = ({ documentUrl, fileKey }) => {
  const [showWebView, setShowWebView] = useState(false);
  const [webViewError, setWebViewError] = useState(false);
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const fileIcons = {
    pdf: 'file-pdf-box',
    doc: 'file-word',
    docx: 'file-word',
    xls: 'file-excel',
    xlsx: 'file-excel',
    ppt: 'file-powerpoint',
    pptx: 'file-powerpoint',
  };

  const getFileExtension = (key) => {
    if (!key) return '';
    const parts = key.split('.');
    return parts.length > 1 ? parts.pop().toLowerCase() : '';
  };

  const getFileIcon = (key) => {
    const ext = getFileExtension(key);
    return fileIcons[ext] || 'file-document';
  };

  const extension = getFileExtension(fileKey);

  const handlePdfPress = async () => {
    try {
      const supported = await Linking.canOpenURL(documentUrl).catch(() => false);
      if (supported) {
        await Linking.openURL(documentUrl).catch(() => {
          Alert.alert("Error", "Failed to open the document");
        });
      } else {
        Alert.alert("Error", "No app available to handle this file type");
      }
    } catch (error) {
      console.error("Document open error:", error);
      Alert.alert("Error", "Failed to open document");
    }
  };
  

  const getPreviewOptions = () => {
    const options = ['Cancel'];
    const actions = [() => {}];
    
    // Handle PDF differently - open directly via linking
    if (extension === 'pdf') {
      return {
        options: ['Open PDF', 'Cancel'],
        actions: [handlePdfPress, () => {}]
      };
    }
    
    // Add specific preview options for other file types
    if (['doc', 'docx'].includes(extension)) {
      options.unshift('Preview in Docs');
      actions.unshift(() => setShowWebView(true));
    } else if (['ppt', 'pptx'].includes(extension)) {
      options.unshift('Preview in Slides');
      actions.unshift(() => setShowWebView(true));
    } else if (['xls', 'xlsx'].includes(extension)) {
      options.unshift('Preview in Sheets');
      actions.unshift(() => setShowWebView(true));
    }
    
    return { options, actions };
  };

  const showPreviewOptions = () => {
    const { options, actions } = getPreviewOptions();
    
    if (options.length === 1) { // Only Cancel option available
      setShowWebView(true); // Default to showing WebView
      return;
    }
    
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options,
          cancelButtonIndex: options.length - 1,
        },
        (buttonIndex) => {
          if (buttonIndex !== options.length - 1) {
            actions[buttonIndex]();
          }
        }
      );
    } else {
      Alert.alert(
        'Document Options',
        null,
        [
          ...options.slice(0, -1).map((option, index) => ({
            text: option,
            onPress: actions[index],
          })),
          {
            text: 'Cancel',
            style: 'cancel',
          },
        ],
        { cancelable: true }
      );
    }
  };

  const handleWebViewError = () => {
    setWebViewError(true);
  };

  if (showWebView && extension !== 'pdf') {
    const googleViewerUrl = `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(documentUrl)}`;
    
    return (
      <Modal
        visible={showWebView}
        transparent={false}
        animationType="slide"
        onRequestClose={() => setShowWebView(false)}
      >
        <View style={styles.webViewContainer}>
     
            <WebView 
              source={{ uri: googleViewerUrl }}
              style={styles.webView}
              onError={handleWebViewError}
              onHttpError={handleWebViewError}
              startInLoadingState={true}
              renderLoading={() => (
                <View style={styles.loadingContainer}>
                 <ActivityIndicator size="large"   color={isDark ? "white" : "#075cab"} />
                </View>
              )}
            />
        
          <TouchableOpacity
            style={[
              styles.closeButton,
              Platform.OS === 'android' ? styles.androidCloseButton : {}
            ]}
            onPress={() => setShowWebView(false)}
          >
            <Icon name="close" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </Modal>
    );
  }

  return (
    <TouchableOpacity
      style={styles.centeredFileContainer}
      onPress={extension === 'pdf' ? handlePdfPress : showPreviewOptions}
      activeOpacity={0.8}
    >
      <Icon name={getFileIcon(fileKey)} size={50} color={isDark ? 'white' : '#075cab'} />
      <Text style={{ color: isDark ? 'white' : '#075cab', marginTop: 5 }}>
        {extension === 'pdf' ? 'Open PDF' : 'Preview Document'}
      </Text>
    </TouchableOpacity>
  );
};

const getStyles = (isDark) => StyleSheet.create({
  centeredFileContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
    // backgroundColor: isDark ? '#121212' : '#ffffff',
    padding: 10,
    borderRadius: 8,
  },
  webViewContainer: {
    flex: 1,
    backgroundColor: isDark ? '#000000' : '#f5f5f5',
  },
  webView: {
    flex: 1,
    backgroundColor: isDark ? '#000000' : '#ffffff',
  },
  closeButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 40 : 20,
    right: 20,
    backgroundColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.5)',
    borderRadius: 15,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  androidCloseButton: {
    top: 10,
    backgroundColor: isDark ? '#333333' : '#075cab',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: isDark ? '#121212' : '#ffffff',
  },
  errorText: {
    marginTop: 10,
    fontSize: 16,
    color: isDark ? '#ffffff' : '#333333',
  },
  retryButton: {
    marginTop: 20,
    padding: 10,
    backgroundColor: isDark ? '#1e88e5' : '#075cab',
    borderRadius: 5,
  },
  retryButtonText: {
    color: 'white',
  },
 loadingContainer: {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  justifyContent: 'center',
  alignItems: 'center',
  backgroundColor: isDark ? '#000' : '#fff',
  zIndex: 999,
},

});


export default DocumentPreview;