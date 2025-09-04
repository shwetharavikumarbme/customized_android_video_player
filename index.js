/**
 * @format
 */

import { AppRegistry } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import notifee, { EventType } from '@notifee/react-native';
import App from './App';
import { name as appName } from './app.json';

// Handle background messages
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('FCM Background Message:', remoteMessage);
  // Custom logic for background messages
});

// Handle Notifee notification events
notifee.onBackgroundEvent(async ({ type, detail }) => {
  console.log('Notifee Background Event:', type, detail);
  
  if (type === EventType.DISMISSED) {
    console.log('Notification dismissed');
  } else if (type === EventType.PRESS) {
    console.log('Notification pressed');
  }
});

// Register the app
AppRegistry.registerComponent(appName, () => App);
