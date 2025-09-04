import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Pressable,
  ToastAndroid,
    Keyboard,
  Animated,
  Platform,
  Text,
} from 'react-native';


import Icon from 'react-native-vector-icons/MaterialIcons';


import { EventRegister } from 'react-native-event-listeners';
import maleImage from '../images/homepage/dummy.png';
import femaleImage from '../images/homepage/female.jpg';
import companyImage from '../images/homepage/buliding.jpg'

import api from '../apiClient';


import { UserContext } from '../UserContext';
import { useTheme } from '../screens/ThemeContext';
import FastImage from 'react-native-fast-image';
import { getColorForInitial } from '../assets/DefaultNames';


const defaultImageUriCompany = Image.resolveAssetSource(companyImage).uri;
const defaultImageUriFemale = Image.resolveAssetSource(femaleImage).uri;
const defaultImageUriMale = Image.resolveAssetSource(maleImage).uri;

const COLOR_PLACEHOLDER = '#888';


const CommentInputBar = ({
  storedUserId,
  forum_id,
  onCommentAdded,
  onEditComplete,
  authorName,
  gender
}) => {
 
  const inputRef = useRef(null);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedComment, setSelectedComment] = useState(null);
  const [profile, setProfile] = useState(null);
 
  const {userId}=useContext(UserContext)

const translateY = useRef(new Animated.Value(0)).current;

useEffect(() => {
  const keyboardShowListener = Keyboard.addListener(
    Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
    (e) => {
      Animated.timing(translateY, {
        toValue: -e.endCoordinates.height,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  );

  const keyboardHideListener = Keyboard.addListener(
    Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
    () => {
      Animated.timing(translateY, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  );

  return () => {
    keyboardShowListener.remove();
    keyboardHideListener.remove();
  };
}, []);


  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);

  const fetchProfile = async () => {
       
      try {
        const response = await api.post(
          '/getUserDetails',
          { command: 'getUserDetails', user_id: userId },
       
        );
  
        if (response.data.status === 'success') {
          const profileData = response.data.status_message;

          setProfile(profileData);
  
        
        }
      } catch (error) {
     
        setImageUrl(null);
      }finally{

  
      }
    };
    const [profileImageUrl, setProfileImageUrl] = useState(null);

    const getDefaultImage = (gender) => {
      if (gender?.user_type === 'company') {
        return defaultImageUriCompany;
      } else if (gender?.gender === 'Female') {
        return defaultImageUriFemale;
      } else {
        return defaultImageUriMale;
      }
    };
    
 useEffect(() => {
  const getProfileImage = async () => {
    if (gender?.fileKey) {
      try {
        const res = await api.post('/getObjectSignedUrl', {
          command: 'getObjectSignedUrl',
          key: gender.fileKey,
        });
    
        if (typeof res.data === 'string') {
          setProfileImageUrl(res.data);
        } else if (res.data?.status === 'success') {
          setProfileImageUrl(res.data.response?.signedUrl);
        }
      } catch (error) {
        console.error('Failed to load profile image:', error);
        setProfileImageUrl(null); // Set to null if API fails
      }
    } else {
      setProfileImageUrl(null); // Set to null if no fileKey
    }
  };
  
  getProfileImage();
}, [gender]);


    
      useEffect(() => {
        if (userId) {
          fetchProfile();
        }
      }, [userId]); // Runs when `userId` changes

  useEffect(() => {
    const listener = EventRegister.addEventListener('onEditComment', (comment) => {
     
      setSelectedComment(comment);
      setText(comment.text || '');
      inputRef.current?.focus();
    });
    return () => {
      EventRegister.removeEventListener(listener);
    };
  }, []);
// Add this useEffect to CommentInputBar component
useEffect(() => {
  const listener = EventRegister.addEventListener('onCommentDeleted', () => {
    // Clear the input text and reset any editing state
    setText('');
    setSelectedComment(null);
  });
  
  return () => {
    EventRegister.removeEventListener(listener);
  };
}, []);

  const handleSend = async () => {
    if (!profile) {
      ToastAndroid.show("Please wait while we load your profile", ToastAndroid.SHORT);
      return;
    }
    
    const trimmedText = text.trim();
    if (!trimmedText) return;
    setLoading(true);

    try {
      if (selectedComment) {
        const response = await api.post('/updateComment', {
          command: 'updateComment',
          user_id: userId,
          comment_id: selectedComment.comment_id,
          text: trimmedText,
        });
  
        if (response.data.status === 'SUCCESS') {
          // Enrich updated comment with signed URL
          const updatedCommentWithUrl = await getSignedUrlForComment({
            ...selectedComment,
            text: trimmedText, // override text
          });
          
  
          ToastAndroid.show("Comment updated", ToastAndroid.SHORT);
          onEditComplete?.(updatedCommentWithUrl);
          setText('');
          setSelectedComment(null);
        } else {


        }
      } else {
        const payload = {
          command: 'addComments',
          user_id: userId,
          forum_id,
          text: trimmedText,
        };
  
        const response = await api.post('/addComments', payload);
  
        if (response?.data?.status === 'success') {
    
          const newCommentWithUrl = await getSignedUrlForComment({
            ...response.data.comment_details,
            user_type: profile.user_type,
            gender: profile.gender
          });
         
    
          onCommentAdded?.(newCommentWithUrl);
          
          setText('');
                  ToastAndroid.show("Comment posted successfully", ToastAndroid.SHORT);
     EventRegister.emit('onCommentAdded', { forum_id });
        } else {
          ToastAndroid.show(response.data.errorMessage, ToastAndroid.SHORT);

        }
      }
    } catch (error) {
      console.error('Comment submit error:', error);
    } finally {
      setLoading(false);
    }
  };

   const getSignedUrlForComment = async (comment) => {
    if (!comment.fileKey) {
      return comment; // No default image, just return the comment as-is
    }
  
    try {
      const res = await api.post('/getObjectSignedUrl', {
        command: 'getObjectSignedUrl',
        key: comment.fileKey,
      });
  
      if (typeof res.data === 'string' && res.data.startsWith('http')) {
        return {
          ...comment,
          signedUrl: res.data,
        };
      }
  
      if (res?.data?.status === 'success' && res.data.response?.signedUrl) {
        return {
          ...comment,
          signedUrl: res.data.response.signedUrl,
        };
      }
    } catch (e) {
      console.error('Error getting signed URL:', e);
    }
  
    return comment;
  };


  // Get initials and background color
const initials = profile?.first_name ? profile?.first_name.charAt(0).toUpperCase() : '';
const backgroundColor = getColorForInitial(initials);

  return (
    
  <Animated.View style={[styles.container, { transform: [{ translateY }] }]}>
 {profileImageUrl ? (
      <FastImage
        source={{ uri: profileImageUrl }}
        style={{ width: 40, height: 40, borderRadius: 20, marginRight: 4 }}
      />
    ) : (
      <View style={{
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 10,
        backgroundColor,
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <Text style={{ color: 'white', fontWeight: 'bold' }}>
          {initials}
        </Text>
      </View>
    )}
      <View style={styles.inputWrapper}>
   
      <TextInput
  ref={inputRef}
  style={styles.input}
  onChangeText={setText}
  value={text}
  placeholder={`Add comment ...`}
  placeholderTextColor={COLOR_PLACEHOLDER}
  multiline={false}

  onSubmitEditing={handleSend}
  blurOnSubmit={false} // Keeps keyboard open if needed
/>

        {text.trim().length > 0 && (
          <Pressable
            style={({ pressed }) => [
              styles.iconWrapper,
              loading && { opacity: 0.6 },
              pressed && !loading && { opacity: 0.7 },
            ]}
            onPress={handleSend}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel="Send message"
            accessibilityState={{ disabled: loading }}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small"/>
            ) : (
              <Icon name="send" size={18} color="#fff" />
            )}
          </Pressable>
        )}
      </View>
    </Animated.View>
  );
  
  
};


const getStyles = (isDark) => StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: -20,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: isDark ? 'black' : 'white',
    borderTopWidth: 1,
    borderColor: '#e0e0e0',
    zIndex: 999, // ensures it stays on top
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: isDark ? "#2c2c2e" : '#f2f2f2',
    borderRadius: 24,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 8,
    color: isDark ? "white" : '#000',
  },
  iconWrapper: {
    backgroundColor: '#075cab',
    borderRadius: 20,
    padding: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
});




export default CommentInputBar;