import { createSlice } from '@reduxjs/toolkit';

const jobSlice = createSlice({
  name: 'jobs',
  initialState: {
    jobs: [],
  },
  reducers: {
    setPosts: (state, action) => {
      state.jobs = action.payload;
    },
    addPost: (state, action) => {
      const newPost = action.payload;
      state.jobs.unshift(newPost);
    },
    updatePost: (state, action) => {
      const updatedPost = action.payload;
      const index = state.jobs.findIndex(post => post.post_id === updatedPost.post_id);
      if (index !== -1) {
        state.jobs[index] = updatedPost;
      }
    },
    deletePost: (state, action) => {
      const forumIdToDelete = action.payload;
      state.jobs = state.jobs.filter(post => post.post_id !== forumIdToDelete);
    }
    
    
  },
});

export const { setPosts, addPost, updatePost, deletePost } = jobSlice.actions;


export default jobSlice.reducer;
