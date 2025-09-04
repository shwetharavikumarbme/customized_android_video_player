import {
    StyleSheet,
    Text,
    View,
    Linking,
    TouchableOpacity,
    SafeAreaView,
    ScrollView,
    ToastAndroid,
  } from 'react-native';
  import React, { useMemo } from 'react';
  import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
  import Iconfacebook from 'react-native-vector-icons/SimpleLineIcons';
  import Iconfacebook2 from 'react-native-vector-icons/FontAwesome';
  import {useNavigation} from '@react-navigation/native';
  import Clipboard from '@react-native-clipboard/clipboard';
import { useTheme } from '../ThemeContext';

  const HelpCenter = () => {
    const navigation = useNavigation();
  
    const {theme } = useTheme(); // get current theme and toggle function
      
    const isDark = theme === 'dark';
    // console.log("isDark",isDark)
    const styles = useMemo(() => getStyles(isDark), [isDark]);


    const contactDetails = {
      email: 'bmebharat@gmail.com',
      phone: '+91 8310491223',
      website: 'https://bmebharat.com/',
      social: {
        facebook: 'https://www.facebook.com/bme.bharat/',
        instagram: 'https://www.instagram.com/b_m_e_bharat/',
        youtube: 'https://www.youtube.com/channel/UCxEPxTe3RhRXlBd3Er4653Q',
        linkedin: 'https://in.linkedin.com/in/bme-bharat-6859b6201',
      },
      whatsapp: 'https://wa.me/918310491223',
    };
  
    const handlePress = url => {
      Linking.openURL(url).catch(err =>
        console.error('Error opening URL:', err),
      );
    };
  

    const copyToClipboard = (text) => {
      Clipboard.setString(text);
      if (Platform.OS === 'android') {
        // ToastAndroid.show('Copied to clipboard!', ToastAndroid.SHORT);
      } else {
        Alert.alert('Copied to clipboard!');
      }
    };
    return (
      <SafeAreaView style={styles.safeArea}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}>
          <Icon name="arrow-left" size={24} 
color={isDark?"white":"#075cab"} />
        </TouchableOpacity>
     <View style={styles.dividerMain} />
        <ScrollView style={styles.container}>
          <Text style={styles.description}>
            You can get in touch with us through the platforms below. Our team
            will reach out to you as soon as possible.
          </Text>
  
          {/* Customer Support Card */}
          <View style={[styles.card,{marginBottom:10}]}>
  <Text style={styles.cardTitle}>Customer support:</Text>

  <TouchableOpacity style={styles.row} onPress={() => handlePress(`mailto:${contactDetails.email}`)}>
    {/* <Icon name="email-outline" size={24} color="#075cab" style={styles.iconLeft} /> */}
    <View style={[styles.iconLeftSocial,{borderColor:isDark?"white":"black"}]}>
      <Icon name="email" size={18} color={isDark?"white":"black"}  />
    </View>
    <View style={styles.textColumn}>
      <Text style={styles.label}>Email address</Text>
      <Text style={styles.detail}>{contactDetails.email}</Text>
    </View>
  </TouchableOpacity>

  <TouchableOpacity style={styles.row} onPress={() => handlePress(`tel:${contactDetails.phone}`)}>
   
  <View style={[styles.iconLeftSocial,{borderColor:isDark?"white":"black"}]}>
      <Icon name="phone" size={18} color={isDark?"white":"black"}  />
    </View>
    <View style={styles.textColumn}>
      <Text style={styles.label}>Contact Number</Text>
      <Text style={styles.detail}>{contactDetails.phone}</Text>
    </View>
  </TouchableOpacity>
  <TouchableOpacity
  onPress={() => handlePress(contactDetails.website)}
  onLongPress={() => copyToClipboard(contactDetails.website)}
  delayLongPress={300} // optional
  style={styles.row}
>

    {/* <Icon name="web" size={24} color="#075cab" style={styles.iconLeft} /> */}
    <View style={[styles.iconLeftSocial,{borderColor:isDark?"white":"black"}]}>
      <Icon name="web" size={18}color={isDark?"white":"black"}  />
    </View>
    <View style={styles.textColumn}>
      <Text style={styles.label}>Website</Text>
      <Text style={styles.detail}>{contactDetails.website}</Text>
    </View>
  </TouchableOpacity>
</View>
  
  <View style={[styles.card,{padding: 20,marginBottom:10}]}>
  {/* <Text style={styles.cardTitle}>whatsapp :</Text> */}



  <TouchableOpacity style={[styles.row,{marginBottom:0}]} onPress={() => handlePress(contactDetails.whatsapp)}>
  <View style={[styles.iconLeftSocial,{borderColor:isDark?"white":'#25D366' , width: 40,
  height: 40,
  borderRadius: 20,}]}>
      <Icon name="whatsapp" size={24}  color={isDark?"white":"#25D366"}  />
    </View>
    <View>
    <Text style={[styles.label,{fontSize:18,
fontWeight:"600",}]}>WhatsApp</Text>
    {/* <Text style={[styles.detail,{fontSize:16}]}>@BME Bharat</Text> */}
    </View>
  </TouchableOpacity>
</View>
  
<View style={[styles.card,{marginBottom:10}]}>

  <Text style={styles.cardTitle}>Connect with us on:</Text>

  <TouchableOpacity style={styles.row} onPress={() => handlePress(contactDetails.social.facebook)}>
  <View style={[styles.iconLeftSocial,{borderColor:isDark?"white":'#3b5998'}]}>
      <Iconfacebook2 name="facebook" size={18}   color={isDark?"white":"#3b5998"} />
    </View>
    <View>
    <Text style={styles.label}>Facebook</Text>
    <Text style={styles.detail}>@BME Bharat</Text>
    </View>
  </TouchableOpacity>

  <TouchableOpacity style={styles.row} onPress={() => handlePress(contactDetails.social.instagram)}>
  <View style={[styles.iconLeftSocial,{borderColor:isDark?"white":'#E1306C'}]}>
      <Icon name="instagram" size={18}   color={isDark?"white":"#E1306C"}/>
    </View>
    <View>

    <Text style={styles.label}>Instagram</Text>
    <Text style={styles.detail}>@b_m_e_bharat</Text>

    </View>
  </TouchableOpacity>

  <TouchableOpacity style={styles.row} onPress={() => handlePress(contactDetails.social.youtube)}>
  <View style={[styles.iconLeftSocial,{borderColor:isDark?"white":'#FF0000'}]}>
      <Icon name="youtube" size={18}   color={isDark?"white":"#FF0000"} />
    </View>
    <View>
    <View>
    <Text style={styles.label}>YouTube</Text>
    <Text style={styles.detail}>@BME BHARAT</Text>
    </View>
    </View>
  </TouchableOpacity>

  <TouchableOpacity style={styles.row} onPress={() => handlePress(contactDetails.social.linkedin)}>
  <View style={[styles.iconLeftSocial,{borderColor:isDark?"white":'#0077B5'}]}>
      <Iconfacebook2 name="linkedin" size={18}  color={isDark?"white":"#0077B5"}/>
    </View>
  <View>
  <View>
  <Text style={styles.label}>LinkedIn</Text>
  <Text style={styles.detail}>@BME Bharat</Text>
  </View>
  </View>
  </TouchableOpacity>

</View>







        </ScrollView>
      </SafeAreaView>
    );
  };
  const getStyles = (isDark) => StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor:isDark?"black":"whitesmoke",
    },
    backButton: {
      padding: 10,
      alignSelf:'flex-start'
    },
    container: {
      flex: 1,
      paddingHorizontal: 10,
   
      backgroundColor:isDark?"black":"whitesmoke",
  
    },
    description: {
      fontSize: 14,
      color: '#333',
      color: isDark?"gray":"#333",
      marginBottom: 20,
      marginTop:10,
      // textAlign: 'justify',
    },

   dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},


    card: {
      backgroundColor:isDark?"black":"white",
      borderRadius: 12,
      padding: 20,
      marginBottom: 20,
      elevation: 3,
      shadowColor: '#000',
      shadowOpacity: 0.1,
      shadowRadius: 4,
      shadowOffset: {width: 0, height: 2},
    },
    cardTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: '#555',
      color: isDark?"white":"#555",
      marginBottom: 12,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
},

    link: {
      fontSize: 15,
  
      color: isDark?"white":"#333",
      marginBottom: 10,
    },
    iconsRow: {
      flexDirection: 'column',
      justifyContent: 'space-between',
      paddingTop: 10,
    },
    icon: {
      marginHorizontal: 5,
    },
    iconRow: {
  flexDirection: 'row',
  alignItems: 'center',
  marginBottom: 12,
},
iconLeft: {
  marginRight: 12,
  marginTop: 2,
},
iconLeftSocial: {
  width: 30,
  height: 30,
  borderRadius: 15,
  borderWidth: 2,

  borderColor: isDark?"white":"#ccc",
  justifyContent: 'center',
  alignItems: 'center',
  marginRight: 10,
},


textColumn: {
    flexDirection: 'column',
    flex: 1,
  },
  label: {
  fontSize: 15,
  color: isDark?"gray":"#555",
fontWeight: '500',

},

detail: {
  fontSize: 15,
color: isDark?"white":"#075cab",

  marginTop: 2,
//   fontWeight: '500',
},
  });
  
  export default HelpCenter;
  