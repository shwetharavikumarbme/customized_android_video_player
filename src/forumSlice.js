import { createSlice } from '@reduxjs/toolkit';

const forumSlice = createSlice({
  name: 'forum',
  initialState: {
    posts: [],
  },
  reducers: {
    setPosts: (state, action) => {
      state.posts = action.payload;
    },
    addPost: (state, action) => {
      const newPost = action.payload;
      state.posts.unshift(newPost);
    },
    updatePost: (state, action) => {
      const updatedPost = action.payload;
      const index = state.posts.findIndex(post => post.forum_id === updatedPost.forum_id);
      if (index !== -1) {
        state.posts[index] = updatedPost;
        // Re-sort posts after update based on posted_on
        state.posts.sort((a, b) => b.posted_on - a.posted_on);
      }
    },
    
    deletePost: (state, action) => {
      const forumIdToDelete = action.payload;
      state.posts = state.posts.filter(post => post.forum_id !== forumIdToDelete);
    },
    incrementCommentCount: (state, action) => {
      const forumId = action.payload;
      const postIndex = state.posts.findIndex(post => post.forum_id === forumId);
      if (postIndex !== -1) {
        // Create a new posts array with the updated post
        state.posts = state.posts.map((post, index) => 
          index === postIndex 
            ? { ...post, comments_count: (post.comments_count || 0) + 1 }
            : post
        );
        
      }
    },
    decrementCommentCount: (state, action) => {
      const forumId = action.payload;
      const post = state.posts.find(post => post.forum_id === forumId);
      if (post && post.comments_count > 0) {
        post.comments_count -= 1;
      }
    },
  },
});

export const {
  setPosts,
  addPost,
  updatePost,
  deletePost,
  incrementCommentCount,
  decrementCommentCount,
} = forumSlice.actions;

export default forumSlice.reducer;
