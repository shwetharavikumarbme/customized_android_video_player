import React, { useState, useRef, useEffect } from 'react';
import { View, TouchableOpacity, Text, Pressable, StyleSheet, Animated, Dimensions, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const ReactionComponent = ({
  forum_id,
  userId,
  api,
  isDark,
  fetchTopReactions,
  onReactionChange,
  initialUserReaction = null,
  activeReactionPanelId,
  setActiveReactionPanelId,
}) => {
  const SCREEN_WIDTH = Dimensions.get('window').width;
  const EMOJI_WIDTH = 40;
  const PANEL_PADDING = 10;
  const PANEL_WIDTH = 5 * EMOJI_WIDTH + PANEL_PADDING * 2;

  const [longPressActive, setLongPressActive] = useState(false);
  const [userReactionType, setUserReactionType] = useState(initialUserReaction);
  const [panelPosition, setPanelPosition] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const touchableRef = useRef(null);

  const reactions = [
    { type: 'Like', emoji: '👍', color: '#2563eb', label: 'Like' },
    { type: 'Insightful', emoji: '💡', color: '#facc15', label: 'Insightful' },
    { type: 'Support', emoji: '🤝', color: '#22c55e', label: 'Support' },
    { type: 'Funny', emoji: '😂', color: '#fbbf24', label: 'Funny' },
    { type: 'Thanks', emoji: '🙏', color: '#f43f5e', label: 'Thanks' },
  ];

 useEffect(() => {
  if (activeReactionPanelId !== forum_id) {
    // If another panel is active, close this one
    if (longPressActive) {
      resetSelection();
    }
  }
}, [activeReactionPanelId]);

  const getSafePanelPosition = (centerX) => {
    const idealLeft = centerX - PANEL_WIDTH / 2;
    const minLeft = 10;
    const maxLeft = SCREEN_WIDTH - PANEL_WIDTH - 10;
    return Math.max(minLeft, Math.min(idealLeft, maxLeft));
  };

  const fetchReactions = async () => {
    if (!forum_id) return;
    setIsLoading(true);
    try {
      const response = await api.post('/getForumReactionsCount', {
        command: "getForumReactionsCount",
        forum_id: forum_id,
        user_id: userId,
      });
      setUserReactionType(response.data?.user_reaction?.reaction_type || null);
      fetchTopReactions?.();
    } catch (error) {
      console.error("Failed to fetch reactions:", error);
    } finally {
      setIsLoading(false);
      setIsReady(true);
    }
  };



  useEffect(() => {
    fetchReactions();
  }, [forum_id]);

  useEffect(() => {
    setUserReactionType(initialUserReaction);
  }, [initialUserReaction]);

  const handleReaction = async (reactionType) => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const isRemoving = userReactionType === reactionType || reactionType === "None";
      const response = await api.post('/addOrUpdateForumReaction', {
        command: "addOrUpdateForumReaction",
        forum_id: forum_id,
        user_id: userId,
        reaction_type: isRemoving ? "None" : reactionType
      });

      if (response.data?.status === 'success') {
        setUserReactionType(isRemoving ? null : reactionType);
        fetchTopReactions?.();
        onReactionChange?.();
        resetSelection();
      }
    } catch (error) {
      console.error('Error updating reaction:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const measureButton = () => {
    return new Promise(resolve => {
      touchableRef.current?.measure((x, y, width, height, pageX, pageY) => {
        resolve({ pageX, pageY, width, height });
      });
    });
  };

  useEffect(() => {
  // console.log(`Panel active: ${longPressActive}, forum_id: ${forum_id}`);
}, [longPressActive]);

  const openReactionPanel = async () => {
    const { pageX, width } = await measureButton();
    const centerX = pageX + width / 2;
    setPanelPosition(getSafePanelPosition(centerX));
    setLongPressActive(true);
    setActiveReactionPanelId(forum_id); // Set this panel as active
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 150,
      useNativeDriver: true,
    }).start();
  };
  
  const resetSelection = () => {
    setLongPressActive(false);
    Animated.timing(scaleAnim, {
      toValue: 0,
      duration: 100,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={styles.reactionWrapper}>
      <View>
        <TouchableOpacity
          ref={touchableRef}
          onPress={async () => {
            if (isLoading) return;

            if (!userReactionType || userReactionType === "None") {
              await handleReaction("Like");
            } else {
              await handleReaction("None"); // Remove any existing reaction on tap
            }
          }}
          onLongPress={async () => {
            if (isLoading) return;
            await openReactionPanel(); // Always open panel
          }}
          activeOpacity={0.7}
          style={[
            styles.emojiButton,
            userReactionType && styles.selectedEmoji,
            isLoading && styles.disabledButton
          ]}
          disabled={isLoading}
        >
          <View style={styles.reactionContent}>
            {userReactionType && userReactionType !== "None" ? (
              <>
                <Text style={{ fontSize: 20 }}>
                  {reactions.find(r => r.type === userReactionType)?.emoji || '👍'}
                </Text>
                <Text style={[styles.iconText, { color: isDark ? 'white' : '#075cab' }]}>
                  {reactions.find(r => r.type === userReactionType)?.label || 'Like'}
                </Text>
              </>
            ) : (
              <>
                <Icon name="thumb-up-outline" size={20} color={isDark ? 'white' : 'gray'} />
                <Text style={[styles.iconText, { color: isDark ? 'white' : '#075cab' }]}>Like</Text>
              </>
            )}
          </View>
        </TouchableOpacity>
      </View>

      {longPressActive && (
        <>
          <Pressable onPress={resetSelection} style={styles.overlay} />
          <Animated.View
            onStartShouldSetResponder={() => true}
            style={[
              styles.emojiPanel,
              isDark && styles.darkPanel,
              {
                left: panelPosition,
                transform: [{ scale: scaleAnim }]
              }
            ]}
          >
            {reactions.map((reaction, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => {
                  const isSameReaction = userReactionType === reaction.type;
                  handleReaction(isSameReaction ? "None" : reaction.type);
                }}
                style={styles.emojiContainer}
                activeOpacity={0.7}
              >
                <Text style={{
                  fontSize: 24,
                  color: userReactionType === reaction.type ? reaction.color : "gray"
                }}>
                  {reaction.emoji}
                </Text>
              </TouchableOpacity>
            ))}
          </Animated.View>
        </>
      )}
    </View>
  );
};
const styles = StyleSheet.create({
  reactionWrapper: {
    position: 'relative',
  },
  reactionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  emojiButton: {
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedEmoji: {
    // backgroundColor: 'rgba(0, 0, 0, 0.1)',
    // borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  disabledButton: {
    opacity: 0.6,
  },
  iconText: {
    fontSize: 13,
    marginLeft: 5,
    fontWeight: '500',
  },
  emojiPanel: {
    position: 'absolute',
    bottom: '100%',
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 25,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    zIndex: 999,
  },
  darkPanel: {
    backgroundColor: '#333',
  },
  emojiContainer: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 998,
  },
});



export default ReactionComponent;
