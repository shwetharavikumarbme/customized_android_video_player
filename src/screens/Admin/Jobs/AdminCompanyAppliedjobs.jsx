import { StyleSheet, Text, View, ToastAndroid, FlatList, ActivityIndicator, TouchableOpacity, SafeAreaView } from 'react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';

import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';


import Icon from 'react-native-vector-icons/MaterialIcons';
import api from '../../../apiClient';
const AdminCompanyAppliedjobs = () => {
  const [companyId, setCompanyId] = useState('');
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigation = useNavigation();
  const route = useRoute();
  const scrollViewRef = useRef(null)
  const { post } = route.params;

  const [userId, setUserId] = useState('');


    const fetchAppliedJobs = async () => {
      if (  post) {
        try {
          const response = await api.post(
            '/getJobAppliedCandidates',
            {
              command: 'getJobAppliedCandidates',
              company_id: post.company_id,
              job_title: post.job_title,
            }
          
          );

          if (response.data && response.data.response) {

            setUserId(response.data.response[0]?.user_id || '');
            setAppliedJobs(response.data.response);
           
          } else if (response.data && response.data.errorMessage) {
            setError(response.data.errorMessage); // Handle the error message from API
        
            ToastAndroid.show(response.data.errorMessage || 'An unknown error occurred', ToastAndroid.SHORT)


          }
        } catch (error) {
      
          ToastAndroid.show("You don't have an internet connection", ToastAndroid.SHORT)

        } finally {
          setLoading(false);
        }
      }
    };


  useEffect(() => {

    fetchAppliedJobs();
  }, [companyId, post]);





  useFocusEffect(
    useCallback(() => {
      if (scrollViewRef.current) {
        scrollViewRef.current.scrollToOffset({ offset: 0, animated: false });
      }

    }, [])
  );


  const getSlicedTitle = (title) => {
    const maxLength = 27;  // Define the maximum length including spaces
    if (title.length > maxLength) {
      return title.slice(0, maxLength).trim() + '...'; // Trim to the max length and add ellipsis
    }
    return title; // Return the original title if it's already within the length limit
  };


  const renderJobItem = ({ item }) => (
    <View >
      <TouchableOpacity onPress={() => { navigation.navigate('CompanyGetAppliedJobs', { userId:item.user_id }) }} activeOpacity={1}>
        <View style={styles.jobCard}>
          <View style={styles.jobDetails}>
            <View style={styles.detailRow}>
              <Text style={styles.label}>First Name</Text>
              <Text style={styles.colon}>:</Text>

              <Text style={styles.value}>{(getSlicedTitle(item.first_name || "").trimStart().trimEnd())}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.label}>Last Name</Text>
              <Text style={styles.colon}>:</Text>

              <Text style={styles.value}>{(item.last_name).trimStart().trimEnd()}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.label}>Email</Text>
              <Text style={styles.colon}>:</Text>

              <Text style={styles.value}>{((item.user_email_id).trimStart().trimEnd())}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.label}>Phone</Text>
              <Text style={styles.colon}>:</Text>

              <Text style={styles.value}>{item.user_phone_number}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.label}>Applied Status</Text>
              <Text style={styles.colon}>:</Text>

              <Text style={styles.value}>{item.applied_status}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );


  if (loading) {
    return <ActivityIndicator size="large" color="#075cab" style={styles.loader} />;
  }

  return (

    <SafeAreaView style={styles.container}>
  <View  style={{elevation:1,backgroundColor:'white'}}>
  <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Icon name="arrow-back" size={24} color="#075cab" />
      </TouchableOpacity>
  </View>
  {(appliedJobs.length === 0 || error) ? (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <Text style={styles.noJobsText}>{error || "No Candidates Applied"}</Text>
  </View>
) : (
        <FlatList
          data={appliedJobs}
          ref={scrollViewRef}
          renderItem={renderJobItem}
          contentContainerStyle={{ paddingBottom: "20%" ,padding:10}}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, index) => `appliedJobs-${index}`}
        />
      )}

    </SafeAreaView>

  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,

    backgroundColor: 'white',
  },
  loader: {
    marginTop: 30,
  },
  backButton: {
    alignSelf: 'flex-start',
    padding: 10,



  }
  ,
  jobCard: {
    flexDirection: 'row',
    padding: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    backgroundColor: '#fff',
    marginBottom: 15,
   
  },
  jobDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: 'white',
  },
  label: {
    flex: 1, // Take up available space
    color: 'black',
    fontWeight: '500',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
    alignSelf: 'flex-start',

  },
  colon: {
    width: 20, // Fixed width for the colon
    textAlign: 'center', // Center the colon
    color: 'black',
    fontWeight: '500',
    fontSize: 15,
    alignSelf: 'flex-start',

  },
  value: {
    flex: 2, // Take the remaining space
    flexShrink: 1,
    color: 'black',
    fontWeight: '400',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
    alignSelf: 'flex-start',
  },
noJobsText: {
  textAlign: 'center',
  fontSize: 18,
  color: 'gray',
 
},
});

export default AdminCompanyAppliedjobs
