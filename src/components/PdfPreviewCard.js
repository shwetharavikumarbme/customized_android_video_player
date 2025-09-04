import React, { useEffect, useMemo, useState, useRef } from 'react';
import { 
  View, Text, TouchableOpacity, Modal, Alert, Linking, 
  ActivityIndicator, StyleSheet, Dimensions 
} from 'react-native';
import Pdf from 'react-native-pdf';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../screens/ThemeContext';

const PdfPreviewCard = ({ resumeUrl, resumeKey }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [pdfFailed, setPdfFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  
  const pdfRef = useRef(null);
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  


  const source = useMemo(() => ({
    uri: resumeUrl,
    cache: true,
    headers: { 'Cache-Control': 'no-cache' }
  }), [resumeUrl]);

  useEffect(() => {
    let mounted = true;
    
    const validateUrl = async () => {
      try {
        setLoading(true);
        if (!resumeUrl) throw new Error("No PDF URL provided");
        
        const response = await fetch(resumeUrl, { method: 'HEAD' });
        if (!response.ok) throw new Error("Invalid PDF URL");
        
        if (mounted) {
          setPdfFailed(false);
          setErrorMessage('');
        }
      } catch (error) {
        if (mounted) {
          setPdfFailed(true);
          setErrorMessage(error.message);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    validateUrl();

    return () => {
      mounted = false;
    };
  }, [resumeUrl]);

  const openInBrowser = () => {
    Linking.openURL(resumeUrl).catch(() => {
      Alert.alert('Error', 'Failed to open PDF. Please try again later.');
    });
  };

  const handleModalClose = () => {
    setModalVisible(false);
    setCurrentPage(1);
  };


  const handleRetry = () => {
    setLoading(true);
    setPdfFailed(false);
    setTimeout(() => setLoading(false), 500);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.cardContainer}
        onPress={() => (pdfFailed ? openInBrowser() : setModalVisible(true))}
        activeOpacity={0.8}
      >
        {!pdfFailed ? (
          <>
            {loading && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#6C63FF" />
              </View>
            )}
            <Pdf
              ref={pdfRef}
              source={source}
              trustAllCerts={false}
              style={styles.pdf}
              singlePage
              page={1}
              scale={1.5}
              onLoadComplete={(numberOfPages) => {
 
  
  }}
              onError={(error) => {
             
                setPdfFailed(true);
                setErrorMessage('Failed to load PDF. Please try again.');
              }}
            />
          </>
        ) : (
          <View style={styles.fallbackContainer}>
            <Icon name="file-pdf-box" size={60} color="#075cab" />
            <Text style={styles.fallbackText}>PDF Preview Unavailable</Text>
            {errorMessage ? (
              <Text style={styles.errorText}>{errorMessage}</Text>
            ) : null}
            <TouchableOpacity onPress={handleRetry} style={styles.retryButton}>
              <Text style={styles.retryText}>Retry Loading</Text>
            </TouchableOpacity>
            <Text style={styles.fallbackSubtext}>Or tap to open in browser</Text>
          </View>
        )}

        <View style={styles.footer}>
  <TouchableOpacity
    onPress={() => (pdfFailed ? openInBrowser() : setModalVisible(true))}
    style={styles.footerButton}
  >
    <Text style={styles.footerButtonText}>View</Text>
  </TouchableOpacity>

  <TouchableOpacity
    onPress={openInBrowser}
    style={styles.footerButton}
  >
    <Text style={styles.footerButtonText}>Download</Text>
  </TouchableOpacity>
</View>


      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={handleModalClose}
        statusBarTranslucent={true}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
          
            <TouchableOpacity
              onPress={handleModalClose}
              style={styles.closeButton}
              accessibilityLabel="Close PDF viewer"
            >
              <Icon name="close" size={24} color={isDark ? "#fff" : "#075cab"} />
            </TouchableOpacity>
          </View>



          <View style={styles.pdfContainer}>
            <Pdf
              source={source}
              ref={pdfRef}
              trustAllCerts={false}
              style={styles.fullPdf}
              page={currentPage}
              onLoadComplete={(numberOfPages) => {
 
    setTotalPages(numberOfPages);
  }}
              onError={(error) => {

                setPdfFailed(true);
                setErrorMessage(error.message || "Failed to load PDF");
                Alert.alert(
                  'Error', 
                  'Failed to load PDF. Please try again later.',
                  [{ text: 'OK', onPress: handleModalClose }]
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const getStyles = (isDark) => StyleSheet.create({
  container: {
    flex: 1,
    margin: 8,
  },
  cardContainer: {
    backgroundColor: isDark ? '#333' : '#fff',
    borderRadius: 10,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    height: Dimensions.get('window').height * 0.2,
  },
  pdf: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: isDark ? '#2c2c2e' : '#fff',
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: isDark ? 'rgba(0,0,0,0.7)' : 'rgba(255,255,255,0.7)',
  },
  fallbackContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
backgroundColor: isDark ? '#2c2c2e' : '#fff',
  },
  fallbackText: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: 'bold',
    color: isDark ? '#fff' : '#333',
    backgroundColor: isDark ? '#000' : '#fff',
  },
  fallbackSubtext: {
    marginTop: 5,
    fontSize: 14,
    color: isDark ? '#aaa' : '#666',
  },
  errorText: {
    color: '#ff6b6b',
    textAlign: 'center',
    marginTop: 5,
    fontSize: 12,
  },
footer: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingHorizontal: 10,
  paddingVertical: 8,
  backgroundColor: isDark ? '#2c2c2e' : '#fff',
  borderTopWidth: 1,
  borderTopColor: isDark ? '#2c2c2e' : '#ddd',
},


footerText: {
  flex: 1,
  marginLeft: 8,
  color: isDark ? '#fff' : '#333',
},

downloadButton: {
  paddingVertical: 6,
  paddingHorizontal: 10,
  backgroundColor: isDark ? '#075cab' : '#e0e0e0',
  borderRadius: 5,
},

downloadButtonText: {
  color: isDark ? '#fff' : '#075cab',
  fontWeight: 'bold',
  fontSize: 12,
},

  modalContainer: {
    flex: 1,
    backgroundColor: isDark ? '#121212' : '#f5f5f5',
  },
modalHeader: {
  flexDirection: 'row',
  justifyContent: 'flex-end',  // Right align content
  alignItems: 'center',
  paddingHorizontal: 16,
  paddingTop: 50,               // Keep space for status bar
  // paddingBottom: 10,
  backgroundColor: isDark ? '#1e1e1e' : 'whitesmoke',
},
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    marginRight: 10,
  },
  closeButton: {
    padding: 5,
alignItems:'flex-end',
    alignSelf:'flex-end'
  },
  pdfContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: isDark ? '#fff' : '#fff',
  },
  fullPdf: {
    flex: 1,
    width: '100%',
    backgroundColor: isDark ? '#000' : '#fff',
    
  },
  pageControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    backgroundColor: isDark ? '#252525' : '#e0e0e0',
  },
  pageButton: {
    padding: 10,
  },
  pageText: {
    fontSize: 16,
    color: isDark ? '#fff' : '#333',
  },
  retryButton: {
    marginTop: 10,
    padding: 8,
    backgroundColor: isDark ? '#075cab' : '#e0e0e0',
    borderRadius: 5,
  },
  retryText: {
    color: isDark ? '#fff' : '#075cab',
    fontWeight: 'bold',
  },
footer: {
  flexDirection: 'row',
  justifyContent: 'space-around',
  alignItems: 'center',
  paddingVertical: 10,
  backgroundColor: isDark ? '#2c2c2e' : '#fff',
  borderTopWidth: 1,
  borderTopColor: isDark ? '#2c2c2e' : '#ddd',
},

footerButton: {
  // backgroundColor: isDark ? '#075cab' : '#e0e0e0',
  paddingVertical: 6,
  paddingHorizontal: 16,
  borderRadius: 6,
},

footerButtonText: {
  color: isDark ? '#fff' : '#075cab',
  fontWeight: 'bold',
  fontSize: 14,
}
});

export default React.memo(PdfPreviewCard);
