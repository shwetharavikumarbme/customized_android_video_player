import React, { useState, useEffect, useRef, useMemo } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, TouchableOpacity, Linking, SafeAreaView, Keyboard, TextInput } from 'react-native';

import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {  useNavigation } from '@react-navigation/native';
import FastImage from 'react-native-fast-image';


import { RefreshControl } from 'react-native';
import api from '../../apiClient';
import { useTheme } from '../ThemeContext';



const AllEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jobImageUrls, setJobImageUrls] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const navigation = useNavigation();



  const searchInputRef = useRef(null);
  const [lastKey, setLastKey] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);

  const [hasMore, setHasMore] = useState(true); // To stop fetching if no more data






  const { theme } = useTheme(); // get current theme and toggle function

  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);

  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setHasMore(true);
    setLastKey(null);
    // Reset state
    setSearchQuery('');
    if (searchInputRef.current) {
      searchInputRef.current.blur(); // Remove focus
    }



 
    await fetchEvents(null, true);
  };

  const [searchLoading, setSearchLoading] = useState(false);

  const [searchResults, setSearchResults] = useState([]);  // For search results

  const [searchCount, setSearchCount] = useState(0);








  const handleSearch = async (text) => {
    setSearchQuery(text);

    if (text.trim() === "") {
      setSearchResults([]);
      setSearchCount(0);
      return;
    }



    try {
      const requestData = {
        command: "searchEvents",
        searchQuery: text.trim(),

      };

      const res = await api.post('/searchEvents', requestData);
// console.log(res.data)
      const jobs = res.data.response || [];
      const count = res.data.count || jobs.length;
      setSearchResults(jobs);
      setSearchCount(count);
  


      const urlsObject = {};
      await Promise.all(jobs.map(async (job) => {
        if (job.fileKey) {
          try {
            const res = await api.post('/getObjectSignedUrl', {
              command: 'getObjectSignedUrl', key: job.fileKey
            });
            const img_url = res.data
            if (img_url) urlsObject[job.event_id] = img_url;
          } catch (e) { }
        }
      }));
      setJobImageUrls((prevUrls) => ({ ...prevUrls, ...urlsObject }));
    } catch (error) {
      //   console.error("Search failed", error);
    } finally {
      setLoading(false);
      
    }
  };


  const fetchEvents = async (key = null, isRefresh = false) => {
    if (loadingMore || (!isRefresh && !hasMore)) return;

    try {
      if (isRefresh) setRefreshing(true);
      else if (key) setLoadingMore(true);
      else setLoading(true);

      const body = {
        command: 'getAllEvents',
        limit: 5,
        ...(key && { lastEvaluatedKey: key }),
      };

      const response = await api.post('/getAllEvents', body);

      if (response.data.status === 'success') {
        // console.log(response.data)
        const newEvents = response.data.response || [];
        const newKey = response.data.lastEvaluatedKey || null;

        setEvents((prev) => {
          const merged = isRefresh ? newEvents : [...prev, ...newEvents];
          const uniqueEvents = Array.from(new Map(merged.map(e => [e.event_id, e])).values());
          return uniqueEvents;
        });

        setLastKey(newKey);
        setHasMore(newKey !== null);

        // Fetch image URLs
        const urlsObject = {};
        await Promise.all(newEvents.map(async (job) => {
          if (job.fileKey) {
            try {
              const res = await api.post('/getObjectSignedUrl', {
                command: 'getObjectSignedUrl', key: job.fileKey
              });
              const img_url = res.data
              if (img_url) urlsObject[job.event_id] = img_url;
            } catch (e) { }
          }
        }));
        setJobImageUrls((prevUrls) => ({ ...prevUrls, ...urlsObject }));
      }
    } catch (err) {

    } finally {
      if (isRefresh) setRefreshing(false);
      setLoading(false);
      setLoadingMore(false);
    }
  };


  useEffect(() => {
    fetchEvents();
  }, []);






  const formatDateRange = (startDateString, endDateString) => {
    const startDate = new Date(startDateString);
    const endDate = new Date(endDateString);

    const startDay = startDate.getDate().toString().padStart(2, '0');
    const startMonth = startDate.toLocaleString('default', { month: 'short' });
    const startYear = startDate.getFullYear().toString().slice(-2); // Get last two digits of year

    const endDay = endDate.getDate().toString().padStart(2, '0');
    const endMonth = endDate.toLocaleString('default', { month: 'short' });
    const endYear = endDate.getFullYear(); // Get last two digits of year

    return `${startDay} to ${endDay} ${endMonth} ${endYear}`;
  };
  const renderItem = ({ item }) => {
    const today = new Date();
    const eventEndDate = new Date(item.end_date);
    const isPastEvent = eventEndDate < today;

    const dateRangeFormatted = formatDateRange(item.start_date, item.end_date);

    // Highlight text function (can be moved to utils if used elsewhere)
    const highlightText = (text, highlight) => {
      if (!highlight || !text || typeof text !== 'string') return text;
      
      const highlights = Array.isArray(highlight) ? highlight : [highlight];
      const pattern = `(${highlights.map(h => escapeRegExp(h)).join('|')})`;
      const parts = text.split(new RegExp(pattern, 'gi'));
      
      return (
        <Text>
          {parts.map((part, i) => (
            highlights.some(h => part.toLowerCase() === h.toLowerCase()) ? 
              <Text key={i} style={{
                backgroundColor: isPastEvent ? '#ccc' : (isDark ? '#ffeb3b' : 'yellow'),
                color: 'black'
              }}>{part}</Text> : 
              part
          ))}
        </Text>
      );
    };
    
    const escapeRegExp = (string) => {
      return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    };

    return (
      <View style={[styles.eventContainer, isPastEvent && styles.disabledEvent]}>
        <View style={styles.iconAndTitle}>
          {jobImageUrls[item.event_id] && (
            <FastImage
              source={{ uri: jobImageUrls[item.event_id] }}
              style={styles.eventIcon}
              resizeMode="contain"
            />
          )}
        </View>
        <View style={styles.detailsContainer}>
          <Text style={[styles.title, isPastEvent && styles.disabledText]}>
            {highlightText(item.title, searchQuery)}
          </Text>
          <View style={styles.detailItem}>
            <Icon
              name="calendar"
              size={18}
              color={isPastEvent ? "#999" : (isDark ? "white" : "#075cab")}
            />
            <Text style={[styles.details, isPastEvent && styles.disabledText]}>
              {highlightText(dateRangeFormatted, searchQuery)}
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Icon 
              name="map-marker" 
              size={18} 
              color={isPastEvent ? "#999" : (isDark ? "white" : "#075cab")} 
            />
            <Text style={[styles.details, isPastEvent && styles.disabledText]}>
              {highlightText(item.location, searchQuery)}
            </Text>
          </View>
          <View style={styles.detailItem} numberOfLines={2}>
            <Icon 
              name="clock" 
              size={18} 
              color={isPastEvent ? "#999" : (isDark ? "white" : "#075cab")} 
            />
            <Text style={[styles.details, isPastEvent && styles.disabledText]}>
              {highlightText(item.time, searchQuery)}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => !isPastEvent && Linking.openURL(item.registration_link)}
          style={[styles.applyButton, isPastEvent && styles.disabledButton]}
          disabled={isPastEvent}
        >
          <Text style={[styles.buttonText, isPastEvent && styles.disabledTextbutton]}>
            Explore
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={isDark ? "white" : "#075cab"} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.mainContainer}>
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-left" size={24} color={isDark ? "white" : "#075cab"} />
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
  onChangeText={handleSearch}
/>



          </View>
        </View>
      </View>

      
<View style={styles.dividerMain} />

      <View style={styles.container}>
        <Text style={styles.events}>Upcoming Events</Text>
        {searchQuery && (
          <Text style={styles.companyCount}>{searchCount || "0"} event found</Text>
        )}


        {
          loading || searchLoading ? (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="large" color={isDark ? "white" : "#075cab"} />
            </View>
          ) : events.length === 0 ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: isDark ? "black" : "#fff" }}>
              <Text style={{ color: isDark ? "white" : "black", textAlign: 'center', fontSize: 18, fontWeight: '400' }}>
                No events found
              </Text>
            </View>
          ) : (
            <FlatList

              data={searchQuery.trim() !== ''
                ? searchResults
                : events}
              renderItem={renderItem}
              keyExtractor={(item, index) => `${item.event_id}-${index}`}
              contentContainerStyle={{ paddingBottom: "20%" }}
              onScrollBeginDrag={() =>{ Keyboard.dismiss()
              }}
              style={{ padding: 10 }}
              onEndReached={() => {
                if (hasMore && !loadingMore) fetchEvents(lastKey);
              }}
              onEndReachedThreshold={0.5}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={handleRefresh}
                  colors={[isDark ? "black" : "#075cab"]}
                  tintColor={isDark ? "black" : "#075cab"}
                />
              }
              ListFooterComponent={
                loadingMore ? (
                  <ActivityIndicator size="small" color={isDark ? "white" : "#075cab"}
                    style={{ marginVertical: 10 }} />
                ) : null
              }
            />
          )}

      </View>
    </SafeAreaView>
  );
};
const getStyles = (isDark) => StyleSheet.create({
  container: {
    flex: 1,

    backgroundColor: isDark ? "black" : "whitesmoke",
    elevation: 1
  },
     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},


  mainContainer: {
    flex: 1,
    backgroundColor: isDark ? "black" : "whitesmoke",
    elevation: 1
  },
  companyCount: {
    fontSize: 13,
    fontWeight: '300',
    color: isDark ? "white" : "black",

    textAlign: 'left',


    marginHorizontal: 10,
    marginBottom: 2,
  },
  eventContainer: {
    backgroundColor: isDark ? "black" : "#fff",
    marginBottom: 10,
    borderRadius: 12,

    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    overflow: 'hidden',
    shadowColor: isDark ? '#888' : '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,

    borderWidth: isDark ? 1 : 0,
    borderColor: isDark ? '#333' : 'transparent',
  },
  title: {
    color: isDark ? "white" : "black",
    marginBottom: 10,
    fontSize: 15,
    fontWeight: '500'
  },

  loadMoreButton: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  loadMoreText: {
    color: isDark?'white':'#075cab',
    
    fontWeight: 'bold',
  },


  events: {
    fontSize: 15,
    textAlign: 'left',
    color: '#075cab',
    color: isDark ? "white" : "#075cab",
    fontWeight: '500',
    marginHorizontal: 10,
    marginBottom: 2,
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
    marginTop: 10,
    resizeMode: 'cover',
  },
  detailsContainer: {
    marginBottom: 2,
    paddingHorizontal: 10
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,

  },
  details: {
    fontSize: 15,
    fontWeight: '400',
 
    color: isDark ? "white" : "#333",

    marginLeft: 10,
    flexShrink: 1,      // Prevents overflowing text
    flexWrap: 'wrap',   // Ensures wrapping to next line
    lineHeight: 20,


  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    backgroundColor: isDark ? "black" : "#f8f8f8",
  },

  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: isDark ? "black" : "whitesmoke",
 
  },
  backButton: {
    alignSelf: 'flex-start',

    padding: 10


  },
  disabledEvent: {
    opacity: 0.5, // Reduce opacity for past events
  },
  disabledText: {
    color: "#999", // Greyed-out text for past events
    color: isDark ? "white" : "#999",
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
    backgroundColor: isDark ? '#2c2c2e' : 'whitesmoke',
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
    color: isDark ? "white" : "black",
    backgroundColor: isDark ? '#2c2c2e' : 'whitesmoke',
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
    alignSelf: 'flex-start',
    width: 90,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'flex-start',
    borderColor: '#075cab',
    borderWidth: 1,
    marginVertical: 10,
    backgroundColor: isDark ? "black" : "#fff",
    borderColor: isDark ? "black" : "#075cab",
    marginLeft: 10
  },



  disabledButton: {
    backgroundColor: '#ccc',
  },

  buttonText: {
    color: isDark ? "white" : "#075cab",

    fontSize: 15,
    fontWeight: '500',
  },

  disabledTextbutton: {
    color: '#666',
  },
});

export default AllEvents;
