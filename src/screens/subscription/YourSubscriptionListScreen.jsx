


import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, ActivityIndicator, SafeAreaView } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import api from '../../apiClient';
import { useTheme } from '../ThemeContext';
const YourSubscriptionListScreen = () => {
  const [userid, setUserid] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigation = useNavigation();
  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);


  useEffect(() => {
    const getData = async () => {
      try {
        let SubscriptionList;
        const companyUserData = await AsyncStorage.getItem("CompanyUserData");
        if (companyUserData) {
          SubscriptionList = companyUserData;
        } else {
          const companyLoginTimeData = await AsyncStorage.getItem("CompanyUserlogintimeData");
          if (companyLoginTimeData) {
            SubscriptionList = companyLoginTimeData;
          } else {
            const normalUserData = await AsyncStorage.getItem("normalUserData");
            if (normalUserData) {
              SubscriptionList = normalUserData;
            } else {
              const normalUserLoginTimeData = await AsyncStorage.getItem("NormalUserlogintimeData");
              if (normalUserLoginTimeData) {
                SubscriptionList = normalUserLoginTimeData;
              }
            }
          }
        }

        if (SubscriptionList) {
          const SubscriptionListuser = JSON.parse(SubscriptionList);
          if (SubscriptionListuser && (SubscriptionListuser.user_id || SubscriptionListuser.company_id)) {
            setUserid(SubscriptionListuser.user_id || SubscriptionListuser.company_id);
          }
        }
      } catch (error) {
        setError('Error retrieving user data');
      }
    };

    getData();
  }, []);

  useEffect(() => {
    const fetchTransactions = async () => {
      if (userid) {
        setLoading(true);
        try {
          const response = await api.post(
            '/getUsersTransactions',
            {
              command: "getUsersTransactions",
              user_id: userid,
            }
          );
        
 
      const completedTransactions = response.data.response
      .filter(transaction => transaction.transaction_status === "captured")
      .sort((a, b) => b.transaction_on - a.transaction_on); // Latest first

          setTransactions(completedTransactions);
        } catch (err) {
          setError("No Subscriptions");
        } finally {
          setLoading(false);
        }
      }
    };

    fetchTransactions();
  }, [userid]);

  const renderItem = ({ item }) => (
    <>
      <TouchableOpacity style={styles.itemContainer} activeOpacity={1}>
        <View style={styles.title}>
          <View style={styles.lableIconContainer}>
            <Text style={styles.label}>Package Name</Text>
          </View>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.value}>{item.subscription_plan || ""}</Text>
        </View>
  
        <View style={styles.title}>
          <View style={styles.lableIconContainer}>
            <Text style={styles.label}>Amount</Text>
          </View>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.value}>{item.amount} {item.currency}</Text>
        </View>
  
        <View style={styles.title}>
          <View style={styles.lableIconContainer}>
            <Text style={styles.label}>Subscribed On</Text>
          </View>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.value}>
  {(() => {
    const date = new Date(item.transaction_on * 1000);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Month is 0-indexed
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  })()}
</Text>

        </View>
  
        <View style={styles.title}>
          <View style={styles.lableIconContainer}>
            <Text style={styles.label}>Duration</Text>
          </View>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.value}>{item.transaction_duration}</Text>
        </View>
  
        <View style={styles.title}>
          <View style={styles.lableIconContainer}>
            <Text style={styles.label}>Email</Text>
          </View>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.value}>{item.transaction_by}</Text>
        </View>
  
        <View style={styles.title}>
          <View style={styles.lableIconContainer}>
            <Text style={styles.label}>Phone Number</Text>
          </View>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.value}>{item.user_phone_number}</Text>
        </View>
      </TouchableOpacity>
  

    </>
  );
  

  if (loading) {
    return (
      <View style={styles.containercenter}>
        <ActivityIndicator size="large" color="#075cab" />
    
      </View>
    );
  }


  return (
    <SafeAreaView style={styles.container1}>
<View style={styles.headerContainer}>


<TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"}/>
      </TouchableOpacity>
     
      <View style={styles.titleContainer}>
      <Text style={styles.header}>My Subscriptions</Text>
    </View>
</View>

      <View style={styles.divider} />
    <View style={styles.container} >


      <FlatList
        data={transactions}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        keyExtractor={item => item.transaction_id} 
        showsHorizontalScrollIndicator={false} 
      />
    </View>
    </SafeAreaView> 
  );
};

const getStyles = (isDark) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? '#121212' : '#fff',
    },
    container1: {
      flex: 1,
      backgroundColor: isDark ? '#121212' : '#fff',
    },
    containercenter: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: isDark ? '#121212' : '#fff',
    },
    title: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: 8,
      backgroundColor: isDark ? '#1e1e1e' : 'white',
      borderRadius: 10,
    },
    label: {
      flex: 1,
      color: isDark ? '#f0f0f0' : 'black',
      fontWeight: '500',
      fontSize: 15,
      textAlign: 'left',
      alignSelf: 'flex-start',
    },
    value: {
      flex: 2,
      flexShrink: 1,
      color: isDark ? '#e0e0e0' : 'black',
      fontWeight: '400',
      fontSize: 15,
      textAlign: 'left',
      alignSelf: 'flex-start',
    },
    colon: {
      width: 20,
      textAlign: 'center',
      color: isDark ? '#ccc' : 'black',
      fontWeight: '500',
      fontSize: 15,
      alignSelf: 'flex-start',
    },
    lableIconContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      width: '35%',
    },
    divider: {
      borderBottomWidth: 0.5,
      borderBottomColor: isDark ? '#444' : '#ccc',
    },
    header: {
      fontSize: 18,
      fontWeight: 'bold',
      
      color: isDark ? '#f5f5f5' : '#075cab',
    },
    titleContainer: {
      flex: 1,
      alignItems: 'center',
    },
    backButton: {
      alignSelf: 'flex-start',
      padding: 0,
    },
    headerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
      justifyContent: 'space-between',
      backgroundColor: isDark ? '#1e1e1e' : 'white',
    },
    itemContainer: {
      padding: 10,
      marginVertical: 8,
      marginHorizontal: 10,
      borderRadius: 12,
      backgroundColor: isDark ? '#1e1e1e' : '#ffffff',
      elevation: 5,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    itemTitle: {
      fontSize: 15,
      fontWeight: '500',
      color: isDark ? '#f5f5f5' : 'black',
      marginBottom: 4,
    },
    itemValue: {
      fontSize: 15,
      fontWeight: '300',
      color: isDark ? '#f5f5f5' : 'black',
    },
    loadingText: {
      fontSize: 18,
      color: '#00796b',
      marginTop: 10,
      textAlign: 'center',
    },
    errorText: {
      fontSize: 20,
      marginTop: 10,
      textAlign: 'center',
      color: isDark ? '#ffbaba' : 'black',
    },
  });


export default YourSubscriptionListScreen;







