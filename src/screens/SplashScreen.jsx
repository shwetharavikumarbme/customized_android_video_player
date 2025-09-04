import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated, Dimensions, Text } from 'react-native';
import FastImage from 'react-native-fast-image';


const { width, height } = Dimensions.get('window'); // Get screen width and height

const SplashScreen = () => {

  const fadeAnim = useRef(new Animated.Value(0)).current; // Initial opacity 0
  const scaleAnim = useRef(new Animated.Value(0.5)).current; // Initial scale smaller
  const translateYAnim = useRef(new Animated.Value(50)).current; // Initial translation (from below)
  const rotateAnim = useRef(new Animated.Value(0)).current; // Initial rotation (optional)


  return (
    <View style={styles.container}>
      <FastImage
        source={require('../images/homepage/spalsh.jpg')} // Image source
        style={styles.image}
        resizeMode="contain"
      />
    </View>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
   backgroundColor:'white'
  },
  image: {
    width: '100%', // Adjust image size
    height: '100%', // Adjust image size
    resizeMode:'cover',
  },
  text: {
    position: 'absolute',
    bottom: 30, // Position text near the bottom
    fontSize: 20,
    color: '#fff', // White text color
    fontWeight: 'bold',
    letterSpacing: 2,
  },
});

export default SplashScreen;


















// import React, { useEffect, useRef } from 'react';
// import { StyleSheet, View, Animated, Dimensions } from 'react-native';
// import FastImage from 'react-native-fast-image';

// const { width, height } = Dimensions.get('window');

// const SplashScreen = () => {
//   const scaleAnim = useRef(new Animated.Value(0.5)).current; // Initial scale smaller

//   useEffect(() => {
//     // Start the animation when the component mounts
//     Animated.timing(scaleAnim, {
//       toValue: 1, // Scale up to normal size
//       duration: 2000, // 2 seconds duration
//       useNativeDriver: true, // Better performance
//     }).start();
//   }, [scaleAnim]);

//   return (
//     <View style={styles.container}>
//       <Animated.View style={[styles.animatedContainer, {
//         transform: [{ scale: scaleAnim }]
//       }]}>
//         <FastImage
//           source={require('../images/homepage/spalsh.jpg')}
//           style={styles.image}
//           resizeMode="contain"
//         />
//       </Animated.View>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: 'white'
//   },
//   animatedContainer: {
//     width: '100%',
//     height: '100%',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   image: {
//     width: '100%',
//     height: '100%',
//     resizeMode: 'contain',
//   },
// });

// export default SplashScreen;
