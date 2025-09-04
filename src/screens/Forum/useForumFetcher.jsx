import { useState, useCallback } from 'react';



import { fetchCommentCount } from '../../components/CommentCount';

import apiClient from '../../apiClient';
import { getColorForInitial, getInitials } from '../../assets/DefaultNames';
import { getSignedUrl } from '../../components/Utils';

const withTimeout = (promise, timeout = 10000) => {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error("Request timed out")), timeout)),
  ]);
};

export const enrichForumPost = async (post, userId) => {
  const forumId = post.forum_id;
  const fileKey = post?.fileKey;
  const authorFileKey = post?.author_fileKey;
  const thumbnailFileKey = post?.thumbnail_fileKey;

  const [commentCount, fileKeySignedUrl, authorSignedUrl, thumbnailSignedUrl] = await Promise.all([
  
    fetchCommentCount(forumId),
    fileKey ? getSignedUrl(forumId, fileKey) : Promise.resolve({}),
    authorFileKey ? getSignedUrl(forumId, authorFileKey) : Promise.resolve({}),
    thumbnailFileKey ? getSignedUrl(forumId, thumbnailFileKey) : Promise.resolve({}),
  ]);

  let authorImageUri;
  if (authorFileKey) {
    authorImageUri = authorSignedUrl[forumId] || '';
  } else {
    const initials = getInitials(post.author);
    const backgroundColor = getColorForInitial(initials);
  
    authorImageUri = {
      initials,
      backgroundColor,
      
    };
  }


  return {
    ...post,
    commentCount: commentCount || 0,
 
    fileKeySignedUrl: fileKeySignedUrl[forumId] || '',
    thumbnailSignedUrl: thumbnailSignedUrl[forumId] || '',
    authorSignedUrl: authorSignedUrl[forumId] || '',
    authorImageUri,
  };
};


export default function useForumFetcher({ command, type, fetchLimit = 10, isConnected = true, preloadUrls, userId }) {
  const [localPosts, setLocalPosts] = useState([]);
  const [paginationState, setPaginationState] = useState({
    lastEvaluatedKey: null,
    hasMorePosts: true,
    isLoading: false,
    isRefreshing: false,
  });

  const fetchPosts = useCallback(async (lastKey = null, isRefreshing = false) => {
    if (!isConnected || paginationState.isLoading) return;

    setPaginationState(prev => ({
      ...prev,
      isLoading: true,
      isRefreshing: isRefreshing || false,
    }));

    try {
      const requestData = {
        command,
        type,
        limit: fetchLimit,
        ...(lastKey && !isRefreshing && { lastEvaluatedKey: lastKey }),
      };

      const response = await withTimeout(apiClient.post(`/${command}`, requestData), 10000);
      const newPosts = response?.data?.response || [];

      if (!newPosts.length) {
        setPaginationState(prev => ({
          ...prev,
          hasMorePosts: false,
          isLoading: false,
          isRefreshing: false,
        }));
        return;
      }

      const enrichedPosts = await Promise.all(
        newPosts.map(async post => {
          const forumId = post.forum_id;
          const fileKey = post?.fileKey;
          const authorFileKey = post?.author_fileKey;
          const thumbnailFileKey = post?.thumbnail_fileKey;
      
          const [commentCount, fileKeySignedUrl, authorSignedUrl, thumbnailSignedUrl] = await Promise.all([
         
            fetchCommentCount(forumId),
            fileKey ? getSignedUrl(forumId, fileKey) : Promise.resolve({}),
            authorFileKey ? getSignedUrl(forumId, authorFileKey) : Promise.resolve({}),
            thumbnailFileKey ? getSignedUrl(forumId, thumbnailFileKey) : Promise.resolve({}),
          ]);
      
         if (authorFileKey) {
    authorImageUri = authorSignedUrl[forumId] || '';
  } else {
    const initials = getInitials(post.author);
    const backgroundColor = getColorForInitial(initials);
   
    authorImageUri = {
      initials,
      backgroundColor,
   
    };
  }
          return {
            ...post,
            commentCount: commentCount || 0,

            fileKeySignedUrl: fileKeySignedUrl[forumId] || '',
            thumbnailSignedUrl: thumbnailSignedUrl[forumId] || '',
            authorSignedUrl: authorSignedUrl[forumId] || '',
            authorImageUri,
          };
        })
      );

      setLocalPosts(prev => {
        // When refreshing, replace all posts
        if (isRefreshing) {
          return enrichedPosts;
        }
        
        // Otherwise merge new posts, removing duplicates
        const combined = [...prev, ...enrichedPosts];
        return combined.filter(
          (post, index, self) => index === self.findIndex(p => p.forum_id === post.forum_id)
        );
      });

      setPaginationState(prev => ({
        ...prev,
        lastEvaluatedKey: response.data.lastEvaluatedKey || null,
        hasMorePosts: !!response.data.lastEvaluatedKey,
        isLoading: false,
        isRefreshing: false,
      }));


    } catch (error) {
      console.error('[useForumFetcher] Failed to fetch posts:', error);
      setPaginationState(prev => ({
        ...prev,
        isLoading: false,
        isRefreshing: false,
      }));
    }
  }, [command, type, fetchLimit, isConnected, paginationState.isLoading, preloadUrls, userId]);

  return {
    localPosts,
    setLocalPosts,
    fetchPosts,
    hasMorePosts: paginationState.hasMorePosts,
    loading: paginationState.isLoading,
    loadingMore: paginationState.isLoading && !paginationState.isRefreshing,
    lastEvaluatedKey: paginationState.lastEvaluatedKey,
  };
}