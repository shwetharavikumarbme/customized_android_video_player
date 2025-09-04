import React, { useState, useEffect, useContext, useMemo } from 'react';
import { 
  View, Text, FlatList, StyleSheet, ActivityIndicator, 
  SafeAreaView, TouchableOpacity, ToastAndroid 
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import api from '../../apiClient';
import { UserContext } from '../../UserContext';
import { useTheme } from '../ThemeContext';


import Message from '../../components/Message';
const BlockedCompanyPage = () => {
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showUnblockConfirmation, setShowUnblockConfirmation] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const { userId } = useContext(UserContext);
  const navigation = useNavigation();

  useEffect(() => {
    const fetchBlockedUsers = async () => {
      try {
        if (userId) {
          const response = await api.post('/getBlockedUsers', {
            command: 'getBlockedUsers',
            user_id: userId
          });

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
  }, [userId]);

  const handleUnblockConfirmation = (user) => {
    setSelectedUser(user);
    setShowUnblockConfirmation(true);
  };

  const cancelUnblock = () => {
    setShowUnblockConfirmation(false);
    setSelectedUser(null);
  };

  const confirmUnblock = async () => {
    if (selectedUser) {
      await handleUnblockUser(
        selectedUser.blocked_by_user_id,
        selectedUser.blocked_user_id
      );
      setShowUnblockConfirmation(false);
      setSelectedUser(null);
    }
  };
    const handleNavigate = (item) => {

        setTimeout(() => {
            if (item.blocked_user_type === "company") {
                navigation.navigate('CompanyDetailsPage', { userId: item.blocked_user_id });
            } else if (item.blocked_user_type === "users") {
                navigation.navigate('UserDetailsPage', { userId: item.blocked_user_id });
            }
        }, 100);
    };


  const handleUnblockUser = async (blockedById, blockedUserId) => {
    try {
      setLoading(true);
      const response = await api.post('/unblockUser', {
        command: 'unblockUser',
        blocked_by_user_id: blockedById,
        blocked_user_id: blockedUserId
      });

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
      {/* Confirmation Dialog */}
      {showUnblockConfirmation && (
        <Message
          visible={showUnblockConfirmation}
          onCancel={cancelUnblock}
          onOk={confirmUnblock}
          title="Confirmation"
          iconType="warning"
          message="Are you sure you want to unblock this user?"
        />
      )}

      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Icon name="arrow-left" size={24} color={isDark ? "white" : "#075cab"} />
      </TouchableOpacity>
      <View style={styles.dividerMain} />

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
                  onPress={() => handleNavigate(item)}
                >
                  {item.blocked_user_name}
                </Text>
                <Text style={styles.userDetails}>{item.blocked_user_category}</Text>

                <View style={styles.userDetails}>
        
                         <Text style={styles.userDetails}>Blocked On:  {new Date(item.blocked_on * 1000).toLocaleDateString()}</Text>
             
                </View>
                <TouchableOpacity
                  style={styles.unblockButton}
                  onPress={() => handleUnblockConfirmation(item)}
                >
                  <Icon 
                    name="account-cancel" 
                    size={20} 
                    color={isDark ? "white" : "#ff3333"}  
                    style={styles.unblockIcon} 
                  />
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

// Styles remain the same as before
const getStyles = (isDark) => StyleSheet.create({
  container1: {
    flex: 1,
    backgroundColor: isDark ? 'black' : 'whitesmoke',
  },
  container: {
    flex: 1,
    padding: 10,
  },
  backButton: {
    padding: 10,
    alignSelf:'flex-start'
  },
  dividerMain: {
   height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',  
  },
  userCard: {
    backgroundColor: isDark ? '#222' : 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    elevation: 2,
    shadowColor: isDark ? '#555' : '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  userName: {
    fontSize: 15,
    fontWeight: '500',
    color: isDark ? 'white' : '#333',
    marginBottom: 5,
  },
  userDetails: {
    fontSize: 13,
        fontWeight: '300',
    color: isDark ? '#ccc' : '#666',
    marginBottom: 3,
  },
  unblockButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    padding: 8,
    // backgroundColor: isDark ? '#333' : '#f8f8f8',
    borderRadius: 5,
    justifyContent: 'center',
  },
  unblockButtonText: {
    color: isDark ? '#ff6666' : '#ff3333',
    marginLeft: 5,
    fontSize:15,
    fontWeight: '500',
  },
  noUsersContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noUsersText: {
    fontSize: 18,
    color: isDark ? '#ccc' : '#666',
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: isDark ? 'black' : 'white',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: isDark ? 'black' : 'white',
  },
  errorText: {
    fontSize: 16,
    color: 'red',
  },
});

export default BlockedCompanyPage;