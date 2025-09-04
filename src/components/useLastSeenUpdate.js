import React, { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import api from '../apiClient';

const useLastSeenUpdate = (userId) => {
  const appState = useRef(AppState.currentState);
  const userIdRef = useRef(userId);

  useEffect(() => {
    userIdRef.current = userId;
  }, [userId]);

  const updateLastSeen = async () => {
    const currentUserId = userIdRef.current;
    if (!currentUserId) return;

    try {

      const res = await api.post('/updateLastSeen', {
        command: 'updateLastSeen',
        user_id: currentUserId,
      });

      if (res?.data?.status === 'success') {

      }
    } catch (err) {

    }
  };

  useEffect(() => {
    const handleAppStateChange = async (nextAppState) => {
      if (appState.current !== nextAppState) {
        if (nextAppState === 'background') {

          await updateLastSeen();
        } else if (nextAppState === 'active') {

          await updateLastSeen();
        }
      }

      appState.current = nextAppState;
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, []);

  return null;
};

export default useLastSeenUpdate;
