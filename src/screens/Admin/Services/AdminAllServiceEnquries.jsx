



import { StyleSheet, Text, View, Image, FlatList, TouchableOpacity, ActivityIndicator, SafeAreaView, TextInput, ToastAndroid, RefreshControl, Keyboard, Linking } from 'react-native';
import React, { useState, useEffect, useRef, useCallback, useContext } from 'react';


import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import default_image1 from '../../../images/homepage/image.jpg'


import Message from '../../../components/Message';

import api from '../../../apiClient';
import { UserContext } from '../../../UserContext';






const defautImage = Image.resolveAssetSource(default_image1).uri;
const AdminAllServiceEnquries = () => {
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
const route=useRoute()
const {serviceId,enquiryId}=route.params
  const { allForumPost, setAllForumPost } = useState([]);
  const [postToDelete, setPostToDelete] = useState(null);

  
const handleRefresh = async () => {
  setRefreshing(true);
  setSearchQuery(''); // Reset the search query
  setLastEvaluatedKey(null); // Reset pagination
  setProducts([]); // Clear current products

  await fetchProducts(); // Fetch fresh data
  setRefreshing(false);
};

  const handleDelete = (service_id, fileKey,thumbnailFileKey) => {
    setPostToDelete(service_id);
    setFileKeyToDelete(fileKey);
    setThumbnailKeyToDelete(thumbnailFileKey); // NEW STATE
    setShowDeleteConfirmation(true);
  };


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
  

    
  
      const response = await api.post('/revokeEnquiry', {
        command: "revokeEnquiry",
        user_id: userId,
        service_id: postToDelete,
      });

      if (response.data.status === 'success') {
        setAllForumPost(prevPosts => prevPosts.filter(post => post.service_id !== postToDelete));
        setProducts(prevProducts => prevProducts.filter(post => post.service_id !== postToDelete));
 

      
        ToastAndroid.show(response.data.status_message, ToastAndroid.SHORT);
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
        command: "getEnquiredUsers",
        company_id: userId,
        service_id: serviceId,
        limit: 10,
      };
  
      if (lastKey) {
        requestData.lastEvaluatedKey = lastKey;
      }
  
      const res = await api.post("/getEnquiredUsers", requestData);

      let newProducts = res.data.response || [];
  
      newProducts.sort((a, b) => b.posted_on - a.posted_on);
  
      // 🔒 Get signed PDF URLs
      const urlsObject = {};
      await Promise.all(
        newProducts.map(async (post) => {
          const fileKey = post.enquiry_fileKey;
          if (typeof fileKey === "string" && fileKey.trim() !== "") {
            try {
              const urlRes = await api.post("/getObjectSignedUrl", {
                command: "getObjectSignedUrl",
                key: fileKey,
              });
  
              const file_url = urlRes.data;
              if (file_url) {
                urlsObject[post.service_id] = file_url;
              }
            } catch (error) {
              console.error("Error fetching signed URL:", error);
            }
          }
        })
      );
  
      // 💾 Attach URLs to products
      newProducts = newProducts.map((post) => ({
        ...post,
        pdfUrl: urlsObject[post.service_id] || null,
      }));
  
      setProducts((prev) => (refresh ? newProducts : [...prev, ...newProducts]));
  
      if (res.data.lastEvaluatedKey) {
        setLastEvaluatedKey(res.data.lastEvaluatedKey);
      } else {
        setLastEvaluatedKey(null);
      }
    } catch (error) {
      console.error("Error fetching posts", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };
  



 
  







  

 

  


  const handleAddProduct = (product) => {

    setTimeout(() => {
        navigation.navigate('ServiceEnquirydetails', { user_id:product.user_id,enquiry_id:product.enquiry_id  });

    }, 300);
};



  const renderItem= ({ item }) => {
 
    const isHighlighted = item.enquiry_id === enquiryId;
    
    const formattedDate = new Date(item.enquired_on * 1000).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).replace(/ /g, '/');

    const videoExtensions = ['.mp4', '.mov', '.quicktime', '.avi', '.flv', '.wmv', '.mkv', '.webm', '.mpeg'];

const isVideo = item?.fileKey && videoExtensions.some(ext => item.fileKey.endsWith(ext));

    return (
        <TouchableOpacity
          style={[styles.card, isHighlighted && styles.highlightedCard]} // Add highlight style
          activeOpacity={1}
          onPress={() => handleAddProduct(item)}

        >
        <View style={styles.textContainer}>
      
          {/* <View style={styles.row}>
            <Text style={styles.label}>Service name</Text>
            <Text>: </Text>
            <Text style={styles.value}>{item.service_title || "No Title"}</Text>
          </View> */}
          <View style={styles.row}>
            <Text style={styles.label}>Enquired by</Text>
            <Text>: </Text>
            <Text style={styles.value}>{item.first_name} {item.last_name}</Text>
          </View>
      
      
          <View style={styles.row}>
            <Text style={styles.label}>Enquiry description</Text>
            <Text>: </Text>
            <Text style={styles.value}>{item.enquiry_description || "No Description"}</Text>
          </View>
      
          {/* <View style={styles.row}>
            <Text style={styles.label}>Company name</Text>
            <Text>: </Text>
            <Text style={styles.value}>{item.company_name || "N/A"}</Text>
          </View> */}
      
         
          <View style={styles.row}>
            <Text style={styles.label}>Enquired on</Text>
            <Text>: </Text>
            <Text style={styles.value}>{formattedDate || "N/A"}</Text>
          </View>
      
          {item.enquiry_fileKey && item.pdfUrl ? (
  <Text
    style={styles.pdfLink}
    onPress={() => Linking.openURL(item.pdfUrl)}
  >
    View Attachment
  </Text>
) : null}
          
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
 




</View>
    
       
  
      {products.length === 0 && !loading ? (
        <View style={styles.noResultContainer}>
          <Text style={styles.noResultText}>No enquiry found</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          style={styles.productList}
          showsVerticalScrollIndicator={false}
          renderItem={renderItem}
          onScrollBeginDrag={()=>Keyboard.dismiss()}
          keyExtractor={(item, index) => `${item.service_id}-${index}`}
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
                      message="Are you sure you want to delete this enquiry?"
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
imageContainer: {
  width: '30%',
  justifyContent: 'center',  // Center vertically
  alignItems: 'center',      // Center horizontally
  paddingLeft: 10,           // Add padding if needed
},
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
flex:1,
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
    width: '30%',
    fontWeight: 'bold',
    fontSize: 14,
    color: '#333',
  },
  
  value: {
    width: '70%',
    fontSize: 14,
    color: 'black',
  },

  pdfLink:{
color:"#075cab",
textAlign:'center',
margin:10,
fontSize:15,
textDecorationLine:'underline'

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
highlightedCard: {
    borderWidth: 0.5,               // Add a border
    borderColor: '#075cab',          // Set the border color (change as needed)
    borderRadius: 10,             // Optional: adjust border radius to match the card shape
    padding: 5,                   // Optional: adjust padding for better appearance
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
  flexDirection: 'row',
  marginBottom: 6,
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











export default AdminAllServiceEnquries

