




import React, { useEffect, useMemo, useState } from 'react';
import { Alert, View, Text, ScrollView, StyleSheet, TouchableOpacity,ToastAndroid, SafeAreaView, ActivityIndicator, TouchableWithoutFeedback, Modal } from 'react-native';
import axios from 'axios';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import RazorpayCheckout from 'react-native-razorpay';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { getMessaging, getToken } from '@react-native-firebase/messaging';
import { getApp } from '@react-native-firebase/app';

import { useNavigation, useRoute } from '@react-navigation/native';
import LottieView from 'lottie-react-native';
import api2 from '../../apiclient2';
import { useTheme } from '../ThemeContext';
import api from '../../apiClient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const packages = [
  {
    name: 'Basic',
    day: '30',
    price: '59',
    amount: 59,
    validity: '30',
    features: [true, true, true, true, true, true, true, true,true],
  }

];


const  LoginTimeUserSubscriptionScreen = () => {

  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);



  const [userId, setUserId] = useState('');
const [name,setName]=useState('')
const [email,setEmail]=useState('')
const [phone,setPhone]=useState('')
const navigation = useNavigation();
  const [showModal, setShowModal] = useState(false);
  const [showRecommendedModal, setShowRecommendedModal] = useState(false);
  const [modalType, setModalType] = useState('success'); // 'success' or 'failure'


// const [countdown, setCountdown] = useState(4);
  const [selectedPackage, setSelectedPackage] = useState(null);

  useEffect(() => {
    setSelectedPackage(packages[0]);
  }, []);




const route=useRoute()
const {userDetails}=route.params || {}


 // Set user details directly from the passed route params
 useEffect(() => {
  if (userDetails && userDetails.user_id) {
    setUserId(userDetails.user_id);
    setEmail(userDetails.user_email_id)
    setName(userDetails.first_name)
    setPhone(userDetails.user_phone_number)
    
  }
}, [userDetails]);





  const [fcmToken, setFcmToken] = useState('');
 useEffect(() => {
    const fetchFcmToken = async () => {
      try {
        // Get the default app instance
        const app = getApp();
        
        // Get the messaging instance
        const messaging = getMessaging(app);

        // Get FCM token
        const token = await getToken(messaging);
        
        if (token && token !== fcmToken) {
          setFcmToken(token);
        }
      } catch (error) {
        console.error('Error getting FCM token:', error);
      }
    };

    fetchFcmToken();
  }, [fcmToken]);




const createUserSession = async (userId) => {
  try {
    const response = await api.post('/createUserSession', {
      command: 'createUserSession',
      user_id: userId,
      fcm_token: fcmToken,
    },
    );

    if (response.data.status === 'success') {
      const sessionId = response.data.data.session_id;
      await AsyncStorage.setItem('userSession', JSON.stringify({ sessionId }));

    } else {
      Alert.alert('Session Creation Failed', response.data.message || 'Something went wrong!');
    }
  } catch (error) {

    ToastAndroid.show("You don't have an internet connection", ToastAndroid.SHORT)
  }
};

  const featuresList = [
    'Job updates',
    'Premium Knowledge Resources',
    'Access to companies and product\'s information',
    'Unlimited access to forum',
    'Enhanced job portal features ',
    'Priority customer support',
    'Regular updates on biomedical engineering',
    'Professional Networking',
    'Access to latest biomedical events and exhibitions'
  ];




  const initiatePayment = async (pkg) => {

    try {
      const response = await api2.post('/razorpay', {
        command: 'razorpay',
        user_id: userId,
        amount: pkg.amount,
        currency: 'INR',
        plan_type: pkg.name,
      });

      // Check if the response contains the order
      if (response.data && response.data.order) {
        const order = response.data.order;


        const options = {
          key: 'rzp_live_l3vOFR4C3UPqLa',
          amount: order.amount,
          currency: order.currency,
          name: 'BME BHARAT',
          description: 'BME BHARAT Transaction',
          image: 'https://bmebharat.com/assets/images/logo.png',
          order_id: order.id,
          prefill: {
            name: name || "undefined",
            email: email || "undefined",
            contact: phone || "undefined",
          },
          notes: {
            address: 'BME BHARAT Office Address',
          },
          theme: {
            color: '#3399cc',
          },
        };


        RazorpayCheckout.open(options)
          .then((data) => {

          
         
            verifyPayment(data);
          })
          .catch((error) => {
            setModalType('failure');
            setShowModal(true);

            deleteDueTransaction()
          });
      } else {

      }
    } catch (error) {

  
    }
  };
  


const deleteDueTransaction = async () => {
  try {
      const response = await api2.post(
          '/deleteDueTransactions', // API endpoint for deleting due transaction
          {
              command: 'deleteDueTransactions',
              user_id: userId, // Pass the user ID
          }
          
      );

      if (response.data.statusCode === 400) {
         
          // ToastAndroid.show("Transaction Cancelled\ntransaction removed successfully.", ToastAndroid.SHORT);

      } else {
          
          ToastAndroid.show("Error\nfailed to cancel the transaction. Please try again.", ToastAndroid.SHORT);

      }
  } catch (error) {
   
     
            ToastAndroid.show("Error\nunable to cancel the transaction. Try again later.", ToastAndroid.SHORT);
      
  }
};




const verifyPayment = async (paymentData) => {
  if (
    !paymentData ||
    !paymentData.razorpay_order_id ||
    !paymentData.razorpay_payment_id ||
    !paymentData.razorpay_signature
  ) {
    Alert.alert("Error", "Invalid payment data. Please try again.");
    return;
  }

  try {
    // Show loading state
    setModalType('processing');
    setShowModal(true);
    
    const verifyResponse = await api2.post('/verifyPayment', {
      command: 'verifyPayment',
      razorpay_order_id: paymentData.razorpay_order_id,
      razorpay_payment_id: paymentData.razorpay_payment_id,
      razorpay_signature: paymentData.razorpay_signature,
    });

    // Hide modal first before navigation
    setShowModal(false);
    
    if (verifyResponse.data && verifyResponse.data.statusCode === 200) {



      const userResponse = await api.post('/getUserDetails', {
                command: 'getUserDetails',
                user_id: userId,
              });
        
              const userData = userResponse.data.status_message;
        
              if (userData) {
                // Store user data
                await AsyncStorage.setItem('normalUserData', JSON.stringify(userData));
        
                // Create user session and store session info
                await createUserSession(userId);
        
      ToastAndroid.show("✅ Payment verified successfully!", ToastAndroid.SHORT);
         setModalType('success');
                setTimeout(() => {
        setShowModal(false);
        navigation.navigate('UserBottom');
      }, 3000);
    } else {
    
      setModalType('failure');
      setShowModal(true);
      ToastAndroid.show("⚠️ Payment verification failed.", ToastAndroid.LONG);
    }
  } }catch (error) {

    setModalType('failure');
    setShowModal(true);
    ToastAndroid.show("❌ Payment verification failed due to network error.", ToastAndroid.LONG);
  }
};



  return (

   <View style={[styles.container]}>

    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
      <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"}  />
    </TouchableOpacity>
  
    <ScrollView 
      contentContainerStyle={styles.scrollViewContent} 
      style={[styles.container, { padding: 10, backgroundColor:isDark?"black":"white",elevation:1 }]} 
      showsVerticalScrollIndicator={false}
    >
<View style={styles.fullpage}>



<View style={styles.duration}>

 
 




  <Text style={styles.durationtext}>Subscription</Text>
  <Text style={[styles.durationtext, { fontWeight: '400', fontSize: 17 }]}>Validity-30 days</Text>
</View>


<View style={styles.divider}/>
      <View style={styles.table}>
  

  
        {/* Amount Row Centered */}
        <View style={styles.row}>
        {packages.map((pkg, pkgIndex) => (
  <TouchableOpacity
    key={`pkg-amount-${pkgIndex}`} // ✅ key on outer element
    onPress={() => initiatePayment(pkg)}
  >
    <Text style={styles.amountText}>₹ {pkg.amount}</Text>
  </TouchableOpacity>
))}



        </View>
  
        {/* Features with check/close */}
        {featuresList.map((feature, index) => (
  <View
    key={`feature-${index}`} // ✅ key on root View
    style={[
      styles.featureRow,
      {
        backgroundColor: isDark
          ? index % 2 === 0
            ? 'rgba(30, 30, 30, 0.8)'
            : 'black'
          : '#F8F9FC',
      },
    ]}
  >
    <View style={styles.iconRow}>
      {packages.map((pkg, pkgIndex) => (
        <Icon
          key={`icon-${pkgIndex}-${index}`} // ✅ key for nested icons
          name={pkg.features[index] ? 'check-bold' : 'close'}
          size={22}
          color={pkg.features[index] ? 'green' : 'red'}
          style={styles.icon}
        />
      ))}
    </View>
    <Text style={styles.featureText}>{feature}</Text>
  </View>
))}

   
        
{packages.map((pkg, pkgIndex) => (
  <View key={`buy-now-${pkgIndex}`} style={styles.column}>
    <TouchableOpacity
      style={styles.button}
      onPress={() => setShowRecommendedModal(true)}
    >
      <Text style={styles.buttonText}>Buy now</Text>
    </TouchableOpacity>
  </View>
))}

     
  
      </View>
</View>
    </ScrollView>




{showModal && (
  <View style={styles.modalOverlay}>
    <View style={styles.modalContent}>
      {modalType === 'processing' ? (
        <ActivityIndicator size="large" color="#075cab" />
      ) : modalType === 'success' ? (
        <LottieView
          source={require('../../assets/success-payment.json')}
          autoPlay
          loop={false}
          style={{ width: 100, height: 100, alignSelf: 'center' }}
        />
      ) : (
        <Icon name="alert-circle" size={60} color="red" />
      )}

      {modalType === 'success' && (
        <>
          <Text style={[styles.modalTitle, { color: 'green', fontSize: 22 }]}>
            ₹ Payment Successful
          </Text>
          <Text style={styles.modalMessage}>
            Thank you! Your payment has been received.
          </Text>
          <Text style={styles.modalMessage}>
            We've sent a payment receipt to your registered email ID.
          </Text>
          {/* <Text style={{ fontSize: 16, color: '#075cab', marginTop: 10 }}>
            Redirecting in {countdown}...
          </Text> */}
        </>
      )}

      {modalType === 'failure' && (
        <>
          <Text style={[styles.modalTitle, { color: 'red', fontSize: 22 }]}>
            Payment Failed
          </Text>
          <Text style={styles.modalMessage}>
            Your payment could not be completed. Please try again.
          </Text>
          <TouchableOpacity
            style={styles.modalButton}
            onPress={() => {
              setShowModal(false);
            }}
          >
            <Text style={styles.modalButtonText}>Try Again</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  </View>
)}





<Modal
  visible={showRecommendedModal}
  transparent
  animationType="fade"
  onRequestClose={() => setShowRecommendedModal(false)}
>
      
          <View style={styles.modalOverlay2}>
         
              <View style={styles.recommendModalContent}>
                <TouchableOpacity
                  style={styles.closeIcon}
                 onPress={() => {
    setShowRecommendedModal(false);
    initiatePayment(selectedPackage); // Proceed with Basic plan
  }}
                >
                  <Icon name="close" size={22} color="#444" />
                </TouchableOpacity>

                <Icon name="star-circle" size={50} color="#075cab" />
                <Text style={styles.recommendModalTitle}>Special Offer: Get 1 Month <Text style={{fontWeight:'bold', color:'#075cab'}}>FREE!</Text></Text>

                {/* <Text style={styles.recommendModalText}>
               
                </Text> */}
                <Text style={{fontWeight:'bold' ,fontSize:16, lineHeight:25, marginTop:10,color:'gray'}} >
                    Subscribe to the BME Bharat app 
                  </Text>
                <Text style={{fontWeight:'bold' ,fontSize:16, lineHeight:25,color:'gray'}} >for 12 months and pay for only 11 !</Text>



                <View style={styles.planBlock}>
            
                  <Text style={styles.strikePrice}>
                    ₹59 x 12 = <Text style={styles.strikeOnly}>₹708</Text>
                  </Text>
                  <Text style={styles.realPrice}>
                    ₹649 <Text style={styles.savingsText}>(Save ₹59)</Text>
                  </Text>
                </View>



                <Text style={styles.recommendModalSubText}>
                  Enjoy uninterrupted access for a full year!
                </Text>
                <Text style={styles.recommendModalSubText}>
                  Limited-time offer – <Text style={{fontWeight:'bold'}}>Grab it now!</Text> 
                </Text>

                <View style={styles.recommendButtons}>
                  <TouchableOpacity
                    style={[styles.modalButton2, {  borderWidth:1, borderColor:"#075cab" }]}
                    onPress={() => {
                      setShowRecommendedModal(false);
                      initiatePayment({
                        name: 'Premium',
                        amount: 649,
                        validity: '365',
                        features: new Array(9).fill(true),
                      });
                    }}
                  >
                    <Text style={styles.modalButtonText2}>Get Premium Plan</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => {
                      setShowRecommendedModal(false);
                      initiatePayment(selectedPackage);
                    }}
                    style={{ paddingVertical: 8 }}
                  >
                    <Text style={{ color: '#888', fontSize: 14, textAlign: 'center' }}>
                      No thanks, continue with <Text style={{fontWeight:'bold'}}>Basic</Text>
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
      
          </View>
      
      </Modal>
  </View>
  
  );
};


const getStyles = (isDark) =>StyleSheet.create({
  amountText: {
    textAlign: 'center',
    fontSize: 27,
     color: isDark?"white":"#075cab",

    fontWeight: '600',
  
  
  },
  
  backButton:{
  padding:10,
  alignSelf:'flex-start'
  },
    modalOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },

  modalContent: {
    backgroundColor: 'white',
    padding: 25,
    borderRadius: 10,
    alignItems: 'center',
    width: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 10,
    color: 'green',
  },
  modalMessage: {
    fontSize: 16,
    marginVertical: 10,
    textAlign: 'center',
        color:'gray'
  },
  modalButton: {
    marginTop: 15,
    backgroundColor: '#075cab',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },


  amountText: {
    textAlign: 'center',
    fontSize: 27,
    color: isDark?"white":"#075cab",
    fontWeight: '600',

  },
  sparkleContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    pointerEvents: 'none',
    zIndex: 999,

  },

  star: {
    position: 'absolute',
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },

  ray: {
    position: 'absolute',
    width: 2,
    height: 10,
    backgroundColor: 'gold',
    borderRadius: 1,
  },

  
  container:{
backgroundColor:isDark?"black":"white",
  flex:1
  },
  
  scrollViewContent:{
  paddingBottom:'20%'
  },
  
  duration:{
backgroundColor:isDark?"black":"white",
  alignItems:'center',
  alignSelf:'center',
  paddingVertical:20,
  paddingHorizontal:30,
  borderBottomLeftRadius: 15,
  borderBottomRightRadius: 15,
  
  },
  
  divider: {
    borderBottomWidth: 0.5,
  
    borderBottomColor: isDark?"white":"#075cab",


  },
  
  fullpage:{
  
  borderWidth:0.5,

  borderColor: isDark?"white":"#075cab",



  
  borderRadius:10,
  
  
  },
      dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},

  durationtext:{
  fontWeight: '600',
    fontSize: 18,
    color: isDark?"white":"#075cab",
    textAlign:'center'
  },
  row:{
  flexDirection:'row',
  marginBottom:5,
  alignSelf:'center'
  },
  buyNowRow: {
    marginTop: 20,
  alignSelf:'center',
   borderWidth:0.4,
   borderColor: isDark?"white":"#075cab",
   
    paddingHorizontal:20
  },
  featureText1: {
    flex: 1,
    fontWeight: 'bold',
    fontSize: 16,
  },
  
  table:{
  
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 20,
    marginTop:10,
backgroundColor:isDark?"black":"white",
  },
  button: {
    width: 100,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 20,
    alignItems: 'center',
    alignSelf: 'center',
    borderColor: isDark?"white":"#075cab",
    borderWidth: 0.5,
 backgroundColor:isDark?"black":"white",
  
    // iOS shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  
    // Android shadow
    elevation: 6,
  
    marginTop: 20,
    transform: [{ translateY: -1 }],
  },
  
  buttonText: {
    textAlign: 'center',
  fontSize: 18,
    color: isDark?"white":"#075cab",

    fontWeight: '600',
  
  
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    marginVertical: 2,
    paddingHorizontal: 10,
  },
  
  
  
  featureText: {
    flex: 3,
    fontSize: 15,
    color: isDark?"white":"#333",
    fontWeight: '500',
    textAlign:'flex-start'
  },
  
  iconRow: {
    width: 80, // fixed width for alignment consistency
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  
  priceComparison: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 20,
    gap: 12,
    width: '100%',
  },

  priceCard: {
    flex: 1,
    backgroundColor: '#e8f5e9',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },

  planLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#555',
  },


  strikePrice: {
    fontSize: 14,
    color: '#999',
  },
  strikeOnly: {
    textDecorationLine: 'line-through',
    color: '#999',
  },

  planBlock: {
    width: '100%',
    paddingVertical: 18,
    paddingHorizontal: 50,
    borderRadius: 12,
    backgroundColor: '#e3f2fd',
    marginVertical: 10,
    alignItems: 'center',

  },


  realPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginTop: 2,
  },


  savingsText: {
    fontSize: 14,
    color: '#388e3c',
    fontWeight: '500',
  },
  closeIcon: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 10,
    padding: 4,
    backgroundColor:'#f0f0f0',
    borderRadius:75,
  },  

  recommendModalContent: {
    backgroundColor: '#fff',
    padding: 20,
    margin: 20,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,

  },

  recommendModalTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#333',
    marginVertical: 12,
    textAlign: 'center',

  },


  recommendModalText: {
    fontSize: 16,
    marginVertical: 10,
    textAlign: 'center',
    color: '#333',

  },

  recommendModalSubText: {
    fontSize: 14,
    color: '#555',
    textAlign: 'center',
    marginBottom: 16,
  },

  recommendButtons: {
    flexDirection: 'column',
    gap: 12,
    width: '100%',
  },

  modalOverlay2: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  modalContent2: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    width: '80%',
    elevation: 5,
  },

  modalTitle2: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 10,
    color: 'green',
  },
  modalMessage2: {
    fontSize: 16,
    marginVertical: 10,
    textAlign: 'center',
  },
  modalButton2: {
    marginTop: 15,
    backgroundColor: '#075cab',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',

  },
  modalButtonText2: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  
  });
















export default LoginTimeUserSubscriptionScreen

