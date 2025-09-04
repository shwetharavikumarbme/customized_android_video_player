import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { useTheme } from '../../ThemeContext';


const SettingsScreen = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#121212' : '#FFFFFF' }]}>
      <Text style={[styles.title, { color: isDark ? '#FFFFFF' : '#000000' }]}>
        Settings
      </Text>
      
      <View style={styles.settingItem}>
        <Text style={{ color: isDark ? '#FFFFFF' : '#000000', flex: 1 }}>
          Dark Mode
        </Text>
        <Switch
          value={isDark}
          onValueChange={toggleTheme}
          thumbColor={isDark ? '#BB86FC' : '#6200EE'}
          trackColor={{ false: '#DDDDDD', true: '#3700B3' }}
        />
      </View>
      
      <View style={[styles.card, { backgroundColor: isDark ? '#1E1E1E' : '#F5F5F5' }]}>
        <Text style={{ color: isDark ? '#BB86FC' : '#6200EE' }}>Appearance</Text>
        <Text style={{ color: isDark ? '#FFFFFF' : '#000000' }}>
          Current theme: {isDark ? 'Dark' : 'Light'}
        </Text>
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
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  card: {
    marginTop: 20,
    padding: 15,
    borderRadius: 8,
  },
});

export default SettingsScreen;