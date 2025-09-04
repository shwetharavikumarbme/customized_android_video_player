import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Animated } from 'react-native';





const getSlicedTitle1 = (title) => {
  const maxLength = 50;  // Define the maximum length including spaces
  if (title.length > maxLength) {
    return title.slice(0, maxLength).trim() + '...'; // Trim to the max length and add ellipsis
  }
  return title; // Return the original title if it's already within the length limit
};


const CustomNotification = ({ type, text1, text2, onPress, authorImage }) => {
  if (!type || !text1) return null;

  const slideAnim = useRef(new Animated.Value(-100)).current; // starts above screen
  const opacityAnim = useRef(new Animated.Value(0)).current;  // starts invisible

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.notificationContainer,
        {
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        },
        type === 'success' && styles.success,
      ]}
    >
      <TouchableOpacity style={styles.notificationTouchable} onPress={onPress}>
        <View style={styles.textContainer}>
          <Text style={styles.text1}>{text1}</Text>
          {text2 ? <Text style={styles.text2}>{getSlicedTitle1(text2)}</Text> : null}
        </View>
        {authorImage && (
          <Image source={{ uri: authorImage }} style={styles.image} />
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  notificationContainer: {
    position: 'absolute',
    top: 0,
    left: 10,
    right: 10,
    padding: 10,
 backgroundColor: 'whitesmoke', 
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 5,
    zIndex: 999,
  },
  success: {
backgroundColor: 'whitesmoke', 
  },
  notificationTouchable: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    paddingRight: 10,
  },
  text1: {
    fontSize: 15,
    fontWeight: '600',
    color: 'black',
  },
  text2: {
    fontSize: 13,
    color: '#555',
    marginTop: 2,
  },
  image: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
});

export default CustomNotification;
