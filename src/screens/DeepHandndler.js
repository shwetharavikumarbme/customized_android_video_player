import React, { useEffect } from 'react';
import { Alert, Linking } from 'react-native';
import { navigationRef } from './RootNavigation';
import { CommonActions } from '@react-navigation/native';

const DeepLinkHandler = ({ userType }) => {


  useEffect(() => {
    const handleDeepLink = async (event) => {
      const url = event.url;
  

 
      if (!url) return;

      // Extract the last part (forum ID) from the URL
      const urlParts = url.split('/');
      const forum_id = urlParts[urlParts.length - 1];
  
      if (!forum_id) {
        return;
      }

      if (url.includes('latest/comment/')) {
       
        if (navigationRef.isReady()) {
          navigationRef.navigate('Feed', {
            screen: 'ShareCommentScreen',
            params: { forum_id },
          });
        }
      } 
      else if (url.includes('trending/comment/')) {

        if (navigationRef.isReady()) {
          navigationRef.navigate('Feed', {
            screen: 'ShareTrendingCommnet',
            params: { forum_id },
          });
        }
      } 
      else if (url.includes('company/')) {
       
        if (navigationRef.isReady()) {
          navigationRef.navigate('Home', {
            screen: 'ShareCompanyScreen',
            params: { userid: forum_id },
          });
        }
      } 
      else if (url.includes('Resource/')) {
     
        if (navigationRef.isReady()) {
          navigationRef.navigate('Home', {
            screen: 'ResourcesDetails',
            params: { resourceID: forum_id },
          });
        }
      } 
      else if (url.includes('Service/')) {
        if (navigationRef.isReady()) {
          const urlParts = url.split('/');
          const service_id = urlParts[urlParts.length - 1];
          const company_id = urlParts[urlParts.length - 2];

      
          navigationRef.navigate('Home', {
            screen: 'Shareservicedetails',
            params: { service_id, company_id },
          });
        }
      }
      
      else if (url.includes('jobs/post/')) { 
    
        if (navigationRef.isReady()) {
          navigationRef.dispatch(
            CommonActions.reset({
              index: 0, // Reset stack
              routes: [
                {
                  name: 'Jobs',
                  state: {
                    routes: [
                      {
                        name: 'ShareUserJobDetails',
                        params: { post_id: forum_id, userType }
                      }
                    ]
                  }
                }
              ]
            })
          );
        }
      }
      else if (url.includes('product/')) { 
        if (navigationRef.isReady()) {
          const urlParts = url.split('/');
          const product_id = urlParts[urlParts.length - 1];
          const company_id = urlParts[urlParts.length - 2];

      
          navigationRef.navigate('Products', {
            screen: 'ProductDetailsShare',
            params: { product_id, company_id },
          });
        }
      }
      

   
    };

    // Add event listener for deep links
    const deepLinkListener = Linking.addEventListener('url', handleDeepLink);

    // Check if the app was opened via a deep link
    Linking.getInitialURL().then((url) => {
      if (url) {
        handleDeepLink({ url });
      }
    });

    // Cleanup event listener when the component is unmounted
    return () => {
      deepLinkListener.remove();
    };
  }, []);

  return null;
};

export default DeepLinkHandler;
