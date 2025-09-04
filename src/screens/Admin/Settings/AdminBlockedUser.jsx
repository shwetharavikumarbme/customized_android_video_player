import React, { useState, useEffect } from 'react';
import { 
  View, Text, FlatList, StyleSheet, ActivityIndicator, SafeAreaView, 
  TouchableOpacity, ToastAndroid, Alert 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import api from '../../../apiClient';

const AdminBlockedUser = () => {
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigation = useNavigation();

  useEffect(() => {
    const fetchBlockedUsers = async () => {
      try {
        let userId = null;

        const storedUserData = await AsyncStorage.getItem('CompanyUserData') ||
          await AsyncStorage.getItem('CompanyUserlogintimeData') ||
          await AsyncStorage.getItem('normalUserData') ||
          await AsyncStorage.getItem('NormalUserlogintimeData') ||
          await AsyncStorage.getItem('AdminUserData');

        if (storedUserData) {
          const parsedData = JSON.parse(storedUserData);
          userId = parsedData.company_id || parsedData.user_id;
        }

        if (userId) {
          const response = await api.post(
            '/getBlockedUsers',
            { command: 'getBlockedUsers', user_id: userId }
          );

          if (response.data.status === 'success') {
            setBlockedUsers(response.data.data);
          }
        }
      } catch (err) {
        setError('Failed to fetch blocked users.');
      } finally {
        setLoading(false);
      }
    };

    fetchBlockedUsers();
  }, []);

  const confirmUnblockUser = (blockedById, blockedUserId, userName) => {
    Alert.alert(
      "Unblock User",
      `Are you sure you want to unblock ${userName}?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Unblock", 
          onPress: () => handleUnblockUser(blockedById, blockedUserId),
          style: "destructive" 
        }
      ]
    );
  };

  const handleUnblockUser = async (blockedById, blockedUserId) => {
    try {
      setLoading(true);
      const response = await axios.post(
        'https://h7l1568kga.execute-api.ap-south-1.amazonaws.com/dev/unblockUser',
        { command: 'unblockUser', blocked_by_user_id: blockedById, blocked_user_id: blockedUserId }
      );

      if (response.data.status === 'success') {
        ToastAndroid.show(response.data.message, ToastAndroid.SHORT);
        setBlockedUsers((prevUsers) =>
          prevUsers.filter((user) => user.blocked_user_id !== blockedUserId)
        );
      }
    } catch (err) {
      ToastAndroid.show('Failed to unblock user.', ToastAndroid.SHORT);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#075cab" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container1}>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Icon name="arrow-left" size={24} color="#075cab" />
      </TouchableOpacity>

      <View style={styles.container}>
        {blockedUsers.length === 0 ? (
          <View style={styles.noUsersContainer}>
            <Text style={styles.noUsersText}>No blocked users found.</Text>
          </View>
        ) : (
          <FlatList
            data={blockedUsers}
            keyExtractor={(item) => item.block_id}
            renderItem={({ item }) => (
              <View style={styles.userCard}>
                <Text 
                  style={styles.userName} 
                  onPress={() => navigation.navigate('CompanyDetailsPage', { userId: item.blocked_user_id })}
                >
                  {item.blocked_user_name}
                </Text>
                <Text style={styles.userDetails}>{item.blocked_user_category}</Text>
                <Text style={styles.userDetails}>Gender: {item.blocked_user_gender}</Text>
                <Text style={styles.userDetails}>
                  Blocked On: {new Date(item.blocked_on * 1000).toLocaleDateString()}
                </Text>
                <TouchableOpacity
                  style={styles.unblockButton}
                  onPress={() => confirmUnblockUser(item.blocked_by_user_id, item.blocked_user_id, item.blocked_user_name)}
                >
                  <Icon name="account-cancel" size={20} color="#ff3333" style={styles.unblockIcon} />
                  <Text style={styles.unblockButtonText}>Unblock</Text>
                </TouchableOpacity>
              </View>
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
};


const styles = StyleSheet.create({
  container1: {
    flex: 1,
    backgroundColor: 'whitesmoke',
  },
  container: {
    flex: 1,
    backgroundColor: 'whitesmoke',
    padding: 10,
    elevation:2
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: 'red',
    fontSize: 16,
  },
  noUsersContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noUsersText: {
    color: 'black',
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '400',
  },
  userCard: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 12,
  },
  userName: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 8,
    color:'black'
  },
  userDetails: {
    fontSize: 14,
    color: '#555',
    marginBottom: 4,
  },
  backButton: {
padding:10,
alignSelf:'flex-start'
  },
  unblockButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    // backgroundColor: '#ff3333',
    borderRadius: 4,
    paddingVertical: 8,
    marginTop: 12,
  },
  unblockIcon: {
    marginRight: 8,
  },
  unblockButtonText: {
    color: '#ff3333',
    fontWeight: 'bold',
  },
});

export default AdminBlockedUser

