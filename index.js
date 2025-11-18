import { registerRootComponent } from 'expo';
import messaging from '@react-native-firebase/messaging';
import App from './App';

//  REQUIRED FOR BACKGROUND + KILLED APP MESSAGES
messaging().setBackgroundMessageHandler(async remoteMessage => {
  try {
    console.log('[FCM] Background/Killed message received', {
      messageId: remoteMessage?.messageId,
      from: remoteMessage?.from,
      data: remoteMessage?.data,
      notification: remoteMessage?.notification,
    });
  } catch (error) {
    console.log('[FCM] Error in background message handler', error);
  }
});

// Register main app component
registerRootComponent(App);
