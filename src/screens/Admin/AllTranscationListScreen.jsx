import {
  StyleSheet,
  Text,
  View,
  FlatList,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Picker } from '@react-native-picker/picker';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import api2 from '../../apiclient2';

const AllTransactionListScreen = () => {
  const navigation = useNavigation();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  const fetchTransactions = async () => {
    try {
      const payload = {
        command: 'getAllUsersTransactionsFmAdminSide',
        bme_Admin_email_id: 'bmebharat@gmail.com',
        plan_type: filter,
      };

      const response = await api2.post(
        '/getAllUsersTransactionsFmAdminSide',
        payload
      );

      setTransactions(response.data.response || []);
      setLoading(false);
    } catch (error) {
      // console.error('Error fetching transactions:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [filter]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  const filteredTransactions = transactions.filter((transaction) => {
    if (filter === 'All') {
      return true;
    } else if (filter === 'Expired') {
      return (
        new Date(transaction.subscription_expires_on * 1000) < new Date()
      );
    } else if (filter === 'Free Trial') {
      const createdOn = new Date(transaction.user_created_on * 1000);
      const expiresOn = new Date(transaction.subscription_expires_on * 1000);
      const now = new Date();
      return (
        expiresOn > now &&
        expiresOn <= new Date(createdOn.getTime() + 30 * 24 * 60 * 60 * 1000)
      );
    } else {
      return (
        transaction.plan_type === filter ||
        transaction.subscription_plan === filter
      );
    }
  });

  const isSpecialFilter = filter === 'Expired' || filter === 'Free Trial';

  return (

    <SafeAreaView style={{flex:1,    backgroundColor: '#ffffff',}}>

    <View style={styles.container}>

    <View style={styles.row}>
  
  <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Icon name="arrow-left" size={24} color="#075cab" />
          </TouchableOpacity>
        <Text style={styles.header}>All Transactions</Text>
  
  </View>
      <Picker
        selectedValue={filter}
        style={styles.picker}
        onValueChange={(itemValue) => setFilter(itemValue)}
      >
        <Picker.Item label="All" value="All"  style={styles.item}/>
        <Picker.Item label="Expired" value="Expired"style={styles.item}/>
        <Picker.Item label="Free Trial" value="Free Trial" style={styles.item} />
        <Picker.Item label="Basic" value="Basic"  style={styles.item}/>
        <Picker.Item label="Premium" value="Premium" style={styles.item}/>
        <Picker.Item label="Standard" value="Standard" style={styles.item}/>
      </Picker>

      {filteredTransactions.length === 0 ? (
        <Text style={styles.noTransactions}>No Transactions Found</Text>
      ) : (
        <ScrollView   showsHorizontalScrollIndicator={false}
              showsVerticalScrollIndicator={false}> 
        <ScrollView horizontal   showsHorizontalScrollIndicator={false}
              showsVerticalScrollIndicator={false}>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              {isSpecialFilter ? (
                <>
                  <Text style={styles.tableHeaderText}>Email</Text>
                  <Text style={styles.tableHeaderText}>Name</Text>
                  <Text style={styles.tableHeaderText}>Created On</Text>
                  <Text style={styles.tableHeaderText}>Expires On</Text>
                </>
              ) : (
                <>
                  <Text style={styles.tableHeaderText}>Order ID</Text>
                  <Text style={styles.tableHeaderText}>Email</Text>
                  <Text style={styles.tableHeaderText}>plan type</Text>
                  <Text style={styles.tableHeaderText}>Transactions On</Text>
                  <Text style={styles.tableHeaderText}>Duration</Text>
                  <Text style={styles.tableHeaderText}>Amount</Text>
                  <Text style={styles.tableHeaderText}>Status</Text>
                  <Text style={styles.tableHeaderText}>Gateway</Text>
                  <Text style={styles.tableHeaderText}>Phone number</Text>
                </>
              )}
            </View>

            <FlatList
              data={filteredTransactions}
              scrollEnabled={false} 
              showsHorizontalScrollIndicator={false}
              showsVerticalScrollIndicator={false}
              keyExtractor={(item, index) => {
                const key = item.transaction_id || item.order_id || index;
                return `${key}-${index}`;
              }}
              renderItem={({ item }) => (
                <View style={styles.tableRow}>
                  {isSpecialFilter ? (
                    <>
                      <Text style={styles.tableCell}>
                        {item.user_email_id || 'N/A'}
                      </Text>
                      <Text style={styles.tableCell}>
                        {item.company || item.first_name || 'N/A'}
                      </Text>
                      <Text style={styles.tableCell}>
                        {new Date(
                          item.user_created_on * 1000
                        ).toLocaleDateString()}
                      </Text>
                      <Text style={styles.tableCell}>
                        {new Date(
                          item.subscription_expires_on * 1000
                        ).toLocaleDateString()}
                      </Text>
                    </>
                  ) : (
                    <>
                      <Text style={styles.tableCell}>{item.order_id}</Text>
                      <Text style={styles.tableCell}>{item.transaction_by}</Text>
                      <Text style={styles.tableCell}>{item.plan_type}</Text>
                      <Text style={styles.tableCell}>
  {new Date(item.transaction_on * 1000).toLocaleString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })}
</Text>
 <Text style={styles.tableCell}>{item.transaction_duration}</Text>

                      <Text style={styles.tableCell}>
                        {item.amount} {item.currency}
                      </Text>
                      <Text style={styles.tableCell}>
                        {item.transaction_status}
                      </Text>
                      <Text style={styles.tableCell}>
                        {item.payment_gateway}
                      </Text>
                      <Text style={styles.tableCell}>
                        {item.user_phone_number}
                      </Text>
                    </>
                  )}
                </View>
              )}
            />
          </View>
        </ScrollView>
        </ScrollView>
      )}
    </View>

    </SafeAreaView>

  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: '#ffffff',
  },
  header: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 16,
    color: '#222',
    textAlign: 'center',
    flex: 1, // This makes the header stay in the center
    backgroundColor: '#ffffff',
  },

  item:{
color:'black',
backgroundColor:'white'
  },
  backButton:{
padding:10
  },
  picker: {
    height: 50,
    width: '100%',
    marginBottom: 20,
backgroundColor:'white',
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  table: {
    width: '100%',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#007bff',
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  row:{
flexDirection:'row',
// justifyContent:'space-between'
alignContent:"center",

  },
  tableHeaderText: {
    width: 200,
 
    fontWeight: '600',
    textAlign: 'center',
    color: '#ffffff',
    fontSize: 15,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 20,
    paddingHorizontal: 20,
    backgroundColor: '#f9f9f9',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tableCell: {
    width: 200,
    textAlign: 'center',
    fontSize: 13,
    color: '#333',
  },
  noTransactions: {
    textAlign: 'center',
    fontSize: 18,
    color: '#999',
    marginTop: 20,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});


export default AllTransactionListScreen;
