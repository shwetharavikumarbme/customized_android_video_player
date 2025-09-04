import React, { createContext, useContext, useRef, useState } from 'react';
import BottomSheet from './BottomSheet'; // Your BottomSheet component
import { ThemeProvider } from '../screens/ThemeContext';

const BottomSheetContext = createContext();

export const BottomSheetProvider = ({ children }) => {
  const bottomSheetRef = useRef(null);
  const [sheetContent, setSheetContent] = useState(null);
  const [sheetHeight, setSheetHeight] = useState(null);

  const openSheet = (content, height = 300) => {
    setSheetContent(content);
    setSheetHeight(height);
    bottomSheetRef.current?.open(height);
  };

  const closeSheet = () => {
    bottomSheetRef.current?.close();
  };

  return (

    <BottomSheetContext.Provider value={{ openSheet, closeSheet }}>
      {children}
      <BottomSheet ref={bottomSheetRef} initialHeight={sheetHeight}>
        {sheetContent}
      </BottomSheet>
    </BottomSheetContext.Provider>
   
  );
};

// Custom hook for easier usage
export const useBottomSheet = () => useContext(BottomSheetContext);
