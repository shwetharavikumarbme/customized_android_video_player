
import { useEffect, Suspense, lazy, useState, useRef, useMemo, useContext } from 'react';

import { UsersRegister, LoginStack } from './src/navigation/UsersRegister';
;
const AdminBottomTabNav = lazy(() => import('./src/navigation/AdminNav/AdminBottomTabNav'));
import { NavigationContainer, DarkTheme as NavDarkTheme, DefaultTheme as NavDefaultTheme } from '@react-navigation/native';
import SplashScreen from './src/screens/SplashScreen';

import Orientation from 'react-native-orientation-locker';
import { StyleSheet, View } from 'react-native';
import RNFS from 'react-native-fs';



import NotificationHandler from './src/screens/NotifcationHandler';

import { SafeAreaProvider } from 'react-native-safe-area-context';
import UserDrawerNav from './src/navigation/UserNav/UserBottomTabNav';
import DeepLinkHandler from './src/screens/DeepHandndler';

import CompanyDrawerNav from './src/navigation/CompanyNav/CompanyBottomTabNav';
import { navigationRef } from './src/screens/RootNavigation';

import { Provider } from 'react-redux';
import { store } from './src/store';
import { ThemeProvider, useTheme } from './src/screens/ThemeContext';

import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetProvider } from './src/components/Sheetprovider';
import { UserContext, UserProvider } from './src/UserContext';

import { ForumPostsProvider } from './src/screens/Forum/ForumPostsContext';
import useAuthStatus from './src/components/useAuthStatus';
import { NetworkProvider } from './src/components/NetworkContext';
import useLastSeenUpdate from './src/components/useLastSeenUpdate';
import AsyncStorage from '@react-native-async-storage/async-storage';



const App = () => {






const getDirectorySize = async (dirPath) => {
  let totalSize = 0;

  const files = await RNFS.readDir(dirPath);
  for (const file of files) {
    if (file.isDirectory()) {
      totalSize += await getDirectorySize(file.path);  // Recurse into directories
    } else {
      const stats = await RNFS.stat(file.path);
      totalSize += stats.size;  // Add file size
    }
  }

  return totalSize;
};

useEffect(() => {

  Orientation.lockToPortrait();

  
  return () => {
    Orientation.unlockAllOrientations();
  };
}, []);


const checkAndClearCache = async () => {
  try {
    const cacheDir = RNFS.CachesDirectoryPath;

    // Get the total size of the cache directory
    const cacheSizeInBytes = await getDirectorySize(cacheDir);
    const cacheSizeInMB = cacheSizeInBytes / (5 * 1024 * 1024 * 1024);  // Convert to MB

    
    // Check the last time cache was cleared
    const lastClearedTimestamp = await AsyncStorage.getItem('lastCacheCleared');
    const currentTime = new Date().getTime();
    const timeDifference = currentTime - (lastClearedTimestamp ? parseInt(lastClearedTimestamp) : 0);

    // If cache size exceeds 20MB or 12 hours have passed, clear the cache
    if (cacheSizeInMB > 500 || timeDifference > 12 * 60 * 60 * 1000)  {
     
      await clearCache();
      // Update the timestamp of the last cache clearance
      await AsyncStorage.setItem('lastCacheCleared', currentTime.toString());
    }

    // If the cache exceeds 20MB within 12 hours, clear it too
    else if (cacheSizeInMB > 500 && timeDifference <= 12 * 60 * 60 * 1000) {
    
      await clearCache();
      // Update the timestamp of the last cache clearance
      await AsyncStorage.setItem('lastCacheCleared', currentTime.toString());
    }
  } catch (error) {
    // console.error('Error checking cache size:', error);
  }
};


useEffect(() => {
  // Check and clear the cache if necessary when the app starts
  checkAndClearCache();
}, []);





const { isLoggedIn, userType, isLoading } = useAuthStatus();
const [showSplash, setShowSplash] = useState(true);
const splashStartTime = useRef(null);

useEffect(() => {
  // Record the time splash started
  splashStartTime.current = Date.now();
}, []);

useEffect(() => {
  if (!isLoading) {
    const elapsed = Date.now() - splashStartTime.current;
    const remaining = 2000 - elapsed; // milliseconds left to reach 2s

    if (remaining > 0) {
      const timer = setTimeout(() => {
        setShowSplash(false);
      }, remaining);
      return () => clearTimeout(timer);
    } else {
      setShowSplash(false);
    }
  }
}, [isLoading]);

if (isLoading || showSplash) {
  return <SplashScreen />;
}
  const linking = {
    prefixes: ['https://bmebharat.com', 'https://www.bmebharat.com', 'bmebharat://'],
   config: {
    screens: {
      Feed: {
        screens: {
          ShareCommentScreen: 'latest/comment/:forum_id'
        },
      },
      Jobs: {
        screens: {
          ShareUserJobDetails: 'jobs/post/:post_id'
        },
      },
    Products: {
  screens: {
    ProductDetailsShare: 'product/:company_id/:product_id'
  },
},

      Feed: {
        screens: {
          ShareCompanyScreen: 'company/:forum_id'
        },
      },
      Home: {
        screens: {
          Shareservicedetails: 'Service/:company_id/:service_id'

        },
      },
    },
  },
};



const CustomDarkTheme = {
  ...NavDarkTheme,
  colors: {
    ...NavDarkTheme.colors,
    primary: '#BB86FC',
    background: 'transparent', // Changed to transparent
    card: '#1E1E1E',
    text: '#FFFFFF',
    border: '#383838',
  },
};

const CustomLightTheme = {
  ...NavDefaultTheme,
  colors: {
    ...NavDefaultTheme.colors,
    primary: '#6200EE',
    background: 'transparent', // Changed to transparent
    card: '#F5F5F5',
    text: '#000000',
    border: '#E0E0E0',
  },
};



const AppInner = ({ isLoggedIn, userType }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const appTheme = isDark ? CustomDarkTheme : CustomLightTheme;
  

    // Safely consume context with proper null checks
  const userContext = useContext(UserContext);
  const userId = userContext?.userId || null;
  const isLoading = userContext?.isLoading ?? true; // Default to true if context not available

  // Use the hook unconditionally but let it handle the userId availability
  useLastSeenUpdate(isLoading ? null : userId);
  
  return (
    <View style={[styles.container]}>
      <NavigationContainer ref={navigationRef} linking={linking} theme={appTheme}>
        <NotificationHandler />
        <DeepLinkHandler userType={userType} />
        {isLoggedIn ? (
          userType === 'users' ? (
            <UserDrawerNav />
          ) : userType === 'company' ? (
            <CompanyDrawerNav />
          ) : userType === 'BME_ADMIN' ? (
            <AdminBottomTabNav />
          ) : (
            <UsersRegister />
          )
        ) : (
          <LoginStack />
        )}

      </NavigationContainer>
    </View>
  );
};


  return (
      <SafeAreaProvider>
       <ThemeProvider>
    <GestureHandlerRootView style={{ flex: 1 }}>
       
     <NetworkProvider>
    <Provider store={store}>
    <ForumPostsProvider>

        <UserProvider> 
          <BottomSheetProvider>
            <SafeAreaProvider>
              <Suspense fallback={<SplashScreen />}>
                <AppInner isLoggedIn={isLoggedIn} userType={userType} />
              </Suspense>
            </SafeAreaProvider>
          </BottomSheetProvider>
        </UserProvider>
     
      </ForumPostsProvider>
    </Provider>
  </NetworkProvider>
  </GestureHandlerRootView>
     </ThemeProvider>
     </SafeAreaProvider>
  );

};


const getStyles = (isDark) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? 'black' : 'white',
    },
  });


export default App;

