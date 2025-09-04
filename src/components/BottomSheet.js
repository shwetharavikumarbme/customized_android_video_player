import React, { forwardRef, useImperativeHandle, useRef, useState, useEffect, useMemo } from 'react';
import {
  Animated,
  BackHandler,
  Dimensions,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons'; 
import { useTheme } from '../screens/ThemeContext';
const screenHeight = Dimensions.get('window').height;

const BottomSheet = forwardRef(({ children, initialHeight,onClose }, ref) => {
  const [sheetHeight, setSheetHeight] = useState(initialHeight || screenHeight * 0.95);
        const {theme } = useTheme(); // get current theme and toggle function
            
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const panY = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dy) > 5;
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          panY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 100) {
          ref.current?.close();
        } else {
          Animated.spring(panY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const [isVisible, setIsVisible] = useState(false);
  const animValue = useRef(new Animated.Value(sheetHeight)).current; // Start hidden

  // Handle BackHandler
  useEffect(() => {
    if (!isVisible) return;

    const onBackPress = () => {
      ref.current?.close();
      return true; // Prevent default behavior
    };

    BackHandler.addEventListener('hardwareBackPress', onBackPress);

    return () => {
      BackHandler.removeEventListener('hardwareBackPress', onBackPress);
    };
  }, [isVisible]);

  useImperativeHandle(ref, () => ({
    open: (height = screenHeight * 0.95) => {
      setSheetHeight(height);
      setIsVisible(true);
      panY.setValue(0); // Reset panY to zero on every open
      animValue.setValue(height);
      Animated.timing(animValue, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    },
    close: () => {
      Animated.timing(animValue, {
        toValue: sheetHeight,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setIsVisible(false);
        if (onClose) onClose();  // Notify parent on close
      });
    },
  }));

  if (!isVisible) return null;

  return (
    <View style={StyleSheet.absoluteFill}>
      <TouchableWithoutFeedback onPress={() => ref.current?.close()}>
        <View style={styles.backdrop} />
      </TouchableWithoutFeedback>

  <Animated.View
  {...panResponder.panHandlers}
  style={[
    styles.sheet,
    {
      height: sheetHeight,
      transform: [
        {
          translateY: Animated.add(animValue, panY),
        },
      ],
    },
  ]}
>

   <View style={styles.divider}/>
   <View style={styles.header}>
  <Text style={styles.headerTitle}>Comments</Text>
  <TouchableOpacity onPress={() => ref.current?.close()} style={styles.closeButton}>
    <Icon name="close" size={24}   
    color={isDark?'white':'black'}/>
  </TouchableOpacity>
</View>
        <View style={styles.divider1}/>
        {/* Content */}
        {children}
      </Animated.View>
    </View>
  );
});

const getStyles = (isDark) => StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#00000066',
  },
  divider: {
    height: 2,
    backgroundColor: '#e0e0e0', // Light gray divider
    width: '10%', // Set the width to 15%
    alignSelf: 'center', // Center the divider horizontally

  },
  divider1: {
    height: 1,
borderBottomWidth:0.2,
borderBottomColor:"gray",
    marginBottom: 2,
  },

  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0, // Anchor to bottom
    backgroundColor: isDark?'black':'white',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    paddingHorizontal: 10,
    paddingBottom: 16,
    paddingTop: 12,
  },
header: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  // paddingVertical: 10,
},
closeButton: {
  padding: 8,
},
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',

    color: isDark?'white':'black',
  },
 
  closeButtonText: {
    fontSize: 22,
    fontWeight: '600',
  },
});

export default BottomSheet;
