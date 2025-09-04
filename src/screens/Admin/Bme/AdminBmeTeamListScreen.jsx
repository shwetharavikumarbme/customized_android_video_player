import { StyleSheet, Text, View, FlatList, TouchableOpacity, Alert, SafeAreaView } from 'react-native';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Icon from 'react-native-vector-icons/MaterialIcons'; // Import vector icon library
import api2 from '../../../apiclient2';




const AdminBmeTeamListScreen = ({ navigation }) => {
  const [listBmeTeamUsers, setListBmeTeamUsers] = useState([]);





  useEffect(() => {
    api2.post('/listBmeTeamUsers', {
      command: "listBmeTeamUsers"
    })
    .then((res) => {
 
      setListBmeTeamUsers(res.data.response);
    })
    .catch((error) => {
   
    });
  }, []);

  const handleDelete = (item) => {
    Alert.alert(
      "Confirm Delete",
      `Are you sure you want to delete ${item.first_name} ${item.last_name}?`,
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Delete",
          onPress: () => deleteItem(item)
        }
      ]
    );
  };

  const deleteItem = (item) => {
    api2.post('/deleteBmeTeamUser', {
      command: "deleteBmeTeamUser",
      creator_email_id: "bmebharat@gmail.com",  // Replace with actual creator email if necessary
      user_email_id: item.user_email_id
    })
    .then((res) => {

      Alert.alert("TeamUsers Account", `Deleted: ${item.user_id}`);
      setListBmeTeamUsers(prevUsers => prevUsers.filter(user => user.user_id !== item.user_id));
    })
    .catch((error) => {
      // console.error('Error deleting user:', error.response ? error.response.data : error.message);
    });
  };

  const renderItem = ({ item }) => (
    <View style={styles.userCard}>
      <TouchableOpacity
        style={styles.deleteIcon}
        onPress={() => handleDelete(item)}
      >
        <Icon name="delete" size={22} color="#fff" />
      </TouchableOpacity>
  
      <Text style={styles.userText}>👤 {item.first_name} {item.last_name}</Text>
      <Text style={styles.userText}>📧 {item.user_email_id}</Text>
      <Text style={styles.userText}>📞 {item.user_phone_number}</Text>
    </View>
  );
  

  const handlePress = () => {
    navigation.navigate('AdminCreateBmeTeam',{item:'hii'});
  };

  return (

<SafeAreaView style={{flex:1,backgroundColor:"white"}}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Icon name="arrow-back" size={24} color="#075cab" />
      </TouchableOpacity>

    <View style={styles.container}>
      <Text style={styles.title}>BME Team List</Text>
      <FlatList
        data={listBmeTeamUsers}
        renderItem={renderItem}
        keyExtractor={(item) => item.user_id}
      />
      <TouchableOpacity
        style={styles.addButton}
        onPress={ handlePress}
      >
        <Icon name="add" size={24} color="#fff" />
      </TouchableOpacity>
    </View>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor:"white"
  },
  backButton:{
    padding:10,
    alignSelf:'flex-start',
    backgroundColor:"white"
      },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginVertical:10,
    color: '#075cab',
    textAlign: 'center',
  },
  userCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    marginBottom: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#075cab20',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  userText: {
    fontSize: 16,
    marginBottom: 6,
    color: '#333',
  },
 deleteIcon: {
  position: 'absolute',
  top: 10,
  right: 10,
  backgroundColor: '#e53935',
  padding: 6,
  borderRadius: 20,
  elevation: 3,
  zIndex: 1, // Add this
}
,
  addButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#075cab',
    borderRadius: 30,
    padding: 14,
    elevation: 5,
  },
});


export default AdminBmeTeamListScreen;
