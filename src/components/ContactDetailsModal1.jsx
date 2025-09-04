import React, { useState, useEffect, useContext, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import ActionSheet from 'react-native-actions-sheet';

import api from '../apiClient';
import { UserContext } from '../UserContext';
import PdfPreviewCard from './PdfPreviewCard';
import fetchSignedUrls from './fetchSignedUrls';

const ContactDetailsModal1 = ({ actionSheetRef, targetUserId, isDark }) => {
  const [accessMessage, setAccessMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const styles = getStyles(isDark);
  const { userId } = useContext(UserContext);
  const [resumeUrl, setResumeUrl] = useState(null);


  

  const fetchContactDetails = async () => {
    setLoading(true);
    try {
      const response = await api.post('/getContactDetails', {
        command: 'getContactDetails',
        target_user_id: targetUserId,
        user_id: userId,
      });
  
      if (response.status === 200 && response.data?.response) {
        const data = response.data.response;
        setAccessMessage(data);
  
        if (data.target_user_resume_key) {
          const signedUrls = await fetchSignedUrls(
            [data],
            'target_user_id',
            'target_user_resume_key'
          );
  
          const resumeUrl = signedUrls[data.target_user_id];
          if (resumeUrl) {
            setResumeUrl(resumeUrl);
          }
        }
      }
    } catch (error) {
      console.error('Failed to fetch contact details', error);
    } finally {
      setLoading(false);
    }
  };

  const onClose = () => {
    actionSheetRef.current?.hide();
  };

  return (
    <ActionSheet
      ref={actionSheetRef}
      onOpen={fetchContactDetails} 
      containerStyle={styles.container}
      gestureEnabled={true}
      onClose={onClose}
      defaultOverlayOpacity={0.7}
      overlayColor={isDark ? 'rgba(0, 0, 0, 0.85)' : 'rgba(0, 0, 0, 0.5)'}
      indicatorColor={isDark ? '#444' : '#ddd'}
      closeOnTouchBackdrop={true}
    >
      <View style={styles.modalContent}>
  
        {loading ? (
          <View style={{flex:1,justifyContent:'center',alignContent:'center'}}>
          <ActivityIndicator size="small" color={isDark ? 'white' : '#075cab'} />
          </View>
        ) : accessMessage ? (
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
        

            <Text
              style={[
                styles.successText,
                accessMessage.successMessage?.toLowerCase().includes('access limit') && {
                  color: 'gray',
                },
              ]}
            >
              {accessMessage.successMessage}
            </Text>

            {resumeUrl && (
              <View style={styles.pdfContainer}>
                <Text style={styles.pdfTitle}>Resume:</Text>
                <PdfPreviewCard 
                  resumeUrl={resumeUrl} 
                  resumeKey={accessMessage.target_user_resume_key} 
                  isDark={isDark}
                />
              </View>
            )}
          </ScrollView>
        ) : (
          <Text style={styles.successText}>No contact details available.</Text>
        )}
      </View>
    </ActionSheet>
  );
};

const getStyles = (isDark = false) =>
  StyleSheet.create({
    container: {
      backgroundColor: isDark ? '#2c2c2e' : 'white',
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 10,
    },
    modalContent: {
      backgroundColor: isDark ? '#2c2c2e' : 'white',
      minHeight: 150,
      position: 'relative',
    },
    scrollContent: {
      paddingBottom: 20,
    },
    closeButtonContainer: {
      position: 'absolute',
      top: 0,
      right: 10,
      zIndex: 1,
    },
    companyName: {
      fontSize: 16,
      fontWeight: '500',
      color: isDark ? '#ddd' : 'black',
      textAlign: 'center',
      marginBottom: 15,
      marginTop: 10,
    },
    linkText: {
      fontSize: 16,
      color: isDark ? '#ddd' : '#075cab',
      textAlign: 'center',
      textDecorationLine: 'underline',
    },
    contactBlock: {
      marginBottom: 15,
    },
    successText: {
      fontSize: 14,
      color: isDark ? 'white' : 'black',
      textAlign: 'center',
      marginVertical: 40,
    },
    pdfContainer: {
      marginTop: 20,
      width: '100%',
    },
    pdfTitle: {
      fontSize: 14,
      fontWeight: '500',
      color: isDark ? '#ddd' : '#333',
      marginBottom: 8,
    },
  });

export default ContactDetailsModal1;