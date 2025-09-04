


import { StyleSheet, Text, View, Image, FlatList, TouchableOpacity, ActivityIndicator, SafeAreaView, TextInput, ToastAndroid, RefreshControl, Keyboard } from 'react-native';
import React, { useState, useEffect, useRef, useCallback, useContext } from 'react';


import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import default_image1 from '../../../images/homepage/image.jpg'


import Message from '../../../components/Message';
import FastImage from 'react-native-fast-image';

import api from '../../../apiClient';
import { UserContext } from '../../../UserContext';
import ForumBodySingleLinePreview from '../../Forum/ForumBodySingleLinePreview';





const defautImage = Image.resolveAssetSource(default_image1).uri;
const AdminAllForumsList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [imageUrls, setImageUrls] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [thumbnailKeyToDelete, setThumbnailKeyToDelete] = useState(null);

  const [refreshing, setRefreshing] = useState(false);
  const [fileKeyToDelete, setFileKeyToDelete] = useState(null);
const {userId}=useContext(UserContext)


  const [postToDelete, setPostToDelete] = useState(null);

  
const handleRefresh = async () => {
  setRefreshing(true);
  setSearchQuery(''); // Reset the search query
  setLastEvaluatedKey(null); // Reset pagination
  setProducts([]); // Clear current products

  await fetchProducts(); // Fetch fresh data
  setRefreshing(false);
};

  const handleDelete = (forum_id, fileKey,thumbnailFileKey) => {
    setPostToDelete(forum_id);
    setFileKeyToDelete(fileKey);
    setThumbnailKeyToDelete(thumbnailFileKey); // NEW STATE
    setShowDeleteConfirmation(true);
  };

  // const dispatch = useDispatch();
  const confirmDelete = async () => {
    setShowDeleteConfirmation(false);
  
    try {
      // Delete main fileKey if exists
      if (fileKeyToDelete) {
 
        const fileDeleteResponse = await api.post('/deleteFileFromS3', {
          command: 'deleteFileFromS3',
          key: fileKeyToDelete,
        });
  
        if (fileDeleteResponse.data.statusCode !== 200) {
          throw new Error('Failed to delete main media file');
        }
      }
  
      // Delete thumbnail fileKey if exists
      if (thumbnailKeyToDelete) {

        const thumbDeleteResponse = await api.post('/deleteFileFromS3', {
          command: 'deleteFileFromS3',
          key: thumbnailKeyToDelete,
        });
  
        if (thumbDeleteResponse.data.statusCode !== 200) {
          throw new Error('Failed to delete thumbnail');
        }
      }
  

      const response = await api.post('/deleteForumPost', {
        command: "deleteForumPost",
        user_id: userId,
        forum_id: postToDelete,
      });
  
      if (response.data.status === 'success') {
    
        setProducts(prevProducts => prevProducts.filter(post => post.forum_id !== postToDelete));
 

        // dispatch(deletePost(postToDelete));
        ToastAndroid.show("The forum post has been successfully deleted", ToastAndroid.SHORT);
      } else {
        ToastAndroid.show(response.data.status_message || "Failed to delete post", ToastAndroid.SHORT);
      }
    } catch (error) {
    
      ToastAndroid.show("Error deleting files or forum post", ToastAndroid.SHORT);
    }
  };
  
  
  

  const cancelDelete = () => {
    setShowDeleteConfirmation(false);
    setPostToDelete(null);
    setFileKeyToDelete(null);
    setThumbnailKeyToDelete(null); // reset
  };




const navigation=useNavigation()

// useFocusEffect(
//   useCallback(() => {
//     if (userId) {
//       fetchProducts(true); // Pass `true` to indicate a refresh
//     }
//   }, [userId])
// );


useEffect(()=>{
    if (userId) {
      fetchProducts(true); // Pass `true` to indicate a refresh
    }
},[userId])

const fetchProducts = async (refresh = false, lastKey = null) => {
  if (loading || loadingMore) return;

  lastKey ? setLoadingMore(true) : setLoading(true);

  try {
    const requestData = {
      command: "getAllForumPosts",
      user_id: userId,
      limit: 10,
    };

    if (lastKey) {
      requestData.lastEvaluatedKey = lastKey;
    }


    const res = await api.post('/getAllForumPosts', requestData, {
 
    });


    let newProducts = res.data.response || [];

    newProducts.sort((a, b) => b.posted_on - a.posted_on);

    // Fetch signed image URLs
    const urlsObject = {};
    await Promise.all(
      newProducts.map(async (post) => {
        if (post.fileKey && post.fileKey.trim() !== "") { 
          try {
            const res = await api.post(
              "/getObjectSignedUrl",
              {
                
                  command: "getObjectSignedUrl",
                  key: post.thumbnail_fileKey || post.fileKey,
              
              }
            );
            const img_url =res.data
            if (img_url) {
              urlsObject[post.forum_id] = img_url;
            }
          } catch (error) {
            // console.error("Error getting signed URL for post:", error);
          }
        }
      })
    );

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
  
  } finally {
    setLoading(false);
    setLoadingMore(false);
  }
};



 
  







  

 

  const forumDetails = (forum_id) => {
    navigation.navigate("Comment", { forum_id });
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

    navigation.navigate("ForumEdit", { post, imageUrl });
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
      <TouchableOpacity  style={styles.card} activeOpacity={1} onPress={() => forumDetails(item.forum_id)}>
   
          <View style={styles.imageContainer}>
          {isVideo   ? (
  <TouchableOpacity style={styles.videoContainer} activeOpacity={1} >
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

  <ForumBodySingleLinePreview item={item}  />
            <Text style={styles.label}>{formattedDate || ""}</Text>

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                  style={[styles.button, styles.editButton]}
                onPress={() => handleEditPress(item, item.fileKey ? imageUrls[item.forum_id] : null)} // Pass null if fileKey is missing
              >
                <View style={styles.buttonContent}>
                <Icon name="pencil" size={18} style={styles.editIcon} />
                             <Text style={styles.buttonText}>Edit</Text>
                  
                           </View>
              </TouchableOpacity>

              <TouchableOpacity
  style={[styles.button, styles.deleteButton]}
  onPress={() => handleDelete(item.forum_id, item.fileKey, item.thumbnail_fileKey)}
>
                <Icon name="delete" size={20} color="#FF0000" />
                <Text style={styles.deleteButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
   
      </TouchableOpacity>
    );
  };
  
  const renderFooter = () => {
    if (!loadingMore) return null;
    return <ActivityIndicator size="small" color="#075cab" style={{ marginVertical: 10 }} />;
  };
  
  return (




    <SafeAreaView style={styles.container}>
  <View style={styles.headerContainer}>
  {/* Back Button (Left Side) */}
  <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
    <Icon name="arrow-left" size={24} color="#075cab" />
  </TouchableOpacity>

  {/* Spacer to push the right-side button */}
  <View style={{ flex: 1 }} />

  {/* Add Product Button (Right Side) */}
 




  <TouchableOpacity
                style={[styles.buttonAdd,{marginRight:10}]}
                onPress={() => navigation.navigate('AdminForumPostScreen')}
              >
                <View style={styles.buttonContent}>
                       <View style={styles.iconContainerpost}>
                                                           <Icon name="plus-circle-outline" size={18} color="#075cab" />
                                                           </View>
                  <Text style={styles.addProductText}>Add post</Text>
                </View>
              </TouchableOpacity>
</View>
    
       
  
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
          keyExtractor={(item, index) => `${item.forum_id}-${index}`}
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
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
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
    color: '#075cab',
    fontSize: 14,
    marginRight: 5,
   fontWeight: '400', 
  textAlign: 'center',
  transition: 'color 0.3s ease',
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
  color: 'black',
  fontWeight: '400',
},

downtext: {
  fontSize: 15,
  marginLeft: 10,
  color: 'gray',
  fontWeight: "450"
},
body1: {
  fontSize: 14,
  margin: 10,
  marginBottom: 5,
  textAlign: 'left',
  color: 'black',
  fontWeight: "300"
},
label: {
  color: 'black',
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
  color: "#FF0000",
},
deleteButton: {
  flexDirection: 'row',
  alignItems: 'center',

},
card: {
  flexDirection: 'row',
  backgroundColor: '#fff',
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
color: 'black',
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
  color: '#333',
},
companyCategory: {
  fontSize: 14,
  color: '#666',
  marginTop: 4,
},
row: {

  alignItems: 'flex-start',

},
title: {
  fontSize: 16,
  fontWeight: '500',
  color: '#222',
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
    justifyContent: 'center',
    backgroundColor: 'whitesmoke',
elevation:1
  },
  backButton: {
    padding: 10,
  },

  cricle:{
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
  searchContainer: {
    flex: 1,
    padding: 10,
    alignSelf: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    borderRadius: 10,
    paddingHorizontal: 10,
    backgroundColor: 'whitesmoke',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  
  searchInput: {
    flex: 1,
    height: 30,
    marginHorizontal: 10,
    paddingHorizontal: 10,
    color: "black",
    fontSize: 14,
    paddingTop: 0,
    paddingBottom: 0,
    lineHeight: 20,
  },

  icon: {
    opacity: 0.8,
  },
  searchCountText: {
    marginLeft: 12,
    marginTop: 5,
    fontSize: 14,
    color: '#075cab',
    fontWeight: 'bold',
  },
  noResultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noResultText: {
    color: 'black',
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
          backgroundColor: '#ffffff',
      elevation: 2, 
      // shadowColor: '#000',
      // shadowOpacity: 0.12, 
      // shadowRadius: 10, 
      // shadowOffset: { width: 0, height: 4 }, 
    },
    buttonAdd: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 5,
      marginLeft: 10,
          backgroundColor: 'whitesmoke',
      // elevation: 8, 
      // shadowColor: '#000',
      // shadowOpacity: 0.12, 
      // shadowRadius: 10, 
      // shadowOffset: { width: 0, height: 4 }, 
    },
  
    editButton: {
      backgroundColor: '#ffffff',
    },
    deleteButton: {
      backgroundColor: '#ffffff',
    },
    buttonContent: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    buttonText: {
      color: '#075cab',
      fontSize: 15,
      marginRight: 5,
     fontWeight: '400', 
    textAlign: 'center',
    transition: 'color 0.3s ease', 
    },
    editIcon: {
      color: '#075cab',
      marginRight: 5,
    },
    deleteIcon: {
      color: '#FF0000',
    },
    

});







export default AdminAllForumsList

