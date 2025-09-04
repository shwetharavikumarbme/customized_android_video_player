
import { StyleSheet, Text, View, ToastAndroid, FlatList, ActivityIndicator, TouchableOpacity, SafeAreaView } from 'react-native';
import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';

import Icon from 'react-native-vector-icons/MaterialIcons';
import api from '../../apiClient';
import { UserContext } from '../../UserContext';
import { useTheme } from '../ThemeContext';

const CompanyAppliedJobScreen = () => {
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigation = useNavigation();
  const route = useRoute();
  const scrollViewRef = useRef(null);
  const { post } = route.params;
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const { userId } = useContext(UserContext);
  const [toastShown, setToastShown] = useState(false); // Add state to track if toast was shown

  const fetchAppliedJobs = async () => {
    if (userId && post) {
      try {
        const response = await api.post(
          '/getJobAppliedCandidates',
          {
            command: 'getJobAppliedCandidates',
            company_id: userId,
            job_title: post.job_title,
          }
        );

        if (response.data && response.data.response) {
          setAppliedJobs(response.data.response);
          setToastShown(false); // Reset toast state on success
        } else if (response.data && response.data.errorMessage && !toastShown) {
          setError(response.data.errorMessage);
          ToastAndroid.show(response.data.errorMessage || 'An unknown error occurred', ToastAndroid.SHORT);
          setToastShown(true); // Mark toast as shown
        }
      } catch (error) {
        if (!toastShown) {
          ToastAndroid.show("You don't have an internet connection", ToastAndroid.SHORT);
          setToastShown(true); // Mark toast as shown
        }
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchAppliedJobs();
  }, [userId, post]); // This will run only when userId or post changes

  useFocusEffect(
    useCallback(() => {
      if (scrollViewRef.current) {
        scrollViewRef.current.scrollToOffset({ offset: 0, animated: false });
      }
    }, [])
  );

  const renderJobItem = ({ item }) => (
    <View style={{ backgroundColor: isDark ? "black" : "#fff" }} >
      <TouchableOpacity onPress={() => navigation.navigate('CompanyGetAppliedJobs', { userId: item.user_id })} activeOpacity={1}>
        <View style={styles.jobCard}>
          <View style={styles.jobDetails}>
            <View style={styles.detailRow}>
              <Text style={styles.label}>First name</Text>
              <Text style={styles.colon}>:</Text>
              <Text style={styles.value} numberOfLines={1} ellipsizeMode='tail' >{((item.first_name || "").trimStart().trimEnd())}</Text>
            </View>

            {item.last_name ? (
              <View style={styles.detailRow}>
                <Text style={styles.label}>Last name</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value} numberOfLines={1} ellipsizeMode='tail'>{item.last_name}</Text>
              </View>
            ) : null}

            <View style={styles.detailRow}>
              <Text style={styles.label}>Email ID</Text>
              <Text style={styles.colon}>:</Text>
              <Text style={styles.value} numberOfLines={1} ellipsizeMode='tail'>{((item.user_email_id).trimStart().trimEnd())}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.label}>Phone no.</Text>
              <Text style={styles.colon}>:</Text>
              <Text style={styles.value}>{item.user_phone_number}</Text>
            </View>
            <Text style={styles.applyButton}>View profile</Text>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return <ActivityIndicator size="large" color={isDark ? "white" : "#075cab"} style={styles.loader} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ backgroundColor: isDark ? "black" : "white" }}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={isDark ? "white" : "#075cab"} />
        </TouchableOpacity>
      </View>

      <View style={styles.dividerMain} />

      {appliedJobs.length === 0 && error ? (
        <View style={styles.noJobsContainer}>
          <Text style={styles.noJobsText}>No job applications found</Text>
        </View>
      ) : (
        <FlatList
          data={appliedJobs}
          ref={scrollViewRef}
          renderItem={renderJobItem}
          contentContainerStyle={{ paddingBottom: "20%", padding: 10 }}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, index) => `appliedJobs-${index}`}
        />
      )}
    </SafeAreaView>
  );
};


const getStyles = (isDark) => StyleSheet.create({
  container: {
    flex: 1,

    backgroundColor:isDark?"black":"#fff",
  },
  loader: {
    alignItems: 'center', // Center the loader horizontally
    justifyContent: 'center', // Center the loader vertically
    paddingVertical: 20, // Padding above and below the loader
    flex: 1,
    backgroundColor:isDark?"black":"#fff",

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
    backgroundColor:isDark?"black":"#fff",
    marginBottom: 15,
   
  },
  applyButton: {
    // marginTop: 8,

    color: isDark?"white":"#075cab",
    fontWeight: '500',
    fontSize: 15,
    textAlign:'right'
   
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
    backgroundColor:isDark?"black":"#fff",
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
  value: {
    flex: 2, // Take the remaining space
    flexShrink: 1,
    color: isDark?"white":"black",
    fontWeight: '400',
    fontSize: 15,
    textAlign: 'left', // Align text to the left
    alignSelf: 'flex-start',
  },
  noJobsText: {
    textAlign: 'center',
    fontSize: 18,
 
    color: isDark?"white":"#757575",
    marginTop: 50,
  },
  noJobsContainer: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
},
noJobsText: {
  textAlign: 'center',
  fontSize: 18,
  color: isDark?"white":"black",
},
   dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},

});

export default CompanyAppliedJobScreen;