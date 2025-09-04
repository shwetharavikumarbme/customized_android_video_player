import React, { useRef, useState, forwardRef, useImperativeHandle, useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet, TouchableOpacity, Image } from 'react-native';

import api from '../../apiClient';
import fetchSignedUrls from '../../components/fetchSignedUrls';
import maleImage from '../../images/homepage/dummy.png';
import femaleImage from '../../images/homepage/female.jpg';
import companyImage from '../../images/homepage/buliding.jpg';
import { useNavigation } from '@react-navigation/native';
import { getColorForInitial, getInitials } from '../../assets/DefaultNames';
import FastImage from 'react-native-fast-image';
import RBSheet from 'react-native-raw-bottom-sheet';
import { getTimeDisplay } from '../../components/Utils';
const defaultImageUriCompany = Image.resolveAssetSource(companyImage).uri;
const defaultImageUriFemale = Image.resolveAssetSource(femaleImage).uri;
const defaultImageUriMale = Image.resolveAssetSource(maleImage).uri;

const ForumAllReactions = forwardRef(({ forum_id, isDark = false, onReactionChange, reactor_id }, ref) => {
  const actionSheetRef = useRef(null);
  const [reactionUsers, setReactionUsers] = useState([]);
  const [selectedReactionType, setSelectedReactionType] = useState('');
  const [loadingReactions, setLoadingReactions] = useState(false);
  const [totalReactions, setTotalReactions] = useState(0);
  const [imageUrls, setImageUrls] = useState({});
  const styles = getStyles(isDark);
  const [loadingMore, setLoadingMore] = useState(false);
  const [highlightedUserId, setHighlightedUserId] = useState(null);
  // ... (previous state declarations remain the same)
  const [highlightTimeout, setHighlightTimeout] = useState(null);

  useEffect(() => {
    if (reactor_id) {
      setHighlightedUserId(reactor_id);
      // console.log("reactor", reactor_id);
      
      // Clear any existing timeout
      if (highlightTimeout) {
        clearTimeout(highlightTimeout);
      }
      
      // Set new timeout to remove highlight after 5 seconds
      const timeout = setTimeout(() => {
        setHighlightedUserId(null);
      }, 5000);
      
      setHighlightTimeout(timeout);
      
      // Cleanup on unmount
      return () => {
        clearTimeout(timeout);
      };
    }
  }, [reactor_id]);
  const reactionConfig = [
    { type: 'Like', emoji: '👍', color: '#2563eb', label: 'Like' },
    { type: 'Insightful', emoji: '💡', color: '#facc15', label: 'Insightful' },
    { type: 'Support', emoji: '🤝', color: '#22c55e', label: 'Support' },
    { type: 'Funny', emoji: '😂', color: '#fbbf24', label: 'Funny' },
    { type: 'Thanks', emoji: '🙏', color: '#f43f5e', label: 'Thanks' },
  ];

  const reactionTypes = ['All', ...reactionConfig.map(r => r.type)];

  const reactionMap = {
    All: { emoji: 'All', color: isDark ? '#ccc' : '#fff', label: 'All' },
    ...reactionConfig.reduce((acc, r) => {
      acc[r.type] = { emoji: r.emoji, color: r.color, label: r.label };
      return acc;
    }, {})
  };

  useEffect(() => {
    if (reactor_id) {
      setHighlightedUserId(reactor_id);
      // console.log("reactor", reactor_id);
    }
  }, [reactor_id]);

  useEffect(() => {
    if (reactionUsers.length > 0) {
      fetchImageUrls();
    }
  }, [reactionUsers]);

  const fetchImageUrls = async () => {
    const urls = await fetchSignedUrls(reactionUsers, 'user_id', 'fileKey');
    setImageUrls(urls);
  };

  useImperativeHandle(ref, () => ({
    showReactions: (reactionType) => {
      openActionSheet(reactionType);
    },
  }));

  const navigation = useNavigation();
  const handleNavigate = (item) => {
 actionSheetRef.current?.close(); // ✅
    setTimeout(() => {
      if (item.user_type === "company") {
        navigation.navigate('CompanyDetailsPage', { userId: item.user_id });
      } else if (item.user_type === "users") {
        navigation.navigate('UserDetailsPage', { userId: item.user_id });
      }
    }, 300);
  };

  const [reactionCounts, setReactionCounts] = useState({});
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [hasMoreReactions, setHasMoreReactions] = useState(true);
  const openActionSheet = async (reactionType) => {
    setSelectedReactionType(reactionType);
    actionSheetRef.current?.open();
    setLoadingReactions(true);
    setReactionUsers([]);
    setLastEvaluatedKey(null);
    setHasMoreReactions(true);
  
    try {
      let response;
      
      if (reactor_id) {
        // Simplified API call for reactor_id - no pagination needed
        response = await api.post('/listAllForumReactions', {
          command: 'listAllForumReactions',
          forum_id,
          reaction_id: reactor_id,
          reaction_type: 'All'
        });
  
        // Ensure reactor appears first in the list
        const users = response.data?.user_reactions || [];
        const sortedUsers = users.sort((a, b) => 
          a.user_id === reactor_id ? -1 : b.user_id === reactor_id ? 1 : 0
        );
        
        setReactionUsers(sortedUsers);
        setHasMoreReactions(false); // No more data to load for this case
      } else {
        // Regular API call with pagination
        response = await api.post('/listAllForumReactions', {
          command: 'listAllForumReactions',
          forum_id,
          limit: 10,
          reaction_type: reactionType,
          lastEvaluatedKey: null
        });
  
        setReactionUsers(response.data?.user_reactions || []);
        setLastEvaluatedKey(response.data?.lastEvaluatedKey || null);
        setHasMoreReactions(response.data?.lastEvaluatedKey !== null);
      }
  
      setReactionCounts(response.data?.reactions || {});
      setTotalReactions(response.data?.total_reactions || 0);
    } catch (err) {
      // console.error('Error fetching reactions:', err);
    } finally {
      setLoadingReactions(false);
    }
  };
  
  const loadMoreReactions = async () => {
    if (loadingMore || !hasMoreReactions || reactor_id) return; // Skip if reactor_id is present
      
    setLoadingMore(true);
    try {
      const response = await api.post('/listAllForumReactions', {
        command: 'listAllForumReactions',
        forum_id,
        limit: 10,
        reaction_type: selectedReactionType,
        lastEvaluatedKey: lastEvaluatedKey
      });
  
      setReactionUsers(prev => [...prev, ...(response.data?.user_reactions || [])]);
      setLastEvaluatedKey(response.data?.lastEvaluatedKey || null);
      setHasMoreReactions(response.data?.lastEvaluatedKey !== null);
    } catch (err) {
      console.error('Error loading more reactions:', err);
    } finally {
      setLoadingMore(false);
    }
  };

  const onClose = () => {
    setReactionUsers([]);
    setSelectedReactionType('');
    setTotalReactions(0);
    setImageUrls({});
    setLastEvaluatedKey(null);
    setHasMoreReactions(true);
    setHighlightedUserId(null);
  };

  const getDefaultImageUri = (user) => {
    if (user.user_type === 'company') {
      return defaultImageUriCompany;
    } else if (user.user_gender === 'Female') {
      return defaultImageUriFemale;
    }
    return defaultImageUriMale;
  };

  const renderUserItem = ({ item }) => {
    const imageUri = imageUrls[item.user_id] || null;
    const reactionInfo = reactionConfig.find(r => r.type === item.reaction_type) || 
                        { emoji: '⋯', color: isDark ? '#ccc' : '#333' };
                        const isHighlighted = item.user_id === highlightedUserId; 
    const highlightStyle = isHighlighted ? {
      backgroundColor: isDark?"gray":'#f0f7ff',

      borderLeftWidth: 4,
      borderLeftColor: '#075cab',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    } : {};



    return (
      <View style={[styles.userRow, highlightStyle]}>
        <TouchableOpacity style={styles.userImageContainer} onPress={() => handleNavigate(item)}>

                  {imageUri ? (
                    <FastImage
                      source={{ uri: imageUri }}
                      style={styles.userImage}
                      resizeMode='cover'
                      // If loading fails, set imageUrl to null
                    />
                  ) : (
                        <View style={[
  styles.userImage, 
  styles.initialsContainer, 
  { backgroundColor: getColorForInitial(getInitials(item?.author)) }
]}>
  <Text style={styles.initialsText}>
    {getInitials(item?.author)}
  </Text>
</View>
   )}
          <View style={styles.reactionBadge}>
            <Text style={styles.reactionEmoji}>
              {reactionInfo.emoji}
            </Text>
          </View>
        </TouchableOpacity>
        
        <View style={styles.userInfo}>
          <View style={styles.nameTimeRow}>
            <Text style={[styles.userName, { 
              color: isDark ? '#fff' : '#000',
              fontWeight: isHighlighted ? 'bold' : '500'
            }]} onPress={() => handleNavigate(item)}> 
              {item.author || 'Anonymous'}
            </Text>
            <Text style={[styles.timeText, { color: isDark ? '#aaa' : '#666' }]}>
              {getTimeDisplay(item.reacted_on || 0)}
            </Text>
          </View>
    
        </View>
      </View>
    );
  };

  return (
    <>
      <TouchableOpacity onPress={() => openActionSheet('All')} style={{ backgroundColor: isDark ? '#2c2c2e' : 'white' }} />

  <RBSheet
  ref={actionSheetRef}
  closeOnDragDown={true}
  closeOnPressMask={true}
  height={600}
  draggable={true}
  customStyles={{
    wrapper: {
      backgroundColor: isDark ? 'rgba(0,0,0,0.85)' : 'rgba(0,0,0,0.5)',
    },
    draggableIcon: {
      backgroundColor: isDark ? '#666' : '#ccc',
    },
    container: {
        backgroundColor: isDark ? '#2c2c2e' : '#fff',
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          paddingHorizontal: 20,
          paddingTop: 10,
    },
  }}
  onClose={onClose}
>
        <View style={styles.modalContent}>
          <View style={styles.modalContent2}>
          {!reactor_id && totalReactions > 0 && (
              <FlatList
                data={reactionTypes}
                style={{ backgroundColor: isDark ? '#2c2c2e' : 'white' }}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item}
                contentContainerStyle={styles.tabRow}
                renderItem={({ item }) => {
                  const isActive = selectedReactionType === item;
                  const reaction = reactionMap[item];
                  const count = reactionCounts[item] || 0;
                        // Don't show tabs with 0 reactions (except "All")
                        if (item !== 'All' && count === 0) return null;
                  return (
                    <TouchableOpacity
                      style={[
                        styles.tabItem,
                        isActive && styles.activeTabItem,
                      ]}
                      onPress={() => openActionSheet(item)}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text
                          style={{
                            fontSize: 13,
                            color: isActive ? '#fff' : reaction.color,
                          }}
                        >
                          {reaction.emoji}
                        </Text>
                        <Text
                          style={{
                            fontSize: 13,
                            color: '#fff',
                            marginLeft: 4,
                          }}
                        >
                          {count}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                }}
              />
            )}
<View style={styles.divider1} />
            {loadingReactions ? (
              <ActivityIndicator size="large" color={isDark ? '#66ccff' : '#075cab'} />
            ) : (
              <FlatList
                data={reactionUsers}
                keyExtractor={(item) => item.user_id}
                renderItem={renderUserItem}
                showsVerticalScrollIndicator={false}
                style={{ backgroundColor: isDark ? '#2c2c2e' : 'white' }}
        contentContainerStyle={[styles.usersList, { paddingBottom: 100 }]}
                onEndReached={loadMoreReactions}
                onEndReachedThreshold={0.5}
                ListFooterComponent={() => (
                  loadingMore ? <ActivityIndicator size="small" color={isDark ? '#66ccff' : '#075cab'} /> : null
                )}
              />
            )}
          </View>
        </View>
      </RBSheet>
    </>
  );
});

const getStyles = (isDark) =>
  StyleSheet.create({
    container: {
      padding: 20,
      backgroundColor: isDark ? '#2c2c2e' : 'white',
    },

    tabRow: {
      flexDirection: 'row',
      // marginBottom: 10,
      // marginTop: 10,
        paddingHorizontal: 0,
        paddingVertical:0,

  // gap: 8,

      backgroundColor: isDark ? '#2c2c2e' : 'white',
    },
    tabItem: {
      padding: 10,
      marginRight: 8,
      borderRadius: 25,
      backgroundColor: isDark ? '#444' : '#e0e0e0',
    },
    activeTabItem: {
      backgroundColor: isDark ? '#66ccff' : '#075cab',
    },
    usersList: {

      backgroundColor: isDark ? '#2c2c2e' : 'white',
    },
    userRow: {
      paddingVertical: 10,
      paddingHorizontal: 0,
      flexDirection: 'row',
    alignItems: 'center', 
      backgroundColor:isDark?"#2c2c2e":'white'
    },
    userImageContainer: {
      marginRight: 15,
      alignItems: 'center',
      justifyContent: 'center', // Added to center the image vertically
    },
        initialsContainer: {
    backgroundColor: '#cccccc', // or any color you prefer
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 50, // assuming your image is circular
  },
  initialsText: {
    fontSize: 20, // adjust as needed
    fontWeight: 'bold',
    color: '#ffffff', // text color
  },
    userImage: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: isDark ? '#444' : '#eee',
    },
      modalContent: {
    flex: 1,
    // paddingTop: 8,
  },
 
  
    reactionBadge: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      backgroundColor: isDark ? '#2c2c2e' : 'white',
      borderRadius: 10,
      padding: 1,
      borderWidth: 1.5,
      borderColor: isDark ? '#2c2c2e' : 'white',
    },
    reactionEmoji: {
      fontSize: 12,
      width: 18,
      height: 18,
      borderRadius: 9,
      textAlign: 'center',
      overflow: 'hidden',
      lineHeight: 18,
    },
    userInfo: {
      flex: 1,
      justifyContent: 'center'
    },
    userName: {
   
         fontWeight: "500",
        fontSize: 15,
        color: isDark ? "white" : 'black',
        flexShrink: 1, // Allow text to shrink
        marginRight: 8, // Add some space between name and timestamp
        maxWidth: '70%', // Limit width to prevent timestamp from being pushed out
    },
    timeText: {
      fontSize: 12,
      marginLeft: 8,
           fontWeight: '300',
    },
     divider1: {
    height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
    backgroundColor: '#ccc',          // Softer gray for a cleaner look
    marginVertical: 10,                // Optional: tweak spacing as needed
    width: '100%',                    // Ensures it spans full width
  },
    nameTimeRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 2,
    },
    userCategory: {
      fontSize: 14,
    },
  });

export default ForumAllReactions;