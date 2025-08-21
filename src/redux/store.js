import {configureStore} from '@reduxjs/toolkit';
import mainReducer from './main/mainSlice';
const store = configureStore({
  reducer: {
    auth: mainReducer,
  },
});
export default store;
