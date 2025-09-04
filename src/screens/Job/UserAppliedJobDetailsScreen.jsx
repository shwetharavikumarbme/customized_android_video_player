import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Linking } from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';

import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../ThemeContext';

const UserAppliedJobDetailsScreen = () => {
  const route = useRoute();
  const { jobDetails } = route.params; // Get the job details from params
console.log(jobDetails)
  const navigation = useNavigation();
  const scrollViewRef = useRef(null)
  if (!jobDetails) {
    return <Text style={styles.loading}>Loading...</Text>;
  }

  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);


  useFocusEffect(
    useCallback(() => {

      if (scrollViewRef.current) {
        // Scroll to the top after fetching companies
        scrollViewRef.current.scrollTo({ x: 0, y: 0, animated: false });
      }
    }, [])
  );

  return (
    <SafeAreaView style={styles.container1} >
     <View style={{ backgroundColor:isDark?"black":"#fff",}}>
     <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"} 
        />
      </TouchableOpacity>
     </View>
     <View style={styles.dividerMain} />
      <ScrollView style={{marginTop:10, backgroundColor:isDark?"black":"#fff",}} contentContainerStyle={styles.container} showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} ref={scrollViewRef}>


        <Text style={styles.title}>{jobDetails.job_title}</Text>



        <View style={styles.detailContainer}>
          <Text style={styles.label}>Company              </Text>
          <Text style={styles.colon}>:</Text>

          <Text style={styles.detail}>{jobDetails.company_name || ''}</Text>
        </View>


 
        <View style={styles.detailContainer}>
          <Text style={styles.label}>Category            </Text>
          <Text style={styles.colon}>:</Text>

          <Text style={styles.detail}>{jobDetails.company_category || ''}</Text>
        </View>
        {jobDetails.Website ? (
  <View style={styles.detailContainer}>
    <Text style={styles.label}>Website</Text>
    <Text style={styles.colon}>:</Text>



          <TouchableOpacity
                    style={{ flex: 1 }} 
                  onPress={() => {
                    let url = jobDetails.Website.trim();
                    if (!url.startsWith('http://') && !url.startsWith('https://')) {
                      url = 'https://' + url;
                    }
                    Linking.openURL(url).catch(err =>
                      console.error("Couldn't load page", err)
                    );
                  }}
                >
                  <Text style={[styles.detail, { color: '#075cab', textDecorationLine: 'underline' }]}>
                    {jobDetails.Website}
                  </Text>
                </TouchableOpacity>
  </View>
) : null}


        <View style={styles.detailContainer}>
          <Text style={styles.label}>Location              </Text>
          <Text style={styles.colon}>:</Text>

          <Text style={styles.detail}>{jobDetails.company_located_city || ''}</Text>
        </View>


        <View style={styles.detailContainer}>
          <Text style={styles.label}>Industry type             </Text>
          <Text style={styles.colon}>:</Text>

          <Text style={styles.detail}>{jobDetails.industry_type || ''}</Text>
        </View>

  
        <View style={styles.detailContainer}>
          <Text style={styles.label}>Required qualification        </Text>
          <Text style={styles.colon}>:</Text>

          <Text style={styles.detail}>{jobDetails.required_qualifications || ''}</Text>
        </View>
    
        <View style={styles.detailContainer}>
          <Text style={styles.label}>Required expertise         </Text>
          <Text style={styles.colon}>:</Text>

          <Text style={styles.detail}>
              {jobDetails.required_expertise
                ? jobDetails.required_expertise.split(',').map((loc, index) => (
                    <Text key={index}>
                      {loc.trim()}.
                     

                      {"\n"}
                    </Text>
                  ))
                : ''}
          </Text>
        </View>




        <View style={styles.detailContainer}>
          <Text style={styles.label}>Required experience             </Text>
          <Text style={styles.colon}>:</Text>

          <Text style={styles.detail}>{jobDetails.experience_required || ''}</Text>
        </View>



        <View style={styles.detailContainer}>
          <Text style={styles.label}>Required speicializations          </Text>
          <Text style={styles.colon}>:</Text>

          <Text style={styles.detail}>{jobDetails.speicializations_required || ''}</Text>
        </View>


        {jobDetails.working_location ? (
  <View style={styles.detailContainer}>
    <Text style={styles.label}>Work location   </Text>
    <Text style={styles.colon}>:</Text>
    <Text style={styles.detail}>
         {jobDetails.working_location
                ? jobDetails.working_location.split(',').map((loc, index) => (
                    <Text key={index}>
                      {loc.trim()}.
                    
                      {"\n"}
                    </Text>
                  ))
                : ''}
    </Text>
  </View>
) : null}

        <View style={styles.detailContainer}>
          <Text style={styles.label}>Salary package              </Text>
          <Text style={styles.colon}>:</Text>

          <Text style={styles.detail}>{jobDetails.Package || ''}</Text>
        </View>

        <View style={styles.detailContainer}>
          <Text style={styles.label}>Job description              </Text>
          <Text style={styles.colon}>:</Text>

          <Text style={styles.detail}>{jobDetails.job_description || ''}</Text>
        </View>





      
     
   
    
   




      </ScrollView>
    </SafeAreaView>
  );
};

const getStyles = (isDark) =>StyleSheet.create({
  container1: {
    flexGrow: 1,
    backgroundColor:isDark?"black":"#fff",
  },
     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},


  container: {
    flexGrow: 1,

    backgroundColor:isDark?"black":"#fff",
    paddingBottom: "20%",
  },

  detailContainer: {
    flexDirection: 'row',
  alignItems: 'center',
  marginVertical: 5,
  marginHorizontal: 10,
  paddingHorizontal: 12,
  paddingVertical: 10,
  borderRadius: 10,
  backgroundColor: isDark ? 'black' : '#ffffff', // subtle black/white

  // Android shadow (elevation)
  elevation: isDark ? 2 : 4,

  // iOS shadow
  shadowColor: isDark ? '#888' : '#0d6efd',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.3,
  shadowRadius: 4,

  borderWidth: isDark ? 1 : 0,
  borderColor: isDark ? '#333' : 'transparent',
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
    width: '35%', // Make label width consistent
    color: isDark?"white":"black",
    fontWeight: '500',
    fontSize: 15,
    // textAlign: 'left', // Align text to the left
    alignSelf: "flex-start", // Ensure left alignment
  },
  backButton: {
    padding: 10,
    alignSelf: 'flex-start',
  },
  title: {
    fontSize: 15,
    fontWeight: '500',
    color: isDark?"white":"black",
    textAlign: 'center',
    marginBottom: 25,
  },
  fieldLabel: {
    color: isDark?"white":"black",
    fontSize: 15,
    fontWeight: "500",
    marginTop: 5,
    marginBottom: 5,
  },


  detail: {
    flex: 2, // Take the remaining space
    flexShrink: 1,
    color: isDark?"white":"black",
    fontWeight: '400',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
    alignSelf: 'flex-start',

  },

  detailValue: {
    fontSize: 15,
    color: "#212529",
    lineHeight: 25,
    fontWeight: "400",
    textAlign: 'justify'
  },
  loading: {
    fontSize: 20,
    textAlign: 'center',
    marginTop: 20,
    color: '#6c757d',
  },
});


export default UserAppliedJobDetailsScreen;