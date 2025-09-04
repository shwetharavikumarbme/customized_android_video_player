// components/ImagePreviewModal.js
import React from 'react';
import { Modal, View, TouchableOpacity } from 'react-native';
import ImageViewer from 'react-native-image-zoom-viewer';
import FastImage from 'react-native-fast-image';

import Ionicons from 'react-native-vector-icons/Ionicons';

const ImagePreviewModal = ({
  isVisible,
  onClose,
  imageUrl,
  isDark,
  defaultImageUri,
}) => {
  return (
    
    <Modal
      visible={isVisible}
   
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: isDark ? 'black' : 'black' }}>
        <ImageViewer
          imageUrls={[{ url: imageUrl || defaultImageUri }]}
          renderImage={(props) => (
            <FastImage
              {...props}
              style={{
                width: '100%',
                height: '100%',
                alignSelf: 'center',
                resizeMode: 'cover',
              }}
            />
          )}
          enableSwipeDown={true}
          onSwipeDown={onClose}
          showIndicators={false}
          renderHeader={() => null}
          renderFooter={() => null}
             renderIndicator={() => null}  
          saveToLocalByLongPress={false}
        />
        <TouchableOpacity
          onPress={onClose}
          style={{
            position: 'absolute',
            top: 10,
            right: 0,
            zIndex: 10,
            backgroundColor: '#00000088',
            padding: 8,
            borderRadius: 20,
          }}
        >
          <Ionicons name="close" size={25} color="white" />
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

export default ImagePreviewModal;
