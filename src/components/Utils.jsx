import { Linking, Platform, Text } from "react-native";
import api from "../apiClient";

import RNFS from 'react-native-fs';
import { check, request, PERMISSIONS, RESULTS, openSettings } from "react-native-permissions";
import { Alert } from "react-native";


export const checkCameraPermission =async () => {
  const permission = Platform.OS === 'android' ? PERMISSIONS.ANDROID.CAMERA : PERMISSIONS.IOS.CAMERA;

  // Step 1: Check current status
  let status = await check(permission);
  console.log('Camera permission status:', status);

  if (status === RESULTS.GRANTED) {
    return true; // Already granted
  }

  if (status === RESULTS.BLOCKED) {
    Alert.alert(
         'BME Bharat needs camera access',
      'Please enable camera permission from settings',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: () => openSettings() },
      ]
    );
    return false;
  }

  // Step 2: Request permission if denied or limited
  status = await request(permission);
  console.log('Camera permission after request:', status);

  if (status === RESULTS.GRANTED) {
    return true; // Granted now
  }

  if (status === RESULTS.DENIED) {
    return false;
  }

  if (status === RESULTS.BLOCKED) {
    Alert.alert(
      'BME Bharat needs camera access',
      'Please enable camera permission from settings',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: () => openSettings() },
      ]
    );
    return false;
  }

  return false;
};

export const getSignedUrl = async (id, key) => {

    if (!key) {
        return { [id]: '' }; 
    }
    try {
        const res = await api.post('/getObjectSignedUrl', {
            command: 'getObjectSignedUrl',
            key,
        });

        return { [id]: res.data };
    } catch (error) {
        return { [id]: '' }; 
    }
};


  export const cleanUpFile = async (uri) => {
    try {
      const fileStat = await RNFS.stat(uri);
      const fileSize = fileStat.size;
      const isFileExists = await RNFS.exists(uri);

      if (isFileExists) {
        // Clean up the individual file first
        await RNFS.unlink(uri);
  
      } else {
    
      }
    } catch (error) {

    }
  };

  export const clearCacheDirectory = async () => {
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

export const highlightText = (text, highlight) => {
    if (!highlight || !text || typeof text !== 'string') return text;
    
    const highlights = Array.isArray(highlight) ? highlight : [highlight];
    const pattern = `(${highlights.map(h => escapeRegExp(h)).join('|')})`;
    const parts = text.split(new RegExp(pattern, 'gi'));
    
    return (
      <Text>
        {parts.map((part, i) => (
          highlights.some(h => part.toLowerCase() === h.toLowerCase()) ? 
            <Text key={i} style={{backgroundColor: 'yellow', color: 'black'}}>{part}</Text> : 
            part
        ))}
      </Text>
    );
  };
  
  export const escapeRegExp = (string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  };
 
   export   const cleanForumBody = (html) => {
  if (!html || typeof html !== 'string') return '';

  try {
    // Remove leading whitespace (including &nbsp; and empty tags)
    let cleaned = html.replace(/^((<[^>]+>)*(&nbsp;|\s)+)+/i, '');

    // Remove trailing whitespace (including &nbsp; and empty tags)
    cleaned = cleaned.replace(/((&nbsp;|\s)+(<[^>]+>)*)+$/i, '');

    // Remove empty containers (div/p with only whitespace)
    cleaned = cleaned.replace(/<(div|p)([^>]*)>(\s|&nbsp;|<br>)*<\/\1>/gi, '');

    // Check if content is empty after cleaning
    const textContent = cleaned.replace(/<[^>]*>/g, '') // Remove HTML tags
                              .replace(/&nbsp;/g, ' ')  // Convert &nbsp; to spaces
                              .trim();                  // Trim whitespace

    const hasLinks = cleaned.includes('<a href="');
    
    return (textContent.length > 0 || hasLinks) ? cleaned : null;
  } catch (error) {
    console.error('Error cleaning forum body:', error);
    return html; // Return original if cleaning fails
  }
};


    export const getTimeDisplay = (timestamp) => {
    const secondsAgo = Math.floor((Date.now() - timestamp * 1000) / 1000);

    // Ensure secondsAgo doesn't go negative
    if (secondsAgo < 0) return "few sec ago";

    if (secondsAgo < 60) return `few sec ago`;

    const minutesAgo = Math.floor(secondsAgo / 60);
    if (minutesAgo < 60) return `${minutesAgo} mins ago`;

    const hoursAgo = Math.floor(minutesAgo / 60);
    if (hoursAgo < 24) return `${hoursAgo} hours ago`;

    // Format date as DD/MM/YYYY
    const date = new Date(timestamp * 1000);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
    const year = date.getFullYear();

    return `${day}-${month}-${year}`;
  };