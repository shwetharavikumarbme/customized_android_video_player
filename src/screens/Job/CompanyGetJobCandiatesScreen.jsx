



import { StyleSheet, Text, View, ScrollView , TouchableOpacity, SafeAreaView} from 'react-native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';

import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import FastImage from 'react-native-fast-image';


import { useTheme } from '../ThemeContext';
import ImagePreviewModal from '../../components/ImagePreviewModal';
import ContactDetailsModal from '../../components/ContactDetailsModal';
import ContactDetailsModal1 from '../../components/ContactDetailsModal1';
import { getColorForInitial, getInitials, typography } from '../../assets/DefaultNames';
const CompanyGetJobCandidatesScreen = () => {
  const route = useRoute();
  const { posts, imageUrl } = route.params;

const navigation=useNavigation()

const scrollViewRef=useRef(null)

  const [isModalVisibleImage, setModalVisibleImage] = useState(false);

  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';
  // console.log("isDark",isDark)
  const styles = useMemo(() => getStyles(isDark), [isDark]);


  const actionSheetRef = useRef(null);


    const actionSheetRef1 = useRef(null);







  return (


    <SafeAreaView style={styles.container}>




        <View style={{ flexDirection: 'row', justifyContent: "space-between",backgroundColor:isDark?"black":"white"}}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"} />
          </TouchableOpacity>



        </View>

<View style={styles.dividerMain} />


        <ScrollView showsHorizontalScrollIndicator={false}         contentContainerStyle={{paddingBottom:"20%",padding:10}}  showsVerticalScrollIndicator={false} ref={scrollViewRef}>


          {/* Image at the top */}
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
      style={styles.image}
      resizeMode="cover"
    />
  ) : (
                       <View style={[
  styles.image, 
  styles.initialsContainer, 
  { backgroundColor: getColorForInitial(getInitials(posts?.first_name)) }
]}>
  <Text style={styles.initialsText}>
 {getInitials(posts?.first_name)}
  </Text>
</View>
  )}
            </TouchableOpacity>

          </View>

              <View style={styles.textContainer}>
            <Text style={styles.name}>{`${posts.first_name || ""} ${posts.last_name || ""}`}
            </Text>
            <View style={styles.detail}>
              <Text style={styles.label}>Gender</Text>
              <Text style={styles.colon}>:</Text>

              <Text style={styles.value}>{posts.gender?.trimStart().trimEnd() || ""}</Text>
            </View>
            <View style={styles.detail}>
              <Text style={styles.label}>Work experience</Text>
              <Text style={styles.colon}>:</Text>

              <Text style={styles.value}>{posts.work_experience?.trimStart().trimEnd() || ""}</Text>
            </View>
            {posts.college?.trimStart().trimEnd() ? (
  <View style={styles.detail}>
    <Text style={styles.label}>College</Text>
    <Text style={styles.colon}>:</Text>
    <Text style={styles.value}>{posts.college?.trimStart().trimEnd()|| ""}</Text>
  </View>
) : null}

<View style={styles.detail}>
              <Text style={styles.label}>Educational qualification</Text>
              <Text style={styles.colon}>:</Text>

              <Text style={styles.value}>{posts.education_qualifications?.trimStart().trimEnd() || ""}</Text>
            </View>

            <View style={styles.detail}>
              <Text style={styles.label}>Expert in</Text>
              <Text style={styles.colon}>:</Text>

              <Text style={styles.value}>

                 {posts.expert_in
                    ? posts.expert_in.split(',').map((loc, index) => (
                        <Text key={index}>
                          {loc.trim()}.
                            
                          {"\n"}
                        </Text>
                      ))
                    : ''}

                    </Text>
            </View>
            <View style={styles.detail}>
              <Text style={styles.label}>City</Text>
              <Text style={styles.colon}>:</Text>

              <Text style={styles.value}>{posts.city?.trimStart().trimEnd() || ""}</Text>
            </View>
            <View style={styles.detail}>
              <Text style={styles.label}>State</Text>
              <Text style={styles.colon}>:</Text>

              <Text style={styles.value}>{posts.state?.trimStart().trimEnd() || ""}</Text>
            </View>
            <View style={styles.detail}>
              <Text style={styles.label}>Domain strength</Text>
              <Text style={styles.colon}>:</Text>

              <Text style={styles.value}>{posts.domain_strength?.trimStart().trimEnd() || ""}</Text>
            </View>
            <View style={styles.detail}>
              <Text style={styles.label}>Industry type</Text>
              <Text style={styles.colon}>:</Text>

              <Text style={styles.value}>{posts.industry_type?.trimStart().trimEnd() || ""}</Text>
            </View>





            {posts.languages?.trimStart().trimEnd() ? (
  <View style={styles.detail}>
    <Text style={styles.label}>Languages known</Text>
    <Text style={styles.colon}>:</Text>
    <Text style={styles.value}>
                    {posts.languages
                    ? posts.languages.split(',').map((loc, index) => (
                        <Text key={index}>
                          {loc.trim()}.
                             {/* {index !== arr.length - 1 ? '.' : ''} */}
                          {"\n"}
                        </Text>
                      ))
                    : ''}



                    
    </Text>
  </View>
) : null}

            <View style={styles.detail}>
              <Text style={styles.label}>Preferred cities</Text>
              <Text style={styles.colon}>:</Text>

              <Text style={styles.value}>
                    {posts.preferred_cities
                    ? posts.preferred_cities.split(',').map((loc, index) => (
                        <Text key={index}>
                          {loc.trim()}.
                        
                          {"\n"}
                        </Text>
                      ))
                    : ''}
              </Text>
            </View>
            <View style={styles.detail}>
              <Text style={styles.label}>Expected salary</Text>
              <Text style={styles.colon}>:</Text>

              <Text style={styles.value}>{posts.expected_salary?.trimStart().trimEnd() || ""}</Text>
            </View>
         
          </View>
     <TouchableOpacity style={styles.dropdownItem} onPress={() => {actionSheetRef.current?.show()

}} activeOpacity={1}>

                 <Text style={styles.dropdownText}>View Contact</Text>
               </TouchableOpacity>

 <TouchableOpacity style={styles.dropdownItem} onPress={() => {actionSheetRef1.current?.show()

}} activeOpacity={1}>

                 <Text style={styles.dropdownText}>View Resume</Text>
               </TouchableOpacity>



  
        </ScrollView>
 




<ContactDetailsModal
   actionSheetRef={actionSheetRef}

   targetUserId={posts?.user_id}
  isDark={isDark}
/>




<ContactDetailsModal1
   actionSheetRef={actionSheetRef1}

   targetUserId={posts?.user_id}
  isDark={isDark}
/>





       <ImagePreviewModal
        isVisible={isModalVisibleImage}
        onClose={() => setModalVisibleImage(false)}
        imageUrl={imageUrl}
    
        isDark={false}
      />





    </SafeAreaView>
  );
};

const getStyles = (isDark) =>
  StyleSheet.create({
  container: {
    flex: 1,

    backgroundColor:isDark?"black":"#fff",
  },
  container1: {
    flex: 1,
    padding: 10,
    backgroundColor:isDark?"black":"#fff",
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  image: {
    width: 140,
    height: 140,
    borderRadius: 100,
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

  image1: {
    width: "100%",
    height: "100%",
    borderRadius: 10,

  },
  textContainer: {
    // borderWidth: 1,
    // borderColor: '#ccc',
    borderRadius: 10,
    // padding: 15,
backgroundColor:isDark?"black":"white",
    
  },
  name: {




  fontWeight: typography.label.fontWeight,
  fontSize: typography.label.fontSize,

    marginBottom: 15,
    textAlign: 'center',
    color: isDark?"white":"black",

  },


  detail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,

    backgroundColor:isDark?"black":"#fff",
    elevation: isDark ? 2 : 4,

    // iOS shadow
    shadowColor: isDark ? '#888' : '#0d6efd',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  
    borderWidth: isDark ? 1 : 0,
    borderColor: isDark ? '#333' : 'transparent',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  colon: {
    width: 20, // Fixed width for the colon
    textAlign: 'center', // Center the colon
    color: isDark?"white":"black",
    fontWeight: '500',
    fontSize: 15,
    alignSelf: 'flex-start',

  },
  label: {
    flex: 1, // Take up available space
    color: isDark?"white":"black",
  

  fontWeight: typography.label.fontWeight,
  fontSize: typography.label.fontSize,

    textAlign: 'left', // Align text to the left
    alignSelf: 'flex-start',

  },
  value: {
    flex: 2, // Take the remaining space
    flexShrink: 1,
    color: isDark?"white":"black",
 
    fontWeight: typography.value.fontWeight,
    fontSize: typography.value.fontSize,

    textAlign: 'left', // Align text to the left
    alignSelf: 'flex-start',
  },
  labelText: {
    flex: 7,  // 70% of the width
    fontSize: 16,
    color: '#333',
    color: isDark?"white":"#333",
  },
  backButton: {
    alignSelf: 'flex-start',
    margin: 10

  }
  ,
 
   dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},


  dropdownItem: {

    alignItems: 'center',
    paddingVertical: 10,
  },

  icon: {
    marginRight: 10,
  },

  dropdownText: {
    fontSize: 16,
    color: isDark?"white":"#075cab",

  },

});

export default CompanyGetJobCandidatesScreen;