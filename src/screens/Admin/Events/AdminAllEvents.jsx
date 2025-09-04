import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, TouchableOpacity, Linking, Image, SafeAreaView, Keyboard, ToastAndroid } from 'react-native';
import axios from 'axios';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons'; 
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import FastImage from 'react-native-fast-image';


import { RefreshControl } from 'react-native';
import Message from '../../../components/Message';
import api from '../../../apiClient';
import { TextInput } from 'react-native';


const AdminAllEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jobImageUrls, setJobImageUrls] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const navigation = useNavigation();
  const searchInputRef = useRef(null);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);

  const [refreshing, setRefreshing] = useState(false);

const handleRefresh = async () => {
  setRefreshing(true);
  await fetchEvents(); // Re-fetch events
  setRefreshing(false);
};

  // Fetch Events from API
  const fetchEvents = async () => {
    try {
      const response = await api.post('/getAllEvents', { command: 'getAllEvents' });
      if (response.data.status === 'success') {
        setEvents(response.data.response); 
    
      }
      const urlsObject = {};
      await Promise.all(
        response.data.response.map(async (job) => {
          if (job.fileKey) {
            try {
              const res = await api.post('/getObjectSignedUrl', {
                command: 'getObjectSignedUrl',
                key: job.fileKey,
              });
      
              const img_url =  res.data
              if (img_url) {
                urlsObject[job.event_id] = img_url;
              }
            } catch (error) {
              // console.error('Error fetching image URL:', error);
            }
          }
        })
      );
      setJobImageUrls((prevUrls) => ({ ...prevUrls, ...urlsObject }));
    } catch (error) {
      // console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);



  // Filter events based on search query
// Filter events based on search query
const filteredEvents = events.filter((event) => {
  // Preprocess search query by trimming spaces, converting to lowercase, and removing unwanted characters
  const sanitizedQuery = searchQuery
    .trim()  // Trim spaces
    .toLowerCase()  // Convert to lowercase
    .replace(/[.-]/g, '')  // Remove periods and hyphens
    .replace(/\bLOG\b/g, '');  // Remove the word 'LOG'

  // Preprocess event fields similarly
  const sanitizedTime = event.time
    .toLowerCase()
    .replace(/[.-]/g, '')
    .replace(/\bLOG\b/g, '');
  
  const sanitizedLocation = event.location
    .toLowerCase()
    .replace(/[.-]/g, '')
    .replace(/\bLOG\b/g, '');
  
  // const sanitizedDate = event.date
  //   .toLowerCase()
  //   .replace(/[.-]/g, '')
  //   .replace(/\bLOG\b/g, '');

  // Check if any of the sanitized fields match the sanitized search query
  return (
    sanitizedTime.includes(sanitizedQuery) ||
    sanitizedLocation.includes(sanitizedQuery) 

  );
});

const [eventList, setEventList] = useState([]);

// AdminEventUpdate
const formatDateRange = (startDateString, endDateString) => {
  const startDate = new Date(startDateString);
  const endDate = new Date(endDateString);

  const startDay = startDate.getDate().toString().padStart(2, '0');
  const startMonth = startDate.toLocaleString('default', { month: 'short' });
  const startYear = startDate.getFullYear().toString().slice(-2); // Get last two digits of year

  const endDay = endDate.getDate().toString().padStart(2, '0');
  const endMonth = endDate.toLocaleString('default', { month: 'short' });
  const endYear = endDate.getFullYear().toString().slice(-2); // Get last two digits of year

  return `${startDay} to ${endDay} ${endMonth} ${endYear}`;
};

const [deleteEventData, setDeleteEventData] = useState(null);

const cancelDelete = () => {
    setShowDeleteConfirmation(false);
  };
  
  const confirmDelete = (eventId, fileKey) => {
    setDeleteEventData({ eventId, fileKey });
    setShowDeleteConfirmation(true);
  };
  

  const handleDelete = async () => {
    if (!deleteEventData) return;
  
    const { eventId, fileKey } = deleteEventData;
  
    try {
      // 1. Delete the event image from S3 (if fileKey exists)
      if (fileKey) {
        const deleteImageResponse = await api.post("/deleteFileFromS3", {
          command: "deleteFileFromS3",
          key: fileKey,
        });
  
        const deleteImageResult = deleteImageResponse.data;
  
  
        if (deleteImageResult.statusCode !== 200) {
          ToastAndroid.show("Failed to delete event image!", ToastAndroid.SHORT);
          return;
        }
      }
  
      // 2. Delete the event from backend
      const deleteEventResponse = await api.post("/deleteEvent", {
        command: "deleteEvent",
        user_id: "BME_BHARAT_@12345",
        event_id: eventId,
      });
  
      const deleteEventResult = deleteEventResponse.data;

  
      if (deleteEventResult.status === "success") {
        ToastAndroid.show("Event deleted successfully!", ToastAndroid.SHORT);
  
        // Remove from UI
        setEventList((prevEvents) =>
          prevEvents.filter((event) => event.event_id !== eventId)
        );
  
        setShowDeleteConfirmation(false);
      } else {
        ToastAndroid.show(
          deleteEventResult.message || "Failed to delete event!",
          ToastAndroid.SHORT
        );
      }
    } catch (error) {
      ToastAndroid.show("Error deleting event!", ToastAndroid.SHORT);
    }
  };
  const isEventExpired = (event) => {
  const now = new Date();
  const endDate = new Date(event.end_date);
  
  // If there's a time field, we can parse it and add to the endDate
  if (event.time) {
    const timeParts = event.time.match(/(\d+):(\d+)\s*(AM|PM)?/i);
    if (timeParts) {
      let hours = parseInt(timeParts[1]);
      const minutes = parseInt(timeParts[2]);
      const period = timeParts[3]?.toUpperCase();
      
      if (period === 'PM' && hours < 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;
      
      endDate.setHours(hours, minutes, 0, 0);
    }
  }
  
  return now > endDate;
};
  
const renderItem = ({ item }) => {
  const dateRangeFormatted = formatDateRange(item.start_date, item.end_date);
  const isExpired = isEventExpired(item);
  return (
      <View style={[styles.eventContainer, isExpired && styles.expiredEvent]}>
      <View style={styles.iconAndTitle}>
        {jobImageUrls[item.event_id] && (
          <FastImage
            source={{ uri: jobImageUrls[item.event_id] }}
            style={[styles.eventIcon, isExpired && { opacity: 0.6 }]}
            resizeMode="contain"
          />
        )}
        {isExpired && (
          <View style={styles.expiredOverlay}>
            <Text style={styles.expiredText}>Event Ended</Text>
          </View>
        )}
      </View>
      <View style={styles.detailsContainer}>
        <Text style={[styles.title, isExpired && { color: '#999' }]}>{item.title}</Text>
        <View style={styles.detailItem}>
          <Icon name="calendar" size={18} color={isExpired ? '#999' : '#075cab'} />
          <Text style={[styles.details, isExpired && { color: '#999' }]}>{dateRangeFormatted}</Text>
        </View>
        <View style={styles.detailItem}>
          <Icon name="map-marker" size={18} color={isExpired ? '#999' : '#075cab'} />
          <Text style={[styles.details, isExpired && { color: '#999' }]}>{item.location}</Text>
        </View>
        <View style={styles.detailItem}>
          <Icon name="clock" size={18} color={isExpired ? '#999' : '#075cab'} />
          <Text style={[styles.details, isExpired && { color: '#999' }]}>{item.time}</Text>
        </View>
      </View>
      <TouchableOpacity
        onPress={() => {
          if (isExpired) return;
          const url = item.registration_link.startsWith("http")
            ? item.registration_link
            : `https://${item.registration_link}`;
          Linking.openURL(url).catch((err) =>
            console.error("Failed to open URL:", err)
          );
        }}
        style={[styles.applyButton, isExpired && styles.disabledButton]}
        disabled={isExpired}
      >
        <Text style={[styles.buttonText, isExpired && { color: '#999' }]}>Explore</Text>
      </TouchableOpacity>
      <View style={styles.divider}/>
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          onPress={() => navigation.navigate("AdminEventUpdate", { 
            eventData: item, 
            eventImage: jobImageUrls[item.event_id] 
          })}
          style={styles.editButton}
        >
          <Icon name="pencil" size={18} color="#fff" />
          <Text style={styles.buttonText1}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => confirmDelete(item.event_id, jobImageUrls[item.event_id]?.fileKey)}
          style={styles.deleteButton}
        >
          <Icon name="delete" size={18} color="#fff" />
          <Text style={styles.buttonText1}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#075cab" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.mainContainer}>
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-left" size={24} color="#075cab" />
        </TouchableOpacity>
        <View style={styles.searchContainer}>
          <View style={styles.inputContainer}>
            <TouchableOpacity onPress={() => searchInputRef.current?.focus()} activeOpacity={1}>
              <Icon name="magnify" size={20} color="gray" style={styles.icon1} />
            </TouchableOpacity>
            <TextInput
              style={styles.searchInput}
              placeholder="Search"
              ref={searchInputRef}
              placeholderTextColor="gray"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>
      </View>

      <View style={styles.container}>
        <Text style={styles.events}>Upcoming Events</Text>
        {filteredEvents.length === 0 ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
  <Text style={{ color: 'black', textAlign: 'center', fontSize: 18, fontWeight: '400' }}>
   No events found
  </Text>
</View>
        ) : (
          <FlatList
          showsVerticalScrollIndicator={false}
            data={filteredEvents}
            renderItem={renderItem}
            keyExtractor={(item) => item.event_id}
            refreshControl={
    <RefreshControl
      refreshing={refreshing}
      onRefresh={handleRefresh}
      colors={["#075cab"]} // Set refresh indicator color
      tintColor="#075cab" // iOS indicator color
    />
  }
          />
        )}
      </View>


      {showDeleteConfirmation && (
  <Message
    visible={showDeleteConfirmation}
    onCancel={cancelDelete}
    onOk={handleDelete}
    title="Delete Confirmation"
    iconType="warning"
    message="Are you sure you want to delete this event?"
  />
)}

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: 'whitesmoke',
elevation:1
  },
  mainContainer: {
    flex: 1,
    backgroundColor: 'whitesmoke',
    elevation:1
  },
  divider: {
    height: 1,           // Thin line
    backgroundColor: "#ccc", // Light gray color
    marginVertical: 10,  // Spacing above and below
    width: "100%",       // Full width
  },
  eventContainer: {
    backgroundColor: 'white',
  margin:10,


    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    overflow: 'hidden',
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 5,
   
    marginBottom:19
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0288d1",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 5,
    marginRight: 5,
  },
  expiredEvent: {
  opacity: 0.8,
  backgroundColor: '#f5f5f5',
},
expiredOverlay: {
  position: 'absolute',
  top: 10,
  right: 10,
  backgroundColor: 'rgba(0,0,0,0.7)',
  padding: 5,
  borderRadius: 5,
},
expiredText: {
  color: 'white',
  fontWeight: 'bold',
  fontSize: 12,
},
disabledButton: {
  borderColor: '#999',
},
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#d32f2f",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
  buttonText1: {
    color: "#fff",
    marginLeft: 5,
    fontWeight: "bold",
  },
  title:{
color:'black',
marginBottom:10,
fontSize:15,
fontWeight:'500'
  },
  events: {
    fontSize: 16,
    textAlign: 'left',
    color: '#075cab',
    fontWeight: '500',
    marginHorizontal: 10,
    marginBottom:2,
  },
  noEventsText: {
    fontSize: 18,
    textAlign: 'center',
    color: 'black',
    margin: 20,

  },
  iconAndTitle: {
    alignItems: 'center',
    marginBottom: 10,
  },
  eventIcon: {
    width: '100%',
    height: 150,
    borderRadius: 12,
    marginBottom: 10,
    marginTop:10,
    resizeMode: 'cover',
  },
  detailsContainer: {
    marginBottom: 2,
    paddingHorizontal:10
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  details: {
    fontSize: 13,
    fontWeight: '400',
    color: '#333',
    marginLeft: 10,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
  },

  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'whitesmoke',
elevation:1
  },
  backButton: {
    alignSelf: 'flex-start',

    padding: 10


  },
  searchContainer: {
    flex: 1,
    padding: 10,
    alignSelf: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    borderRadius: 10,
    paddingHorizontal: 10,
    backgroundColor: 'whitesmoke',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    height: 30,
    marginHorizontal: 10,
    paddingHorizontal: 10,
    color: "black",
    fontSize: 14,
    paddingTop: 0,
    paddingBottom: 0,
    lineHeight: 20,
  },
  signOutButton: {
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 10,
    borderRadius: 5,
    width: 'auto',
    alignSelf: 'flex-start',
  },
  signOutButtonText: {
    color: '#075cab',
    fontSize: 16,
    fontWeight: '900',
    marginLeft: 5,
    textAlign: 'left',
  },
  applyButton: {
    alignSelf: 'flex-start', // Centers the button horizontally
    width: 90, // Adjusted width for a more prominent button
    paddingVertical: 6, // Vertical padding inside the button
    paddingHorizontal: 10, // Increased horizontal padding for better touch target
    borderRadius: 15, // Slightly rounded corners for a modern look
    alignItems: 'center',
    justifyContent: 'flex-start',
    borderColor: '#075cab', // Border color for the button
    borderWidth: 1, // Increased border width for better visibility
    marginVertical: 10, // Vertical margin for spacing
    backgroundColor: '#ffffff', // White background for a clean look
    elevation: 2, // More pronounced shadow on Android
    shadowColor: '#000', // Shadow color for iOS and Android
    shadowOpacity: 0.12, // Slight shadow opacity for better depth
    shadowRadius: 10, // Increased blur radius for softer shadow effect
    shadowOffset: { width: 0, height: 4 }, // Shadow offset for consistency
marginLeft:10
  },


  buttonText: {
    color: '#075cab', // Text color (blue for default state)
    fontSize: 15, // Font size (optimized for readability)
    fontWeight: '400', // Bold text for emphasis
    textAlign: 'center',
    transition: 'color 0.3s ease', // Smooth transition for color change
  },
});
export default AdminAllEvents

