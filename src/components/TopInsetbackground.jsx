import React, { useEffect } from 'react';
import { View, Platform, SafeAreaView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import changeNavigationBarColor from 'react-native-navigation-bar-color';

const TopInsetBackground = ({ color = '#075cab' }) => {
  const insets = useSafeAreaInsets();


  // Optional: Set translucent navigation bar for Android
  const testSetTranslucent = () => {
    changeNavigationBarColor('translucent', false); // false = white icons
  };

  useEffect(() => {
    if (Platform.OS === 'android') {
      testSetTranslucent();
    }
  }, []);

  return (
    <View
      style={{
        height: Platform.OS === 'android' ? insets.top : 0,
        backgroundColor: color,
      }}
    />
  );
};

export default TopInsetBackground;
