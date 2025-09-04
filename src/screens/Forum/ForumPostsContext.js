import React, { createContext, useContext, useState } from 'react';

const ForumPostsContext = createContext();

export const ForumPostsProvider = ({ children }) => {
  const [tabPosts, setTabPosts] = useState({
    all: [],
    latest: [],
    trending: []
  });
  const [postReactions, setPostReactions] = useState({});
  // Function to update a specific post across all tabs
  const updatePostInAllTabs = (updatedData) => {
    const { forum_id, ...updatedFields } = updatedData;
    
    // Update reactions data
    if (updatedFields.reactionsData) {
      setPostReactions(prev => ({
        ...prev,
        [forum_id]: updatedFields.reactionsData
      }));
    }
    
    // Update posts in all tabs
    setTabPosts(prev => {
      const newState = {};
      Object.keys(prev).forEach(tabKey => {
        newState[tabKey] = prev[tabKey].map(post => 
          post.forum_id === forum_id ? { ...post, ...updatedFields } : post
        );
      });
      return newState;
    });
  };

  const updatePostReactions = (forum_id, reactionsData) => {
    // Update reactions store
    setPostReactions(prev => ({
      ...prev,
      [forum_id]: reactionsData
    }));

    // Update posts in all tabs to keep reactions in sync
    setTabPosts(prev => {
      const newState = {};
      Object.keys(prev).forEach(tabKey => {
        newState[tabKey] = prev[tabKey].map(post => 
          post.forum_id === forum_id 
            ? { 
                ...post, 
                reactionsData: reactionsData,
                totalReactionCount: reactionsData.totalReactionCount,
                userReaction: reactionsData.userReaction
              } 
            : post
        );
      });
      return newState;
    });
  };

  // Function to initialize or update a specific tab's posts
  const setTabPostsForTab = (tabKey, posts) => {
    setTabPosts(prev => ({
      ...prev,
      [tabKey]: posts.map(post => ({
        ...post,
        reactionsData: postReactions[post.forum_id] || {},
        totalReactionCount: postReactions[post.forum_id]?.totalReactionCount || 0,
        userReaction: postReactions[post.forum_id]?.userReaction || null
      }))
    }));
  };
  return (
    <ForumPostsContext.Provider 
    value={{ 
      tabPosts, 
      updatePostInAllTabs,
      setTabPostsForTab,
      postReactions,
      updatePostReactions
    }}
  >
      {children}
    </ForumPostsContext.Provider>
  );
};

export const useForumPosts = () => {
  const context = useContext(ForumPostsContext);
  if (!context) {
    throw new Error('useForumPosts must be used within a ForumPostsProvider');
  }
  return context;
};