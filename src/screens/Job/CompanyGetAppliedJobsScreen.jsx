

import { StyleSheet, Text, View, ActivityIndicator, FlatList, Image, Linking, TouchableOpacity, SafeAreaView } from 'react-native';
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';

import Icon from 'react-native-vector-icons/MaterialIcons';
import FastImage from 'react-native-fast-image';
import defaultImage from '../../images/homepage/dummy.png';
import femaleImage from '../../images/homepage/female.jpg';
import api from '../../apiClient';
import { useTheme } from '../ThemeContext';
import PdfPreviewCard from '../../components/PdfPreviewCard';
import fetchSignedUrls from '../../components/fetchSignedUrls';
import ImagePreviewModal from '../../components/ImagePreviewModal';
import { getColorForInitial, getInitials } from '../../assets/DefaultNames';
const CompanyGetAppliedJobsScreen = () => {
  const route = useRoute();
  const { userId } = route.params;


const {theme } = useTheme(); // get current theme and toggle function
      
        const [isModalVisibleImage, setModalVisibleImage] = useState(false);
          const [selectedImageUrl, setSelectedImageUrl] = useState(null); // Add this line
const isDark = theme === 'dark';

const styles = useMemo(() => getStyles(isDark), [isDark]);



  const navigation = useNavigation()
  const [posts, setPosts] = useState([]);

  const [loading, setLoading] = useState(true);

  const [imageUrls, setImageUrls] = useState({});
  const [pdfUrls, setPdfUrls] = useState({});
  const scrollViewRef = useRef(null)




  useFocusEffect(
    useCallback(() => {
      if (scrollViewRef.current) {
        scrollViewRef.current.scrollToOffset({ offset: 0, animated: false });
      }

    }, [])
  );



  

    const fetchPosts = async () => {
      try {
        const response = await api.post(
          '/getJobProfiles',
          {
            command: 'getJobProfiles',
            user_id: userId,
          }
        );

        if (response.data.status === "success") {

          const posts = response.data.response;

          setPosts(posts)



         const imageUrlsObject = await fetchSignedUrls(posts, 'seeker_id', 'fileKey');
      

         const pdfUrlsObject = await fetchSignedUrls(posts, 'seeker_id', 'resume_key');
   

         setImageUrls(imageUrlsObject);
         setPdfUrls(pdfUrlsObject);
        

        } else {
          // console.log('API Error:', response.data.status_message);
        }
      } catch (error) {
   
      } finally {
        setLoading(false);
      }
    };

  useEffect(()=>{
    fetchPosts();
  },[userId])

 

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={isDark?"white":"#075cab"} />
      </View>
    );
  }


  const defaultImageUrifemale = Image.resolveAssetSource(femaleImage).uri;
  const defaultImageUri = Image.resolveAssetSource(defaultImage).uri;
  return (
    <SafeAreaView style={styles.container}>
    
       <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24}  color={isDark?"white":"#075cab"}  />
        </TouchableOpacity>


<View style={styles.dividerMain} />
      <View style={styles.container} >
   
        <FlatList
          data={posts}
          ref={scrollViewRef}
          style={{ backgroundColor:isDark?"black":"#fff",
          }}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{paddingBottom:"20%", backgroundColor:isDark?"black":"#fff",
          }}
          keyExtractor={(item) => item.user_id}
          renderItem={({ item }) => {
            // Determine image URL based on fileKey or gender
            let imageUrl = defaultImageUri;
            if (item.fileKey && imageUrls[item.seeker_id]) {
              imageUrl = imageUrls[item.seeker_id]; // Use the signed URL if fileKey is valid
            } else if (item.gender === 'Male') {
              imageUrl = defaultImageUri; // Default male image
            } else if (item.gender === 'Female') {
              imageUrl = defaultImageUrifemale; // Default female image
            }

            const pdfUrl = pdfUrls[item.seeker_id];

            return (
              <View style={styles.card}>
 <View style={styles.imageOuterContainer}>
  {imageUrl && imageUrl !== defaultImageUri && imageUrl !== defaultImageUrifemale ? (
    <TouchableOpacity onPress={() => {
      setSelectedImageUrl(imageUrl);
      setModalVisibleImage(true);
    }}>
      <View style={styles.imageContainer}>   
        <FastImage source={{ uri: imageUrl }} style={styles.image} resizeMode='cover' />
      </View>
    </TouchableOpacity>
  ) : (
    <View style={[
      styles.imageContainer,
      styles.initialsContainer,
      { backgroundColor: getColorForInitial(getInitials(item.first_name)) }
    ]}>
      <Text style={styles.initialsText}> 
        {getInitials(item.first_name)}
      </Text>
    </View>
  )}
</View>
                <Text style={styles.title}>{item.first_name} {item.last_name}</Text>
                <View style={styles.detailsContainer}>


                <View style={styles.detail}>
              <Text style={styles.label}>Email ID         </Text>
              <Text style={styles.value}>: {item.user_email_id.trimStart().trimEnd() || ""}</Text>
            </View>

            <View style={styles.detail}>
              <Text style={styles.label}>Phone no.           </Text>
              <Text style={styles.value}>: {item.user_phone_number.trimStart().trimEnd() || ""}</Text>
            </View>



            <View style={styles.detail}>
              <Text style={styles.label}>Category          </Text>
              <Text style={styles.value}>: {item.user_category.trimStart().trimEnd() || ""}</Text>
            </View>

                

            <View style={styles.detail}>
              <Text style={styles.label}>City          </Text>
              <Text style={styles.value}>: {item.city.trimStart().trimEnd() || ""}</Text>
            </View>


            <View style={styles.detail}>
              <Text style={styles.label}>State          </Text>
              <Text style={styles.value}>: {item.state.trimStart().trimEnd() || ""}</Text>
            </View>



            <View style={styles.detail}>
              <Text style={styles.label}>Date of birth          </Text>
              <Text style={styles.value}>: {item.date_of_birth.trimStart().trimEnd() || ""}</Text>
            </View>

            <View style={styles.detail}>
              <Text style={styles.label}>Educational qualification     </Text>
              <Text style={styles.value}>: {item.education_qualifications.trimStart().trimEnd() || ""}</Text>
            </View>

{item.college && item.college.trim() ? (
  <View style={styles.detail}>
    <Text style={styles.label}>College</Text>
    <Text style={styles.value}>: {item.college.trim()}</Text>
  </View>
) : null}
               

            <View style={styles.detail}>
              <Text style={styles.label}>Domain strength          </Text>
              <Text style={styles.value}>: {item.domain_strength.trimStart().trimEnd() || ""}</Text>
            </View>
               


            <View style={styles.detail}>
              <Text style={styles.label}>Work experience         </Text>
              <Text style={styles.value}>: {item.work_experience.trimStart().trimEnd() || ""}</Text>
            </View>
               

            {item.languages && item.languages.trimStart().trimEnd() ? (
  <View style={styles.detail}>
    <Text style={styles.label}>Languages known</Text>
    <Text style={styles.value}>: {item.languages.trimStart().trimEnd()}</Text>
  </View>
) : null}
               
            <View style={styles.detail}>
              <Text style={styles.label}>Preferred cities        </Text>
              <Text style={styles.value}>: {item.preferred_cities.trimStart().trimEnd() || ""}</Text>
            </View>
               

            <View style={styles.detail}>
              <Text style={styles.label}>Expected salary        </Text>
              <Text style={styles.value}>: {item.expected_salary.trimStart().trimEnd() || ""}</Text>
            </View>
        

            <View style={styles.detail}>
              <Text style={styles.label}>Expert in       </Text>
              <Text style={styles.value}>: {item.expert_in.trimStart().trimEnd() || ""}</Text>
            </View>

        
  

    
            {pdfUrl && item?.resume_key ? (
  <PdfPreviewCard resumeUrl={pdfUrl} resumeKey={item.resume_key} />
) : null}

                </View>

              </View>
            );
          }}
          showsVerticalScrollIndicator={false} // Hide the vertical scrollbar
        />




      </View>


        <ImagePreviewModal

        isVisible={isModalVisibleImage}
        onClose={() => setModalVisibleImage(false)}
             imageUrl={selectedImageUrl}
    
        isDark={false}
      />

    </SafeAreaView>
  );
};

const getStyles = (isDark) => StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    backgroundColor:isDark?"black":"#fff",

  },
     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},

  backButton:{
    alignSelf: 'flex-start',
padding:10

 
  }
,
  card: {
    marginBottom: 16,
    padding: 10,
    backgroundColor:isDark?"black":"#fff",

  },
   imageOuterContainer: {
    alignItems: 'center',  // This centers the child horizontally
    marginBottom: 12,
  },
  imageContainer: {
    width: 140,
    height: 140,
    borderRadius: 100,  // Half of width/height to make it circular
    justifyContent: 'center',  // Centers content vertically
    alignItems: 'center',  // Centers content horizontally
    overflow: 'hidden',  // Ensures the image stays within the circular bounds
  },
  image: {
    width: '100%',
    height: '100%',
  },
  initialsContainer: {
    backgroundColor: '#cccccc',
  },
  initialsText: {
    fontSize: 40,
    fontWeight: '500',
    color: '#ffffff',
  },



  title: {
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 15,
    textAlign: 'center',
    color: "black",
    marginTop: 20,
  },

  loaderContainer: {
    backgroundColor:isDark?"black":"#fff",

    alignItems: 'center', // Center the loader horizontally
    justifyContent: 'center', // Center the loader vertically
    paddingVertical: 20, // Padding above and below the loader
    flex: 1,
},
  label: {

    width: '35%', // Occupies 35% of the row
    color: isDark?"white":"black",
    fontWeight: '500',
    fontSize: 15,
    // textAlign: 'justify',
    alignSelf: "flex-start"

  },
  value: {
    flex: 1, // Take the remaining space
    flexShrink:1,
    color: isDark?"white":"black",
    fontWeight: '400',
    fontSize: 15,
    textAlign: 'left', // Align text to the left

  },
  detail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,

    backgroundColor: 'white',
    elevation: isDark ? 2 : 4,

    // iOS shadow
    shadowColor: isDark ? '#888' : '#0d6efd',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  
    borderWidth: isDark ? 1 : 0,
    borderColor: isDark ? '#333' : 'transparent',
  backgroundColor:isDark?"black":"white",

    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  pdfLink: {
    color: isDark?"white":"#075cab",

    marginTop: 8,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "400",
  },
});

export default CompanyGetAppliedJobsScreen;

