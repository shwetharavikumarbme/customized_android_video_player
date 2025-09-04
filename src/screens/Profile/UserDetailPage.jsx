import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Image, StyleSheet, Text, TouchableOpacity, Modal, ScrollView, SafeAreaView, ActivityIndicator, FlatList, Dimensions } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import default_image1 from '../../images/homepage/image.jpg'
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import defaultImage from '../../images/homepage/dummy.png';
import FastImage from 'react-native-fast-image';
import femaleImage from '../../images/homepage/female.jpg';
import Ionicons from  'react-native-vector-icons/Ionicons'
import api from '../../apiClient';
import { useTheme } from '../ThemeContext';
import ImagePreviewModal from '../../components/ImagePreviewModal';
import fetchSignedUrls from '../../components/fetchSignedUrls';
import ForumBodySingleLinePreview from '../Forum/ForumBodySingleLinePreview';
import { getColorForInitial, getInitials } from '../../assets/DefaultNames';
import { getTimeDisplay } from '../../components/Utils';

const UserDetailsPage = () => {
  const navigation = useNavigation();
  const [profile, setProfile] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const route = useRoute()
  const [isModalVisibleImage, setModalVisibleImage] = useState(false);
  const { userId } = route.params;

  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);


const defautImage = Image.resolveAssetSource(default_image1).uri;
const [loading,setLoading]=useState(false)
 const [products, setProducts] = useState([]);
 const [resources, setResorces] = useState([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [lastEvaluatedKeyResources, setLastEvaluatedKeyResources] = useState(null);
  const [imageUrls, setImageUrls] = useState({});

  const [imageUrlsresources, setImageUrlsResources] = useState({});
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
    
      fetchProfile()
    ]);
    setPageLoading(false);
  };

  if (userId) loadAll();
}, [userId]);

  

 

  const forumDetails = (forum_id) => {
    navigation.navigate("UserForumDetails", { forum_id });
  };
  
 


    const renderFooter = () => {
      if (!loadingMore) return null;
      return <ActivityIndicator size="small" color="#075cab" style={{ marginVertical: 10 }} />;
    };
    
  const fetchProfile = async () => {
    setLoading(true)
    try {
      const response = await api.post(
        '/getUserDetails',
        { command: 'getUserDetails', user_id: userId }
    
      );

      if (response.data.status === 'success') {

        const profileData = response.data.status_message;
        setProfile(profileData);

        if (profileData.fileKey && profileData.fileKey !== 'null') {
        // Handle profile image
     
          const urls = await fetchSignedUrls(
            [{ user_id: profileData.user_id, fileKey: profileData.fileKey }],
            'user_id'
          );
          setImageUrl(urls[profileData.user_id]);
        } else {
          setImageUrl(null);
        }
  
        } else {
          setImageUrl(null);
        }
      
    } catch (error) {

      setImageUrl(null);
    }finally{
      setLoading(false)
    }
  };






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
  { backgroundColor: getColorForInitial(getInitials(profile?.first_name)) }
]}>
  <Text style={styles.initialsText}>
    {getInitials(profile?.first_name)}
  </Text>
</View>
            )}
        </TouchableOpacity>
      </View>
  
      <Text style={[styles.title1, { textAlign: 'center', marginBottom: 20 }]}>
        {profile?.first_name} {profile?.last_name}
      </Text>
  
      <View style={styles.textContainer}>
  

        <View style={styles.title}>
                        <View style={styles.lableIconContainer}>
                          <Text style={styles.label}>Profile </Text>
                          </View>
          
                          <Text style={styles.colon}>:</Text>
                          <Text style={styles.value}>{profile?.select_your_profile|| ""}</Text>
                        </View>

  
        <View style={styles.title}>
                        <View style={styles.lableIconContainer}>
                          <Text style={styles.label}>Category </Text>
                          </View>
          
                          <Text style={styles.colon}>:</Text>
                          <Text style={styles.value}>{profile?.category|| ""}</Text>
                        </View>


                        <View style={styles.title}>
                        <View style={styles.lableIconContainer}>
                          <Text style={styles.label}>State </Text>
                          </View>
          
                          <Text style={styles.colon}>:</Text>
                          <Text style={styles.value}>{profile?.state || ""}</Text>
                        </View>


                        <View style={styles.title}>
                        <View style={styles.lableIconContainer}>
                          <Text style={styles.label}>City </Text>
                          </View>
          
                          <Text style={styles.colon}>:</Text>
                          <Text style={styles.value}>{profile?.city || ""}</Text>
                        </View>


                        <View style={styles.title}>
                        <View style={styles.lableIconContainer}>
                          <Text style={styles.label}>Gender </Text>
                          </View>
          
                          <Text style={styles.colon}>:</Text>
                          <Text style={styles.value}>{profile?.gender || ""}</Text>
                        </View>


                        {profile?.college ? (
                        <View style={styles.title}>
                        <View style={styles.lableIconContainer}>
                          <Text style={styles.label}>College </Text>
                          </View>
          
                          <Text style={styles.colon}>:</Text>
                          <Text style={styles.value}>{profile?.college || ""}</Text>
                        </View>
                      ) : null}

      </View>
  

      <ImagePreviewModal
        isVisible={isModalVisibleImage}
        onClose={() => setModalVisibleImage(false)}
        imageUrl={imageUrl}
    
  
      />

   
    </View>
  );

  const [activeTab, setActiveTab] = useState('forum');

  // Handle the button press for switching tabs
  const handleTabPress = (tab) => {
    setActiveTab(tab);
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
  
    // Convert timestamp to date

  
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

        <ForumBodySingleLinePreview item={item} isDark={isDark}   />
            <Text style={styles.labelProduct}>{getTimeDisplay(item.posted_on|| "") }</Text>

         
          </View>
   
 
         
      </TouchableOpacity>
    
    );
  };



  return (


    <SafeAreaView style={styles.container}>
  {pageLoading ? (
    <View style={styles.loaderContainer}>
      <ActivityIndicator size="large" 
color={isDark?"white":"#075cab"}  />
    </View>
  ) : (
    <>
     <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Icon name="arrow-left" size={24} 
color={isDark?"white":"#075cab"}  />
          </TouchableOpacity>



<View style={styles.dividerMain} />

          
      <FlatList
        data={activeTab === 'forum' ? products : resources} // Conditional data based on active tab
        keyExtractor={(item) => {
    // Check if the item has a valid ID before calling toString
    const id = activeTab === 'forum' ? item.forum_id : item.resource_id;
    return id ? id.toString() : Math.random().toString(); // Use a fallback ID if it's undefined
  }}
  contentContainerStyle={{ paddingBottom: '30%' }}
        ListHeaderComponent={
          <>
            <ProfileHeader
              profile={profile}
              imageUrl={imageUrl}
              isModalVisibleImage={isModalVisibleImage}
         
            />
            

            <View style={styles.divider} />
            {/* Tab buttons for Forum and Resources */}
            <View style={styles.tabContainer}>
              {/* Forum Button */}
              <TouchableOpacity
                style={[styles.tabButton, activeTab === 'forum' && styles.activeTabButton]}
                onPress={() => handleTabPress('forum')}
              >
                <Text style={[styles.tabButtonText, activeTab === 'forum' && styles.activeTabButtonText]}>
                  Forum
                </Text>
              </TouchableOpacity>

              {/* Resources Button */}
              <TouchableOpacity
                style={[styles.tabButton, activeTab === 'resources' && styles.activeTabButton]}
                onPress={() => handleTabPress('resources')}
              >
                <Text style={[styles.tabButtonText, activeTab === 'resources' && styles.activeTabButtonText]}>
                  Resources
                </Text>
              </TouchableOpacity>
            </View>

           
            {activeTab === 'forum' ? (
              <FlatList
  data={products}
  keyExtractor={(item) => item.forum_id.toString()}
  renderItem={renderItem}
  numColumns={2} // 💡 Show two cards per row
  columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: 10 }} // spacing between cards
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
                data={resources} // List of resources
               
                keyExtractor={(item) => item.resource_id.toString()}
                renderItem={renderItemResources}
                showsHorizontalScrollIndicator={false}
                numColumns={2} // 💡 Show two cards per row
  columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: 10 }} // spacing between cards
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
};
  
  

const getStyles = (isDark) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:isDark?"black":"#fff",
   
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
   borderBottomColor: '#075cab', 
  

  },
  tabButtonText: {
    color: isDark?"white":"black",

    fontWeight: '600',
    fontSize: 15,
  },
  body:{
    fontSize: 15,
    color: isDark?"white":"black",
    fontWeight: '400',
  },
  activeTabButtonText: {
    color: '#075cab', // Active tab text color
  },


  labelProduct:{
    fontSize: 13,
    color: isDark?"white":"black",
    fontWeight: '300',
  },

  container1: {
    flex: 1,
    backgroundColor:isDark?"black":"#fff",
   
    marginLeft: 0,
    width: '100%',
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


  lableIconContainer:{
    flexDirection: 'row',
    alignItems: 'center',
    width: '35%', // Label and icon occupy 35% of the row,
    alignSelf:'flex-start'
  },

  imageContainer: {
    width: 150,
    height: 150,
    borderRadius: 75,
alignSelf:'center',
    marginBottom: 20,
    alignContent:'center',
    justifyContent:'center'
  },
  emptyText: {
    textAlign: 'center',
    color: isDark?"white":"black",

    marginTop: 140,
    fontSize: 16,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor:isDark?"black":"#fff",

  },
     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},


  imageContainerprofile:{
    width: 140,
    height: 140,
    borderRadius: 100,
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
    color: 'black',
    marginBottom: 5,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'space-between',
    // marginLeft:0,

  },

  iconContainer:{

alignItems:'center'
  },
  card: {
  backgroundColor:isDark?"black":"white",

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
  backgroundColor:isDark?"black":"white",

    borderRadius: 10,
    padding: 10,
    marginBottom: 12,  // Space between rows
    width: '48%', // Default width for larger screens (two cards per row)
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  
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
 



  title: {
    flexDirection: 'row',  // Align label and detail in a row
    alignItems: 'center',  // Center the items vertically
    marginVertical: 5,
    elevation: 3, // Android shadow
    backgroundColor:isDark?"black":"#fff",
    shadowColor: '#0d6efd', // iOS shadow color
    shadowOffset: { width: 0, height: 2 }, // iOS shadow offset
    shadowOpacity: 0.2, // iOS shadow opacity
    shadowRadius: 3, // iOS shadow radius
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    marginVertical: 5,
    marginHorizontal:10,
      // Android shadow (elevation)
  elevation: isDark ? 2 : 4,

  // iOS shadow
  shadowColor: isDark ? '#888' : '',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.3,
  shadowRadius: 4,

  borderWidth: isDark ? 1 : 0,
  borderColor: isDark ? '#333' : 'transparent',

  },
  label: {
    flex: 1, // Take up available space
    color: isDark?"white":"black",
    fontWeight: '500',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
    alignSelf:'flex-start',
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




  loadingText: {
    color:'black',margin:'auto',textAlign:"center",marginTop:300,fontSize:18,fontWeight:'400'
  },

});



export default UserDetailsPage