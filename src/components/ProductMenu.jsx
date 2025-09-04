import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Modal, Pressable, TextInput, Keyboard, TouchableWithoutFeedback } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../screens/ThemeContext';

// CustomDropdown Component
const CustomDropdown = ({ items, onSelect, itemTextStyle, onAddNewItem }) => {
  const [newItem, setNewItem] = useState('');
  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const handleAddItem = () => {
    if (newItem.trim()) {
      onAddNewItem(newItem.trim());
      setNewItem('');
    }
  };

  return (
    <FlatList
    data={items}
    keyExtractor={(item) => item.value.toString()} 
    showsVerticalScrollIndicator={false}
    renderItem={({ item }) => (
      <Pressable onPress={() => onSelect(item)} style={styles.item}>
        <Text style={itemTextStyle}>{item.label}</Text>
      </Pressable>
    )}
    ListFooterComponent={ // Move input to the bottom
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={newItem}
          onChangeText={setNewItem}
          placeholder="Type new option..."
          placeholderTextColor={isDark?"white":"gray"}
          onSubmitEditing={handleAddItem}
        />
        <TouchableOpacity onPress={handleAddItem} style={styles.addButton}>
          <Text style={{ 
color:isDark?"white":"#075cab" }}>Add</Text>
        </TouchableOpacity>
      </View>
    }
  />
  
);
};

// CustomDropDownMenu Component
const ProductMenu = ({ items, onSelect, buttonStyle, buttonTextStyle, itemTextStyle, placeholder,  closeOnSelect = true,  disabled = false,  }) => {



  const {theme } = useTheme(); // get current theme and toggle function
      
  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const [isVisible, setIsVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [dropdownItems, setDropdownItems] = useState(items);

  



    const toggleMenu = () => {
    if (!disabled) {
      setIsVisible(!isVisible);
      if (!isVisible && closeOnSelect) {
        Keyboard.dismiss();
      }
    }
  };
  const handleSelect = (item) => {
    setSelectedItem(item);
    setTimeout(() => setIsVisible(false), 300); // Delay closing to prevent flicker
    if (onSelect) onSelect(item);
  };

  const handleAddNewItem = (newItemLabel) => {
    const newItem = { label: newItemLabel, value: String(dropdownItems.length) };
    setDropdownItems((prevItems) => [...prevItems, newItem]);
    setTimeout(() => handleSelect(newItem), 300); // Delay selection to allow list update
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={toggleMenu} style={[styles.dropdownButton, buttonStyle]}>
        <Text style={[styles.buttonText, buttonTextStyle]}>
          {selectedItem ? selectedItem.label : placeholder}
        </Text>
        <Icon name={isVisible ? 'chevron-up' : 'chevron-down'} size={20} color={isDark?"#ddd":"gray"} />
      </TouchableOpacity>

      <Modal transparent visible={isVisible} onRequestClose={() => setIsVisible(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setIsVisible(false)}>
          <View style={styles.dropdown}>
            <CustomDropdown
              items={dropdownItems}
              onSelect={handleSelect}
              itemTextStyle={itemTextStyle}
              onAddNewItem={handleAddNewItem}
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

const getStyles = (isDark) => StyleSheet.create({
  container: {  borderRadius: 20 },
  dropdownButton: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 15,      backgroundColor: isDark ? '#000' : 'whitesmoke', },
  buttonText: { fontSize: 18 ,   color: isDark ? '#fff' : '#000',},
  modalOverlay: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0, 0, 0, 0.5)' },
  dropdown: {     backgroundColor: isDark ? '#222' : 'whitesmoke', margin: 10, padding: 20, borderRadius: 10, maxHeight: '50%' },
  item: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#ddd' },
  inputContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  input: { flex: 1, borderBottomWidth: 1, borderBottomColor: 'gray', padding: 5,     color: isDark ? '#fff' : '#000',},
  addButton: { marginLeft: 10 },
});

export default ProductMenu;


















// import React, { useMemo, useState } from 'react';
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
//   FlatList,
//   Modal,
//   Pressable,
//   TextInput,
//   Keyboard
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
// import { useTheme } from '../screens/ThemeContext';

// const CustomDropdown = ({ items, onSelect, itemTextStyle }) => {
//   const { theme } = useTheme();
//   const isDark = theme === 'dark';
//   const styles = useMemo(() => getStyles(isDark), [isDark]);

//   return (
//     <FlatList
//       data={items}
//       keyExtractor={(item) => item.value.toString()}
//       showsVerticalScrollIndicator
//       renderItem={({ item }) => (
//         <Pressable onPress={() => onSelect(item)} style={styles.item}>
//           <Text style={itemTextStyle}>{item.label}</Text>
//         </Pressable>
//       )}
//     />
//   );
// };

// const ProductMenu = ({
//   items,
//   onSelect,
//   buttonStyle,
//   buttonTextStyle,
//   itemTextStyle,
//   placeholder,
//   closeOnSelect = true,
//   disabled = false
// }) => {
//   const { theme } = useTheme();
//   const isDark = theme === 'dark';
//   const styles = useMemo(() => getStyles(isDark), [isDark]);
//   const [isVisible, setIsVisible] = useState(false);
//   const [selectedItem, setSelectedItem] = useState(null);
//   const [dropdownItems, setDropdownItems] = useState(items);
//   const [newItem, setNewItem] = useState('');

//   const toggleMenu = () => {
//     if (!disabled) {
//       setIsVisible(!isVisible);
//       if (!isVisible && closeOnSelect) Keyboard.dismiss();
//     }
//   };

//   const handleSelect = (item) => {
//     setSelectedItem(item);
//     if (onSelect) onSelect(item);
//     if (closeOnSelect) setTimeout(() => setIsVisible(false), 200);
//   };

//   const handleAddNewItem = () => {
//     if (newItem.trim()) {
//       const newItemObj = { label: newItem.trim(), value: String(dropdownItems.length) };
//       setDropdownItems((prev) => [...prev, newItemObj]);
//       setSelectedItem(newItemObj);
//       setNewItem('');
//     }
//   };

//   return (
//     <View style={styles.container}>
//       {/* Dropdown Button */}
//       <TouchableOpacity onPress={toggleMenu} style={[styles.dropdownButton, buttonStyle]}>
//         <Text style={[styles.buttonText, buttonTextStyle]}>
//           {selectedItem ? selectedItem.label : placeholder}
//         </Text>
//         <Icon
//           name={isVisible ? 'chevron-up' : 'chevron-down'}
//           size={20}
//           color={isDark ? '#ddd' : 'gray'}
//         />
//       </TouchableOpacity>

//       {/* Always visible Add Item input */}
//       <View style={styles.inputContainer}>
//         <TextInput
//           style={styles.input}
//           value={newItem}
//           onChangeText={setNewItem}
//           placeholder="Type new option..."
//           placeholderTextColor={isDark ? 'white' : 'gray'}
//           onSubmitEditing={handleAddNewItem}
//         />
//         <TouchableOpacity onPress={handleAddNewItem} style={styles.addButton}>
//           <Text style={{ color: isDark ? 'white' : '#075cab' }}>Add</Text>
//         </TouchableOpacity>
//       </View>

//       {/* Scrollable Modal List */}
//       <Modal transparent visible={isVisible} onRequestClose={() => setIsVisible(false)}>
//         <Pressable style={styles.modalOverlay} onPress={() => setIsVisible(false)}>
//           <View style={styles.dropdown}>
//             <CustomDropdown items={dropdownItems} onSelect={handleSelect} itemTextStyle={itemTextStyle} />
//           </View>
//         </Pressable>
//       </Modal>
//     </View>
//   );
// };

// const getStyles = (isDark) =>
//   StyleSheet.create({
//     container: { borderRadius: 20 },
//     dropdownButton: {
//       flexDirection: 'row',
//       justifyContent: 'space-between',
//       alignItems: 'center',
//       paddingVertical: 10,
//       paddingHorizontal: 12,
//       borderRadius: 15,
//       backgroundColor: isDark ? '#000' : 'whitesmoke'
//     },
//     buttonText: { fontSize: 18, color: isDark ? '#fff' : '#000' },
//     modalOverlay: {
//       flex: 1,
//       justifyContent: 'center',
//       backgroundColor: 'rgba(0, 0, 0, 0.5)'
//     },
//     dropdown: {
//       backgroundColor: isDark ? '#222' : 'whitesmoke',
//       margin: 10,
//       padding: 20,
//       borderRadius: 10,
//       maxHeight: '50%'
//     },
//     item: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#ddd' },
//     inputContainer: {
//       flexDirection: 'row',
//       alignItems: 'center',
//       marginTop: 10
//     },
//     input: {
//       flex: 1,
//       borderBottomWidth: 1,
//       borderBottomColor: 'gray',
//       padding: 5,
//       color: isDark ? '#fff' : '#000'
//     },
//     addButton: { marginLeft: 10}
//   });

// export default ProductMenu;
