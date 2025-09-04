import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import ReactionComponent from './ReactionComponent';
import ForumAllReactions from './ForumAllReactions';
import { useForumPosts } from './ForumPostsContext';

const ReactionsWrapper = ({ forum_id, userId, api, isDark, reactor_id, activeReactionPanelId, setActiveReactionPanelId }) => {
  const { postReactions, updatePostReactions } = useForumPosts()
  const reactionSheetRef = useRef();
  const reactionsData = postReactions[forum_id] || {};
  const topThreeReactions = reactionsData.topThreeReactions || [];
  const totalReactionCount = reactionsData.totalReactionCount || 0;
  const userReaction = reactionsData.userReaction || null;
  
  const reactionsAll = [
    { type: "Like", emoji: "👍" },
    { type: "Insightful", emoji: "💡" },
    { type: "Thanks", emoji: "🙏" },
    { type: "Support", emoji: "🤝" },
    { type: "Funny", emoji: "😂" },
  ];
  

  const fetchTopReactions = async () => {
    try {
      const response = await api.post('/listAllForumReactions', {
        command: "listAllForumReactions",
        forum_id: forum_id,
        reaction_type: "All"
      });
  
      if (response.data?.reactions) {
        const allCounts = response.data.reactions;
  
        const sortedReactions = Object.entries(allCounts)
          .filter(([key]) => key !== 'All')
          .sort(([, a], [, b]) => b - a)
          .slice(0, 3);
  
        const top = sortedReactions.map(([type, count]) => {
          const match = reactionsAll.find(r => r.type === type);
          return {
            type,
            emoji: match?.emoji || '❓',
            count
          };
        });
  
        // Get user reaction if available
        const userReactionResponse = await api.post('/getForumReactionsCount', {
          command: "getForumReactionsCount",
          forum_id: forum_id,
          user_id: userId,
        });
  
        // Update context with all reaction data
        updatePostReactions(forum_id, {
          topThreeReactions: top,
          totalReactionCount: response.data.total_reactions || 0,
          userReaction: userReactionResponse.data?.user_reaction?.reaction_type || null
        });
      }
    } catch (err) {
      console.error("Failed to fetch top reactions", err);
    }
  };
  
  useEffect(() => {
    if (forum_id) {
      fetchTopReactions();
    }
  }, [forum_id]);

  useEffect(() => {
    if (reactor_id) {
      reactionSheetRef.current?.showReactions('All');
    }
  }, [reactor_id]);
  
  const handleReactionChange = React.useCallback(() => {
    fetchTopReactions();
  }, [forum_id, userId, api]);

  return (
    <View style={styles.container}>
      {/* Left side - Reaction button (flex-start) */}
      <View style={styles.leftContainer}>
        <ReactionComponent
          forum_id={forum_id}
          userId={userId}
          api={api}
          isDark={isDark}
          fetchTopReactions={fetchTopReactions}
          onReactionChange={handleReactionChange}
          initialUserReaction={userReaction}
          activeReactionPanelId={activeReactionPanelId}
          setActiveReactionPanelId={setActiveReactionPanelId}
        />
      </View>

      {/* Right side - All reactions (flex-end) */}
      <View style={styles.rightContainer}>
        {topThreeReactions.length > 0 ? (
          <TouchableOpacity 
            onPress={() => reactionSheetRef.current?.showReactions('All')}
            style={styles.allReactionsWrapper}
            activeOpacity={1}
          >
            {totalReactionCount > 0 && (
              <Text style={[styles.totalCount, { color: isDark ? '#aaa' : '#666' }]}>
                {totalReactionCount}
              </Text>
            )}
            <View style={styles.reactionsStack}>
              {topThreeReactions.map((reaction, index) => (
                <View 
                  key={`${reaction.type}-${index}`} 
                  style={[
                    styles.reactionItem,
                    { 
                      zIndex: topThreeReactions.length - index,
                      marginLeft: index === 0 ? 0 : -8
                    }
                  ]}
                >
                  <Text style={styles.reactionEmoji}>{reaction.emoji}</Text>
                </View>
              ))}
            </View>
          </TouchableOpacity>
        ) : (
          <Text style={[styles.noReactions, { color: isDark ? '#aaa' : '#666' }]}>
            {/* No reactions yet */}
          </Text>
        )}
      </View>

      {/* All reactions sheet */}
      <ForumAllReactions
        ref={reactionSheetRef}
        forum_id={forum_id}
        isDark={isDark}
        onReactionChange={handleReactionChange}
        reactor_id={reactor_id}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 2,
    height: 40,
    width: '100%',
  },
  leftContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  rightContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
  },
  allReactionsWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingVertical: 4,
    minWidth: 60,
marginRight:10
  },
  reactionsStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reactionItem: {
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reactionEmoji: {
    fontSize: 16,
  },
  totalCount: {
    fontSize: 14,
    marginRight: 8,
    fontWeight: '500',
    minWidth: 20,
    textAlign: 'right',
  },
  noReactions: {
    fontSize: 14,
  },
});

export default ReactionsWrapper;