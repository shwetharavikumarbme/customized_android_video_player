import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Modal, Keyboard } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../screens/ThemeContext';

const CustomDropdown = ({
  label,
  data,
  onSelect,
  selectedItem,
  setSelectedItem,
  closeOnSelect = true,
  disabled = false,
  containerStyle,
  dropdownStyle
}) => {
  const [visible, setVisible] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const baseStyles = useMemo(() => getBaseStyles(isDark), [isDark]);

  const toggleDropdown = () => {
    if (!disabled) {
      setVisible(!visible);
      if (!visible && closeOnSelect) {
        Keyboard.dismiss();
      }
    }
  };

  const handleSelect = (item) => {
    setSelectedItem(item);
    onSelect(item);
    setVisible(false);
  };

  return (
    <View style={[baseStyles.dropdownContainer, containerStyle]}>
      <TouchableOpacity style={[baseStyles.dropdown, dropdownStyle]} onPress={toggleDropdown}>
        <Text style={baseStyles.selectedText}>{selectedItem || ` ${label || ''}`}</Text>
        <Icon name="chevron-down" size={20} color={isDark ? 'white' : 'gray'} />
      </TouchableOpacity>
      <Modal
        visible={visible}
        transparent={true}
        animationType="slide"
        onRequestClose={toggleDropdown}
      >
        <TouchableOpacity style={baseStyles.overlay} onPress={toggleDropdown}>
          <View style={baseStyles.modalContent}>
            <FlatList
              data={data}
              showsVerticalScrollIndicator={false}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    baseStyles.item,
                    hoveredItem === item && baseStyles.itemHovered,
                  ]}
                  onPress={() => handleSelect(item)}

                >
                  <Text style={baseStyles.itemText}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const getBaseStyles = (isDark) =>
  StyleSheet.create({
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
      borderRadius: 15,
    },
    selectedText: {
      fontSize: 16,
      color: isDark ? 'white' : 'black',
    },
    overlay: {
      flex: 1,
      justifyContent: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
      backgroundColor: isDark ? '#1e1e1e' : 'white',
      margin: 20,
      padding: 20,
      borderRadius: 10,
      maxHeight: '50%',
    },
    item: {
      paddingVertical: 10,
      paddingHorizontal: 15,
      borderBottomWidth: 1,
      borderBottomColor: '#ddd',
    },
    itemHovered: {
      backgroundColor: '#075cab',
    },
    itemText: {
      fontSize: 16,
      color: isDark ? 'white' : 'black',
    },
  });

export default CustomDropdown;