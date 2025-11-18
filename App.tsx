import React, { useEffect } from 'react';
import * as Sentry from '@sentry/react-native';
import { Alert } from 'react-native';

import Constants from 'expo-constants';
import App from './src/app';

import messaging from '@react-native-firebase/messaging';

// TODO: Temporary fix for reanimated logger issue
import './reanimatedConfig';
// import './wdyr';

const isStorybookEnabled = Constants.expoConfig?.extra?.eas?.storybookEnabled;

// ---------------------------
// SENTRY INITIALIZATION
// ---------------------------
if (!__DEV__) {
  Sentry.init({
    dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
    tracesSampleRate: 1.0,
    attachScreenshot: true,
  });
}

if (__DEV__) {
  // eslint-disable-next-line
  require('./ReactotronConfig');
}

// ---------------------------
// FOREGROUND PUSH HANDLER
// ---------------------------
function useForegroundNotifications() {
  useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      try {
        console.log('[FCM] Foreground message received', {
          messageId: remoteMessage.messageId,
          from: remoteMessage.from,
          data: remoteMessage.data,
          notification: remoteMessage.notification,
        });

        const title = remoteMessage.notification?.title ?? 'New Notification';
        const body = remoteMessage.notification?.body ?? '';

        Alert.alert(title, body);
      } catch (error) {
        console.log('[FCM] Error handling foreground message', error);
      }
    });

    return unsubscribe;
  }, []);
}

// ---------------------------
// ROOT APP WRAPPER
// ---------------------------
function RootApp() {
  // enable FCM foreground handler
  useForegroundNotifications();

  return <App />;
}

// ---------------------------
// EXPORT LOGIC (STORYBOOK / SENTRY / DEV)
// ---------------------------
export default (() => {
  if (isStorybookEnabled === 'true') {
    // eslint-disable-next-line
    return require('./.storybook').default;
  }

  if (!__DEV__) {
    return Sentry.wrap(RootApp);
  }

  console.log('Loading Development App');
  return RootApp;
})();
