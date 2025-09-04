import { createSlice } from '@reduxjs/toolkit';

const serviceSlice = createSlice({
  name: 'service',
  initialState: {
    services: [],
    isLoading: false,
    error: null,
  },
  reducers: {
    setServices: (state, action) => {
      state.services = action.payload;
    },
    addService: (state, action) => {
      state.services.unshift(action.payload);
    },
    updateService: (state, action) => {
      const updatedService = action.payload;
      const index = state.services.findIndex(service => service.service_id === updatedService.service_id);
      if (index !== -1) {
        state.services[index] = updatedService;
      }
    },
    deleteService: (state, action) => {
      const selectedServiceId = action.payload;
      state.services = state.services.filter(service => service.service_id !== selectedServiceId);
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

// ✅ Export correct actions
export const {
  setServices,
  addService,
  updateService,
  deleteService,
  setLoading,
  setError,
} = serviceSlice.actions;

export default serviceSlice.reducer;
