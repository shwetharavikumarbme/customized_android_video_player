import { useState, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function useAuthStatus() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userType, setUserType] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const appState = useRef(AppState.currentState);
  const lastBackgroundTime = useRef(null);

  const checkAuthStatus = async () => {
    console.log('[AuthStatus] Checking authentication status...');

    try {
      setIsLoading(true);

      const normalUserData = await AsyncStorage.getItem('normalUserData');
      console.log('[AuthStatus] normalUserData:', normalUserData);

      const companyUserData = await AsyncStorage.getItem('CompanyUserData');
      console.log('[AuthStatus] companyUserData:', companyUserData);

      const adminUserData = await AsyncStorage.getItem('AdminUserData');
      console.log('[AuthStatus] adminUserData:', adminUserData);

      if (normalUserData || companyUserData || adminUserData) {
        setIsLoggedIn(true);
        const type = normalUserData ? 'users' : companyUserData ? 'company' : 'BME_ADMIN';
        setUserType(type);
        console.log('[AuthStatus] User logged in as:', type);
      } else {
        setIsLoggedIn(false);
        setUserType(null);
        console.log('[AuthStatus] No user data found. User is logged out.');
      }
    } catch (error) {
      console.error('[AuthStatus] Error checking authentication status:', error);
      setIsLoggedIn(false);
      setUserType(null);
    } finally {
      setIsLoading(false);
      console.log('[AuthStatus] Finished checking. isLoggedIn:', isLoggedIn, 'userType:', userType);
    }
  };

  useEffect(() => {
    console.log('[AuthStatus] useEffect: Initial check');
    checkAuthStatus();

    const subscription = AppState.addEventListener('change', nextAppState => {
      console.log('[AuthStatus] AppState changed:', appState.current, '→', nextAppState);

      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        const now = Date.now();
        if (lastBackgroundTime.current) {
          const diffMs = now - lastBackgroundTime.current;
          const diffSec = Math.floor(diffMs / 1000);
          const minutes = Math.floor(diffSec / 60);
          const seconds = diffSec % 60;

          console.log(`[AuthStatus] App resumed after ${minutes}m ${seconds}s (${diffSec} sec)`);

          if (diffSec > 30000) {
            console.log('[AuthStatus] More than 30s in background → rechecking auth');
            checkAuthStatus();
          } else {
            console.log('[AuthStatus] Less than 30s in background → no recheck');
          }
        } else {
          console.log('[AuthStatus] First time coming back from background');
        }
      }

      if (nextAppState === 'background') {
        lastBackgroundTime.current = Date.now();
        console.log('[AuthStatus] App moved to background at', lastBackgroundTime.current);
      }

      appState.current = nextAppState;
    });

    return () => {
      console.log('[AuthStatus] Cleanup: removing AppState listener');
      subscription.remove();
    };
  }, []);

  return { isLoggedIn, userType, isLoading };
}
