



import { StyleSheet, Text, View,  FlatList, TouchableOpacity, ActivityIndicator, SafeAreaView, TextInput, ToastAndroid, RefreshControl, Keyboard, Linking } from 'react-native';
import React, { useState, useCallback, useContext, useMemo } from 'react';


import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';




import api from '../../apiClient';
import { UserContext } from '../../UserContext';
import { useTheme } from '../ThemeContext';
import PdfPreviewCard from '../../components/PdfPreviewCard';
import DocumentPreview from '../../components/DocumentPreview';
import fetchSignedUrls from '../../components/fetchSignedUrls';
import { getTimeDisplay } from '../../components/Utils';






const MyServiceEnquiryCompany = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);


  const [refreshing, setRefreshing] = useState(false);

const {userId}=useContext(UserContext)
const route=useRoute()
const {serviceId,enquiryId}=route.params
  
 
  
const handleRefresh = async () => {
  setRefreshing(true);

  setLastEvaluatedKey(null); // Reset pagination
  setProducts([]); // Clear current products

  await fetchProducts(); // Fetch fresh data
  setRefreshing(false);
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
  

    const urlsObject = await fetchSignedUrls(newProducts, 'service_id', 'enquiry_fileKey');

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
  



 
  


  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);



  

  const handleAddProduct = (product) => {

    setTimeout(() => {
        navigation.navigate('ServiceEnquirydetails', { user_id:product.user_id,enquiry_id:product.enquiry_id  });

    }, 300);
};



  const renderItem= ({ item }) => {

    const isHighlighted = item.enquiry_id === enquiryId;



 

    return (
        <TouchableOpacity
          style={[styles.card, isHighlighted && styles.highlightedCard]} // Add highlight style
          activeOpacity={1}
          onPress={() => handleAddProduct(item)}

        >
        <View style={styles.textContainer}>
      
  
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
      
       
         
          <View style={styles.row}>
            <Text style={styles.label}>Enquired on</Text>
            <Text>: </Text>
            <Text style={styles.value}>{getTimeDisplay(item.enquired_on) || "N/A"}</Text>
          </View>




{item.enquiry_fileKey
  ? item.enquiry_fileKey.toLowerCase().endsWith('.pdf') ? (
      <PdfPreviewCard
        resumeUrl={item.pdfUrl}
        resumeKey={item.enquiry_fileKey}
      />
    ) : (
      <DocumentPreview
        documentUrl={item.pdfUrl}
        fileKey={item.enquiry_fileKey}
        isDark={isDark}
      />
    )
  : null}

          
        </View>
      </TouchableOpacity>
      

      
    );
  };
  
  const renderFooter = () => {
    if (!loadingMore) return null;
    return <ActivityIndicator size="small"  color={isDark?"white":"#FF0000"}  style={{ marginVertical: 10 }} />;
  };
  
  return (




    <SafeAreaView style={styles.container}>
  <View style={styles.headerContainer}>
  {/* Back Button (Left Side) */}
  <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
    <Icon name="arrow-left" size={24}  color={isDark?"white":"#075cab"} />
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
  marginLeft: 10,
  color: isDark?"white":"gray",
  fontWeight: "450"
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
     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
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
    fontSize: 15,
       fontWeight: '400',
    color: isDark?"white":"black",
  },
row: {
  flexDirection: 'row',
  marginBottom: 5,
  alignItems: 'flex-start',
},
  pdfLink:{
    color: isDark?"white":"#075cab",

textAlign:'center',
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


    buttonContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
     
      marginTop: 10,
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









export default MyServiceEnquiryCompany
