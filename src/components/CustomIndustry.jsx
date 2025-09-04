import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Modal, ToastAndroid, Keyboard, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../screens/ThemeContext';

const CustomIndustry = React.memo(({ 
  label, 
  data, 
  onSelect, 
  selectedItems = [], 
  maxSelections = 3,
  disabled = false,
  placeholder = '',
  singleSelection = false,
  closeOnSelect = true,
  alwaysShowDone = false
}) => {
  const [visible, setVisible] = useState(false);
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const [lastToastTime, setLastToastTime] = useState(0);

  const toggleDropdown = () => {
    if (!disabled) {
      setVisible(!visible);
      if (!visible && closeOnSelect) {
        Keyboard.dismiss();
      }
    }
  };

  const showToast = (message) => {
    const now = Date.now();
    if (now - lastToastTime > 2000) {
      ToastAndroid.show(message, ToastAndroid.SHORT);
      setLastToastTime(now);
    }
  };

const handleSelect = (item) => {
  let newSelection;
  
  if (singleSelection) {
    // For single selection, always replace with the new item
    newSelection = selectedItems.includes(item) ? [] : [item];
  } else {
    // Multi-selection logic remains the same
    if (selectedItems.includes(item)) {
      newSelection = selectedItems.filter(i => i !== item);
    } else {
      if (maxSelections && selectedItems.length >= maxSelections) {
        showToast(`Maximum ${maxSelections} selections allowed`);
        return;
      }
      newSelection = [...selectedItems, item];
    }
  }
  
  onSelect?.(newSelection);
  if (singleSelection) setVisible(false);
};

  const handleRemoveItem = (item) => {
    const newSelection = selectedItems.filter(i => i !== item);
    onSelect?.(newSelection);
  };

  const handleDone = () => {
    setVisible(false);
  };

  const showDoneButton = alwaysShowDone 
    ? selectedItems.length > 0 
    : (maxSelections && selectedItems.length >= maxSelections);

  return (
    <View style={styles.mainContainer}>
      <TouchableOpacity 
        style={[styles.dropdown, disabled && styles.disabled]} 
        onPress={toggleDropdown}
        activeOpacity={0.7}
      >
        <Text style={selectedItems.length > 0 ? styles.selectedText : styles.placeholderText}>
          {selectedItems.length > 0 ? selectedItems.join(', ') : placeholder || ''}
        </Text>
        <Icon name={visible ? "chevron-up" : "chevron-down"} size={20} color={isDark ? 'white' : 'gray'} />
      </TouchableOpacity>
      
      {/* Selected items container below the input */}
      {selectedItems.length > 0 && (
        <View style={styles.selectedItemsOuterContainer}>
          <ScrollView 
            horizontal
            contentContainerStyle={styles.selectedItemsContainer}
            showsHorizontalScrollIndicator={false}
          >
            {selectedItems.map((item) => (
              <View key={item} style={styles.selectedItemPill}>
                <Text style={styles.selectedItemText} numberOfLines={1}>
                  {item}
                </Text>
                <TouchableOpacity 
                  onPress={(e) => {
                    e.stopPropagation();
                    handleRemoveItem(item);
                  }}
                  style={styles.removeIcon}
                >
                  <Icon name="close" size={16} color={isDark ? 'white' : 'black'} />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>
      )}
      
      <Modal visible={visible} transparent animationType="fade" onRequestClose={toggleDropdown}>
        <TouchableOpacity style={styles.overlay} onPress={toggleDropdown} activeOpacity={1}>
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <FlatList
              data={data}
              keyExtractor={(item) => item}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.item,
                    selectedItems.includes(item) && styles.selectedItem,
                  ]}
                  onPress={() => handleSelect(item)}
                  activeOpacity={0.6}
                >
                  <Text style={styles.itemText}>{item}</Text>
                  {selectedItems.includes(item) && (
                    <Icon name="check" size={20} color={isDark ? '#4dabf7' : '#1971c2'} />
                  )}
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={[styles.itemText, { textAlign: 'center' }]}>
                  No options available
                </Text>
              }
            />
            
            {showDoneButton && (
              <TouchableOpacity
                style={styles.doneButton}
                onPress={handleDone}
              >
                <Text style={styles.doneButtonText}>Done</Text>
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
});

const getStyles = (isDark) =>
  StyleSheet.create({
    mainContainer: {
      marginVertical: 5,
    },
    dropdownContainer: {
      borderRadius: 10,
      backgroundColor: isDark ? '#2c2c2e' : 'white',
    },
    dropdown: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: isDark ? '#2c2c2e' : 'white',
      minHeight: 45,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 10,
      // borderWidth: 1,
      // borderColor: isDark ? '#444' : '#ddd',
    },
    disabled: {
      opacity: 0.6,
    },
    selectedText: {
      fontSize: 16,
      color: isDark ? 'white' : 'black',
      flex: 1,
    },
    selectedItemsOuterContainer: {
      marginTop: 8,
    },
    selectedItemsContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    selectedItemPill: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? '#3a3a3c' : '#f0f0f0',
      borderRadius: 15,
      paddingVertical: 6,
      paddingHorizontal: 12,
    },
    selectedItemText: {
      fontSize: 14,
      color: isDark ? 'white' : 'black',
      maxWidth: 120,
    },
    removeIcon: {
      marginLeft: 6,
      padding: 2,
    },
    placeholderText: {
      fontSize: 16,
      color: isDark ? '#aaa' : '#888',
      flex: 1,
    },
    overlay: {
      flex: 1,
      justifyContent: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
      backgroundColor: isDark ? '#1e1e1e' : 'white',
      margin: 20,
      padding: 15,
      borderRadius: 10,
      maxHeight: '60%',
    },
    item: {
      paddingVertical: 12,
      paddingHorizontal: 15,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#333' : '#eee',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    selectedItem: {
      backgroundColor: isDark ? '#2a2a2a' : '#f0f8ff',
    },
    itemText: {
      fontSize: 16,
      color: isDark ? 'white' : 'black',
      flex: 1,
    },
    doneButton: {
      backgroundColor: isDark ? '#4dabf7' : '#1971c2',
      padding: 12,
      borderRadius: 8,
      alignItems: 'center',
      marginTop: 10,
    },
    doneButtonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
    },
  });

export default CustomIndustry;