import React, { useEffect, useState } from 'react';
import { 
  getMessaging, 
  onMessage, 
  getToken, 
  onNotificationOpenedApp, 
  getInitialNotification 
} from '@react-native-firebase/messaging';
import { navigationRef, navigate } from './RootNavigation';
import CustomNotification from './ToastMessage';
import api from '../apiClient';

const NotificationHandler = () => {
  const [notificationData, setNotificationData] = useState(null);

  // Function to get the media URL
  const getMediaUrl = async (fileKey) => {
    try {
      console.log("📂 Fetching media URL for key:", fileKey);
      const res = await api.post('/getObjectSignedUrl', {
        command: 'getObjectSignedUrl',
        key: fileKey
      });
      console.log("✅ Media URL fetched:", res.data);
      return res.data;
    } catch (error) {
      console.error("❌ Error fetching media URL:", error);
      return null;
    }
  };

  useEffect(() => {
    console.log("⚡ NotificationHandler mounted");
    const messagingInstance = getMessaging();

    const handleNavigation = (screen, params) => {
      console.log(`🧭 Trying to navigate → ${screen} with params:`, params);
      const checkNavigationReady = setInterval(() => {
        if (navigationRef.isReady()) {
          console.log("✅ Navigation ready → Navigating now!");
          clearInterval(checkNavigationReady);
          navigate(screen, params);
        } else {
          console.log("⏳ Navigation not ready yet...");
        }
      }, 500);
    };

    // Foreground messages
    const unsubscribeOnMessage = onMessage(messagingInstance, async (remoteMessage) => {
      console.log("📩 Foreground notification received:", remoteMessage);
      try {
        const data = JSON.parse(remoteMessage.data.notificationData);
        console.log("🔍 Parsed notification data:", data);
        const notificationType = data.notificationType;
        console.log("📌 Notification type:", notificationType);

        const handleSetNotification = async ({ text1, text2, imageKey, onPress }) => {
          console.log("📝 Setting custom notification:", { text1, text2, imageKey });
          const mediaUrl = imageKey ? await getMediaUrl(imageKey) : null;
          setNotificationData({
            type: 'success',
            text1,
            text2,
            authorImage: mediaUrl,
            onPress: () => {
              console.log("👆 Notification pressed!");
              onPress();
              setNotificationData(null);
            }
          });
          setTimeout(() => {
            console.log("⏰ Clearing notification");
            setNotificationData(null);
          }, 3000);
        };

        switch (notificationType) {
          case "job_application":
            console.log("🎯 Handling job_application");
            await handleSetNotification({
              text1: `${data.job_title}`,
              text2: `${data.seeker_name} applied for ${data.job_title}`,
              imageKey: data.seeker_fileKey,
              onPress: () => handleNavigation('CompanyGetAppliedJobs', { userId: data.seeker_id })
            });
            break;

          case "comment":
            console.log("💬 Handling comment");
            await handleSetNotification({
              text1: `${data.commentor_name} commented`,
              text2: data.comment_text,
              imageKey: data.author_fileKey,
              onPress: () => handleNavigation('UserForumDetails', { forum_id: data.forum_id, highlightCommentId: data.comment_id })
            });
            break;

          case "job_suggestion":
            console.log("💼 Handling job_suggestion");
            await handleSetNotification({
              text1: data.job_title,
              text2: data.message,
              imageKey: data.fileKey,
              onPress: () => handleNavigation('UserJobDetail', { post_id: data.job_post_id })
            });
            break;

          case "reaction":
            console.log("👍 Handling reaction");
            await handleSetNotification({
              text1: `${data.reactor_name} reacted`,
              text2: data.message,
              imageKey: data.author_fileKey,
              onPress: () => handleNavigation('UserForumDetails', { forum_id: data.forum_id, reactor_id: data.reactor_id })
            });
            break;

          case "service_enquiry":
            console.log("🛠 Handling service_enquiry");
            await handleSetNotification({
              text1: `${data.enquired_user_name} enquired`,
              text2: data.enquiry_description,
              imageKey: data.enquired_user_fileKey,
              onPress: () => handleNavigation('ServiceEnquirydetails', { enquiry_id: data.enquiry_id, user_id: data.user_id })
            });
            break;

          case "forum_post":
            console.log("📝 Handling forum_post");
            await handleSetNotification({
              text1: `${data.author_name} shared a post`,
              text2: data.body,
              imageKey: data.author_fileKey,
              onPress: () => handleNavigation('UserForumDetails', { forum_id: data.forum_id })
            });
            break;

          case "contact_alert":
            console.log("📞 Handling contact_alert");
            await handleSetNotification({
              text1: `${data.enquirer_name} viewed your profile`,
              text2: data.body,
              imageKey: data.enquirer_fileKey,
              onPress: () => {
                if (data.enquirer_user_type === "company") {
                  handleNavigation('CompanyDetailsPage', { userId: data.enquirer_id });
                } else if (data.enquirer_user_type === "users") {
                  handleNavigation('UserDetailsPage', { userId: data.enquirer_id });
                }
              }
            });
            break;

          default:
            console.log("⚠️ Unknown notification type:", notificationType);
            break;
        }
      } catch (error) {
        console.error("❌ Error handling foreground notification:", error);
      }
    });

    // Notification opened from background
    const unsubscribeOnNotificationOpened = onNotificationOpenedApp(messagingInstance, (remoteMessage) => {
      console.log("📩 Notification opened from background:", remoteMessage);
      if (remoteMessage) {
        try {
          const data = JSON.parse(remoteMessage.data.notificationData);
          console.log("🔍 Parsed background notification:", data);
          navigateFromNotificationType(data, handleNavigation);
        } catch (error) {
          console.error("❌ Error handling background notification:", error);
        }
      }
    });

    // Get FCM token
    const getFCMTokenAsync = async () => {
      try {
        const token = await getToken(messagingInstance);
        console.log("🔑 FCM Token:", token);
      } catch (error) {
        console.error("❌ Error getting FCM token:", error);
      }
    };
    getFCMTokenAsync();

    // App opened from quit state
    getInitialNotification(messagingInstance).then((remoteMessage) => {
      console.log("📩 Notification opened from quit state:", remoteMessage);
      if (remoteMessage) {
        try {
          const data = JSON.parse(remoteMessage.data.notificationData);
          console.log("🔍 Parsed quit-state notification:", data);
          navigateFromNotificationType(data, handleNavigation);
        } catch (error) {
          console.error("❌ Error handling initial notification:", error);
        }
      }
    });

    return () => {
      console.log("🧹 Cleaning up notification listeners");
      unsubscribeOnMessage();
      unsubscribeOnNotificationOpened();
    };
  }, []);

  return notificationData ? (
    <CustomNotification
      type={notificationData.type}
      text1={notificationData.text1}
      text2={notificationData.text2}
      authorImage={notificationData.authorImage}
      onPress={notificationData.onPress}
    />
  ) : null;
};

// Helper to navigate based on notification type
const navigateFromNotificationType = (data, handleNavigation) => {
  const type = data.notificationType;
  console.log("🧭 Navigate from notification type:", type);
  switch (type) {
    case "job_application":
      handleNavigation('CompanyGetAppliedJobs', { userId: data.seeker_id });
      break;
    case "comment":
      handleNavigation('UserForumDetails', { forum_id: data.forum_id, highlightCommentId: data.comment_id });
      break;
    case "job_suggestion":
      handleNavigation('UserJobDetail', { post_id: data.job_post_id });
      break;
    case "reaction":
      handleNavigation('UserForumDetails', { forum_id: data.forum_id, reactor_id: data.reactor_id });
      break;
    case "service_enquiry":
      handleNavigation('ServiceEnquirydetails', { enquiry_id: data.enquiry_id, user_id: data.user_id });
      break;
    case "forum_post":
      handleNavigation('UserForumDetails', { forum_id: data.forum_id });
      break;
    case "contact_alert":
      if (data.enquirer_user_type === "company") {
        handleNavigation('CompanyDetailsPage', { userId: data.enquirer_id });
      } else if (data.enquirer_user_type === "users") {
        handleNavigation('UserDetailsPage', { userId: data.enquirer_id });
      }
      break;
    default:
      console.log("⚠️ Unknown navigation type:", type);
      break;
  }
};

export default NotificationHandler;
