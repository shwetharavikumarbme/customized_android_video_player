

import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { View, Image, StyleSheet, Text, TouchableOpacity, Modal, ScrollView, SafeAreaView, ActivityIndicator, FlatList, Dimensions, Pressable, Linking } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import default_image1 from '../../images/homepage/image.jpg'
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import defaultImage from '../../images/homepage/buliding.jpg';

import FastImage from 'react-native-fast-image';
import femaleImage from '../../images/homepage/female.jpg';
import Ionicons from  'react-native-vector-icons/Ionicons'
import api from '../../apiClient';
import { useTheme } from '../ThemeContext';
import ImagePreviewModal from '../../components/ImagePreviewModal';
import CustomProductService from '../../components/CustomProductService';
import PdfPreviewCard from '../../components/PdfPreviewCard';
import fetchSignedUrls from '../../components/fetchSignedUrls';
import ForumBodySingleLinePreview from '../Forum/ForumBodySingleLinePreview';
import { getColorForInitial, getInitials } from '../../assets/DefaultNames';
import { UserContext } from '../../UserContext';
import { getTimeDisplay } from '../../components/Utils';

const CompanyDetailsPage = () => {
  const navigation = useNavigation();
  const [profile, setProfile] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const route = useRoute()
  const [isModalVisibleImage, setModalVisibleImage] = useState(false);
  const { userId } = route.params;
  const{userType}=useContext(UserContext)

  const [companyPdf, setCompanyPdf] = useState('');

  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const defautImagecompany = Image.resolveAssetSource(defaultImage).uri;
const defautImage = Image.resolveAssetSource(default_image1).uri;
const [loading,setLoading]=useState(false)
 const [forums, setProducts] = useState([]);
 const [products, setProducts1] = useState([]);
 const [services, setServices] = useState([]);

 const [resources, setResorces] = useState([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [lastEvaluatedKeyjobs, setLastEvaluatedKeyjobs] = useState(null);
  const [lastEvaluatedKeyResources, setLastEvaluatedKeyResources] = useState(null);
  const [imageUrls, setImageUrls] = useState({});

  const [imageUrlsresources, setImageUrlsResources] = useState({});
  const [imageUrlsjobs, setImageUrlsJobs] = useState({});


  const fetchProducts = async (refresh = false, lastKey = null) => {
    if (loading || loadingMore) return;
  
    lastKey ? setLoadingMore(true) : setLoading(true);
  
    try {
      const requestData = {
        command: "getUsersAllForumPosts",
        user_id: userId,
        limit: 3,
      };
  
      if (lastKey) { 
        requestData.lastEvaluatedKey = lastKey;
      }
  
      const res = await api.post('/getUsersAllForumPosts', requestData);
  
      let newProducts = res.data.response || [];
      newProducts.sort((a, b) => b.posted_on - a.posted_on);
  
      // Fetch signed image URLs using the utility function
      const urlsObject = await fetchSignedUrls(newProducts, 'forum_id');
  
      setProducts((prev) => (refresh ? newProducts : [...prev, ...newProducts]));
      setImageUrls((prev) => {
        const updatedUrls = { ...prev, ...urlsObject };
        newProducts.forEach((post) => {
          if (!post.fileKey || post.fileKey.trim() === "") {
            delete updatedUrls[post.forum_id]; // Remove from state
          }
        });
        return updatedUrls;
      });
  
      if (res.data.lastEvaluatedKey) {
        setLastEvaluatedKey(res.data.lastEvaluatedKey);
      } else {
        setLastEvaluatedKey(null);
      }
    } catch (error) {
      // console.error("Error fetching posts", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };



 
  const fetchResources = async (refresh = false, lastKey = null) => {
    if (loading || loadingMore) return;
  
    lastKey ? setLoadingMore(true) : setLoading(true);
  
    try {
      const requestData = {
        command: "getUsersAllResourcePosts",
        user_id: userId,
        limit: 10,
      };
  
      if (lastKey) {
        requestData.lastEvaluatedKey = lastKey;
      }
  
      const res = await api.post('/getUsersAllResourcePosts', requestData);
      let newProducts = res.data.response || [];
      newProducts.sort((a, b) => b.posted_on - a.posted_on);
  
      // Fetch signed image URLs using the utility function
      const urlsObject = await fetchSignedUrls(newProducts, 'resource_id');
  
      setResorces((prev) => (refresh ? newProducts : [...prev, ...newProducts]));
      setImageUrlsResources((prev) => ({ ...prev, ...urlsObject }));
  
      if (res.data.lastEvaluatedKey) {
        setLastEvaluatedKeyResources(res.data.lastEvaluatedKey);
      } else {
        setLastEvaluatedKeyResources(null);
      }
    } catch (error) {
      // Handle error if needed
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };



const [pageLoading, setPageLoading] = useState(true);


useEffect(() => {
  const loadAll = async () => {
    setPageLoading(true);
    await Promise.all([
      fetchProducts(true),
      fetchResources(true),
      fetchCompanyJobPosts(true),
      fetchProfile(),
      Allproduct(),
      Allservices()

    ]);
    setPageLoading(false);
  };

  if (userId) loadAll();
}, [userId]);

  const [jobs, setjobs] = useState([]);
const fetchCompanyJobPosts = async (lastEvaluatedKeyjobs = null) => {
  if (!userId || loading || loadingMore) return;

  lastEvaluatedKeyjobs ? setLoadingMore(true) : setLoading(true);

  try {
    const requestData = {
      command: "getCompanyAllJobPosts",
      company_id: userId,
      limit: 10,
    };

    if (lastEvaluatedKey) {
      requestData.lastEvaluatedKeyjobs = lastEvaluatedKeyjobs;
    }

    const response = await api.post('/getCompanyAllJobPosts', requestData);
    const jobs = response.data.response || [];

    const sortedJobs = jobs.sort(
      (a, b) => b.job_post_created_on - a.job_post_created_on
    );

    setjobs((prevPosts) => [...prevPosts, ...sortedJobs]);


    const urlsObject = await fetchSignedUrls(sortedJobs, 'post_id');
    setImageUrlsJobs((prevUrls) => ({ ...prevUrls, ...urlsObject }));

    if (response.data.lastEvaluatedKey) {
      setLastEvaluatedKeyjobs(response.data.lastEvaluatedKey);
      setHasMoreJobs(true);
    } else {
      setHasMoreJobs(false);
    }

  } catch (error) {
    console.error('Failed to fetch job posts:', error);
  } finally {
    setLoading(false);
    setLoadingMore(false);

  }
};

  
    const [hasMoreJobs, setHasMoreJobs] = useState(true);

 

  const forumDetails = (forum_id) => {
    navigation.navigate("UserForumDetails", { forum_id });
  };
  
 


    const renderFooter = () => {
      if (!loadingMore) return null;
      return <ActivityIndicator size="small" color={isDark?"white":"#075cab"}  style={{ marginVertical: 10 }} />;
    };
  
    

    const ProductDropdown = ({ productList, serviceList }) => {
      const [showProductModal, setShowProductModal] = useState(false);
      const [showServiceModal, setShowServiceModal] = useState(false);
    
      const handleProductSelect = (item) => {
        // Close the product modal
        setShowProductModal(false);
      
        // Navigate to ProductDetailsScreen with product_id and companyId
        navigation.navigate('ProductDetailsScreen', {
          product_id: item.product_id,
          companyId: userId,
        });
      };

      const handleServiceSelect=(item)=>{
        setShowServiceModal(false);
        navigation.navigate('ServicesDetailsScreen', {
          service_id: item.service_id,
          company_id: userId,
        });
      }
   
    


      return (
        <View style={styles.containerProduct}>
          {/* Button to show Product Modal */}
          <View style={styles.buttonRow}>
  <TouchableOpacity style={styles.button} onPress={() => setShowProductModal(true)}  >
    <Text style={styles.buttonText}>Products</Text>
  </TouchableOpacity>

  <TouchableOpacity style={styles.button} onPress={() => setShowServiceModal(true)}  >
    <Text style={styles.buttonText}>Services</Text>
  </TouchableOpacity>

</View>


       
<CustomProductService
  visible={showServiceModal}
  onClose={() => setShowServiceModal(false)}
  data={services}
  onSelect={handleServiceSelect}
  emptyMessage="No services available"
  isDark={isDark}
  styles={styles}
/>

<CustomProductService
  visible={showProductModal}
  onClose={() => setShowProductModal(false)}
  data={products}
  onSelect={handleProductSelect}
  emptyMessage="No products available"

/>
  

    
        </View>
      );
    };
    
    
    const Allproduct = async () => {
      setLoading(true)
      try {
        const response = await api.post(
          '/getProductsByCompanyId',
          { command: 'getProductsByCompanyId', company_id: userId },
    
        );

        if (response.data.status === 'success') {
          const productList = response.data.response.map(item => ({
            title: item.title,
            product_id: item.product_id, // Ensure this field is available
          }));
          setProducts1(productList);
        }
      } catch (error) {
        ToastAndroid.show("Network error.", ToastAndroid.SHORT);
      }finally{
        setLoading(false)

      }
    };
  
    const Allservices= async () => {
      setLoading(true)
      try {
        const response = await api.post(
          '/getServicesByCompanyId',
          { command: 'getServicesByCompanyId', company_id: userId },
    
        );

        if (response.data.status === 'success') {
          const productList = response.data.response.map(item => ({
            title: item.title,
            service_id: item.service_id, // Ensure this field is available
          }));
          setServices(productList);
        }
      } catch (error) {
        ToastAndroid.show("Network error.", ToastAndroid.SHORT);
      }finally{
        setLoading(false)

      }
    };
  
  
 

  
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const response = await api.post('/getCompanyDetails', {
          command: 'getCompanyDetails',
          company_id: userId
        });
    
        if (response.data.status === 'success') {
          const profileData = response.data.status_message;
          setProfile(profileData);
          const servicesList = profileData.services || [];
          setServices(servicesList);
    
          // Handle profile image
          if (profileData.fileKey && profileData.fileKey !== 'null') {
            const urls = await fetchSignedUrls(
              [{ company_id: profileData.company_id, fileKey: profileData.fileKey }],
              'company_id'
            );
            setImageUrl(urls[profileData.company_id]);
          } else {
            setImageUrl(null);
          }
    
          // Handle PDF brochure using the same utility
          if (profileData.brochureKey && profileData.brochureKey !== 'null') {
            const pdfUrls = await fetchSignedUrls(
              [{ company_id: profileData.company_id, fileKey: profileData.brochureKey }],
              'company_id'
            );
            setCompanyPdf(pdfUrls[profileData.company_id]);
          } else {
            setCompanyPdf(null);
          }
        }
      } catch (error) {
        setImageUrl(null);
        setCompanyPdf(null);
      } finally {
        setLoading(false);
      }
    };




  const toggleModal = useCallback(() => setModalVisibleImage(!isModalVisibleImage), [isModalVisibleImage]);


  const ProfileHeader = ({ profile, imageUrl, toggleModal, isModalVisibleImage, handleCancel }) => (
    <View style={styles.profileBox}>
     
  
      <View style={styles.imageContainerprofile}>
        <TouchableOpacity onPress={() => imageUrl && setModalVisibleImage(true)}>
        {imageUrl ? (
              <Image
                source={{ uri: imageUrl }}
                style={styles.imagerprofile}
                resizeMode='contain'
                onError={() => setImageUrl(null)} // If loading fails, set imageUrl to null
              />
            ) : (
            <View style={[
  styles.imagerprofile, 
  styles.initialsContainer, 
  { backgroundColor: getColorForInitial(getInitials(profile?.company_name)) }
]}>
  <Text style={styles.initialsText}>
    {getInitials(profile?.company_name)}
  </Text>
</View>
            )}
        </TouchableOpacity>
      </View>
  
  
    
      <View style={styles.textContainer}>
  

        <View style={styles.title}>
                        <View style={styles.lableIconContainer}>
                          <Text style={styles.label}>Company </Text>
                          </View>
          
                          <Text style={styles.colon}>:</Text>
                          <Text style={styles.value}>{profile?.company_name|| ""}</Text>
                        </View>

  
   


                        <View style={styles.title}>
                        <View style={styles.lableIconContainer}>
                          <Text style={styles.label}>Category </Text>
                          </View>
          
                          <Text style={styles.colon}>:</Text>
                          <Text style={styles.value}>{profile?.category || ""}</Text>
                        </View>

                        <View style={styles.title}>
                        <View style={styles.lableIconContainer}>
                          <Text style={styles.label}>State </Text>
                          </View>
          
                          <Text style={styles.colon}>:</Text>
                          <Text style={styles.value}>{profile?.company_located_state || ""}</Text>
                        </View>

                        <View style={styles.title}>
                        <View style={styles.lableIconContainer}>
                          <Text style={styles.label}>City </Text>
                          </View>
          
                          <Text style={styles.colon}>:</Text>
                          <Text style={styles.value}>{profile?.company_located_city || ""}</Text>
                        </View>

                        {!!profile?.Website?.trim() && (
                        <View style={styles.title}>
                        <View style={styles.lableIconContainer}>
                          <Text style={styles.label}>Website </Text>
                          </View>
          
                          <Text style={styles.colon}>:</Text>
                            <TouchableOpacity
                            style={{ flex: 1 }} 
                            onPress={() => {
                              let url = profile.Website.trim();
                              if (!url.startsWith('http://') && !url.startsWith('https://')) {
                                url = 'https://' + url; // ensure proper scheme
                              }
                              Linking.openURL(url);
                            }}
                          >
                            <Text style={[styles.value, { color: '#075cab', textDecorationLine: 'underline' }]}>
                              {profile.Website.trim()}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      )}


                         

                                       {!!profile?.company_description?.trim() && (
                     <View style={[styles.title]}>
                    
                       <View style={styles.lableIconContainer}>
                          <Text style={styles.label}>Description</Text>
                          </View>
                       <Text style={styles.colon}>:</Text>
                       <Text style={[styles.value]}>{profile.company_description.trim()}</Text>
                     </View>
                   )}

                        {profile?.company_address ? (
                        <View style={styles.title}>
                        <View style={styles.lableIconContainer}>
                          <Text style={styles.label}>Address </Text>
                          </View>
          
                          <Text style={styles.colon}>:</Text>
                          <Text style={styles.value}>{profile?.company_address || ""}</Text>
                        </View>
                      ) : null}

      </View>
     

   
      <ImagePreviewModal
        isVisible={isModalVisibleImage}
        onClose={() => setModalVisibleImage(false)}
        imageUrl={imageUrl}
       
        isDark={false}
      />
      
    </View>
  );
  const handleCancel = () => {
    toggleModal();
    navigation.navigate('CompanyDetailsPage', { profile, imageUrl });
  };
  const [activeTab, setActiveTab] = useState('jobs');

  // Handle the button press for switching tabs
  const handleTabPress = (tab) => {
    setActiveTab(tab);
  };



  const renderJob = ({ item }) => {
    const imageUrl = imageUrlsjobs[item.post_id] ; // Ensure defautImage is defined

    return (
  
     <TouchableOpacity
      activeOpacity={1}
      style={styles.cardresources}
      onPress={() => {
        // Navigate based on user type
        if (userType === "users") {
          navigation.navigate('UserJobDetail', {
            post_id: item.post_id,
      
          });
        } else if (userType === "company") {
          navigation.navigate('UserJobDetail', {
            post_id: item.post_id,
            imageUrl: imageUrlsjobs[item.post_id] || null
          });
        } else {
          // Default case if needed
          navigation.navigate('UserJobDetail', {
            post_id:  item.post_id,
            imageUrl: imageUrlsjobs[item.post_id] || null
          });
        }
      }}
    >
  
  <View style={styles.imageContainer}>
  
        {imageUrl ? (
          <FastImage
            source={{ uri: imageUrl }}
            style={styles.image}
            resizeMode="contain"
            onError={() => setImageUrl(null)} // If loading fails, set imageUrl to null
          />
        ) : (
          <View style={[
            styles.image,
            styles.initialsContainer, 
            { backgroundColor: getColorForInitial(getInitials(item?.company_name || 'NA')) }
          ]}>
            <Text style={styles.initialsText}>
              {getInitials(item?.company_name || 'NA')}
            </Text>
          </View>
        )}
      </View>
     

<View style={styles.textContainer}>
<Text style={styles.body} numberOfLines={1} >{(item.job_title || "")}</Text>
<Text style={styles.body} numberOfLines={1} >{(item.industry_type || "")}</Text>
<Text style={styles.body} numberOfLines={1} >{(item.Package || "")}</Text>

</View>


    </TouchableOpacity>
   );
  };

  const getSlicedTitle = (title) => {
    const maxLength = 20;
    if (title.length > maxLength) {
      return title.slice(0, maxLength).trim() + '...';
    }
    return title;
  };

  const renderItemResources = ({ item }) => {
    // Default to an image if fileKey is null or empty
    const fileUrl = item.fileKey && item.fileKey.trim() !== "" ? imageUrlsresources[item.resource_id] : defautImage;
    const thumbnail = item.thumbnail_fileKey && item.thumbnail_fileKey.trim() !== "" ? imageUrlsresources[item.resource_id] : defautImage;
  

  

    const fileTypeedit = item.fileKey && item.fileKey.trim() !== "" ? item.fileKey.split('.').pop().toLowerCase() : null;
  

    // Define file icons
    const fileIconName = {
      pdf: 'file-pdf-box',
      doc: 'file-word',
      msword:'file-word',
      document: 'file-word',
      
      docx: 'file-word',
      xls: 'file-excel',
      xlsx: 'file-excel',
      ppt: 'file-powerpoint',
      presentation:'file-powerpoint',
      pptx: 'file-powerpoint',
    };
  

    // Define video file extensions
    const videoExtensions = ['mp4', 'mov', 'quicktime', 'avi', 'flv', 'wmv', 'mkv', 'webm', 'mpeg'];
    const isVideo = item.fileKey && videoExtensions.some(ext => item.fileKey.toLowerCase().endsWith(ext));

    return (
      <TouchableOpacity
      style={styles.cardresources}
      activeOpacity={1}
      onPress={() => navigation.navigate('AllResourcesDetails', { resourceID: item.resource_id })}
    >
    
        <View style={styles.imageContainer}>
          {isVideo ? (
            
              <FastImage source={{ uri: thumbnail }} style={styles.image} resizeMode="contain" />
          
          ) : fileTypeedit && fileIconName[fileTypeedit] ? (
            <View style={styles.iconContainer}>
              <Icon name={fileIconName[fileTypeedit]} size={40} color="#075cab" />
            </View>
          ) : (
            <FastImage source={{ uri: fileUrl }} style={styles.image} resizeMode="contain" />
          )}
        </View>
  
        <View style={styles.textContainer}>
          <Text style={styles.body} numberOfLines={1}>{getSlicedTitle(item.title || "")}</Text>
          <ForumBodySingleLinePreview item={item} isDark={isDark}    />
          <Text style={styles.labelProduct}>{getTimeDisplay(item.posted_on|| "") }</Text>
  
        </View>
      </TouchableOpacity>
    );
  };

  const renderItem= ({ item }) => {
    const fileUrl = imageUrls[item.forum_id] || defautImage;
const thumbnail=imageUrls[item.forum_id]|| defautImage;

    const formattedDate = new Date(item.posted_on * 1000).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).replace(/ /g, '/');

    const videoExtensions = ['.mp4', '.mov', '.quicktime', '.avi', '.flv', '.wmv', '.mkv', '.webm', '.mpeg'];

const isVideo = item?.fileKey && videoExtensions.some(ext => item.fileKey.endsWith(ext));

    return (


 <TouchableOpacity  style={styles.card} activeOpacity={1} onPress={() => forumDetails(item.forum_id)} >


 <View style={styles.imageContainer}>
          {isVideo   ? (
  <TouchableOpacity style={styles.videoContainer} activeOpacity={1} onPress={() => forumDetails(item.forum_id)} >
    <FastImage
      source={{ uri: thumbnail }} // Use fetched thumbnail
      style={styles.image}
      resizeMode="contain"
    />

  </TouchableOpacity>
) : (
  fileUrl ? (
    <FastImage
      source={{ uri: fileUrl }}
      style={styles.image}
      resizeMode="contain"
    />
  ) : null 
)}

          </View>

          <View style={styles.textContainer}>

          <ForumBodySingleLinePreview item={item} isDark={isDark}      />
            <Text style={styles.labelProduct}>{getTimeDisplay(item.posted_on|| "") }</Text>

         
          </View>
   
 
         
      </TouchableOpacity>
    
    );
  };






  return (



    <SafeAreaView style={styles.container}>
  {pageLoading ? (
    <View style={styles.loaderContainer}>
      <ActivityIndicator size="large"color={isDark?"white":"#075cab"} />
    </View>
  ) : (
    <>
<TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"} />
      </TouchableOpacity>

<View style={styles.dividerMain} />
      <FlatList
        data={
          activeTab === 'jobs'
            ? jobs
            : activeTab === 'forum'
            ? forums
            : resources
        }
        keyExtractor={(item) => {
  if (activeTab === 'jobs') return `job-${item.post_id}`;
  if (activeTab === 'forum') return `forum-${item.forum_id}`;
  if (activeTab === 'resources') return `resource-${item.resource_id}`;
  return `unknown-${Math.random().toString()}`;
}}
        contentContainerStyle={{ paddingBottom: '30%' }}
        ListHeaderComponent={
          <>
            <ProfileHeader
              profile={profile}
              imageUrl={imageUrl}
              toggleModal={toggleModal}
              isModalVisibleImage={isModalVisibleImage}
              handleCancel={handleCancel}
            />


{
                profile?.brochureKey && companyPdf && (
                
                  <PdfPreviewCard resumeUrl={companyPdf} resumeKey={profile.brochureKey} />
                )
              }

 <ProductDropdown productList={products} serviceList={services} />

            <View style={styles.divider} />
  
            {/* Tab buttons: Jobs, Forum, Resources */}
            <View style={styles.tabContainer}>
              {/* Jobs */}
              <TouchableOpacity
                style={[styles.tabButton, activeTab === 'jobs' && styles.activeTabButton]}
                onPress={() => handleTabPress('jobs')}
              >
                <Text style={[styles.tabButtonText, activeTab === 'jobs' && styles.activeTabButtonText]}>
                  Jobs
                </Text>
              </TouchableOpacity>
  
              {/* Forum */}
              <TouchableOpacity
                style={[styles.tabButton, activeTab === 'forum' && styles.activeTabButton]}
                onPress={() => handleTabPress('forum')}
              >
                <Text style={[styles.tabButtonText, activeTab === 'forum' && styles.activeTabButtonText]}>
                  Forum
                </Text>
              </TouchableOpacity>
  
              {/* Resources */}
              <TouchableOpacity
                style={[styles.tabButton, activeTab === 'resources' && styles.activeTabButton]}
                onPress={() => handleTabPress('resources')}
              >
                <Text style={[styles.tabButtonText, activeTab === 'resources' && styles.activeTabButtonText]}>
                  Resources
                </Text>
              </TouchableOpacity>
            </View>
  
            {/* Tab Content Rendering */}
            {activeTab === 'jobs' ? (
              <FlatList
                data={jobs}
                keyExtractor={(item) => `job-${item.post_id}`} 
                renderItem={renderJob}
                numColumns={2}
                columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: 10 }}
             
                contentContainerStyle={{ paddingVertical: 10, paddingBottom: 20 }}
                onEndReached={() => {
                  if (lastEvaluatedKeyjobs) fetchJobs(false, lastEvaluatedKeyjobs);
                }}
                onEndReachedThreshold={0.5}
                ListFooterComponent={renderFooter}
                ListEmptyComponent={<Text style={styles.emptyText}>No posts found.</Text>}
              />
            ) : activeTab === 'forum' ? (
              <FlatList
                data={forums}
              
                keyExtractor={(item) => `forum-${item.forum_id}`}

                renderItem={renderItem}
                numColumns={2}
                columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: 10 }}
                contentContainerStyle={{ paddingVertical: 10 }}
                onEndReached={() => {
                  if (lastEvaluatedKey) fetchProducts(false, lastEvaluatedKey);
                }}
                onEndReachedThreshold={0.5}
                ListFooterComponent={renderFooter}
                ListEmptyComponent={<Text style={styles.emptyText}>No posts found.</Text>}
              />
            ) : (
              <FlatList
                data={resources}
                keyExtractor={(item) => `resource-${item.resource_id}`}

                renderItem={renderItemResources}
                numColumns={2}
                columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: 10 }}
                contentContainerStyle={{ paddingVertical: 10 }}
                onEndReached={() => {
                  if (lastEvaluatedKeyResources) fetchResources(false, lastEvaluatedKeyResources);
                }}
                onEndReachedThreshold={0.5}
                ListFooterComponent={renderFooter}
                ListEmptyComponent={<Text style={styles.emptyText}>No posts found.</Text>}
              />
            )}
          </>
        }
        showsVerticalScrollIndicator={false}
      />

</>

)}
    </SafeAreaView>

  );
}

const getStyles = (isDark) =>StyleSheet.create({
  container: {
    flex: 1,
backgroundColor:isDark?"black":"white",

  },
  
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 10,
    justifyContent: 'space-around',
  },

  tabButton: {
    width: 120,  // Fixed width for compact button
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 6,
    alignItems: 'center',
   color:'#075cab',
   backgroundColor:isDark?"black":"white",

 
  },
  activeTabButton: {
   color:'#075cab',
   borderBottomWidth:0.5,
 
   borderBottomColor: isDark?"white":"#075cab",
  

  },
  iconContainer:{

alignItems:'center'
  },
  tabButtonText: {
    color: isDark?"white":"black",


    fontWeight: '600',
    fontSize: 15,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
  textAlign: 'center',
  color: isDark?"white":"black",


  marginTop: 100,
  fontSize: 16,
},


noProductsText: {
  textAlign: 'center',
  fontSize: 16,
  color: isDark?"white":"black",
// marginTop:100
}
,

emptyContainer:{
justifyContent:'center',
alignContent:'center',
alignItems:'center',
flex:1
},
emptyText1: {
  textAlign: 'center',
  color: isDark?"white":"black",


  marginTop: 100,
  fontSize: 16,
},
  activeTabButtonText: {

    color: isDark?"white":"#075cab",


  },

  body:{
    fontSize: 15,
    color: isDark?"white":"black",
    fontWeight: '400',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: isDark ? '#2c2c2e' : 'white', 
    borderRadius: 20,
    padding: 30,
    width: '90%',
    elevation: 10,
    position: 'relative',
  },


  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  dropdownItem: {
    padding: 10,
    color: isDark ? 'white' : 'black',
    backgroundColor: isDark ? '#2c2c2e' : 'white', 
  },

  closeButton: {
    marginTop: 15,
    backgroundColor: '#007BFF',
    padding: 10,
    borderRadius: 6,
  },
  closeText: {
    color: 'white',
    textAlign: 'center',
  },
  labelProduct:{
    fontSize: 13,
    color: 'black',
    fontWeight: '300',
  },
  

  container1: {
    flex: 1,
backgroundColor:isDark?"black":"white",
   
    marginLeft: 0,
    width: '100%',
  },
 buttonRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  gap: 10, // or use marginRight on buttons for older RN versions
  marginBottom: 10,
},
button: {
  flex: 1,

  padding: 10,
  borderRadius: 5,
  alignItems: 'center',

  width: 120,  // Fixed width for compact button
  borderRadius: 6,
  alignItems: 'center',

  borderColor: isDark?"white":"#075cab",
  borderWidth: 0.5,

backgroundColor:isDark?"black":"white",
  // elevation: 2,
},
  buttonText: {
 
    color: isDark?"white":"#075cab",
    fontWeight: '500',
    textAlign: 'center',
    fontSize:15
  },
  containerProduct:{
    padding:10
  },
 
  productText: {
    fontSize: 16,
    color: isDark?"black":"black",
  },
  divider: {
    borderBottomWidth: 0.2,
    borderBottomColor: "#ccc",
    marginVertical: 20,
  },
  backButton: {
    alignSelf: 'flex-start',
    padding:10,
  
    
    
  },
   dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},



  lableIconContainer:{
    flexDirection: 'row',
    alignItems: 'center',
    width: '35%', // Label and icon occupy 35% of the row
    alignSelf:'flex-start'
  },

  imageContainer: {
    width: 140,
    height: 140,
    borderRadius: 100,
alignSelf:'center',
    marginBottom: 20,
    alignContent:'center',
    justifyContent:'center'
  },

  imageContainerprofile:{
    width: 150,
    height: 150,
    borderRadius: 75,
alignSelf:'center',
    marginBottom: 20,
   
  },
imagerprofile:{
  width: '100%',
  height: '100%',
  borderRadius:100
},
   initialsContainer: {
    backgroundColor: '#cccccc', // or any color you prefer
    justifyContent: 'center',
    alignItems: 'center',
  
  },
  initialsText: {
    fontSize: 40, // adjust as needed
    fontWeight: '500',
    color: '#ffffff', // text color
  },

  image: {
    width: '100%',
    height: '100%',

  },
  title1: {
    flexDirection: 'row',
    fontSize: 15,
    fontWeight: '500',
    color: isDark?"white":"black",
    marginBottom: 5,
  },

  card: {

    backgroundColor:isDark?"black":"#f9f9f9",
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,  // Space between rows
    width: '48%', // Default width for larger screens (two cards per row)
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    height: 230, 
  },

  cardresources:{
    backgroundColor:isDark?"black":"#f9f9f9",
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,  // Space between rows
    width: '48%', // Default width for larger screens (two cards per row)
    elevation: isDark ? 2 : 4,

    // iOS shadow
    shadowColor: isDark ? '#888' : '',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  
    borderWidth: isDark ? 1 : 0,
    borderColor: isDark ? '#333' : 'transparent',
  
  },
  cardContainer: {
    flexDirection: 'row', // To allow two cards in a row
    flexWrap: 'wrap', // Ensure the items wrap to the next row
    justifyContent: 'space-between', // Space the cards out evenly
    marginHorizontal: 10,
  },

  cardSmallScreen: {
    width: '100%', // One card per row on smaller screens
  },

  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white', // Semi-transparent background
    padding: 20,
    borderWidth: 1,
    width: 'auto',
    justifyContent: 'center',
    alignItems: 'center'

  },
  closeIconContainer: {
    position: 'absolute',
    top: 30,
    right: 10,
    zIndex: 1,
  },
  warningContainer: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 50,
    marginBottom: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5, // Add shadow for Android
    shadowColor: '#000', // Shadow for iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  deletionText: {
    fontSize: 16,
    color: 'black',
    textAlign: 'justify',
    lineHeight: 22,
    marginBottom: 25,
  },
  deletionText1: {
    fontSize: 16,
    color: 'black',
    textAlign: 'justify',
    lineHeight: 22,
    marginBottom: 25,
    fontWeight: '500',
  },
  otpInput: {
    height: 50,
    width: '80%',
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 15,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: 'black',
    alignSelf: 'center',  // Centers input horizontally
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingHorizontal: 20,
    marginTop: 15,
  },
  confirmButton: {
    // backgroundColor: '#e53935',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 25,
    marginHorizontal: 10,
    // borderWidth: 1,
    // borderColor: '#ccc',

  },
  confirmButtonText: {
    color: 'red',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  cancelButton: {
    // backgroundColor: '#ccc',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 25,
    marginHorizontal: 10,
    
  },
  cancelButtonText: {
    color: 'green',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  verifyButton: {
    // backgroundColor: '#4caf50',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 25,
  },
  verifyButtonText: {
    color: '#075cab',
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  resendContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  resendButton: {
    paddingVertical: 5,
    paddingHorizontal: 15,
  },
  resendButtonText: {
    color: '#075cab',
    fontSize: 15,
    fontWeight: 'bold',
  },
  timerText: {
    fontSize: 14,
    color: 'black',
  },


  title: {
    flexDirection: 'row',  // Align label and detail in a row
    alignItems: 'center',  // Center the items vertically
    marginVertical: 5,
    elevation: 3, // Android shadow
backgroundColor:isDark?"black":"white",

elevation: isDark ? 2 : 4,

// iOS shadow
shadowColor: isDark ? '#888' : '#0d6efd',
shadowOffset: { width: 0, height: 2 },
shadowOpacity: 0.3,
shadowRadius: 4,

borderWidth: isDark ? 1 : 0,
borderColor: isDark ? '#333' : 'transparent',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    marginVertical: 5,
    marginHorizontal:10

  },
  label: {
    flex: 1, // Take up available space
    color: isDark?"white":"black",


    fontWeight: '500',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
    alignSelf:'flex-start',
  },
  label1: {
    width: '40%', // Occupies 35% of the row
    color: isDark?"white":"black",


    fontWeight: '500',
    fontSize: 15,
    // textAlign: 'justify',
    alignSelf: "flex-start"
  },
  value: {
    flex: 2, // Take the remaining space
    flexShrink: 1,
    color: isDark?"white":"black",


    fontWeight: '400',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
    alignSelf:'flex-start',
  },
  colon: {
    width: 20, // Fixed width for the colon
    textAlign: 'center', // Center the colon
    color: isDark?"white":"black",


    fontWeight: '500',
    fontSize: 15,
    alignSelf:'flex-start',
    
  },
  deleteAccountButton: {
    justifyContent: "center",
    alignItems: 'center',
    flexDirection: 'row',
    borderRadius: 5,
    marginTop: 10,
    marginBottom:10,
    width: 'auto', // Ensure it doesn't take full width
    alignSelf: 'center',
    minWidth: 120, // Optional: ensures a minimum size for the button
    maxWidth: 200, 
  },
  deleteAccountButtonText: {
    color: "red",
    fontSize: 16,
    fontWeight: '900',
    marginLeft: 5,
  },
  createPostButton: {
    marginRight: 10,
    width: 30, // Set the width of the circle
    height: 30, // Set the height of the circle
    borderRadius: 30, // Make it circular
    backgroundColor: '#075cab', // Background color of the circle
    alignItems: 'center', // Center the icon horizontally
    justifyContent: 'center', // Center the icon vertically
    elevation: 5, // Add shadow for Android
    shadowColor: '#000', // Shadow color for iOS
    shadowOffset: { width: 0, height: 2 }, // Shadow offset for iOS
    shadowOpacity: 0.3, // Shadow opacity for iOS
    shadowRadius: 4, // Shadow radius for iOS
  },
  signOutButton: {
    paddingVertical: 10,  // Adjust padding for the desired button height
    paddingHorizontal: 15, // Adjust padding to fit icon and text nicely
    justifyContent: "center",
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 30,
    marginBottom:10,
    borderRadius: 5,
    width: 'auto', // Ensure it doesn't take full width
    alignSelf: 'center',
    minWidth: 120, // Optional: ensures a minimum size for the button
    maxWidth: 200, 
  },
  signOutButtonText: {
    color: "#075cab",
    fontSize: 16,
    fontWeight: '900',
    marginLeft: 5,
    alignSelf:'center'
  },

  modalContainerImage: {
    flex: 1,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton1: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10, // Ensure it's above other elements
    // backgroundColor: 'rgba(0,0,0,0.1)', // Optional for better visibility
    borderRadius: 20,
    padding: 5,
  },
  modalImage: {
    width: '100%',
    height: '100%',

    borderRadius: 10,
  },




  loadingText: {
    color:'black',margin:'auto',textAlign:"center",marginTop:300,fontSize:18,fontWeight:'400'
  },

});



export default CompanyDetailsPage
