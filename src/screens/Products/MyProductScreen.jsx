

import { StyleSheet, Text, View, Image, FlatList, TouchableOpacity, ActivityIndicator, SafeAreaView, TextInput, ToastAndroid, RefreshControl, Keyboard } from 'react-native';
import React, { useState, useEffect, useRef, useCallback, useContext, useMemo } from 'react';
import axios from 'axios';

import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import default_image from '../../images/homepage/buliding.jpg'

import Message from '../../components/Message';
import api from '../../apiClient';
import { UserContext } from '../../UserContext';
import { useDispatch } from 'react-redux';
import { deleteProduct } from '../../ProductSlice';
import { useTheme } from '../ThemeContext';
import fetchSignedUrls from '../../components/fetchSignedUrls';
const MyProductScreen = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);



   const {theme } = useTheme(); // get current theme and toggle function
      
        const isDark = theme === 'dark';
    
        const styles = useMemo(() => getStyles(isDark), [isDark]);

  const [refreshing, setRefreshing] = useState(false);

  const [modalVisible, setModalVisible] = useState(false); // State to control the modal visibility
  const [modalTitleDelete, setModalTitleDelete] = useState('');
  const [modalMessageDelete, setModalMessageDelete] = useState('')
 
  const [selectedProductId, setSelectedProductId] = useState(null); 

  
const handleRefresh = async () => {
  setRefreshing(true);

  setLastEvaluatedKey(null); // Reset pagination
  setProducts([]); // Clear current products

  await fetchProducts(); // Fetch fresh data
  setRefreshing(false);
};


const handleDelete1 = (productId) => {
  setModalTitleDelete('Confirm Deletion');
  setModalMessageDelete(
    "Are you sure you want to delete this product?"
  );
  setSelectedProductId(productId); // Store product ID for deletion
  setModalVisible(true);
};
const [resendToastShown, setResendToastShown] = useState(false);
// Handle deletion confirmation
const onDeleteConfirm = async () => {
  if (resendToastShown) return; // prevent repeated messages

  setResendToastShown(true);
  setTimeout(() => setResendToastShown(false), 5000); // allow next toast after 5 sec


  if (!selectedProductId) return;

  try {
    // Find the product to get file keys
    const productToDelete = products.find(p => p.product_id === selectedProductId);

    if (!productToDelete) {
     
      return;
    }

    // Collect all file keys (images & videos)
    const fileKeys = [
      ...(productToDelete.images || []), 
      ...(productToDelete.videos || []),
      ...(productToDelete.files || []),
    ];

    // Step 1: Delete files from S3
    for (const keyToDelete of fileKeys) {
      try {
        const response = await api.post(`/deleteFileFromS3`, {
          command: 'deleteFileFromS3',
          key: keyToDelete,
        });


        if (response.data.statusCode === 200) {
          // ToastAndroid.show("Media deleted successfully.", ToastAndroid.SHORT);
        } else {
     
        }
      } catch (error) {
       
      }
    }

    // Step 2: Delete the product
    const requestData = {
      command: "deleteProduct",
      product_id: selectedProductId,
    };

    const res = await api.post(`/deleteProduct`, requestData
    );

    if (res.data.status === "success") {
      ToastAndroid.show("Product successfully deleted", ToastAndroid.SHORT);
      setProducts(prevProducts =>
        prevProducts.filter(product => product.product_id !== selectedProductId)
      );
      dispatch(deleteProduct(selectedProductId));

          
    } else {
      
    }
  } catch (error) {
  
  } finally {
    // Close modal after deletion (success or failure)
    setModalVisible(false);
    setSelectedProductId(null);
  }
};

const dispatch=useDispatch()
// Handle cancellation
const onCancel = () => {
  setModalVisible(false);
  setSelectedProductId(null);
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
      command: "getProductsByCompanyId",
      company_id: userId,
      limit: 10,
    };

    if (lastKey) {
      requestData.lastEvaluatedKey = lastKey;
    }

    const res = await api.post(`/getProductsByCompanyId`, requestData);

    let newProducts = res.data.response || [];

    // Sort products by created_at (newest first)
    newProducts = newProducts.sort((a, b) => b.created_at - a.created_at);

    // Fetch signed URLs for images and videos
    const mediaUrls = {};

    await Promise.all(
      newProducts.map(async (product) => {
        mediaUrls[product.product_id] = { images: [], videos: [] };

        // Fetch image URLs
        if (product.images?.length > 0) {
          const imageKeys = product.images;
          const imageSignedUrls = await fetchSignedUrls(
            imageKeys.map(key => ({ id: key, fileKey: key })),
            'id',
            'fileKey'
          );
          mediaUrls[product.product_id].images = imageKeys.map(key => imageSignedUrls[key]);
        }

        // Fetch video URLs
        if (product.videos?.length > 0) {
          const videoSignedUrls = await fetchSignedUrls(
            product.videos.map(key => ({ id: key, fileKey: key })),
            'id',
            'fileKey'
          );
          mediaUrls[product.product_id].videos = Object.values(videoSignedUrls);
        }
      })
    );

    // Update state
    setProducts(refresh ? newProducts : (prev) => [...prev, ...newProducts]);
    setMediaUrls(prevUrls => ({ ...prevUrls, ...mediaUrls }));

    setLastEvaluatedKey(res.data.lastEvaluatedKey || null);
  } catch (error) {
    // Optionally handle error
  } finally {
    setLoading(false);
    setLoadingMore(false);
  }
};




const getSlicedTitle1 = (title) => {
  const maxLength = 100;
  if (title.length > maxLength) {
    return title.slice(0, maxLength).trim() + '...';
  }
  return title;
};
 
  
  const [mediaUrls, setMediaUrls] = useState({});



  
  

  const navigateToDetails = (job) => {

    navigation.navigate('ProductDetailsScreen', {
      product_id: job.product_id,
    company_id:job.company_id

    });
  };
  

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={1}
      onPress={() => navigateToDetails(item)}
    >
     <View style={styles.imageContainer}>
      <Image
        source={
          mediaUrls[item.product_id]?.images.length > 0
            ? { uri: mediaUrls[item.product_id].images[0] }
            : default_image
        }
        style={styles.productImage}
        resizeMode="contain"
      />
      </View>
  
      {/* Right Side: Content */}
      <View style={styles.cardContent}>
    
        <Text style={styles.title} numberOfLines={1}>{getSlicedTitle1(item.title)} </Text>
          <Text style={styles.subcategory} numberOfLines={1} >{getSlicedTitle1(item.category)}</Text>
            
                  
         <Text style={styles.subcategory} numberOfLines={1}>
         {getSlicedTitle1(item.description)}

</Text>
          <Text style={styles.price}>
  {item.price ? `₹ ${item.price}` : 'Undefined'}
</Text>

                          


    
        <View style={styles.buttonContainer}>
          {userId === item.company_id && (
            <>
              {/* Edit Button with Icon */}
              <TouchableOpacity
                style={[styles.button, styles.editButton]}
                onPress={() =>
                  navigation.navigate('ProductUpdateScreen', {
                    post: item,
                    images: mediaUrls[item.product_id]?.images || [],
                    videos: mediaUrls[item.product_id]?.videos || [],
                  })
                }
              >
                <View style={styles.buttonContent}>
                <Icon name="pencil" size={18} style={styles.editIcon} />
                  <Text style={styles.buttonText}>Edit</Text>
               
                </View>
              </TouchableOpacity>
  
              {/* Delete Button with Icon */}
              <TouchableOpacity
                style={[styles.button, styles.deleteButton]}
                onPress={() => handleDelete1(item.product_id)}
              >
                <View style={styles.buttonContent}>
                <Icon name="delete" size={18} style={styles.deleteIcon} />
                  <Text style={[styles.buttonText,{color: isDark?"white":"#FF0000",}]}>Delete</Text>
              
                </View>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
  
  
  const renderFooter = () => {
    if (!loadingMore) return null;
    return <ActivityIndicator size="large" color={isDark?"white":"#075cab"}  style={{ marginVertical: 10 }} />;
  };
  
  return (
    <SafeAreaView style={styles.container}>
  <View style={styles.headerContainer}>
  {/* Back Button (Left Side) */}
  <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
    <Icon name="arrow-left" size={24}    color={isDark?"white":"#075cab"} />
  </TouchableOpacity>




 




  <TouchableOpacity
                style={[styles.buttonAdd]}
                onPress={() => navigation.navigate('CreateProductScreen')}
              >
               
                       <View style={styles.iconContainerpost}>
                                                           <Icon name="plus-circle-outline" size={18} color={isDark?"white":"#075cab"}  />
                                                           </View>
                  <Text style={styles.addProductText}>Add product</Text>
          
              </TouchableOpacity>
</View>
    



    
     <View style={styles.dividerMain} />
  
  
      {products.length === 0 && !loading ? (
        <View style={styles.noResultContainer}>
          <Text style={styles.noResultText}>No products found</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          style={styles.productList}
          showsVerticalScrollIndicator={false}
          renderItem={renderItem}
          onScrollBeginDrag={()=>Keyboard.dismiss()}
          keyExtractor={(item, index) => `${item.product_id}-${index}`}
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



      <Message
  visible={modalVisible}
  onCancel={onCancel}
  onOk={onDeleteConfirm}
  title={modalTitleDelete}
  message={modalMessageDelete}
  iconType="warning"
/>
    </SafeAreaView>
  );
  
}
const getStyles = (isDark) =>StyleSheet.create({
    container: {
      flex: 1,
   backgroundColor:isDark?"black":"white",
    },
    circle: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#075cab",
      backgroundColor:isDark?"black":"#075cab",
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
      color: isDark?"white":"#075cab",

      fontSize: 15,
      marginRight: 5,
     fontWeight: '500', 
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
   width: 100,
height: 100,

marginRight: 20,
  },
  imageContainer:{
width: '30%',
justifyContent: 'flex-start',
alignItems: 'flex-start',
marginLeft:2
},
  price:{
fontSize: 15,
color: isDark?"white":"black",


},
  cardContent: {
    width: '70%',
    justifyContent: 'space-between',
  
    paddingLeft: 15,
    gap: 5,
  
  },
  company: {
    fontSize: 16,
    fontWeight: 'bold',

    color: isDark?"white":"#333",
  },
  companyCategory: {
    fontSize: 14,

    color: isDark?"white":"#666",
    marginTop: 4,
  },
  row: {
  
    alignItems: 'flex-start',
  
  },
  title: {
    fontSize: 15,
  fontWeight: '500',

  color: isDark?"white":"#222",
  
  },
  subcategory: {

    fontSize: 15,
     color: isDark?"gray":"#777",

  
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 5,
    marginLeft: 10,
       backgroundColor:isDark?"black":"#fff",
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

     
        backgroundColor:isDark?"black":"#whitesmoke",

  },

  editButton: {
backgroundColor:isDark?"black":"white",
  },
  deleteButton: {
backgroundColor:isDark?"black":"white",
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
    color: '#FF0000',
    color: isDark?"white":"#FF0000",
    marginRight: 5,
  },
  
    headerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor:isDark?"black":"white",
      padding:10
 
    },
       dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},


    backButton: {
      // padding: 10,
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
      color: isDark?"white":"black",
      fontSize: 18,
    },
    productList: {
      paddingHorizontal: 0,
     margin:10,
     top:3
    },
  });


export default MyProductScreen



