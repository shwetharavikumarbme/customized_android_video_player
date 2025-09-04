import React, { createContext, useState, useEffect, useCallback, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../apiClient';
import TopInsetBackground from '../components/TopInsetbackground';
import { AppState } from 'react-native';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState('light');
  const [pendingTheme, setPendingTheme] = useState(null); // For smooth transitions
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [userType, setUserType] = useState(null);

  // ---- Safe JSON parse ----
  const parseJSON = (value) => {
    try {
      return value ? JSON.parse(value) : null;
    } catch (err) {
      console.warn('Invalid JSON from AsyncStorage:', value);
      return null;
    }
  };

  // ---- Check Auth ----
  const checkAuthStatus = async () => {
    try {
      const normalUserData = await AsyncStorage.getItem('normalUserData');
      const companyUserData = await AsyncStorage.getItem('CompanyUserData');
      const adminUserData = await AsyncStorage.getItem('AdminUserData');

      const parsedNormalUser = parseJSON(normalUserData);
      const parsedCompanyUser = parseJSON(companyUserData);
      const parsedAdminUser = parseJSON(adminUserData);

      let id = null;
      let type = null;

      if (parsedNormalUser?.user_id) {
        id = parsedNormalUser.user_id;
        type = 'users';
      } else if (parsedCompanyUser?.company_id) {
        id = parsedCompanyUser.company_id;
        type = 'company';
      } else if (parsedAdminUser?.user_id) {
        id = parsedAdminUser.user_id;
        type = 'admin';
      }

      if (id !== userId) {
        setUserId(id);
      }
      if (type !== userType) {
        setUserType(type);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    }
  };

  // ---- AppState listener ----
  useEffect(() => {
    const handleAppStateChange = (nextAppState) => {
      if (nextAppState === 'active') {
        checkAuthStatus();
      }
    };

    // Initial check
    checkAuthStatus();

    // Add listener (new API returns subscription)
    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      if (subscription && typeof subscription.remove === 'function') {
        subscription.remove();
      } else {
        // Fallback for older RN
        AppState.removeEventListener('change', handleAppStateChange);
      }
    };
  }, []);

  // ---- Load Theme from Backend ----
  const loadThemeFromBackend = useCallback(async () => {
    if (!userId) return;

    setLoading(true);
    try {
      const response = await api.post('/getUserDetails', {
        command: 'getUserDetails',
        user_id: userId,
      });

      if (response.data.status === 'success') {
        const profileData = response.data.status_message;
        const darkMode = profileData.dark_mode;

        if (darkMode && typeof darkMode === 'object') {
          const newTheme = darkMode.android ? 'dark' : 'light';
          setPendingTheme(newTheme);
        }
      }
    } catch (error) {
      console.warn('Error loading theme:', error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      loadThemeFromBackend();
    }
  }, [userId, loadThemeFromBackend]);

  // ---- Toggle Theme ----
  const toggleTheme = async () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';

    // Immediate UI response
    setPendingTheme(newTheme);
    setTheme(newTheme);

    if (userId) {
      try {
        await api.post('/updateUserSettings', {
          command: 'updateUserSettings',
          user_id: userId,
          dark_mode: {
            android: newTheme === 'dark',
            ios: false,
            web: false,
          },
        });
      } catch (error) {
        console.warn('Error updating theme:', error);
        // Revert if update fails
        setPendingTheme(theme);
        setTheme(theme);
      }
    }
  };

  const refreshUserData = async () => {
    try {
      setLoading(true);
      await checkAuthStatus();
      await loadThemeFromBackend();
    } catch (error) {
      console.warn('Error refreshing user data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        theme: pendingTheme || theme,
        toggleTheme,
        userId,
        refreshUserData,
        userType,
        loading,
      }}
    >
      <TopInsetBackground translucent={true} />
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
