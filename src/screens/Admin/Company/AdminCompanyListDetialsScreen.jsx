




import React, { useState, useEffect, useCallback, useRef, useMemo, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Modal, FlatList, Linking, TouchableWithoutFeedback, Keyboard, Pressable, SafeAreaView, RefreshControl, TextInput, ToastAndroid, ActivityIndicator, Share, Alert } from 'react-native';

import { useFocusEffect, useNavigation } from '@react-navigation/native';


import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import FastImage from 'react-native-fast-image';


import api from '../../../apiClient';
import { useTheme } from '../../ThemeContext';


import ImagePreviewModal from '../../../components/ImagePreviewModal';
import CustomProductService from '../../../components/CustomProductService';
import PdfPreviewCard from '../../../components/PdfPreviewCard';
import fetchSignedUrls from '../../../components/fetchSignedUrls';
import { getColorForInitial, getInitials } from '../../../assets/DefaultNames';
import api2 from '../../../apiclient2';



const AdminCompanyListDetialsScreen = ({ route }) => {
  const navigation = useNavigation();
 
  const {theme } = useTheme(); // get current theme and toggle function
  
    const isDark = theme === 'dark';

    const styles = useMemo(() => getStyles(isDark), [isDark]);
  const { userid} = route.params || {};

  const [profile, setProfile] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);

  const [companyPdf, setCompanyPdf] = useState('');


  const [isServiceDropdownVisible, setServiceDropdownVisible] = useState(false);

  const [activeTab, setActiveTab] = useState(null);
  const [isDropdownVisible, setDropdownVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);


    const [selectedMedia, setSelectedMedia] = useState(null);
  
 
  const [isModalVisibleImage, setModalVisibleImage] = useState(false);
    const openImageModal = () => {
      if (imageUrl) {
        setModalVisibleImage(true);
      }
    };
    

  const handleOptionClick = (option) => {
    if (option === 'Contact') {
      setModalVisible(true);
    } else if (option === 'Share') {
      shareJob(userid); // Pass userid correctly
    }
    setDropdownVisible(false);
  };




let lastShareTime = 0;
  const shareJob = async (userid) => {

            const now = Date.now();
  if (now - lastShareTime < 1000) return; // Prevent sharing within 1 second
  lastShareTime = now;
    if (!userid) {
      console.error("UserID is missing");
      return;
    }
  
    try {
      const baseUrl = 'https://bmebharat.com/company/';
      const jobUrl = `${baseUrl}${userid}`; // Ensure no extra spaces
  

      const result = await Share.share({
        message: `Check out this company!\n${jobUrl}`, // Add job link
      });

  
      if (result.action === Share.sharedAction) {
        if (result.activityType) {

        } else {
    
        }
      } else if (result.action === Share.dismissedAction) {
       
      }
    } catch (error) {
      console.error('Error sharing the job:', error);
    }
  };

 





  
  const [products, setProducts] = useState([]);
  const [productDropdownVisible, setProductDropdownVisible1] = useState(false);
  const handleToggleTabproduct= (tab) => {
    if (tab === 'products') {
      setProductDropdownVisible1(!productDropdownVisible);
    }
    setActiveTab(tab);
  };



  const handleToggleTabService= (tab) => {
    if (tab === 'services') {
      setServiceDropdownVisible(!isServiceDropdownVisible);
    }
    setActiveTab(tab);
  };


  const handleProductSelect = (item) => {
    
    setProductDropdownVisible1(false);
    navigation.navigate('ProductDetailsScreen', {
      product_id: item.product_id, // Ensure your API response includes product_id
      companyId: userid,  // This is the company ID you used to fetch products
    });
  };


  const handleServiceSelect1=(item)=>{
    setServiceDropdownVisible(false);
    navigation.navigate('ServicesDetailsScreen', {
      service_id: item.service_id,
      company_id: userid,
    });
  }
  const Allproduct = async () => {
    try {
      const response = await api.post(
        '/getProductsByCompanyId',
        { command: 'getProductsByCompanyId', company_id: userid },
      );

      if (response.data.status === 'success') {
        const productList = response.data.response.map(item => ({
          title: item.title,
          product_id: item.product_id, // Ensure this field is available
        }));
        setProducts(productList);
      }
    } catch (error) {
      ToastAndroid.show("Network error.", ToastAndroid.SHORT);
    }
  };





 


  useFocusEffect(
    useCallback(()=>{
      if (userid) {
        Allservices();
      }
    },[userid])
  )


  useFocusEffect(
    useCallback(()=>{
      if (userid) {
        Allproduct();
      }
    },[userid])
  )

 

  const [modalVisible1, setModalVisible1] = useState(false);

  const actionSheetRef = useRef(null);
  useEffect(() => {
    if (modalVisible1) {
      actionSheetRef.current?.show();
    } else {
      actionSheetRef.current?.hide();
    }
  }, [modalVisible1]);



const [loading,setLoading]=useState(false)



  const formatLastSeen = (timestamp) => {
    if (!timestamp) return "Never";
    
    const now = Math.floor(Date.now() / 1000); // Current time in seconds
    const diff = now - timestamp;
    
    // Convert seconds to appropriate time units
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)} days ago`;
    
    // For longer periods, show the actual date
    const date = new Date(timestamp * 1000);
    return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
  };

  const formatCreatedDate = (timestamp) => {
    if (!timestamp) return "";
    const createdDate = new Date(timestamp * 1000);
    const now = new Date();
    const diffTime = now - createdDate; // milliseconds difference
    
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60)); // hours difference
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)); // days difference
  
    if (diffHours < 24) {
      return diffHours === 0 ? 'Just now' : `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else if (diffDays <= 7) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    } else {
      const day = String(createdDate.getDate()).padStart(2, '0');
      const month = String(createdDate.getMonth() + 1).padStart(2, '0');
      const year = createdDate.getFullYear();
      return `${day}/${month}/${year}`;
    }
  };
  

  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp * 1000);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
  
    return `${day}/${month}/${year}`;
  };
  
  // Helper to calculate days left
  const formatExpiryDate = (timestamp) => {
    if (!timestamp) return "";
    const expiryDate = new Date(timestamp * 1000);
    const day = String(expiryDate.getDate()).padStart(2, '0');
    const month = String(expiryDate.getMonth() + 1).padStart(2, '0');
    const year = expiryDate.getFullYear();
    return `${day}/${month}/${year}`;
  };
  
  const getDaysLeft = (timestamp) => {
    if (!timestamp) return 0;
    const expiryDate = new Date(timestamp * 1000);
    const now = new Date();
    const diffTime = expiryDate - now; // future date - now
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)); // round up days
  };
  const daysLeft = getDaysLeft(profile?.subscription_expires_on);
  const expiryDate = formatExpiryDate(profile?.subscription_expires_on);



  const handleReject = () => {
    Alert.alert(
      'Reject Company',
      `Are you sure you want to reject "${profile.company_name}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: () => {
            api2.post('/approveOrRejectCompany', {
              command: "approveOrRejectCompany",
              bme_Admin_email_id: "bmebharat@gmail.com",
              company_id: profile.company_id,
              admin_approval: "Rejected",
            })
            .then((res) => {
              if (res.data.status === "success") {
                Alert.alert("Company Rejected", `Rejected: ${profile.company_name}`);
                return deleteAccount();
              } else {
                Alert.alert(res.data.errorType, res.data.errorMessage);
              }
            })
            .catch((error) => {
              Alert.alert("Network Error", "Failed to reject the company. Please try again.");
              console.error(error);
            });
          },
        },
      ],
      { cancelable: true }
    );
  };
  
  const deleteAccount = () => {
    api.post(
      '/delete_account_dev',
      {
        command: "delete_account_dev",
        user_phone_number: profile.company_contact_number,
      },
   
      
    )
    .then((deleteResponse) => {
      if (deleteResponse.data.status === "success") {
        Alert.alert("Account Deleted", "The company account has been deleted successfully.");

        navigation.goBack();
      } else {

        Alert.alert(deleteResponse.data.errorType, deleteResponse.data.errorMessage);
      }
    })
    .catch((error) => {
      // console.error("Delete Error", error);
      Alert.alert("Error", "Failed to delete the account.");
    });
  };




  const fetchProfile = async () => {
    setLoading(true)
    try {
      const response = await api.post('/getCompanyDetails', {
        command: "getCompanyDetails",
        company_id: userid
      });

      if (response.data.status === "success") {
        const profileData = response.data.status_message;


        setProfile({
          ...profileData,
          products: profileData.products || [],
          services: profileData.services || []
        });

        if (profileData.fileKey && profileData.fileKey.trim() !== "") {
          try {
         
            const urls = await fetchSignedUrls(
              [{ company_id: profileData.company_id, fileKey: profileData.fileKey }],
              'company_id',
              'fileKey'
            );
            
         setImageUrl(urls[profileData.company_id]); // This will be a string

         
          } catch (error) {
            // console.error("Error fetching signed URL for image:", error);
            setImageUrl(null); // Fallback to default image on error
          }
        } else {
          setImageUrl(null); // No fileKey, set imageUrl to null
        }


        await fetchCompanypdf(profileData.brochureKey);
      }
    } catch (error) {
      // console.error("Error fetching profile", error);
    }finally{
      setLoading(false)
    }
  };


  useFocusEffect(
    React.useCallback(() => {
      if (userid) {
        fetchProfile();
      }
    }, [userid])
  );



  const fetchCompanypdf = async (brochureKey) => {
    try {
      const res = await api.post('/getObjectSignedUrl', {
        command: "getObjectSignedUrl",
        key: brochureKey,
      });
      const url = await res.data;
      if (url) {
        setCompanyPdf(url);
      }
    } catch (error) {
      // console.error("Error getting signed URL for company brochure:", error);
    }
  };






   const [services, setServices] = useState([]);
  const Allservices= async () => {
    // setLoading(true)
    try {
      const response = await api.post(
        '/getServicesByCompanyId',
        { command: 'getServicesByCompanyId', company_id: userid },
  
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
      // setLoading(false)

    }
  };




  const handleViewCompanyPdf = () => {
    if (companyPdf) {
      Linking.openURL(companyPdf).catch(err => console.error("Error opening company brochure PDF:", err));
    }
  };




  if (!profile) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center',backgroundColor:isDark?"black":"white" }}>
        {/* <ActivityIndicator size="large" color="#075cab" /> */}
      </View>
    );
  }
  




  return (

    <SafeAreaView style={styles.container}>
    <View style={{ flexDirection: 'row', justifyContent: "space-between",backgroundColor:isDark?"black":"white"}}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} >
          <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"} />
        </TouchableOpacity>


          {/* Share Option */}
          <TouchableOpacity onPress={() => handleOptionClick('Share')} style={styles.dropdownItemshare}>

            <Icon name="share-variant" size={20} color="#075cab" style={styles.icon} />

            <Text style={styles.dropdownText}>Share</Text>
          </TouchableOpacity>


      </View>

   <View style={styles.dividerMain} />

   {


    loading?(
      <View style={{  color: 'black',backgroundColor:isDark?"black":"white", margin: 'auto', textAlign: "center", marginTop: 300, fontSize: 18, fontWeight: '400'}}>
        <ActivityIndicator    size="large"  color={isDark?"white":"#075cab"} />
      </View>
    ):(


      <ScrollView showsVerticalScrollIndicator={false}   onScrollBeginDrag={()=>{setDropdownVisible(false)}} style={styles.scrollViewContent}
        contentContainerStyle={{ paddingBottom: "20%",paddingTop:10}} 
      >
        
        <TouchableOpacity
  onPress={openImageModal}
  activeOpacity={1}
  style={{paddingHorizontal: 40,  alignItems:"center",justifyContent:'center'}}
>
            {imageUrl ? (
              <FastImage
                source={{ uri: imageUrl }}
                style={styles.detailImage}
                resizeMode='contain'
                onError={() => setImageUrl(null)} // If loading fails, set imageUrl to null
              />
            ) : (
                              <View style={[
  styles.detailImage1, 
  styles.initialsContainer, 
  { backgroundColor: getColorForInitial(getInitials(profile?.company_name)) }
]}>
  <Text style={styles.initialsText}>
    {getInitials(profile?.company_name)}
  </Text>
</View>
            )}
          </TouchableOpacity>
      
        <View style={[styles.detailsContainer]}>
          {/* Profile Details */}
          <View style={styles.title1}>
            <Text style={styles.label}>Company     </Text>
            <Text style={styles.colon}>:</Text>

            <Text style={styles.value}>{(profile.company_name || "").trimStart().trimEnd()}</Text>
          </View>
     
          <View style={styles.title1}>
            <Text style={styles.label}>Registration</Text>
            <Text style={styles.colon}>:</Text>

            <Text style={styles.value}>{(profile.business_registration_number || "").trimStart().trimEnd()}</Text>
          </View>
                 <View style={styles.title1}>
            <Text style={styles.label}>Contact number</Text>
            <Text style={styles.colon}>:</Text>

            <Text style={styles.value}>{(profile.company_contact_number || "").trimStart().trimEnd()}</Text>
          </View>
                <View style={styles.title1}>
            <Text style={styles.label}>Profile      </Text>
            <Text style={styles.colon}>:</Text>

            <Text style={styles.value}>{profile.select_your_profile || ""}</Text>
          </View>
          <View style={styles.title1}>
            <Text style={styles.label}>Category      </Text>
            <Text style={styles.colon}>:</Text>

            <Text style={styles.value}>{profile.category || ""}</Text>
          </View>
          <View style={styles.title1}>
            <Text style={styles.label}>City              </Text>
            <Text style={styles.colon}>:</Text>

            <Text style={styles.value}>{profile.company_located_city || ""}</Text>
          </View>


          <View style={styles.title1}>
            <Text style={styles.label}>State            </Text>
            <Text style={styles.colon}>:</Text>

            <Text style={styles.value}>{profile.company_located_state || ""}</Text>
          </View>
          {profile.company_address?.trim() ? (
  <View style={styles.title1}>
    <Text style={styles.label}>Address</Text>
    <Text style={styles.colon}>:</Text>
    <Text style={styles.value}>{profile.company_address.trim()}</Text>
  </View>
) : null}


          {profile.Website?.trim() ? (
  <View style={styles.title1}>
    <Text style={styles.label}>Website</Text>
    <Text style={styles.colon}>:</Text>
    <Text style={styles.value}>{profile.Website.trim()}</Text>
  </View>
) : null}


              <View style={styles.title1}>
      <Text style={styles.label}>Company Created On</Text>
      <Text style={styles.colon}>:</Text>
      <Text style={styles.value}>{formatCreatedDate(profile.company_created_on)}</Text>
    </View>


    <View style={styles.title1}>
                <Text style={styles.label}>Last seen</Text>
                <Text style={styles.colon}>:</Text>

                <Text style={styles.value}>  {formatLastSeen(profile.last_seen)}</Text>
              </View>

    {/* New Subscription Expires On */}
    <View style={styles.title1}>
  <Text style={styles.label}>Subscription Expires On</Text>
  <Text style={styles.colon}>:</Text>
  <Text style={styles.value}>
    {daysLeft > 0 
      ? `${expiryDate} (${daysLeft} day${daysLeft > 1 ? 's' : ''} left)`
      : `Subscription Expired (${expiryDate})`
    }
  </Text>
</View>
{profile.company_description?.trim() ? (
  <View style={[styles.title1, { textAlign: 'justify' }]}>
    <Text style={styles.label}>Description</Text>
    <Text style={styles.colon}>:</Text>
    <Text style={[styles.value, { textAlign: 'justify' }]}>{profile.company_description.trim()}</Text>
  </View>
) : null}


{
                profile?.brochureKey && companyPdf && (
                
                  <PdfPreviewCard resumeUrl={companyPdf} resumeKey={profile.brochureKey} />
                )
              }


          {/* Product & Service Buttons (Same Row) */}
          <View style={styles.rowContainer}>
          <TouchableOpacity
  activeOpacity={1}
  style={[styles.tabButton, activeTab === 'products' && styles.activeTabButton]}
  onPress={() => handleToggleTabproduct('products')}
>
  <Text style={styles.tabButtonText}>Products</Text>
</TouchableOpacity>




            <TouchableOpacity
              activeOpacity={1}

              style={[styles.tabButton, activeTab === 'services' && styles.activeTabButton]}
             
              onPress={() => handleToggleTabService('services')}
            >
              <Text style={styles.tabButtonText}>Services</Text>
            </TouchableOpacity>
          </View>

        <View style={{flexDirection:'row',justifyContent:'space-between'}}>
                  <TouchableOpacity onPress={handleReject} style={[styles.approveButton]}>
               <Text style={[styles.approveButtonText,{color:"#FF0000"}]}>Reject</Text>
                </TouchableOpacity>
     <TouchableOpacity style={styles.approveButton}    onPress={() => navigation.navigate('AdminCompanyUpadte', { profile: profile, imageUrl })}>
         <Text style={[styles.approveButtonText,{color:"#075cab"}]}>Edit</Text>
              </TouchableOpacity>
         
        </View>
 

        </View>

       
   

    
      </ScrollView>
    )
   }
  

  

<ImagePreviewModal
        isVisible={isModalVisibleImage}
        onClose={() => setModalVisibleImage(false)}
        imageUrl={imageUrl}
    
    
      />

<CustomProductService
  visible={isServiceDropdownVisible}
  onClose={() => setServiceDropdownVisible(false)}
  data={services}
  onSelect={handleServiceSelect1}
  emptyMessage="No services available"
  isDark={isDark}
  styles={styles}
/>

<CustomProductService
  visible={productDropdownVisible}
  onClose={() => setProductDropdownVisible1(false)}
  data={products}
  onSelect={handleProductSelect}
  emptyMessage="No products available"

/>
   



   
    </SafeAreaView>

  );
};

const getStyles = (isDark) =>StyleSheet.create({
  container: {
    flex: 1,

    backgroundColor:isDark?"black":"white",
  },
 
   dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},




  backButton: {
    alignSelf: 'flex-start',
    padding:10,
 
    
    


  },
  pdfButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
backgroundColor:isDark?"black":"white",
    borderRadius: 5,
    marginTop: 15,
    alignSelf: 'center',
    borderWidth: 0.5,
    borderColor: isDark?"white":"#075cab",
  },
  pdfButtonText: {
    color: isDark?"white":"#075cab",

    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
  },




  title1: {
    flex: 1,
    justifyContent: 'space-between',
    flexDirection: 'row',  // Align label and detail in a row
    alignItems: 'center',  // Center the items vertically
    marginVertical: 8,
    elevation: 3, // Android shadow
  backgroundColor:isDark?"black":"white",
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
    marginHorizontal: 10
  },

  scrollViewContent:{
elevation:1,
backgroundColor:isDark?"black":"white",
  },
  title: {
    flex: 1,
    justifyContent: 'space-between',
    flexDirection: 'row',  // Align label and detail in a row
    alignItems: 'center',  // Center the items vertically
    marginVertical: 4,
    paddingHorizontal: 5,
    paddingVertical: 5,

  },


  label: {
    flex: 1, // Take up available space
    color: isDark?"white":"black",
    fontWeight: '500',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
    alignSelf: 'flex-start',

  },

  colon: {
    width: 20, // Fixed width for the colon
    textAlign: 'center', // Center the colon
    color: isDark?"white":"black",
    fontWeight: '500',
    fontSize: 15,
    alignSelf: 'flex-start',

  },


  dropdownContainer1: {
    position: 'absolute',
    top: 45,
    right: 19,
 backgroundColor:isDark?"black":"white",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 10,
    elevation: 5,
    zIndex: 1,
  },



  icon: {
    marginRight: 5,
    color: isDark?"white":"#075cab",
  },
  dropdownItemshare: {
    flexDirection: 'row',
    alignItems: 'center',
paddingHorizontal:10
  },
  dropdownText: {
    fontSize: 15,
    fontWeight:'500',
    color: isDark?"white":"#075cab",

  },
  dropdownTextContact: {
    fontSize: 15,
    fontWeight:'500',
    color: isDark?"white":"#075cab",
textDecorationLine:'underline',
textAlign:'center',
alignSelf:'center',
justifyContent:'center'
    
  },
  dropdownItemcontact:{
    flexDirection: 'row',

paddingVertical:20,
justifyContent:'center'
  },


  value: {
    flex: 2, // Take the remaining space
    flexShrink: 1,
    color: isDark?"white":"black",


    fontWeight: '400',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
    alignSelf: 'flex-start',
  },
  label2: {
    fontWeight: '500',
    color: isDark?"white":"black",


    fontSize: 15,
  },

 


 



  detailImage: {
    width: '100%',
    height: 250,
    borderRadius: 8,
    marginBottom: 20,
  
   
  },
   initialsContainer: {
    backgroundColor: '#cccccc', // or any color you prefer
    justifyContent: 'center',
    alignItems: 'center',
  
  },
  detailImage1:{
   width: 140,
    height: 140,
    borderRadius: 100,
        marginBottom: 20,
        backgroundColor: '#cccccc', // or any color you prefer
    justifyContent: 'center',
    alignItems:"center"
},

  initialsText: {
    fontSize: 40,
    fontWeight: '500',
    color: '#ffffff', // text color
  },
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
    marginBottom: 5,

  },
  tabButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  

backgroundColor:isDark?"black":"white",
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.5,
 

borderColor:isDark?"white":"#075cab",
  },
  activeTabButton: {
  backgroundColor:isDark?"black":"#fff",
    // color:'white'
  },
    approveButton:{
    paddingVertical: 5,  // Adjust padding for the desired button height
    paddingHorizontal: 5, // Adjust padding to fit icon and text nicely
    justifyContent: "center",
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 20,
    borderRadius: 5,
    width: 'auto', // Ensure it doesn't take full width
    alignSelf: 'center',
    minWidth: 120, // Optional: ensures a minimum size for the button
    maxWidth: 200, 
  },

    approveButtonText:{
    color: "#075cab",
    fontSize: 16,
    fontWeight: '900',
    marginLeft: 5,
    alignSelf:'center'



  },

  tabButtonText: {
    color: isDark?"white":"#075cab",

    fontSize: 15,
    fontWeight: '500',
  },


  activeTabButtonText: {
    color: 'white', // White text when active
  },

 

});


export default AdminCompanyListDetialsScreen

