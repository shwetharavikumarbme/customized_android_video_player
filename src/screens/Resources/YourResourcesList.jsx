






import { StyleSheet, Text, View, Image, FlatList, TouchableOpacity, ActivityIndicator, SafeAreaView, TextInput, ToastAndroid, RefreshControl, Keyboard, DeviceEventEmitter } from 'react-native';
import React, { useState, useEffect, useRef, useCallback, useContext, useMemo } from 'react';


import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import default_image1 from '../../images/homepage/image.jpg'

import Message from '../../components/Message';
import FastImage from 'react-native-fast-image';

import api from '../../apiClient';
import { UserContext } from '../../UserContext';


import { useDispatch } from 'react-redux';
import { deletePost } from '../../ResourcesSlice';
import { useTheme } from '../ThemeContext';
import fetchSignedUrls from '../../components/fetchSignedUrls';
import ForumBodySingleLinePreview from '../Forum/ForumBodySingleLinePreview';



const defautImage = Image.resolveAssetSource(default_image1).uri;
const YourResourcesList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [imageUrls, setImageUrls] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);




  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const [refreshing, setRefreshing] = useState(false);
  const [fileKeyToDelete, setFileKeyToDelete] = useState(null);
  const [modalVisible, setModalVisible] = useState(false); // State to control the modal visibility


  const [postToDelete, setPostToDelete] = useState(null);

  
const handleRefresh = async () => {
  setRefreshing(true);
  setSearchQuery(''); // Reset the search query
  setLastEvaluatedKey(null); // Reset pagination
  setProducts([]); // Clear current products

  await fetchProducts(); // Fetch fresh data
  setRefreshing(false);
};
const dispatch = useDispatch();
  const handleDelete = (resource_id, fileKey) => {
    setPostToDelete(resource_id);
    setFileKeyToDelete(fileKey);
    setShowDeleteConfirmation(true);
  };
  const confirmDelete = async () => {
    setShowDeleteConfirmation(false);
  
    if (fileKeyToDelete) {
      try {
        const fileDeleteResponse = await api.post('/deleteFileFromS3', {
          command: 'deleteFileFromS3',
          key: fileKeyToDelete,
        });
  
        if (fileDeleteResponse.data.statusCode !== 200) {
          throw new Error('Failed to delete media');
        }
      } catch (error) {
       
        ToastAndroid.show("Error deleting media from S3", ToastAndroid.SHORT);
        return;
      }
    }
  
    try {
      const response = await api.post('/deleteResourcePost', {
        command: "deleteResourcePost",
        user_id: userId,
        resource_id: postToDelete,
      });
  
      if (response.data.status === 'success') {
    
  
        // Update both states to remove the deleted post from the UI

        setProducts(prevProducts => prevProducts.filter(post => post.resource_id !== postToDelete));

       DeviceEventEmitter.emit('postDeleted', postToDelete);
        ToastAndroid.show("The resources post has been successfully deleted", ToastAndroid.SHORT);
      } else {
        ToastAndroid.show(response.data.status_message || "Failed to delete post", ToastAndroid.SHORT);
      }
    } catch (error) {
   
      ToastAndroid.show("Network error", ToastAndroid.SHORT);
    }
  };
  

  const cancelDelete = () => {
    setShowDeleteConfirmation(false);
    setPostToDelete(null);
    setFileKeyToDelete(null);
  };



const {userId}=useContext(UserContext)

const navigation=useNavigation()

useFocusEffect(
  useCallback(() => {
    if (userId) {
      fetchProducts(true); // Pass `true` to indicate a refresh
    }
  }, [userId])
);
const fetchProducts = async (refresh = false, lastKey = null) => {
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


    const res = await api.post(`/getUsersAllResourcePosts`, requestData);



    let newProducts = res.data.response || [];

    newProducts.sort((a, b) => b.posted_on - a.posted_on);

    // Fetch signed URLs using your utility
    const urlsObject = await fetchSignedUrls(newProducts, 'resource_id');

    setProducts((prev) => (refresh ? newProducts : [...prev, ...newProducts]));
    setImageUrls((prev) => ({ ...prev, ...urlsObject }));

    if (res.data.lastEvaluatedKey) {
      setLastEvaluatedKey(res.data.lastEvaluatedKey);
     
    } else {
      setLastEvaluatedKey(null);
   
    }
  } catch (error) {

  } finally {
    setLoading(false);
    setLoadingMore(false);
  }
};



 
  




  



 
  
  const getSlicedTitle = (title) => {
    const maxLength = 20;
    if (title.length > maxLength) {
      return title.slice(0, maxLength).trim() + '...';
    }
    return title;
  };

  const getSlicedTitle1 = (title) => {
    const maxLength = 100;
    if (title.length > maxLength) {
      return title.slice(0, maxLength).trim() + '...';
    }
    return title;
  };


  const handleEditPress = (post, imageUrl) => {
    navigation.navigate("ResourcesEditScreen", { post, imageUrl });

  };
  

  const renderItem = ({ item }) => {
    // Default to an image if fileKey is null or empty
    const fileUrl =
    typeof item.fileKey === 'string' && item.fileKey.trim() !== ''
      ? imageUrls[item.resource_id]
      : defautImage;
  
  const thumbnail =
    typeof item.thumbnail_fileKey === 'string' && item.thumbnail_fileKey.trim() !== ''
      ? imageUrls[item.resource_id]
      : defautImage;
  
  

    const fileTypeedit =
    typeof item.fileKey === 'string' && item.fileKey.trim() !== ''
      ? item.fileKey.split('.').pop().toLowerCase()
      : null;
  

    // Define file icons
   
  const fileIconName = {
    pdf: 'file-pdf-box',
    doc: 'file-word',
    document:'file-word',
    docx: 'file-word',
    msword: 'file-word',
'ms-excel': 'file-word', 
presentation:'file-powerpoint',
    "vnd.openxmlformats-officedocument.wordprocessingml.document": 'file-word',
    xls: 'file-excel',
    xlsx: 'file-excel',
    sheet:'file-excel',
    ppt: 'file-powerpoint',
    pptx: 'file-powerpoint',
    "vnd.openxmlformats-officedocument.presentationml.presentation":'file-powerpoint',
  };
  
    // Convert timestamp to date
    const formattedDate = new Date(item.posted_on * 1000).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).replace(/\//g, '-');
  
    // Define video file extensions
    const videoExtensions = ['mp4', 'mov', 'quicktime', 'avi', 'flv', 'wmv', 'mkv', 'webm', 'mpeg'];
    const isVideo = typeof item.fileKey === 'string' && videoExtensions.some(ext => item.fileKey.toLowerCase().endsWith(ext));


    return (
      <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => navigation.navigate('AllResourcesDetails', { resourceID: item.resource_id })}
    >
    
        <TouchableOpacity style={styles.imageContainer}       activeOpacity={0.8}
      onPress={() => navigation.navigate('AllResourcesDetails', { resourceID: item.resource_id })}>
          {isVideo ? (
            
              <FastImage source={{ uri: thumbnail }} style={styles.image} resizeMode="contain" />
          
          ) : fileTypeedit && fileIconName[fileTypeedit] ? (
            <View style={styles.iconContainer}>
              <Icon name={fileIconName[fileTypeedit]} size={40} color="#075cab" />
            </View>
          ) : (
            <FastImage source={{ uri: fileUrl }} style={styles.image} resizeMode="contain" />
          )}
        </TouchableOpacity>
  
        <TouchableOpacity style={styles.textContainer}    activeOpacity={0.8}
      onPress={() => navigation.navigate('AllResourcesDetails', { resourceID: item.resource_id })}>
          <Text style={styles.title} numberOfLines={1}>{getSlicedTitle(item.title || "")}</Text>

             <ForumBodySingleLinePreview item={item} isDark={isDark}  />
          <Text style={styles.label}>{formattedDate || ""}</Text>
  
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.editButton]}
              activeOpacity={1}
              onPress={() => handleEditPress(item, item.fileKey ? imageUrls[item.resource_id] : null)}
            >
              <View style={styles.buttonContent}>
              <Icon name="pencil" size={18} style={styles.editIcon} />
                <Text style={styles.buttonText}>Edit</Text>
              
              </View>
            </TouchableOpacity>
  
            <TouchableOpacity
              style={[styles.button, styles.deleteButton]}
              onPress={() => handleDelete(item.resource_id, item.fileKey)}
            >
              <Icon name="delete" size={20}  color={isDark?"white":"#FF0000"}  />
              <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };
  
  
  const renderFooter = () => {
    if (!loadingMore) return null;
    return <ActivityIndicator size="large" color="#075cab" style={{ marginVertical: 10 }} />;
  };
  
  return (

   
    <SafeAreaView style={styles.container}>
  <View style={styles.headerContainer}>
  {/* Back Button (Left Side) */}
  <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
    <Icon name="arrow-left" size={24} 
color={isDark?"white":"#075cab"}  />
  </TouchableOpacity>







  <TouchableOpacity
                style={[styles.buttonAdd]}
                onPress={() => navigation.navigate('ResourcesPost')}
              >
               
                       <View style={styles.iconContainerpost}>
                                                           <Icon name="plus-circle-outline" size={18} 
color={isDark?"white":"#075cab"} />
                                                           </View>
                  <Text style={styles.addProductText}>Contribute</Text>
               
              </TouchableOpacity>
</View>
    
       
    <View style={styles.dividerMain} />
      {products.length === 0 && !loading ? (
        <View style={styles.noResultContainer}>
          <Text style={styles.noResultText}>No posts found</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          style={styles.productList}
          showsVerticalScrollIndicator={false}
          renderItem={renderItem}
          onScrollBeginDrag={()=>Keyboard.dismiss()}
          keyExtractor={(item, index) => `${item.resource_id}-${index}`}
          contentContainerStyle={{ paddingBottom: '20%' }}
          onEndReached={() => {
  if (lastEvaluatedKey) {
   
    fetchProducts(false, lastEvaluatedKey);
  }
}}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#075cab']} />
          }
        />
      )}



            {showDeleteConfirmation && (
         <Message
           visible={showDeleteConfirmation}
           onCancel={cancelDelete}
           onOk={confirmDelete}
           title="Delete Confirmation"  
                 iconType="warning"    
                      message="Are you sure you want to delete this post?"
         />
       )}

    </SafeAreaView>
        
    
  );
  
}
const getStyles = (isDark) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:isDark?"black":"whitesmoke",
  },
  circle: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#075cab",
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 5,
    marginLeft: 10,
        backgroundColor: '#ffffff',
    elevation: 8, 
    shadowColor: '#000',
    shadowOpacity: 0.12, 
    shadowRadius: 10, 
    shadowOffset: { width: 0, height: 4 }, 
  },
  addProductText: {
    fontSize: 15,
    fontWeight: "500",
    marginRight: -5,
    color: isDark?"white":"#075cab",
  },
  iconContainerpost: {

    marginRight: 3, // Space between icon and text
    // elevation: 3, // Adds shadow for Android
    // shadowColor: "#000",
    // shadowOffset: { width: 0, height: 1 },
    // shadowOpacity: 0.3,
    // shadowRadius: 2,
  },



iconbutton: {
marginRight: 6, // Add space between icon and text
},





image: {
width: 100,
height: 100,

marginRight: 20,


},
imageContainer:{
width: '30%',
justifyContent: 'flex-start',
alignItems: 'flex-start',
marginLeft:2
}
,
iconContainer: {
  justifyContent: 'center',
  alignItems: 'center',
  width: 60,
  height: 60,
  backgroundColor: '#f0f0f0',
  borderRadius: 8,
  borderWidth: 1,
  borderColor: '#ddd',
  margin: 20,
},


textContainer: {
  width: '70%',
  justifyContent: 'space-between',

  paddingLeft: 15,
  gap: 5,
},

body: {

  textAlign: 'justify',
  fontSize: 15,
  color: isDark?"white":"black",
  fontWeight: '400',
},

downtext: {
  fontSize: 15,
  marginLeft: 10,

  color: isDark?"white":"gray",
  fontWeight: "450"
},
body1: {
  fontSize: 14,
  margin: 10,
  marginBottom: 5,
  textAlign: 'left',
  color: isDark?"white":"black",
  fontWeight: "300"
},
label: {
   color: isDark ? '#999' : '#666',
  fontSize: 13,
  fontWeight: '300',
},

editButton: {
  flexDirection: 'row',
  alignItems: 'center',
  marginRight: 10,
},
editButtonText: {
  marginLeft: 5,
  fontSize: 16,
  color: "#075cab",
},
deleteButtonText: {

  color: isDark?"white":"#FF0000",
},
deleteButton: {
  flexDirection: 'row',
  alignItems: 'center',

},
card: {
  flexDirection: 'row',
backgroundColor:isDark?"black":"white",
  borderRadius: 10,
  padding: 10,
marginBottom: 7,

  borderWidth: 0.6,
  borderColor: '#ccc',





  // marginBottom: 5,
  // backgroundColor: 'white',
  // borderRadius: 10,
  // padding: 10,
  // borderWidth: 0.6,
  // borderColor: '#ccc',
},
productImage: {
  width: 150,
  height: 150,
  
  marginRight: 15,
},
price:{
fontSize: 14,
color: isDark?"white":"black",
fontWeight: '400',
marginBottom:10
},
cardContent: {
  flex: 1,
  justifyContent: 'space-between',
},
company: {
  fontSize: 16,
  fontWeight: 'bold',
  color: isDark ? '#fff' : '#333',
},
companyCategory: {
  fontSize: 14,
  color: '#666',
  color: isDark ? '#fff' : '#666',
  marginTop: 4,
},
row: {

  alignItems: 'flex-start',

},
title: {
  fontSize: 15,
  fontWeight: '500',
  color: '#222',
  color: isDark ? '#fff' : '#222',
  // marginBottom:5

},
subcategory: {
  fontSize: 14,
  color: 'black',
  // marginBottom:5,
  textAlign:'justify'
},





  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor:isDark?"black":"whitesmoke",
padding:10
  },
  backButton: {
    // padding: 10,
  },

   dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},

  cricle:{
    marginRight: 10,
    width: 30, // Set the width of the circle
    height: 30, // Set the height of the circle
    borderRadius: 30, // Make it circular
    backgroundColor:isDark?"black":"#075cab",
    alignItems: 'center', // Center the icon horizontally
    justifyContent: 'center', // Center the icon vertically
    elevation: 5, // Add shadow for Android
    shadowColor: '#000', // Shadow color for iOS
    shadowOffset: { width: 0, height: 2 }, // Shadow offset for iOS
    shadowOpacity: 0.3, // Shadow opacity for iOS
    shadowRadius: 4, // Shadow radius for iOS
  },
  

  icon: {
    opacity: 0.8,
  },
 
  noResultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noResultText: {
    color: isDark?"white":"black",
    fontSize: 18,
  },
  productList: {
    paddingHorizontal: 0,
   margin:10,
   top:3
  },


    buttonContainer: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      // marginTop: 10,
    },
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 5,
      marginLeft: 10,
       backgroundColor:isDark?"black":"white",
      elevation: 2, 
      // shadowColor: '#000',
      // shadowOpacity: 0.12, 
      // shadowRadius: 10, 
      // shadowOffset: { width: 0, height: 4 }, 
    },
    buttonAdd: {
      flexDirection: 'row',
      alignItems: 'center',
  
      borderRadius: 5,

      backgroundColor:isDark?"black":"whitesmoke",
 
    },
  
    editButton: {
      backgroundColor:isDark?"black":"#fff",
      
    },
    deleteButton: {
      backgroundColor:isDark?"black":"#fff",

    },
    buttonContent: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    buttonText: {
      color: isDark?"white":"#075cab",
      fontSize: 15,
      marginRight: 5,
     fontWeight: '500', 
    textAlign: 'center',
    transition: 'color 0.3s ease', 
    },
    editIcon: {
      color: isDark?"white":"#075cab",
      marginRight: 5,
    },
    deleteIcon: {
   
      color: isDark?"white":"#FF0000",
    },
    

});





export default YourResourcesList


















