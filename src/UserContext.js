import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { EventRegister } from 'react-native-event-listeners'; // 👈 import this

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [userId, setUserId] = useState(null);
  const [subscriptionExpiresOn, setSubscriptionExpiresOn] = useState(null);
  const [userType, setUserType] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userProfileData, setUserProfileData] = useState(null);

  const getUserId = async () => {
    try {
      const keys = [
        'CompanyUserData',
        'CompanyUserlogintimeData',
        'normalUserData',
        'NormalUserlogintimeData',
        'AdminUserData'
      ];
  
      let found = false;
      for (const key of keys) {
        const storedData = await AsyncStorage.getItem(key);
        if (storedData) {
          try {
            const userData = JSON.parse(storedData);
            const uid = userData.company_id || userData.user_id;
            if (uid) {
              setUserId(uid);
              setSubscriptionExpiresOn(userData.subscription_expires_on || null);
              setUserProfileData(userData);
              if (key.includes('Company')) setUserType('company');
              else if (key.includes('normal')) setUserType('users');
              else if (key.includes('Admin')) setUserType('admin');
              found = true;
              break;
            }
          } catch (e) {
           
          }
        }
      }
      if (!found) {

      }
    } catch (error) {

    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getUserId();

    // ✅ Add event listener for "profileUpdated"
    const listener = EventRegister.addEventListener('profileUpdated', () => {

      getUserId();
    });

    return () => {
      // ✅ Remove the listener on cleanup
      EventRegister.removeEventListener(listener);
    };
  }, []);

  return (
    <UserContext.Provider
      value={{
        userId,
        setUserId,
        subscriptionExpiresOn,
        setSubscriptionExpiresOn,
        userType,
        setUserProfileData,
        userProfileData,
        setUserType,
        refreshUserData: getUserId,
        isLoading,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};
