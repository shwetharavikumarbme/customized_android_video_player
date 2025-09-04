import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Platform,
} from 'react-native';
import ActionSheet from 'react-native-actions-sheet';
import { useNavigation } from '@react-navigation/native';

import api from '../apiClient';
import { UserContext } from '../UserContext';
import fetchSignedUrls from './fetchSignedUrls';

const ContactDetailsActionSheet = ({ actionSheetRef, targetUserId, isDark }) => {
  const [accessMessage, setAccessMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const styles = getStyles(isDark);
  const { userId, userType } = useContext(UserContext);
  const [resumeUrl, setResumeUrl] = useState(null);

  const navigation = useNavigation();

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
    setAccessMessage(null);
    setResumeUrl(null);
    actionSheetRef.current?.hide();
  };

  const handleSuccessMessageClick = () => {
    if (accessMessage?.successMessage?.toLowerCase().includes('subscribe')) {
      actionSheetRef.current?.hide(); // close sheet first
      if (userType?.toLowerCase() === 'company') {
        navigation.navigate('CompanySubscription'); // change to your route name
      } else {
        navigation.navigate('UserSubscription'); // change to your route name
      }
    }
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
      springOffset={50}
      bounceOnOpen={true}
      elevation={10}
      openAnimationConfig={{
        speed: 20,
        bounciness: 10,
      }}
      closeAnimationDuration={300}
      onPositionChanged={(position) => {
        if (position === 0) {
          onClose();
        }
      }}
    >
      <View style={styles.modalContent}>
        {loading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignContent: 'center' }}>
            <ActivityIndicator size="small" color={isDark ? 'white' : '#075cab'} />
          </View>
        ) : accessMessage ? (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled={true}
            scrollEnabled={!loading}
          >
            <Text style={styles.companyName}>{accessMessage.target_user_name}</Text>

            {!accessMessage.successMessage?.toLowerCase().includes('subscribe') && (
              <View style={styles.contactBlock}>
                <TouchableOpacity
                  onPress={() => {
                    let phoneNumber = accessMessage.target_user_phone_number;
                    phoneNumber =
                      Platform.OS === 'android'
                        ? `tel:${phoneNumber}`
                        : `telprompt:${phoneNumber}`;
                    Linking.openURL(phoneNumber);
                  }}
                >
                  <Text style={styles.linkText}>
                    {accessMessage.target_user_phone_number}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* ✅ Clickable success message */}
            <TouchableOpacity onPress={handleSuccessMessageClick} activeOpacity={0.7}>
              <Text
                style={[
                  styles.successText,
                  accessMessage.successMessage
                    ?.toLowerCase()
                    .includes('access limit') && { color: 'gray' },
                ]}
              >
                {accessMessage.successMessage}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        ) : (
          <Text style={styles.successText}>No contact details available.</Text>
        )}
      </View>
    </ActionSheet>
  );
};

// Styles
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
      fontSize: 15,
      fontWeight: '500',
      color: isDark ? '#ddd' : 'black',
      textAlign: 'center',
      marginBottom: 15,
      marginTop: 10,
    },
    linkText: {
      fontSize: 15,
      fontWeight: '500',
      color: isDark ? '#ddd' : '#075cab',
      textAlign: 'center',
      textDecorationLine: 'underline',
    },
    contactBlock: {
      marginBottom: 15,
    },
    successText: {
      fontSize: 15,
      fontWeight: '400',
      color: isDark ? 'white' : 'black',
      textAlign: 'center',
      marginVertical: 10,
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

export default ContactDetailsActionSheet;
