import React, { useEffect, useState, forwardRef, useImperativeHandle, useRef, useContext, useMemo } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet, TouchableOpacity, Image, SafeAreaView, TouchableWithoutFeedback, ToastAndroid, Keyboard } from 'react-native';

import FastImage from 'react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { EventRegister } from 'react-native-event-listeners';

import { useBottomSheet } from './Sheetprovider';
import api from '../apiClient';
import { UserContext } from '../UserContext';

import Message from './Message';
import { useTheme } from '../screens/ThemeContext';

import fetchSignedUrls from './fetchSignedUrls';
import { getColorForInitial } from '../assets/DefaultNames';
import { getTimeDisplay } from './Utils';





const CommentsSection = forwardRef(({ forum_id, highlightCommentId,onEditComment, scrollRef,navigation ,onCommentDeleted}, ref) => {



  const [modalVisibleBlock, setModalVisibleBlock] = useState(false);
    const [highlightedCommentId, setHighlightedCommentId] = useState(highlightCommentId || null);
 
 
 
    const [profile, setProfile] = useState(null);

    const {userId,userType}=useContext(UserContext)


  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';
  
  const styles = useMemo(() => getStyles(isDark), [isDark]);


      const cancelBlock = () => {
        setModalVisibleBlock(false); // Close the block confirmation modal
      };
    
      const handleBlockUser = (blockedUserId) => {
        setUserToBlock(blockedUserId); // Set the user ID to block
        setModalVisibleBlock(true); // Show the block confirmation modal
        
      };
    
      const [userToBlock, setUserToBlock] = useState(null);





      const blockUser = async () => {
        try {
            const payload = {
                command: 'blockUser',
                blocked_by_user_id: userId,
                blocked_user_id: userToBlock,
            };

            const response = await api.post('/blockUser', payload);

        

            if (response?.data?.status === 'success') {
        ToastAndroid.show(response?.data?.successMessage || "User blocked successfully!", ToastAndroid.LONG);
          

                 // Update comments list to remove blocked user's comments
        setComments(prevComments =>
            prevComments.filter(comment => comment.user_id !== userToBlock)
          );
            } else {
               ToastAndroid.show(
                       response?.data?.errorMessage || 'Failed to block the user.',
                       ToastAndroid.LONG
                     );
            }
        } catch (error) {
            // showToast('Error blocking user. Please check your connection and try again.', 'error');
        } finally {
            setDropdownVisible({});
            setModalVisibleBlock(false)
        }
    };
    const fetchProfile = async () => {

        try {
            const response = await api.post(
                '/getUserDetails',
                { command: 'getUserDetails', user_id: userId },

            );

            if (response.data.status === 'success') {
                const profileData = response.data.status_message;

                setProfile(profileData);



            }
        } catch (error) {

            setImageUrl(null);
        } finally {


        }
    };

    useEffect(() => {
        if (userId) {
            fetchProfile();
        }
    }, [userId]); // Runs when `userId` changes

    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [dropdownVisible, setDropdownVisible] = useState({});
    const { closeSheet } = useBottomSheet();
    const flatListRef = useRef(null);

    const withTimeout = (promise, timeout = 5000) =>
        Promise.race([
            promise,
            new Promise((_, reject) =>
                setTimeout(() => reject(new Error("Request timed out")), timeout)
            ),
        ]);

    const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
    const [isFetchingMore, setIsFetchingMore] = useState(false);
    const [hasMoreComments, setHasMoreComments] = useState(true);




    const fetchComments = async (initialLoad = true, highlightId = null) => {
        if (initialLoad) {
          setLoading(true);
          setComments([]);
        } else {
          if (!hasMoreComments || isFetchingMore) return;
          setIsFetchingMore(true);
        }
      
        try {
          let highlightedComment = null;
          const normalizedHighlightId = highlightId?.toLowerCase().trim();
      
          // Step 1: Fetch the highlighted comment if needed
          if (initialLoad && normalizedHighlightId) {
            const highlightedReq = {
              command: 'listAllComments',
              forum_id,
              comment_id: normalizedHighlightId,
            };
      
            const highlightedRes = await withTimeout(api.post('/listAllComments', highlightedReq), 5000);
      
            if (
              highlightedRes?.data?.status === 'success' &&
              Array.isArray(highlightedRes.data.comment_id_response)
            ) {
              const [highlightedWithUrl] = await Promise.all(
                highlightedRes.data.comment_id_response.map(getSignedUrlForComment)
              );
              highlightedComment = highlightedWithUrl || null;
            }
          }
      
          // Step 2: Fetch all other comments
          const listReq = {
            command: 'listAllComments',
            forum_id,
            limit: 5,
            lastEvaluatedKey: initialLoad ? null : lastEvaluatedKey,
          };
      
          const res = await withTimeout(api.post('/listAllComments', listReq), 5000);
      
          if (res?.data?.status === 'success') {
            const fetched = Array.isArray(res.data.response) ? res.data.response : [];

            const commentListWithUrls = await Promise.all(
              fetched.map(getSignedUrlForComment)
            );
      
            const filteredList = commentListWithUrls.filter(
              c => c.comment_id?.toLowerCase().trim() !== normalizedHighlightId
            );
      
            const combined = initialLoad
              ? (highlightedComment ? [highlightedComment, ...filteredList] : filteredList)
              : [...comments, ...filteredList];
      
            const uniqueComments = Array.from(
              new Map(combined.map(c => [c.comment_id, c])).values()
            );
      
            setComments(uniqueComments);
      
            if (highlightId && initialLoad && flatListRef.current) {
              setTimeout(() => {
                flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
              }, 200);
            }
      
            setLastEvaluatedKey(res.data.lastEvaluatedKey);
            setHasMoreComments(!!res.data.lastEvaluatedKey);
          }
        } catch (err) {
          console.error(err);
          setError('Failed to load comments.');
        } finally {
          if (initialLoad) {
            setLoading(false);
          } else {
            setIsFetchingMore(false);
          }
        }
      };
      
    //   useEffect(() => {
    //     fetchComments(true, highlightedCommentId);
    //   }, []);
      
    
    const handleLoadMore = () => {
        if (hasMoreComments && !isFetchingMore) {
            fetchComments(false);
        }
    };

    const renderFooter = () => {
        if (!isFetchingMore) return null;
        return (
            <View style={{ paddingVertical: 20 }}>
                <ActivityIndicator size="small" color="#075cab" />
            </View>
        );
    };
    const getSignedUrlForComment = async (comment) => {
        if (!comment.fileKey) {
      
          return {
            ...comment,
            signedUrl: null,
          };
        }
      
        try {
          const urls = await fetchSignedUrls([comment], 'comment_id', 'fileKey');
          const signedUrl = urls[comment.comment_id];
      
          if (signedUrl) {
            return {
              ...comment,
              signedUrl,
            };
          }
        } catch (e) {
          console.error('Error getting signed URL:', e);
        }
      
        return comment;
      };





    useEffect(() => {
        setLoading(true);
        setError(null);

        const timer = setTimeout(() => {
            fetchComments(true, highlightedCommentId);
        }, 500);

        return () => clearTimeout(timer);
    }, [forum_id]);

    const handleEditComplete = (updatedComment) => {
        setComments((prev) => {
            const updated = prev.map((comment) =>
                comment.comment_id === updatedComment.comment_id
                    ? { ...comment, text: updatedComment.text }
                    : comment
            );
            // Scroll to top on next tick
            // setTimeout(() => {
            //     flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
            // }, 100);
            return updated;
        });
    };

    const handleCommentAdded = (newComment) => {
        setComments((prev) => {
            const updated = [newComment, ...prev];
                handleDropdownToggle(null, true);
            // Scroll to top on next tick to ensure FlatList gets updated
            setTimeout(() => {
                flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
            }, 100);
            return updated;
        });
    };


    useImperativeHandle(ref, () => ({
        fetchComments,
        handleEditComplete,
        handleCommentAdded,
        closeDropdowns: () => handleDropdownToggle(null, true), 
    }));

    const handleDropdownToggle = (commentId, forceClose = false) => {
        if (forceClose) {
            setTimeout(() => setDropdownVisible({}), 100);
        } else {
            setDropdownVisible((prev) => {
                const isOpen = prev[commentId];
                return isOpen ? {} : { [commentId]: true };
            });
        }
    };
    const deleteComment = async (commentId,forum_id) => {
        try {
            const response = await api.post('/deleteComment', {
                command: 'deleteComment',
                user_id: userId,
                comment_id: commentId,
            });

            if (response.data.status === 'success') {
          
                ToastAndroid.show("Deleted successfully", ToastAndroid.LONG);
                setTimeout(() => {
                    setComments(prevComments =>
                        prevComments.filter(comment => comment.comment_id !== commentId)
                    );
                    setDropdownVisible({});

                       EventRegister.emit('onCommentDeleted', { forum_id: forum_id });
                    onCommentDeleted?.(); // Call the callback to decrement count
                }, 100); // give toast a moment to render
            }else {
                  ToastAndroid.show(response.data.errorMessage, ToastAndroid.SHORT);
            }
        } catch (error) {

            alert('Error deleting comment. Please check your connection and try again.');
        }
    };

    const handleEditComment = (commentId, text) => {
        // Trigger event for CommentInputBar
        EventRegister.emit('onEditComment', { comment_id: commentId, text });
    };


  


  const [expanded, setExpanded] = useState(false);



    const handleNavigate = (item) => {
        setDropdownVisible({}); // close dropdown

        closeSheet(); // close the bottom sheet first

        // Delay navigation slightly to wait for sheet to close animation
        setTimeout(() => {
            if (item.user_type === "company") {
                navigation.navigate('CompanyDetailsPage', { userId: item.user_id });
            } else if (item.user_type === "users") {
                navigation.navigate('UserDetailsPage', { userId: item.user_id });
            }
        }, 300); // 300ms delay matches your sheet animation timing
    };
    useEffect(() => {
        if (highlightedCommentId) {
          const timeout = setTimeout(() => {
            setHighlightedCommentId(null); // Disable highlight after 2 seconds
          }, 5000);
      
          return () => clearTimeout(timeout); // Cleanup on unmount or re-run
        }
      }, [highlightedCommentId]);
      
    const renderComment = ({ item }) => {
    const isNotAdmin = item.user_type !== "BME_ADMIN"|| userType === 'admin'
    const safeTrim = (str) => (typeof str === 'string' ? str.trim() : '');
    const isHighlighted = item.comment_id === highlightedCommentId;
    const isForumOwner = userId && safeTrim(userId) === safeTrim(item.forum_owner_id);
    const isCommentOwner = userId && safeTrim(userId) === safeTrim(item.user_id);

    const canDelete = userId && isNotAdmin && (isCommentOwner || (isForumOwner && !isCommentOwner));
    const canEdit = userId && isNotAdmin && isCommentOwner;
    const canBlock = userId && userId.trim() === item.forum_owner_id?.trim() && item.user_id?.trim() !== userId.trim();
  const maxLength = 100;
  const shouldTruncate = item.text?.length > maxLength;

  const toggleExpand = () => {
    setExpanded(!expanded);
  };

    // Avatar logic
    const initial = item.author ? item.author.charAt(0).toUpperCase() : '';
    const backgroundColor = getColorForInitial(initial);

    return (
        
        <TouchableOpacity
            onPress={() => handleDropdownToggle(item.comment_id, false)}
            activeOpacity={1}
        >
            <View style={[styles.commentItem, isHighlighted && styles.highlightedComment]}>
                <TouchableOpacity onPress={() => handleNavigate(item)}>
                    <View style={styles.imageContainer}>
                        {item.signedUrl ? (
                            <FastImage
                                source={{ uri: item.signedUrl }}
                                style={styles.profileIcon}
                                resizeMode="cover"
                                onError={() => {}}
                            />
                        ) : (
                            <View style={[
                                styles.profileIcon, 
                                { 
                                    backgroundColor,
                                    justifyContent: 'center',
                                    alignItems: 'center'
                                }
                            ]}>
                                <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>
                                    {initial}
                                </Text>
                            </View>
                        )}
                    </View>
                </TouchableOpacity>

                {/* Rest of your comment rendering logic remains the same */}
                <View style={styles.commentContent}>
                    <View style={styles.authorRow}>
                        <Text style={styles.authorText} onPress={() => handleNavigate(item)}>{item.author}</Text>
                        <Text style={styles.timestampText}>{getTimeDisplay(item.commented_on)}</Text>
                    </View>
                    <Text style={styles.commentText}>
        {expanded || !shouldTruncate
          ? item.text?.trim()
          : `${item.text?.trim().substring(0, maxLength)}...`}
      </Text>
      
      {shouldTruncate && (
        <TouchableOpacity onPress={toggleExpand}>
          <Text style={styles.readMoreText}>
            {expanded ? 'Read Less' : 'Read More'}
          </Text>
        </TouchableOpacity>
      )}
                </View>

       {(item.user_type !== 'BME_ADMIN' || userType === 'admin') && (isForumOwner || isCommentOwner || userType === 'admin') && (
    <TouchableOpacity
        onPress={() => handleDropdownToggle(item.comment_id, false)}
        style={{ padding: 8 }}
    >
        <Icon name="dots-vertical" size={20} color={isDark ? "white" : "#000"} />
    </TouchableOpacity>
)}
                {dropdownVisible[item.comment_id] && (
                    <View style={styles.buttonContainer}>
                        {canDelete && (
                            <TouchableOpacity
                                style={styles.deleteButton}
                                onPress={() => {
                                    deleteComment(item.comment_id, item.forum_id);
                                    setDropdownVisible({});
                                }}
                            >
                                <Icon name="delete" size={18} color="red" />
                            </TouchableOpacity>
                        )}
                        {canEdit && (
                            <TouchableOpacity
                                style={styles.editButton}
                                onPress={() => {
                                    handleEditComment(item.comment_id, item.text);
                                    setDropdownVisible({});
                                }}
                            >
                                <Icon name="pencil" size={18} color="#075cab" />
                            </TouchableOpacity>
                        )}
                        {canBlock && (
                            <TouchableOpacity
                                style={styles.blockButton}
                                onPress={() => handleBlockUser(item.user_id)}
                            >
                                <Icon name="block-helper" size={18} color="orange" />
                            </TouchableOpacity>
                        )}
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );
};

    if (loading) {
        return <View style={{ alignSelf: 'center', justifyContent: 'center', flex: 1,backgroundColor:isDark?'black':'white' }}>
        <ActivityIndicator size="large" color={["#075cab"]} />
        </View>
    }

    if (error) {
        return <Text style={styles.errorText}>{error}</Text>;
    }

    return (
        <SafeAreaView style={{ flex: 1 ,backgroundColor:isDark?'black':'white'}}>
      
      <TouchableWithoutFeedback onPress={() => setDropdownVisible({})}>
<FlatList
                    ref={flatListRef}
                    data={comments}
                    keyExtractor={(item, index) => `${item.comment_id}-${index}`}
style={{backgroundColor:isDark?'black':'white'}}
                    renderItem={renderComment}
                    extraData={dropdownVisible}
                    ListEmptyComponent={
  <View style={styles.emptyContainer}>
    <Text style={styles.emptyText}>No comments yet</Text>
  </View>
}
                    ListFooterComponent={renderFooter}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    contentContainerStyle={{paddingBottom:'100%'}}
                    showsVerticalScrollIndicator={false}
                    nestedScrollEnabled={true}
                    eyboardDismissMode="on-drag" 
                   onScrollBeginDrag={()=>Keyboard.dismiss()}
                />
        </TouchableWithoutFeedback>


      <Message
        visible={modalVisibleBlock}
        onClose={cancelBlock}  // Handle modal close
        onCancel={cancelBlock}  // Handle cancel button click
        onOk={blockUser} // Handle OK button click
        title="Confirm Block"
        message="Are you sure you want to block this user?"
        iconType="warning"
        isDark={isDark}
      />

        </SafeAreaView>
    );

});

const getStyles = (isDark) =>StyleSheet.create({
    commentItem: {
        paddingVertical: 10,
        paddingHorizontal: 0,
        flexDirection: 'row',
     alignItems: 'flex-start',
        backgroundColor:isDark?"black":'white'
    },

    imageContainer: {
        marginRight: 10,
    },



    commentContent: {
        flex: 1,
           alignSelf: 'center'
    },

    authorRow: {
       flexDirection: 'row',
    justifyContent: 'space-between', // This will push items to opposite ends
    alignItems: 'center',
    width: '100%', // Ensure it takes full width
    },

    profileIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 10,
            alignSelf: 'center' // Ensure the image is centered
    },
    highlightedComment: {
        backgroundColor: isDark?"gray":'#f0f7ff',

        borderLeftWidth: 4,
        borderLeftColor: '#075cab',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
      },
    authorText: {
    fontWeight: "500",
    fontSize: 15,
    color: isDark ? "white" : 'black',
    flexShrink: 1, // Allow text to shrink if needed
    },

readMoreText:{
    fontSize: 13,
    fontWeight: "300",
    color: isDark ? "#075acb" : '#075acb',
},

    commentText: {
        fontSize: 15,
   
          color:isDark?"white":'#333',
        marginTop: 4,
        lineHeight: 20,
    },


    timestampText: {
          fontWeight: '300',
    color: isDark ? "gray" : '#666',
    fontSize: 13,
    marginLeft: 8, 
    },



    buttonContainer: {
        flexDirection: 'row',
        position: "absolute",
        top: 10,
        right: 8,
  backgroundColor:isDark?'black':'white',
        borderRadius: 8,
    },

    deleteButton: {
        paddingVertical: 6,
        paddingHorizontal: 10,
        marginHorizontal: 3,
  
        backgroundColor:isDark?'white':'#ffe6e6',
        borderRadius: 5,
    },
    editButton: {
        paddingVertical: 6,
        paddingHorizontal: 10,
        marginHorizontal: 3,
    
        backgroundColor:isDark?'white':'#e6f0ff',
        borderRadius: 5,
    },
    blockButton: {
        paddingVertical: 6,
        paddingHorizontal: 10,
        marginHorizontal: 3,
        backgroundColor: "#fff3e6",
        borderRadius: 5,
    },
    errorText: {
        color: 'red',
        textAlign: 'center',
        marginTop: 10,
        backgroundColor:isDark?'black':'white'
    },
    emptyContainer: {
        flex: 1,                 // take all available space
        justifyContent: 'center', // center vertically
        alignItems: 'center',     // center horizontally
        paddingVertical: 20,      // optional padding,
        backgroundColor:isDark?'black':'white'
      },
      emptyText: {
        fontSize: 16,
        color: '#666',
        margin:400
      },
});

export default CommentsSection;