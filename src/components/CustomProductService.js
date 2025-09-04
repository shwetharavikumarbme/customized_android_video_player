// components/CustomProductService.js
import React, { useMemo } from 'react';
import { Modal, View, Text, TouchableOpacity, FlatList } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../screens/ThemeContext';


const CustomProductService = ({
  visible,
  onClose,
  data,
  onSelect,
  titleKey = 'title',
  emptyMessage = 'No items available',
  showAddProduct = false,
  showAddService = false,
  onAddService,
  onAddProduct
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const styles = useMemo(() => getStyles(isDark), [isDark]);

  return (
    <Modal transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          {/* Close Button */}
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={24} color={isDark ? 'white' : '#000'} />
          </TouchableOpacity>

          <FlatList
            data={data}
            showsVerticalScrollIndicator={true}
            scrollIndicatorInsets={{ right: 2 }}
            style={{   backgroundColor: isDark ? '#2c2c2e' : 'white',}}
            contentContainerStyle={{ paddingRight: 5 ,   backgroundColor: isDark ? '#2c2c2e' : 'white',}}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                activeOpacity={1}
                style={styles.dropdownItem}
                onPress={() => onSelect(item)}
              >
                <Text style={styles.dropdownItemText}>{item[titleKey] || ''}</Text>
              </TouchableOpacity>
            )}
            ListEmptyComponent={() => (
              <View style={styles.emptyContainer}>
                <Text style={styles.noProductsText}>{emptyMessage}</Text>
              </View>
            )}
          />
    {showAddService && (
            <TouchableOpacity 
              style={styles.addProductButton} 
              onPress={onAddService}
            >
              <Ionicons name="add-circle-outline" size={20} color={isDark ? '#fff' : '#075cab'} style={styles.icon}/>
              <Text style={styles.addProductText}>Add service</Text>
            </TouchableOpacity>
          )}

          {showAddProduct && (
            <TouchableOpacity 
              style={styles.addProductButton} 
              onPress={onAddProduct}
            >
              <Ionicons name="add-circle-outline" size={20} color={isDark ? '#fff' : '#075cab'} style={styles.icon}/>
              <Text style={styles.addProductText}>Add product</Text>
            </TouchableOpacity>
          )}

        </View>
      </View>
    </Modal>
  );
};

const getStyles = (isDark) => ({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: isDark ? '#2c2c2e' : 'white',
    borderRadius: 20,
    padding: 30,
    width: '90%',
    elevation: 10,
    position: 'relative',
  },
addProductButton: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',

  padding: 10,
  alignSelf:'center',
  borderRadius: 5,
},
icon: {
  marginRight: 8, // Adds spacing between icon and text
},
addProductText: {
  color: isDark ? '#fff' : '#075cab',
  fontSize: 16,
  fontWeight: 'bold',
  textAlign: 'center',
},


  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10,
    borderRadius: 20,
    padding: 5,
  },
  dropdownItem: {
    paddingVertical: 10,
    paddingHorizontal: 5,
    alignSelf: 'flex-start',
    backgroundColor: isDark ? '#2c2c2e' : 'white',
    width: '100%',
  },
  dropdownItemText: {
    fontSize: 17,
    color: isDark ? 'white' : 'black',
  },
  noProductsText: {
    textAlign: 'center',
    fontSize: 16,
    color: isDark ? 'white' : 'black',
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
});

export default CustomProductService;
