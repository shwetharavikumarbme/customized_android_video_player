import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Modal, SafeAreaView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Linking } from 'react-native';
import { useTheme } from '../ThemeContext';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PrivacypolicyDelete = () => {
    const insets=useSafeAreaInsets()
  const navigation = useNavigation();
  const {theme } = useTheme(); // get current theme and toggle function
        const [isModalVisible, setIsModalVisible] = useState(false);
  const isDark = theme === 'dark';
  // console.log("isDark",isDark)
  const styles = useMemo(() => getStyles(isDark), [isDark]);

  const handleYesClick = () => {
 navigation.navigate("DeleteAccountpage")
 setIsModalVisible(false); 
  };

  const handleNoClick = () => {
    setIsModalVisible(false); // Close modal
  };



  return (
<SafeAreaView style={[styles.container1]}>

    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"}  />
      </TouchableOpacity>
    

<View style={styles.dividerMain} />
      <ScrollView  style={{ backgroundColor:isDark?"black":"#fff",}} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        <Text style={styles.heading}>Privacy Policy</Text>
        <Text style={styles.paragraph}>
          This Privacy Policy outlines how B M E Bharat ("we," "us," or "our") collects, uses, discloses, and protects the personal information of users of our biomedical engineering app, B M E Bharat. We are committed to safeguarding your privacy and ensuring the security of your personal data.
          By using the App, you agree to the terms and practices described in this Privacy Policy.
        </Text>
        <Text style={styles.heading}>Information We Collect:</Text>
        <Text style={styles.paragraph}>User-Provided Information:</Text>
        <Text style={styles.paragraph}>
          We may collect information that you voluntarily provide when using our App, including but not limited to:
        </Text>
        <Text style={styles.list}>
          • Your name{'\n'}
          • Email address{'\n'}
          • Contact information{'\n'}
          • Profile information{'\n'}
          • Content you submit, post, or share on the App
        </Text>

        <Text style={styles.heading}>Automatically Collected Information:</Text>
        <Text style={styles.paragraph}>
          We may automatically collect information about your usage of the App, such as:
        </Text>
        <Text style={styles.list}>
          • Device information (e.g., device type, operating system){'\n'}
          • Log data (e.g., IP address, browser type, date and time of access){'\n'}
          • Location data (if you enable location services)
        </Text>

        <Text style={styles.heading}>How We Use Your Information:</Text>
        <Text style={styles.paragraph}>
          We use the collected information for the following purposes:
        </Text>
        <Text style={styles.list}>
          • To provide and maintain the App.{'\n'}
          • To personalize and improve your experience with the App.{'\n'}
          • To communicate with you, including sending notifications, updates, and important communications about your account and our services. This includes push notifications, which may be used to share updates, reminders, or critical alerts. You can manage your
          notification preferences through your device settings.{'\n'}
          • To respond to your requests, comments, or questions.{'\n'}
          • To analyze user trends and preferences to enhance the App's features and content.{'\n'}
          • To fulfill legal and regulatory obligations.
        </Text>

        <Text style={styles.heading}>Sharing of Your Information:</Text>
        <Text style={styles.paragraph}>
          We do not sell, trade, or rent your personal information to third parties. However, we may share your information with:
        </Text>
        <Text style={styles.list}>
          • Service providers and third-party vendors who assist us in operating and maintaining the App.{'\n'}
          • Legal authorities or other entities when required to comply with the law or protect our rights and interests.
        </Text>

        <Text style={styles.heading}>Your Choices and Controls:</Text>
        <Text style={styles.paragraph}>
          You have certain rights and choices regarding your personal information:
        </Text>
        <Text style={styles.list}>
          • You can review and update your account information at any time.{'\n'}
          • You may opt out of receiving marketing communications from us.{'\n'}
          • You can disable location services through your device settings.{'\n'}
          </Text>
          <Text style={styles.heading}>Opt-Out Procedure:</Text>
          <Text style={styles.list}>
          • If you wish to withdraw your consent for the use and disclosure of your personal information as outlined in this policy, or if you want your data to be deleted, please write to us at admin@bmebharat.com or bmebharat@gmail.com. We will process your request promptly.{'\n'}
          <Text style={styles.paragraph}> Please note:</Text>{'\n'}
          • Your request shall take effect no later than Five (5) business days from the receipt of your request.{'\n'}
          • After processing, we will no longer use your personal data for any processing activities unless it is required to comply with our legal obligations.{'\n'}
          • Upon withdrawing your consent, some or all of our services may no longer be available to you.{'\n'}
          • We value your privacy and will ensure your request is handled with care.{'\n'}
          •Also, you can request the deletion of your account and associated data by clicking on the  <Text style={styles.link} onPress={()=>{setIsModalVisible(true)}}> Delete Account </Text>
          {' '}link.
        
        </Text>

        <Text style={styles.heading}>Security:</Text>
        <Text style={styles.paragraph}>
          We take reasonable measures to protect your information from unauthorized access, disclosure, alteration, or destruction. However, no method of transmission over the internet or electronic storage is entirely secure. We cannot guarantee the absolute security of your data.
        </Text>

        <Text style={styles.heading}>Children's Privacy:</Text>
        <Text style={styles.paragraph}>
          Our App is not intended for children under the age of 13. We do not knowingly collect personal information from individuals under the age of 13. If you believe we have inadvertently collected such information, please contact us to have it removed.
        </Text>

        <Text style={styles.heading}>Changes to this Privacy Policy:</Text>
        <Text style={styles.paragraph}>
          We may update this Privacy Policy to reflect changes in our practices or for other operational, legal, or regulatory reasons. We will provide notice of any material changes and obtain your consent if required by applicable laws.
        </Text>

        <Text style={styles.heading}>Contact Us:</Text>
        <Text style={styles.paragraph}>
          If you have any questions, concerns, or requests related to this Privacy Policy or require assistance related to legal matters, please contact us at:
        </Text>
        <Text style={styles.list1}>
          • Email: admin@bmebharat.com or bmebharat@gmail.com{'\n'}
          • Phone Number: +91 8310491223
        </Text>

        <Text style={styles.paragraph}>
          By using our App, you consent to the practices described in this Privacy Policy. Please review this policy regularly to stay informed about how we handle your personal information.
        </Text>
      </ScrollView>







      <Modal
  visible={isModalVisible}
  onRequestClose={() => setIsModalVisible(false)}
  // // transparent={true} // Uncomment if you want background to be semi-transparent
  // animationType="slide" // Optional: adds sliding animation
>
  <View style={styles.modalContainer}>



    <TouchableOpacity
      onPress={() => setIsModalVisible(false)}
      style={styles.closeIconContainer}
    >
      <Ionicons name="close" size={24} color="black" />
    </TouchableOpacity>


    
        {/* Warning Icon */}
        <View style={styles.warningContainer}>
          <Ionicons name="warning" size={30} color="orange" />
        </View>

        {/* Modal Title */}
        <Text style={styles.modalTitle}>Confirm Deletion</Text>

        {/* Deletion Description */}
        <Text style={styles.deletionText}>
          Are you sure you want to delete your account?{'\n\n'}
          By confirming, you will permanently lose all data associated with this
          account, including your posts in the article and forum sections, comments,
          uploaded files (images, videos, documents), and transaction details. Along
          with all associated data, within 5 business days. This action is
          irreversible.{'\n\n'}
          <Text style={styles.deletionText1}>Do you wish to proceed?</Text>
        </Text>

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.confirmButton} onPress={handleYesClick}>
            <Text style={styles.confirmButtonText}>Yes</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelButton} onPress={handleNoClick}>
            <Text style={styles.cancelButtonText}>No</Text>
          </TouchableOpacity>
        </View>
    

  </View>
</Modal>

    </SafeAreaView >
  );
};


const getStyles = (isDark) =>StyleSheet.create({
  backButton: {
    alignSelf: 'flex-start',
    padding:10
    
  },
  container1: {
    flex: 1,
 
 backgroundColor:isDark?"black":"white",
  },
  container: {
    padding: 10,
backgroundColor:isDark?"black":"white",

  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 10,
color: isDark?"white":"black",
    textAlign: 'justify',
  },
  heading: {
    fontSize: 14,
    fontWeight: '500',
    marginVertical:5,
color: isDark?"white":"black",
  },
  subHeading: {
    fontSize: 14,
    fontWeight: '400',
    marginTop: 5,
    marginBottom: 3,
  color: isDark?"white":"black",
  },

     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
backgroundColor: '#ccc',           // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},


  link:{
textDecorationLine:'underline',
color: isDark?"white":"#075cab",
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 10,
    // textAlign: 'justify',
    color: isDark?"white":"black",
    fontWeight: '300',
  },
  list: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 10,
    paddingLeft: 10,
    color: isDark?"white":"black",
    fontWeight: '300',

  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white', // Semi-transparent background
    padding: 20,
    borderWidth: 1,
    width: 'auto',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 20,
    width: '100%', // Replace 'auto' for consistent layout
    borderRadius: 10, // Optional: make it look cleaner

    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  closeIconContainer: {
    position: 'absolute',
    top: 15,
    right: 15,
    zIndex: 1,
  },
  warningContainer: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 50,
    marginBottom: 20,
    justifyContent: 'center',
    alignItems: 'center',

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
    textAlign: 'center'
  },
  deletionText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 15,
    lineHeight: 22,
    textAlign: 'justify',
  },
  deletionText1: {
    fontSize: 16,
    color: 'black',
    textAlign: 'justify',
    lineHeight: 22,
    marginBottom: 25,
    fontWeight: '500',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingHorizontal: 20,
    marginTop: 15,
  },
  confirmButton: {
    // backgroundColor: '#e53935',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 25,
    marginHorizontal: 10,
    // borderWidth: 1,
    // borderColor: '#ccc',

  },
  confirmButtonText: {
    color: 'red',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  cancelButton: {
    // backgroundColor: '#ccc',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 25,
    marginHorizontal: 10,
    
  },
  cancelButtonText: {
    color: 'green',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});


export default PrivacypolicyDelete;