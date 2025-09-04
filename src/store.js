

import { configureStore } from '@reduxjs/toolkit';
import forumReducer from './forumSlice'
import jobReducer from './jobSlice'

import productReducer from './ProductSlice'
import serviceReducer from './ServiceSlice'
export const store = configureStore({
  reducer: {
    forum: forumReducer,
    jobs: jobReducer,

    product:productReducer,
    service:serviceReducer
  },
});