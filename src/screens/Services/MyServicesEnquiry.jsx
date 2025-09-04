



import { StyleSheet, Text, View, Image, FlatList, TouchableOpacity, ActivityIndicator, SafeAreaView, TextInput, ToastAndroid, RefreshControl, Keyboard, Linking } from 'react-native';
import React, { useState, useEffect, useRef, useCallback, useContext, useMemo } from 'react';


import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import default_image1 from '../../images/homepage/image.jpg'


import Message from '../../components/Message';


import api from '../../apiClient';
import { UserContext } from '../../UserContext';
import { useTheme } from '../ThemeContext';
import fetchSignedUrls from '../../components/fetchSignedUrls';
import { getTimeDisplay } from '../../components/Utils';






const MyServicesEnquiry = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [thumbnailKeyToDelete, setThumbnailKeyToDelete] = useState(null);
  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';
  
  const styles = useMemo(() => getStyles(isDark), [isDark]);

  const [refreshing, setRefreshing] = useState(false);
  const [fileKeyToDelete, setFileKeyToDelete] = useState(null);
const {userId}=useContext(UserContext)

  const [postToDelete, setPostToDelete] = useState(null);

  
const handleRefresh = async () => {
  setRefreshing(true);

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
      command: "getEnquiredServices",
      user_id: userId,
      limit: 10,
    };

    if (lastKey) {
      requestData.lastEvaluatedKey = lastKey;
    }


    const res = await api.post('/getEnquiredServices', requestData, {
 
    });



    let newProducts = res.data.response || [];

    newProducts.sort((a, b) => b.posted_on - a.posted_on);

    // Fetch signed image URLs
    const urlsObject = await fetchSignedUrls(newProducts, 'service_id', 'enquiry_fileKey');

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
      // navigation.navigate('ServiceEnquirydetails', { user_id:product.user_id,enquiry_id:product.enquiry_id  });
      navigation.navigate('ServicesDetailsScreen', {
        service_id: product.service_id,
        company_id:product.company_id 
  
      });
  }, 300);
};








 const renderItem= ({ item }) => {
 


    return (
        <TouchableOpacity
          style={[styles.card]} // Add highlight style
          activeOpacity={1}
          onPress={() => handleAddProduct(item)}

        >
        <View style={styles.textContainer}>
      
        <View style={styles.row}>
            <Text style={styles.label}>Company name</Text>
            <Text>: </Text>
            <Text style={styles.value}>{item.company_name || "N/A"}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Service name</Text>
            <Text>: </Text>
            <Text style={styles.value}>{item.service_title || "No Title"}</Text>
          </View>
      
          <View style={styles.row}>
            <Text style={styles.label}>Enquiry description</Text>
            <Text>: </Text>
            <Text style={styles.value}>{item.enquiry_description || "No Description"}</Text>
          </View>
      
     

      
          <View style={styles.row}>
            <Text style={styles.label}>Enquired on</Text>
            <Text>: </Text>
            <Text style={styles.value}>{getTimeDisplay(item.enquired_on) || "N/A"}</Text>
          </View>
      
        

                     <View style={styles.buttonContainer}>
              
            <Text
              style={styles.pdfLink}
              onPress={()=>{navigation.navigate('ServiceEnquirydetails', { user_id:item.user_id,enquiry_id:item.enquiry_id  });}}
            >
              View Enquiry
            </Text>




            <TouchableOpacity
              style={[styles.button, styles.deleteButton]}
              onPress={() => handleDelete(item.service_id, item.enquiry_fileKey, item.thumbnail_fileKey)}
            >
              <Icon name="delete" size={20}  color={isDark?"white":"#FF0000"} />
              <Text style={styles.deleteButtonText}>Revoke</Text>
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
    <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"} 

/>
  </TouchableOpacity>






</View>
    
       
<View style={styles.dividerMain} />

  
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
           title="Confirmation"  
                 iconType="warning"    
                      message="Are you sure you want to revoke this enquiry?"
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
     backgroundColor:isDark?"black":"#fff",
    elevation: 8, 
    shadowColor: '#000',
    shadowOpacity: 0.12, 
    shadowRadius: 10, 
    shadowOffset: { width: 0, height: 4 }, 
  },
  addProductText: {
    color: isDark?"white":"#075cab",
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

  backgroundColor:isDark?"black":"#f0f0f0",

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
  color: isDark?"white":"black",
  fontWeight: '400',
},

downtext: {
  fontSize: 15,
    fontWeight: "450",
  marginLeft: 10,
  color: isDark?"white":"gray",

},


editButton: {
  flexDirection: 'row',
  alignItems: 'center',
  marginRight: 10,
},
editButtonText: {
  marginLeft: 5,
  fontSize: 16,
  color: isDark?"white":"#075cab",
},
deleteButtonText: {
  fontSize: 15,
    fontWeight: "500",
  color: isDark?"white":"#FF0000",
},

card: {
  flexDirection: 'row',
  backgroundColor:isDark?"black":"#fff",
  borderRadius: 10,
  padding: 10,
marginBottom: 7,

  borderWidth: 0.6,
  borderColor: '#ccc',

},







  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor:isDark?"black":"whitesmoke",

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

    backgroundColor:isDark?"black":"#075cab",
    alignItems: 'center', // Center the icon horizontally
    justifyContent: 'center', // Center the icon vertically
    elevation: 5, // Add shadow for Android
    shadowColor: '#000', // Shadow color for iOS
    shadowOffset: { width: 0, height: 2 }, // Shadow offset for iOS
    shadowOpacity: 0.3, // Shadow opacity for iOS
    shadowRadius: 4, // Shadow radius for iOS
  },
  
  label: {
    width: '30%',
    fontWeight: '500',
    fontSize: 15,
    color: '#333',
    color: isDark?"white":"#333",
  
  },
  
  value: {
    width: '70%',
    fontSize: 14,
    fontWeight:'400',
    color: isDark?"white":"black",
  },
row: {
  flexDirection: 'row',
  marginBottom: 5,
  alignItems: 'flex-start',
},
  pdfLink:{
    color: isDark?"white":"#075cab",
fontWeight:"500",
// textAlign:'center',
// margin:10,
fontSize:15,
// textDecorationLine:'underline'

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
   dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},


    buttonContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
     
      marginTop: 5,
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
    button1: {
      flexDirection: 'row',
      alignItems: 'center',
      // paddingVertical: 8,
      // paddingHorizontal: 12,
      borderRadius: 5,
      marginLeft: 10,
          // backgroundColor: '#ffffff',
      // elevation: 2, 
      // shadowColor: '#000',
      // shadowOpacity: 0.12, 
      // shadowRadius: 10, 
      // shadowOffset: { width: 0, height: 4 }, 
    },
 
  
   
    deleteButton: {
   backgroundColor:isDark?"black":"white",
    },
    buttonContent: {
      flexDirection: 'row',
      alignItems: 'center',
    },
  
  
   
    

});









export default MyServicesEnquiry
