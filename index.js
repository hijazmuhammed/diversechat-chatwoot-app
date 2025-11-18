import { registerRootComponent } from 'expo';
import messaging from '@react-native-firebase/messaging';
import App from './App';

// 🔥 REQUIRED FOR BACKGROUND + KILLED APP MESSAGES
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('📩 Background Message:', remoteMessage);
});

// Register main app component
registerRootComponent(App);
