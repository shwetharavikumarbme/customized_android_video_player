// useFetchData.js
import { useEffect, useState, useRef, useContext } from 'react';
import { Image, ToastAndroid, Alert, Platform } from 'react-native';
import api from '../apiClient';
import NetInfo from '@react-native-community/netinfo';

import AsyncStorage from '@react-native-async-storage/async-storage';
import RNRestart from 'react-native-restart';
import { EventRegister } from 'react-native-event-listeners';

// Default images
import defaultImage from '../images/homepage/image.jpg';
import building from '../images/homepage/buliding.jpg';
import { getSignedUrl } from '../components/Utils';
import { NetworkContext } from '../components/NetworkContext';



const Company = Image.resolveAssetSource(building).uri;
const defaultLogo = Image.resolveAssetSource(defaultImage).uri;

const useFetchData = ({ shouldFetch = false, userId, theme, toggleTheme }) => {
  // Data states
  const [jobs, setJobs] = useState([]);
  const [latestPosts, setLatestPosts] = useState([]);
  const [trendingPosts, setTrendingPosts] = useState([]);
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);

  // Loading states
  const [isFetchingJobs, setIsFetchingJobs] = useState(false);
  const [isFetchingLatestPosts, setIsFetchingLatestPosts] = useState(false);
  const [isFetchingTrendingPosts, setIsFetchingTrendingPosts] = useState(false);
  const [isFetchingProducts, setIsFetchingProducts] = useState(false);
  const [isFetchingServices, setIsFetchingServices] = useState(false);
  const [isProfileImageLoading, setIsProfileImageLoading] = useState(true);
  const [latestAuthorImageUrls, setLatestAuthorImageUrls] = useState({});
  const [trendingAuthorImageUrls, setTrendingAuthorImageUrls] = useState({});

  // Image URL states
  const [jobImageUrls, setJobImageUrls] = useState({});
  const [latestImageUrls, setLatestImageUrls] = useState({});
  const [trendingImageUrls, setTrendingImageUrls] = useState({});
  const [productImageUrls, setProductImageUrls] = useState({});
  const [servicesImageUrls, setServicesImageUrls] = useState({});

  // Connection and session states
  const { isConnected } = useContext(NetworkContext);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [accountIssue, setAccountIssue] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const intervalRef = useRef(null);


  // // Session management functions
const checkUserSession = async () => {
  try {
    const sessionData = await AsyncStorage.getItem('userSession');
    if (!sessionData) {
      // ⛔ Stop checking further
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const { sessionId } = JSON.parse(sessionData);
    if (!sessionId) return;

    const response = await api.post('/checkUserSession', {
      command: 'checkUserSession',
      session_id: sessionId,
    });

    if (response.data?.statusCode === 200 && !response.data.data?.isActive) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      setSessionExpired(true);

      setTimeout(() => {
        handleSessionExpiredOk();
      }, 3000);
    }
  } catch (error) {
    
  }
};


  const handleSessionExpiredOk = async () => {
    setSessionExpired(false);
    await AsyncStorage.clear();
    setTimeout(() => {
      RNRestart.restart();
    }, 100);
  };

  useEffect(() => {
    intervalRef.current = setInterval(checkUserSession, 2000);
    return () => clearInterval(intervalRef.current);
  }, []);





  
  // Account issue handling
  const fetchProfileDelete = async (userId) => {
    if (!userId) return;

    try {
      const response = await api.post('/getUserDetails', {
        command: 'getUserDetails',
        user_id: userId,
      });

      if (response.data.errorType === 'Error') {
        clearInterval(intervalRef.current);
        const message = 'Please sign up again';
        setErrorMessage(message);
        setAccountIssue(true);
      }
    } catch (error) {
      // console.error('Error checking account status:', error);
    }
  };

  const handleOk = async () => {
    if (!accountIssue) return;
    setAccountIssue(false);
    await AsyncStorage.clear();
    setTimeout(() => {
      RNRestart.restart();
    }, 100);
  };





 

  // Fetch jobs data
const fetchJobs = async () => {
  if (!isConnected) return;
  setIsFetchingJobs(true);

  try {
    const response = await api.post('/getAllJobPosts', {
      command: "getAllJobPosts",
      limit: 10,
    });

    if (response.data.status === "success") {
      const jobsData = response.data.response || [];
      const urlPromises = jobsData.map(job => 
        getSignedUrl(job.post_id, job.fileKey)
      );

      const signedUrlsArray = await Promise.all(urlPromises);
      const signedUrlMap = Object.assign({}, ...signedUrlsArray);

      setJobs(jobsData);
      setJobImageUrls(prev => ({
        ...prev,
        ...signedUrlMap  // Just store the actual URLs without default fallback
      }));
    }
  } catch (error) {
    // console.error('Error fetching jobs:', error);
  } finally {
    setIsFetchingJobs(false);
  }
};


  // Modified fetchLatestPosts to handle author images
const fetchLatestPosts = async () => {
  if (!isConnected) return;
  setIsFetchingLatestPosts(true);

  try {
    const response = await api.post('/getLatestPosts', {
      command: "getLatestPosts",   //getAllAdminForumPosts//getLatestPosts
 
    });

    if (response.data.status === "success") {
      const latestData = response.data.response || [];
      
      // Get URLs for post images
      const postUrlPromises = latestData.map(post => 
        getSignedUrl(post.forum_id, post.fileKey)
      );
      
      // Get URLs for thumbnails
      const thumbnailUrlPromises = latestData.map(post => 
        post.thumbnail_fileKey 
          ? getSignedUrl(`thumb_${post.forum_id}`, post.thumbnail_fileKey)
          : Promise.resolve({ [`thumb_${post.forum_id}`]: null })
      );
      
      // Get URLs for author images
      const authorUrlPromises = latestData.map(post => 
        post.author_fileKey 
          ? getSignedUrl(`author_${post.forum_id}`, post.author_fileKey)
          : Promise.resolve({ [`author_${post.forum_id}`]: null })
      );

      const [postUrlsArray, thumbnailUrlsArray, authorUrlsArray] = await Promise.all([
        Promise.all(postUrlPromises),
        Promise.all(thumbnailUrlPromises),
        Promise.all(authorUrlPromises)
      ]);

      const postUrlMap = Object.assign({}, ...postUrlsArray);
      const thumbnailUrlMap = Object.assign({}, ...thumbnailUrlsArray);
      const authorUrlMap = Object.assign({}, ...authorUrlsArray);

      setLatestPosts(latestData);
      setLatestImageUrls(prev => ({
        ...prev,
        ...postUrlMap,
        ...thumbnailUrlMap
      }));
      setLatestAuthorImageUrls(prev => ({
        ...prev,
        ...authorUrlMap
      }));
    }
  } catch (error) {
    console.error('Error fetching latest posts:', error);
  } finally {
    setIsFetchingLatestPosts(false);
  }
};

  // Modified fetchTrendingPosts to handle author images
const fetchTrendingPosts = async () => {
  if (!isConnected) return;
  setIsFetchingTrendingPosts(true);

  try {
    const response = await api.post('/getAllTrendingPosts', {
      command: "getAllTrendingPosts",
      limit: 10
    });

    if (response.data.status === "success") {
      const trendingData = response.data.response || [];
      
      // Get URLs for post images
      const postUrlPromises = trendingData.map(post => 
        getSignedUrl(post.forum_id, post.fileKey)
      );
      
      // Get URLs for thumbnails
      const thumbnailUrlPromises = trendingData.map(post => 
        post.thumbnail_fileKey 
          ? getSignedUrl(`thumb_${post.forum_id}`, post.thumbnail_fileKey)
          : Promise.resolve({ [`thumb_${post.forum_id}`]: null })
      );
      
      // Get URLs for author images
      const authorUrlPromises = trendingData.map(post => 
        post.author_fileKey 
          ? getSignedUrl(`author_${post.forum_id}`, post.author_fileKey)
          : Promise.resolve({ [`author_${post.forum_id}`]: null })
      );

      const [postUrlsArray, thumbnailUrlsArray, authorUrlsArray] = await Promise.all([
        Promise.all(postUrlPromises),
        Promise.all(thumbnailUrlPromises),
        Promise.all(authorUrlPromises)
      ]);

      const postUrlMap = Object.assign({}, ...postUrlsArray);
      const thumbnailUrlMap = Object.assign({}, ...thumbnailUrlsArray);
      const authorUrlMap = Object.assign({}, ...authorUrlsArray);

      setTrendingPosts(trendingData);
      setTrendingImageUrls(prev => ({
        ...prev,
        ...postUrlMap,
        ...thumbnailUrlMap
      }));
      setTrendingAuthorImageUrls(prev => ({
        ...prev,
        ...authorUrlMap
      }));
    }
  } catch (error) {
    console.error('Error fetching trending posts:', error);
  } finally {
    setIsFetchingTrendingPosts(false);
  }
};
  // Fetch products
  const fetchProducts = async () => {
    if (!isConnected) return;
    setIsFetchingProducts(true);

    try {
      const response = await api.post('/getAllProducts', {
        command: "getAllProducts",
        limit: 10
      });

      if (response.data.status === "success") {
        const productsData = response.data.response || [];
        const urlPromises = productsData.map(product => 
          getSignedUrl(product.product_id, product.images[0])
        );

        const signedUrlsArray = await Promise.all(urlPromises);
        const signedUrlMap = Object.assign({}, ...signedUrlsArray);

        setProducts(productsData);
        setProductImageUrls(prev => ({
          ...prev,
          ...Object.fromEntries(
            Object.entries(signedUrlMap).map(([id, url]) => [id, url || Company])
          )
        }));
      }
    } catch (error) {
    
    } finally {
      setIsFetchingProducts(false);
    }
  };

  // Fetch services
  const fetchServices = async () => {
    if (!isConnected) return;
    setIsFetchingServices(true);

    try {
      const response = await api.post('/getAllServices', {
        command: "getAllServices",
        limit: 10
      });

      if (response.data.status === "success") {
        const servicesData = response.data.response || [];
        const urlPromises = servicesData.map(service => 
          getSignedUrl(service.service_id, service.images[0])
        );

        const signedUrlsArray = await Promise.all(urlPromises);
        const signedUrlMap = Object.assign({}, ...signedUrlsArray);

        setServices(servicesData);
        setServicesImageUrls(prev => ({
          ...prev,
          ...Object.fromEntries(
            Object.entries(signedUrlMap).map(([id, url]) => [id, url || Company])
          )
        }));
      }
    } catch (error) {
      // console.error('Error fetching services:', error);
    } finally {
      setIsFetchingServices(false);
    }
  };

  // Refresh all data
  const refreshData = async () => {
    await Promise.all([
      fetchJobs(),
      fetchTrendingPosts(),
      fetchLatestPosts(),
      fetchProducts(),
      fetchServices(),
    ]);
  };

  // Initial data fetch
  useEffect(() => {
    if (shouldFetch) {
      refreshData();
    }
  }, [shouldFetch]);


  useEffect(() => {
    if (userId) {
      intervalRef.current = setInterval(() => {
        fetchProfileDelete(userId);
      }, 3000);

      return () => clearInterval(intervalRef.current);
    }
  }, [userId]);

  return {
    // Data
    jobs,
    latestPosts,
    trendingPosts,
    products,
    services,

  

    
    // Loading states
    isFetchingJobs,
    isFetchingLatestPosts,
    isFetchingTrendingPosts,
    isFetchingProducts,
    isFetchingServices,
    isProfileImageLoading,
    
    // Image URLs
    jobImageUrls,
    latestImageUrls,
    trendingImageUrls,
    productImageUrls,
    servicesImageUrls,
    latestAuthorImageUrls,  // Add this
    trendingAuthorImageUrls, // Add this
    // Session states
    sessionExpired,
    accountIssue,
    errorMessage,
    isConnected,
    
    // Functions
    refreshData,
    handleSessionExpiredOk,
    handleOk,
    
  };
};

export default useFetchData;