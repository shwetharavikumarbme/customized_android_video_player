import { StyleSheet, Text, View, TextInput, Button, Alert, Modal, TouchableOpacity, SafeAreaView, ActivityIndicator } from 'react-native';
import React, { useState, useEffect, useContext } from 'react';

import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import api2 from '../../apiclient2';
import api from '../../apiClient';
import { UserContext } from '../../UserContext';

const AdminUpdateVersions = () => {
  const [androidVersion, setAndroidVersion] = useState('');
  const [iosVersion, setIosVersion] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [error, setError] = useState(null);
  const [updateDismissed, setUpdateDismissed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
 
  const navigation = useNavigation();
  const { userId } = useContext(UserContext);

  // Function to fetch current versions
  const fetchCurrentVersions = async () => {
    try {
      const response = await api.post('/getAppUpdateVersionNumber', {
        command: 'getAppUpdateVersionNumber',
        user_id: userId,
      });

      if (response.data.statusCode === 200 && response.data.status === 'success') {
     
        setAndroidVersion(response.data.android_version_number);
        setIosVersion(response.data.ios_version_number);
      }
    } catch (error) {
      setError('Unable to fetch version information.');
      console.error('Error fetching versions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentVersions();
  }, [userId]);

  // Handle the version update submission
  const handleUpdateVersion = async () => {
    if (!androidVersion || !iosVersion) {
      Alert.alert('Error', 'Please enter both Android and iOS version numbers.');
      return;
    }

    setIsUpdating(true);
    
    const versionData = {
      command: 'AdminSetAppVersion',
      android_version_number: androidVersion,
      ios_version_number: iosVersion,
    };

    try {
      const response = await api2.post('/AdminSetAppVersion', versionData);
      if (response.data && response.data.statusCode === 200) {
      
      } else {
        throw new Error(response.data?.message || 'Failed to update versions');
      }
    } catch (error) {
   
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#075cab" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color="#075cab" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Update App Versions</Text>
      </View>

      <View style={styles.container}>
        <View style={styles.currentVersionContainer}>
          <Text style={styles.currentVersionText}>Current Versions:</Text>
          <Text style={styles.versionText}>Android: {androidVersion || 'Not set'}</Text>
          <Text style={styles.versionText}>iOS: {iosVersion || 'Not set'}</Text>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Android Version</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter Android Version"
            keyboardType="numeric"
            value={androidVersion}
            onChangeText={setAndroidVersion}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>iOS Version</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter iOS Version"
            keyboardType="numeric"
            value={iosVersion}
            onChangeText={setIosVersion}
          />
        </View>

        <TouchableOpacity 
          style={styles.updateButton} 
          onPress={handleUpdateVersion}
          disabled={isUpdating}
        >
          {isUpdating ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.updateButtonText}>Update Versions</Text>
          )}
        </TouchableOpacity>

        {error && <Text style={styles.error}>{error}</Text>}

        <Modal
          visible={modalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>New Update Available</Text>
              <Text style={styles.modalText}>A new version is available. Please update your app.</Text>
              <Button title="Dismiss" onPress={() => { setModalVisible(false); setUpdateDismissed(true); }} />
            </View>
          </View>
        </Modal>

 
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 20,
    color: '#075cab',
  },
  container: {
    flex: 1,
    padding: 20,
  },
  currentVersionContainer: {
    marginBottom: 30,
    padding: 15,
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
  },
  currentVersionText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  versionText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 5,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    height: 50,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  updateButton: {
    backgroundColor: '#075cab',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  updateButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  error: {
    color: 'red',
    marginTop: 15,
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    width: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  modalText: {
    marginVertical: 15,
    textAlign: 'center',
  },
  backButton: {
    padding: 5,
  },
});

export default AdminUpdateVersions;