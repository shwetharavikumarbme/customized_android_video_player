import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../ThemeContext';
const ProfileScreen = () => {
  const { isDark } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#121212' : '#FFFFFF' }]}>
      <Text style={[styles.title, { color: isDark ? '#FFFFFF' : '#000000' }]}>
        Profile
      </Text>
      <View style={[styles.card, { backgroundColor: isDark ? '#1E1E1E' : '#F5F5F5' }]}>
        <Text style={{ color: isDark ? '#BB86FC' : '#6200EE' }}>Username: JohnDoe</Text>
        <Text style={{ color: isDark ? '#FFFFFF' : '#000000' }}>Email: john@example.com</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
  },
  card: {
    padding: 20,
    borderRadius: 8,
  },
});

export default ProfileScreen;