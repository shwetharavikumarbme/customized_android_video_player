

import React, { useState, useEffect, useCallback, useRef, useContext, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Modal, FlatList, Linking, TouchableWithoutFeedback, Keyboard, Pressable, SafeAreaView, RefreshControl, TextInput, ToastAndroid, ActivityIndicator } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import default_image from '../../images/homepage/buliding.jpg'

import RNRestart from 'react-native-restart';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FastImage from 'react-native-fast-image';
import Message from '../../components/Message';

import { EventRegister } from "react-native-event-listeners";
import api from '../../apiClient';
import { UserContext } from '../../UserContext';
import { useTheme } from '../ThemeContext';
import ImagePreviewModal from '../../components/ImagePreviewModal';
import CustomProductService from '../../components/CustomProductService';
import PdfPreviewCard from '../../components/PdfPreviewCard';
import OtpDeleteModal from '../../components/OtpDeleteModal';
import fetchSignedUrls from '../../components/fetchSignedUrls';
import { getColorForInitial, getInitials, typography } from '../../assets/DefaultNames';


const CompanyProfileScreen = ({ route }) => {
  const navigation = useNavigation();


  const { theme } = useTheme(); // get current theme and toggle function

  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);

  const [profile, setProfile] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);

  const [companyPdf, setCompanyPdf] = useState('');

  const [isModalVisibleImage, setModalVisibleImage] = useState(false);



  const [activeTab, setActiveTab] = useState(null);

  const [isModalVisible, setIsModalVisible] = useState(false);



  const [phoneNumber, setPhoneNumber] = useState('');





  const [isLogoutModalVisible, setLogoutModalVisible] = useState(false);



  const { userId } = useContext(UserContext)


  const [products, setProducts] = useState([]);
  const [services, setservices] = useState([]);
  const [productDropdownVisible, setProductDropdownVisible1] = useState(false);
  const [isServiceDropdownVisible, setServiceDropdownVisible] = useState(false);
  const handleToggleTabproduct = (tab) => {
    if (tab === 'products') {
      setProductDropdownVisible1((prev) => !prev); // Toggle product dropdown
      setServiceDropdownVisible(false); // Close services dropdown
    }
    setActiveTab(tab);
  };


  const handleToggleTabServices = (tab) => {
    if (tab === 'services') {
      setServiceDropdownVisible((prev) => !prev); // Toggle services dropdown
      setProductDropdownVisible1(false); // Close product dropdown
    }
    setActiveTab(tab);
  };



  const handleProductSelect = (item) => {

    setProductDropdownVisible1(false);
    navigation.navigate('ProductDetailsScreen', {
      product_id: item.product_id, // Ensure your API response includes product_id
      company_id: userId,  // This is the company ID you used to fetch products
    });
  };

  const handleServiceSelect2 = (item) => {

    setServiceDropdownVisible(false);
    navigation.navigate('ServicesDetailsScreen', {
      service_id: item.service_id, // Ensure your API response includes product_id
      company_id: userId,  // This is the company ID you used to fetch products
    });
  };


  const Allproduct = async () => {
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
        setProducts(productList);
      }
    } catch (error) {
      ToastAndroid.show("Network error.", ToastAndroid.SHORT);
    }
  };



  const AllService = async () => {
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

        setservices(productList);
      }
    } catch (error) {
      ToastAndroid.show("Network error.", ToastAndroid.SHORT);
    }
  };



  useFocusEffect(
    useCallback(() => {
      if (userId) {
        AllService();
      }
    }, [userId])
  )

  useFocusEffect(
    useCallback(() => {
      if (userId) {
        Allproduct();
      }
    }, [userId])
  )



  const fetchProfile1 = async () => {
    try {
      const response = await api.post(
        '/getCompanyDetails',
        { command: 'getCompanyDetails', company_id: userId },

      );

      if (response.data.status === 'success' && response.data.status_message) {

        const { company_contact_number } = response.data.status_message;
        if (company_contact_number) {
          setPhoneNumber(company_contact_number);

        } else {

        }
      } else {

      }

    } catch (error) {

    
      ToastAndroid.show("network error.", ToastAndroid.SHORT);

    }
  };




  useEffect(() => {
    const listener = EventRegister.addEventListener("profileUpdated", () => {

      fetchProfile();  // Fetch and log updated profile
    });

    return () => EventRegister.removeEventListener(listener); // Cleanup on unmount
  }, [userId]);

  const handleLogout = () => {
    setLogoutModalVisible(true);
  };







  const [loading, setLoading] = useState(false)



  const intervalRef = useRef(null);




const handleLogoutConfirm = async () => {
  try {
    // 🛑 Clear session checking interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    const sessionData = await AsyncStorage.getItem('userSession');

    if (sessionData) {
      const parsedSessionData = JSON.parse(sessionData);
      if (userId) {
        try {
          const lastSeenResponse = await api.post('/updateLastSeen', {
            command: 'updateLastSeen',
            user_id: userId,
          });
         
        } catch (updateError) {
    
        }
      }

      if (parsedSessionData.sessionId) {
        const response = await api.post('logoutUserSession', {
          command: 'logoutUserSession',
          session_id: parsedSessionData.sessionId,
        });

        if (response.data.statusCode === 200) {
          ToastAndroid.show("Logged out successfully.", ToastAndroid.SHORT);
        }
      }
    }

    // ✅ Clear all storage
    await AsyncStorage.multiRemove([
      'CompanyUserData',
      'CompanyUserlogintimeData',
      'sessionId',
      'userSession',
    ]);
    await AsyncStorage.clear();

  
    RNRestart.Restart();

  } catch (error) {

  } finally {
    setLogoutModalVisible(false);
  }
};





  const fetchProfile = async () => {
    setLoading(true)
    try {
      const response = await api.post('/getCompanyDetails', {
        command: "getCompanyDetails",
        company_id: userId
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
              'company_id'
            );
            setImageUrl(urls[profileData.company_id]);
          } catch (error) {

            setImageUrl(null); // Fallback to default image on error
          }
        } else {
          setImageUrl(null); // No fileKey, set imageUrl to null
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

    } finally {
      setLoading(false)
    }
  };



  useEffect(() => {
    if (userId) {
      // Fetch profile initially
      fetchProfile1();

      // Set interval to refresh every 1 second
      const intervalId = setInterval(() => {
        fetchProfile1();
      }, 1000);

      // Clean up interval on unmount or when userId changes
      return () => clearInterval(intervalId);
    }
  }, [userId]);



  useEffect(() => {
    if (userId) {
      fetchProfile();
    }
  }, [userId]); // Runs when `userId` changes





  const handleUpdate = () => {
    navigation.navigate('CompanyProfileUpdate', {
      profile,
      imageUrl,

    });
    setServiceDropdownVisible(false)
  };




  useEffect(() => {
    if (userId) {
      // Fetch profile initially
      fetchProfile1();

      // Set interval to refresh every 1 second
      const intervalId = setInterval(() => {
        fetchProfile1();
      }, 1000);

      // Clean up interval on unmount or when userId changes
      return () => clearInterval(intervalId);
    }
  }, [userId]);

  if (!profile) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: isDark ? 'black' : '#fff' }}>
        <ActivityIndicator size="large" 
color={isDark?"white":"#075cab"} 
 />
      </View>
    );
  }



  return (
    <>
      {


        loading ? (
          <View style={{
            color: 'black', backgroundColor: isDark ? "black" : "#fff", flex: 1, justifyContent: 'center',
            alignContent: 'center'
          }}>
            <ActivityIndicator size="large" color={isDark ? "white" : "#075cab"}

            />
          </View>
        ) : (

          <SafeAreaView style={styles.container}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 5, backgroundColor: isDark ? 'black' : '#ffffff', }}>
              <TouchableOpacity style={styles.backButton}
                activeOpacity={1}

                onPress={() => navigation.goBack()}>
                <Icon name="arrow-left" size={24} color={isDark ? '#fff' : '#075cab'} />
              </TouchableOpacity>







              <TouchableOpacity
                style={[styles.button, { marginRight: 10 }]}
                onPress={handleUpdate}
              >
                <View style={styles.buttonContent}>
                  <View style={styles.iconContainerpost}>
                    <MaterialCommunityIcons name="account-edit-outline" size={24} color={isDark ? '#fff' : '#075cab'} />
                  </View>
                  <Text style={styles.addProductTexticon}>Edit profile</Text>
                </View>
              </TouchableOpacity>
            </View>

<View style={styles.dividerMain} />

            <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollViewContent}
              contentContainerStyle={{ paddingBottom: "20%", paddingTop: 10, backgroundColor: isDark ? 'black' : '#ffffff', }}
            >
              <View style={styles.imageContainer}>
                <TouchableOpacity
                  onPress={() => {
                    if (imageUrl) {
                      setModalVisibleImage(true)
                    }
                  }}
                  activeOpacity={1}
                >
                  {imageUrl ? (
                    <FastImage
                      source={{ uri: imageUrl }}
                      style={styles.detailImage}
                      resizeMode='cover'
                      onError={() => setImageUrl(null)} // If loading fails, set imageUrl to null
                    />
                  ) : (
                   <View style={[
  styles.detailImage, 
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

              {/* Profile Details */}
              <View style={styles.title1}>
                <Text style={styles.label}>Company name    </Text>
                <Text style={styles.colon}>:</Text>

                <Text style={styles.value}>{(profile?.company_name || "").trimStart().trimEnd()}</Text>
              </View>


              <View style={styles.title1}>
                <Text style={styles.label}>Business phone no.  </Text>
                <Text style={styles.colon}>:</Text>

                <Text style={styles.value}>{profile?.company_contact_number || ""}</Text>
              </View>
              <View style={styles.title1}>
                <Text style={styles.label}>Email ID       </Text>
                <Text style={styles.colon}>:</Text>

                <Text style={styles.value}>{profile?.company_email_id.trimStart().trimEnd() || ""}</Text>
              </View>
              <View style={styles.title1}>
                <Text style={styles.label}>CIN / business registration no </Text>
                <Text style={styles.colon}>:</Text>

                <Text style={styles.value}>{(profile?.business_registration_number || "").trimStart().trimEnd()}</Text>
              </View>

       <View style={styles.title1}>
                <Text style={styles.label}>Profile      </Text>
                <Text style={styles.colon}>:</Text>

                <Text style={styles.value}>{profile?.select_your_profile || ""}</Text>
              </View>
              <View style={styles.title1}>
                <Text style={styles.label}>Category      </Text>
                <Text style={styles.colon}>:</Text>

                <Text style={styles.value}>{profile?.category || ""}</Text>
              </View>

              <View style={styles.title1}>
                <Text style={styles.label}>State            </Text>
                <Text style={styles.colon}>:</Text>

                <Text style={styles.value}>{profile?.company_located_state || ""}</Text>
              </View>
              <View style={styles.title1}>
                <Text style={styles.label}>City              </Text>
                <Text style={styles.colon}>:</Text>

                <Text style={styles.value}>{profile?.company_located_city || ""}</Text>
              </View>


    
          
                    {profile?.Website? (
            <View style={styles.title1}>
              <Text style={styles.label}>Website</Text>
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
          ) : null}
          

              {profile?.company_description.trim().length > 0 && (
                <View style={[styles.title1, { textAlign: 'justify' }]}>
                  <Text style={styles.label}>Company description </Text>
                  <Text style={styles.colon}>:</Text>

                  <Text style={[styles.value, { textAlign: 'justify' }]}>{(profile?.company_description || "").trimStart().trimEnd()}</Text>
                </View>
              )}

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



                <CustomProductService
                  visible={isServiceDropdownVisible}
                  onClose={() => setServiceDropdownVisible(false)}
                  data={services}
                  onSelect={handleServiceSelect2}
                  emptyMessage="No services available"
                  showAddService={true} // Only true in this screen
                  onAddService={() => {
                    setServiceDropdownVisible(false);
                    setTimeout(() => navigation.navigate('CreateServiceScreen'), 300);
                  }}

                />

                <CustomProductService
                  visible={productDropdownVisible}
                  onClose={() => setProductDropdownVisible1(false)}
                  data={products}
                  onSelect={handleProductSelect}
                  emptyMessage="No products available"
                  showAddProduct={true} // Only true in this screen
                  onAddProduct={() => {
                    setProductDropdownVisible1(false);
                    setTimeout(() => navigation.navigate('CreateProductScreen'), 300);
                  }}
                />




                <TouchableOpacity
                  activeOpacity={1}


                  style={[styles.tabButton, activeTab === 'services' && styles.activeTabButton]}
                  onPress={() => handleToggleTabServices('services')}
                >
                  <Text style={styles.tabButtonText}>Services</Text>
                </TouchableOpacity>
              </View>





              <TouchableOpacity
                style={styles.signOutButton}
                onPress={handleLogout}
              >
                <Icon name="logout" size={20} color={isDark ? '#fff' : '#075cab'} />
                <Text style={styles.signOutButtonText}   >Log out</Text>
                <Message
                  visible={isLogoutModalVisible}
                  onClose={() => setLogoutModalVisible(false)}
                  onCancel={() => setLogoutModalVisible(false)}
                  onOk={handleLogoutConfirm}
                  title="Confirm Logout"
                  message="Are you sure you want to log out?"
                  iconType="info"
                />

              </TouchableOpacity>



              {/* Delete Account Button */}
              <TouchableOpacity style={styles.deleteAccountButton}  onPress={()=>{setIsModalVisible(true)}}  >
                <Icon name="account-remove" size={24} color={isDark ? '#fff' : '#FF0000'} style={styles.icon} />
                <Text style={styles.deleteAccountButtonText} >Delete account</Text>
              </TouchableOpacity>
            </ScrollView>

            <ImagePreviewModal
              isVisible={isModalVisibleImage}
              onClose={() => setModalVisibleImage(false)}
              imageUrl={imageUrl}

              isDark={false}
            />

<OtpDeleteModal
  isVisible={isModalVisible}
  onClose={() => setIsModalVisible(false)}
  phoneNumber={phoneNumber}
  isDark={isDark}
  styles={styles}
  fetchProfile1={fetchProfile}
/>






          </SafeAreaView>


        )}
    </>



  );
};

const getStyles = (isDark) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDark ? 'black' : '#ffffff',
  },

  backButton: {
    alignSelf: 'flex-start',
    padding: 10,
    marginTop: -5




  },
  
  noProductsText: {
    textAlign: 'center',
    fontSize: 16,
    color: isDark ? "white" : "black",


    marginTop: 60
  }
  ,

  emptyContainer: {
    justifyContent: 'center',
    margin: 'auto'
  },

  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10, // Ensure it's above other elements
    // backgroundColor: 'rgba(0,0,0,0.1)', // Optional for better visibility
    borderRadius: 20,
    padding: 5,
  },



  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 5,
    marginLeft: 10,
    // backgroundColor: 'whitesmoke',
    // elevation: 8, 
    // shadowColor: '#000',
    // shadowOpacity: 0.12, 
    // shadowRadius: 10, 
    // shadowOffset: { width: 0, height: 4 }, 
  },
  iconContainerpost: {
    marginRight: 2,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addProductTexticon: {
    color: isDark ? '#fff' : '#075cab',
    fontSize: 14,
    marginRight: 5,
    fontWeight: '400',
    textAlign: 'center',
    transition: 'color 0.3s ease',
  },

  title1: {
    flexDirection: 'row',  // Align label and detail in a row
    alignItems: 'flex-start',  // Center the items vertically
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
    marginHorizontal:10
  },


  scrollViewContent: {

    backgroundColor: isDark ? 'black' : '#ffffff',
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
    flexDirection: 'row',
    alignItems: 'center',
    width: '35%', // Label and icon occupy 35% of the rowe
    color: isDark?"white":"black",
    fontWeight: '500',
    fontSize: 15,


  },

  colon: {
    width: 20, // Fixed width for the colon
    textAlign: 'center', // Center the colon
    color: isDark?"white":"black",
    fontWeight: '500',
    fontSize: 15,
    alignSelf: 'flex-start',

  },



  value: {
    flex: 2, // Take the remaining space
    flexShrink: 1,
    // color: 'black',
    color: isDark ? 'white' : 'black',
    fontWeight: typography.value.fontWeight,
    fontSize: typography.value.fontSize,
    textAlign: 'flex-start', // Align text to the left
    alignSelf: 'flex-start',
  },





  signOutButton: {
    paddingVertical: 10,  // Adjust padding for the desired button height
    paddingHorizontal: 15, // Adjust padding to fit icon and text nicely
    justifyContent: "center",
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 40,
    borderRadius: 5,
    width: 'auto', // Ensure it doesn't take full width
    alignSelf: 'center',
    minWidth: 120, // Optional: ensures a minimum size for the button
    maxWidth: 200,
  },
  signOutButtonText: {
    color: isDark ? '#fff' : '#075cab',
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 5,
    alignSelf: 'center'
  },
  deleteAccountButton: {
    justifyContent: "center",
    alignItems: 'center',
    flexDirection: 'row',
    borderRadius: 5,
    marginTop: 20,
    width: 'auto', // Ensure it doesn't take full width
    alignSelf: 'center',
    minWidth: 180, // Optional: ensures a minimum size for the button
    maxWidth: 200,
  },
  deleteAccountButtonText: {

    color: isDark ? '#fff' : '#FF0000',
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 5,
  },

  imageContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
   dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},

  detailImage: {
    width: 140,  // Set the width of the image
    height: 140, // Set the height of the image
    borderRadius: 100, // Half of the width/height to make it circular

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

    backgroundColor: isDark ? "black" : "white",
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.5,
    borderColor: '#075cab',


    borderColor: isDark ? "white" : "#075cab",
  },
  activeTabButton: {

    backgroundColor: isDark ? "black" : "white",
    // color:'white'
  },
  tabButtonText: {
    color: isDark ? "white" : "#075cab",
    fontSize: 15,
    fontWeight: '500',
  },






  activeTabButtonText: {
    color: 'white', // White text when active
  },

});

export default CompanyProfileScreen;
