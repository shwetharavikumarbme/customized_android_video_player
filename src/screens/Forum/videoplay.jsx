import React, { useRef, useEffect, useState } from 'react';
import { View, Image, StyleSheet, Dimensions } from 'react-native';
import ViewShot from 'react-native-view-shot';
import Svg, { Polygon } from 'react-native-svg';

const ThumbnailWithPlay = ({ thumbnailUri, onCapture }) => {
  const viewShotRef = useRef();
  const [aspectRatio, setAspectRatio] = useState(16 / 9); // default

  useEffect(() => {
    if (thumbnailUri) {
      Image.getSize(thumbnailUri, (width, height) => {
        setAspectRatio(width / height);
      });
    }
  }, [thumbnailUri]);

  useEffect(() => {
    if (viewShotRef.current) {
      // Delay to ensure the image and SVG are fully rendered
      setTimeout(() => {
        viewShotRef.current.capture().then(uri => {
          onCapture(uri);
        });
      }, 500); // Increased delay to ensure proper rendering
    }
  }, [aspectRatio]);

  return (
    <ViewShot
      ref={viewShotRef}
      options={{
        format: 'png',
        quality: 1.0,
        result: 'tmpfile',
      }}
    >
      <View style={[styles.container, { aspectRatio }]}>
        <Image source={{ uri: thumbnailUri }} style={styles.thumbnail} />
        <View style={styles.overlay}>
          <Svg height="40" width="40" viewBox="0 0 100 100">
            <Polygon points="35,30 70,50 35,70" fill="white" />
          </Svg>
        </View>
      </View>
    </ViewShot>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: 'white',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  overlay: {
    position: 'absolute',
    top: '50%', // Adjusted positioning
    left: '50%',
    transform: [{ translateX: -20 }, { translateY: -20 }], // Centering
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 63, 63, 0.39)', // Circle background
  },
});

export default ThumbnailWithPlay;
