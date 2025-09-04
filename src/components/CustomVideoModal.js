import React, { useRef, useState, useEffect } from 'react';
import { Modal, View, TouchableOpacity, StyleSheet, Platform, BackHandler } from 'react-native';
import Video from 'react-native-video';
import Ionicons from 'react-native-vector-icons/Ionicons';

const CustomVideoModal = ({ visible, onClose, videoUrl }) => {
  const videoRef = useRef(null);
  const [showControls, setShowControls] = useState(false);
  const [lastTap, setLastTap] = useState(null);

  useEffect(() => {
    if (visible) {
      setShowControls(false); // Reset controls to hidden when modal opens
    }
  }, [visible]);

  useEffect(() => {
    const backAction = () => {
      if (visible) {
        onClose();
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, [visible]);

  const handleVideoPress = () => {
    const now = Date.now();
    const DOUBLE_PRESS_DELAY = 300;
    
    if (lastTap && now - lastTap < DOUBLE_PRESS_DELAY) {
      // Double tap action if needed
    } else {
      setShowControls(!showControls);
    }
    setLastTap(now);
  };

  return (
    <Modal
      visible={visible}

      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.videoContainer}>
          <Video
            ref={videoRef}
            source={{ uri: videoUrl }}
            style={styles.video}
            controls={showControls}
            fullscreen={false}
            resizeMode="contain"
            paused={!visible}
          />
          {!showControls && (
            <TouchableOpacity
              style={styles.videoOverlay}
              activeOpacity={1}
              onPress={handleVideoPress}
            />
          )}
        </View>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Ionicons name="close" size={26} color="white" />
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

export default CustomVideoModal;

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'black',
    justifyContent: 'center',
  },
  videoContainer: {
    flex: 1,
    position: 'relative',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  videoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  closeButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 40 : 10,
    right: 10,
    zIndex: 2,
  },
});