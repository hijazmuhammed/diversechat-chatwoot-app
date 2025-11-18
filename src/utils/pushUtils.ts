import { Platform } from 'react-native';
// FIREBASE REMOVED: Imports only needed for Firebase push notifications
// import { NOTIFICATION_TYPES } from '@/constants';
// import { Notification } from '@/types/Notification';
import { NOTIFICATION_TYPES } from '@/constants';
import type { Notification } from '@/types/Notification';

let notifee: typeof import('@notifee/react-native').default | undefined;

if (Platform.OS === 'ios') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  notifee = require('@notifee/react-native')
    .default as typeof import('@notifee/react-native').default;
}

export const clearAllDeliveredNotifications = async () => {
  if (Platform.OS === 'ios' && notifee) {
    console.log('[Notifee] Clearing all delivered notifications on iOS');
    await notifee.cancelAllNotifications();
  } else {
    console.log('[Notifee] Skipping clearAllDeliveredNotifications', {
      platform: Platform.OS,
      hasNotifee: !!notifee,
    });
  }
};

export const updateBadgeCount = async ({ count = 0 }) => {
  if (Platform.OS === 'ios' && count >= 0 && notifee) {
    console.log('[Notifee] Updating iOS badge count', { count });
    await notifee.setBadgeCount(count);
  } else {
    console.log('[Notifee] Skipping updateBadgeCount', {
      platform: Platform.OS,
      hasNotifee: !!notifee,
      count,
    });
  }
};

// FIREBASE REMOVED: Function used for Firebase push notifications
// export const findConversationLinkFromPush = ({
//   notification,
//   installationUrl,
// }: {
//   notification: Notification;
//   installationUrl: string;
// }) => {
//   const { notificationType } = notification;
//
//   if (NOTIFICATION_TYPES.includes(notificationType)) {
//     const { primaryActor, primaryActorId, primaryActorType } = notification;
//     let conversationId = null;
//     if (primaryActorType === 'Conversation') {
//       conversationId = primaryActor.id;
//     } else if (primaryActorType === 'Message') {
//       conversationId = primaryActor.conversationId;
//     }
//     if (conversationId) {
//       const conversationLink = `${installationUrl}/app/accounts/1/conversations/${conversationId}/${primaryActorId}/${primaryActorType}`;
//       return conversationLink;
//     }
//   }
//   return;
// };

// FIREBASE REMOVED: FCM message interface and function
// interface FCMMessage {
//   data?: {
//     payload?: string;
//     notification?: string;
//   };
// }
//
// export const findNotificationFromFCM = ({ message }: { message: FCMMessage }) => {
//   let notification = null;
//   // FCM HTTP v1
//   if (message?.data?.payload) {
//     const parsedPayload = JSON.parse(message.data.payload);
//     notification = parsedPayload.data.notification;
//   }
//   // FCM legacy. It will be deprecated soon
//   else {
//     notification = JSON.parse(message.data.notification);
//   }
//   return notification;
// };

interface FCMMessage {
  data?: {
    payload?: string;
    notification?: string;
  };
}

export const findConversationLinkFromPush = ({
  notification,
  installationUrl,
}: {
  notification: Notification;
  installationUrl: string;
}) => {
  const { notificationType } = notification;

  if (NOTIFICATION_TYPES.includes(notificationType)) {
    const { primaryActor, primaryActorId, primaryActorType } = notification;
    let conversationId: number | null = null;
    if (primaryActorType === 'Conversation') {
      conversationId = primaryActor.id;
    } else if (primaryActorType === 'Message') {
      conversationId = primaryActor.conversationId;
    }
    if (conversationId) {
      const conversationLink = `${installationUrl}/app/accounts/1/conversations/${conversationId}/${primaryActorId}/${primaryActorType}`;
      return conversationLink;
    }
  }
  return;
};

export const findNotificationFromFCM = ({ message }: { message: FCMMessage }) => {
  let notification = null;
  if (message?.data?.payload) {
    const parsedPayload = JSON.parse(message.data.payload);
    notification = parsedPayload.data.notification;
  } else if (message?.data?.notification) {
    notification = JSON.parse(message.data.notification);
  }
  return notification;
};
