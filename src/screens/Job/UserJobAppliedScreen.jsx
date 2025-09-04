import React, { useState, useEffect, useCallback, useRef, useContext, useMemo } from 'react';
import { StyleSheet, Text, View, FlatList, Alert, TouchableOpacity, SafeAreaView, ToastAndroid, ActivityIndicator } from 'react-native';

import { useFocusEffect, useNavigation } from '@react-navigation/native';

import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Message from '../../components/Message';
import api from '../../apiClient';
import { UserContext } from '../../UserContext';
import { useTheme } from '../ThemeContext';

const UserJobAppliedScreen = () => {
  const [appliedJobs, setAppliedJobs] = useState([]);



  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';
  // console.log("isDark",isDark)
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const navigation = useNavigation();
  const scrollViewRef = useRef(null)
  const [showModal, setShowModal] = useState(false);
  const [selectedJobTitle, setSelectedJobTitle] = useState('');
  const [isLoading, setIsLoading] = useState(true);

const {userId}=useContext(UserContext)
  const fetchAppliedJobs = async () => {
    setIsLoading(true); // Show loader
    try {
      const response = await api.post('/getUsersAppliedJobs', {
        command: "getUsersAppliedJobs",
        user_id: userId,
      }
      );

      if (response.data.status === "success" && response.data.response && response.data.response.length > 0) {
    

        setAppliedJobs(response.data.response);
      }
    
    } catch (error) {
  
      ToastAndroid.show("You don't have an internet connection",ToastAndroid.SHORT)
    }
    finally {
      setIsLoading(false); // Hide loader
    }
  };



  useFocusEffect(
    useCallback(() => {
      if (userId) {
        fetchAppliedJobs();
      }
    }, [userId])
  );


const handleRevoke = async (job_post_id) => {
  const jobToRevoke = appliedJobs.find(job => job.job_post_id === job_post_id);
  if (!jobToRevoke) {

    return;
  }
  const { company_id } = jobToRevoke;
  
  try {
  
    
    const response = await api.post(
      '/revokeJobs',
      {
        command: "revokeJobs",
        company_id: company_id, // Dynamically get the company_id
        user_id: userId,
        post_id: job_post_id
      }
    );

    if (response.data.status === "success") {
      setAppliedJobs(prevJobs => prevJobs.filter(job => job.job_post_id !== job_post_id));
     
      ToastAndroid.show("Job revoked.The application has been successfully revoked",ToastAndroid.SHORT)
    } else {
      // ToastAndroid.show(response.data.status_message,ToastAndroid.SHORT)

    }
  } catch (error) {
 
    ToastAndroid.show("You don't have an internet connection",ToastAndroid.SHORT)
  } finally {
    setShowModal(false);
  }
};


  const confirmRevoke = (job_post_id) => {
    setSelectedJobTitle(job_post_id);

    setShowModal(true); // Show the custom modal
  };


  const handleDetails = (item) => {
    navigation.navigate('UserAppliedJobDetails', { jobDetails: item });
  };


  return (

    <SafeAreaView style={styles.container1} >
<View style={{backgroundColor:isDark?"black":"whitesmoke",}}>
<TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"} />
      </TouchableOpacity>

</View>

     
<View style={styles.dividerMain} />

{isLoading ? (
        <ActivityIndicator size="large" color={isDark?"white":"#075cab"}  style={styles.loader} />
      ) : appliedJobs.length === 0 ? (
<View style={styles.noResultContainer}>
          <Text style={styles.noResultText}>No jobs applied yet</Text>
        </View>
        
       
      ) : (
        <FlatList
          data={appliedJobs}
          ref={scrollViewRef}
          style={{ padding: 10 }}
          contentContainerStyle={{ paddingBottom: 20 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.Title}>
                <Text style={styles.label}>Job title</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value} numberOfLines={1} ellipsizeMode='tail'>{item.job_title}</Text>
              </View>

              <View style={styles.Title}>
                <Text style={styles.label}>Company</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value} numberOfLines={1} ellipsizeMode='tail'>{item.company_name}</Text>
              </View>

              <View style={styles.Title}>
                <Text style={styles.label}>Category</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value}>{item.company_category}</Text>
              </View>

              <View style={styles.Title}>
                <Text style={styles.label}>City</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value} numberOfLines={1} ellipsizeMode='tail'>{item.company_located_city}</Text>
              </View>

              <View style={styles.Title}>
                <Text style={styles.label}>Salary package</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value}>{item.Package}</Text>
              </View>

              <View style={styles.buttonContainer}>
                <TouchableOpacity onPress={() => handleDetails(item)} style={styles.viewMoreButton}>
                  <Text style={styles.viewMoreText}>View More</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => confirmRevoke(item.job_post_id)} style={styles.revokeButton}>
                  <Text style={styles.revokeButtonText}>Revoke</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          keyExtractor={(item) => item.job_post_id}
        />
      )}
        <Message
          visible={showModal}
          onClose={() => setShowModal(false)}
          onCancel={() => setShowModal(false)}
          onOk={() => handleRevoke(selectedJobTitle)}
          title="Confirm Deletion"
          message={`Are you sure you want to revoke this job application ?`}
          iconType="warning"
        />

    </SafeAreaView>
  );

};



const getStyles = (isDark) =>StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
 backgroundColor:isDark?"black":"whitesmoke",
  },
  container1: {
    flex: 1,
backgroundColor:isDark?"black":"whitesmoke",
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 20,
    color: isDark?"white":"black",
  },

  noResultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor:isDark?"black":"whitesmoke",
    elevation:1,
  },
  noResultText: {
    color: isDark?"white":"black",
    fontSize: 18,
  },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: {



    marginBottom: 5,
backgroundColor:isDark?"black":"white",
    borderRadius: 10,
    padding: 10,
    borderWidth: 0.6,
    borderColor: '#ccc', 
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around', // Align buttons to the sides
    marginTop: 10,
    marginBottom:10
  },
  backButton: {
    padding: 10,
    alignSelf: "flex-start",
  
  },
     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},

  jobTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: "#075cab",
  },


  viewMoreButton: {
    width: 120,  // Fixed width for compact button
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginRight: 5,
    alignItems: 'center',
  
    borderColor: isDark ? '#2c2c2e' : '#075cab', 
    borderWidth: 1.2,
    backgroundColor: isDark ? '#2c2c2e' : 'white', 
    shadowColor: '#0d6efd',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  viewMoreText: {
  
    color: isDark ? '#fff' : '#075cab', 
    fontWeight: '500',
    fontSize: 15,
  },
  revokeButton: {
    width: 120,  // Fixed width for compact button
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 6,
    alignItems: 'center',

    borderWidth: 1.2,
    borderColor: isDark ? '#2c2c2e' : '#FF0000', 
    backgroundColor: isDark ? '#2c2c2e' : 'white', 
    shadowColor: '#dc3545',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  revokeButtonText: {

    color: isDark ? '#fff' : '#FF0000', 
    fontWeight: '600',
    fontSize: 15,
  },


  noJobs: {
    marginTop: 300,
    color: 'black',
    fontSize: 18,
 
    textAlign: 'center',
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
    fontWeight: '500',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
    alignSelf: 'flex-start',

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
  Title: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
    // elevation: 3, // Android shadow
backgroundColor:isDark?"black":"white",
    // shadowColor: '#0d6efd', 
    // shadowOffset: { width: 0, height: 2 }, 
    // shadowOpacity: 0.2, 
    shadowRadius: 3,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
});


export default UserJobAppliedScreen;