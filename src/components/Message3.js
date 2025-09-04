
import React, { useMemo } from 'react';
import { Modal, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons'; // Using Ionicons here, you can use others as needed
import { useTheme } from '../screens/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const Message3 = ({ visible, onClose, onCancel, onOk, title, message, iconType }) => {

  const {theme } = useTheme(); // get current theme and toggle function
      const insets = useSafeAreaInsets();

  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);
  // Function to return the appropriate icon based on iconType
  const getIcon = () => {
    switch (iconType) {
      case 'success':
        return <Icon name="checkmark-circle" size={60} color="green" />;
      case 'warning':
        return <Icon name="alert-circle" size={50} color="#3498db" />;
      case 'info':
        return <Icon name="information-circle" size={60} color="#3498db" />;
      case 'congratulations':
        return <Icon name="trophy" size={60} color="#FFD700" />; // Golden color for a trophy
        case 'logout':
          return <Icon name="log-out" size={60} color="#FFD700" />; // Golden color for a trophy
      default:
        return <Icon name="help-circle" size={60} color="gray" />;
    }
  };

  return (
    <Modal
      transparent={true}
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[styles.overlay,{      paddingBottom: insets.bottom}]}>
        <View style={styles.alertBox}>
          {/* Icon based on iconType */}
          {/* <View style={styles.iconContainer}>
            {getIcon()}
          </View> */}

          {/* Title */}
          <Text style={styles.title}>{title}</Text>

          {/* Message */}
          <Text style={styles.message}>{message}</Text>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            {/* OK Button */}
            <TouchableOpacity onPress={onOk} style={styles.confirmButton} >
              <Text style={styles.buttonText1}>Leave</Text>
            </TouchableOpacity>
            {/* Cancel Button */}
            <TouchableOpacity onPress={onCancel}    style={styles.deleteButton}>
              <Text style={styles.buttonText}>Stay</Text>
            </TouchableOpacity>

          </View>
        </View>
      </View>
    </Modal>
  );
};

const getStyles = (isDark) =>StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',

  },

  confirmButton:{
    // backgroundColor: '#3498db',
    // paddingVertical: 10,
    paddingHorizontal: 29,
    borderRadius: 10,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
   
  },
  deleteButton:{
    // backgroundColor: '#FF0000',
    // paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 10,
    marginLeft: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  alertBox: {
    width: 320,
    paddingVertical: 30,
    paddingHorizontal: 25,
    color: isDark ? 'white' : 'black',
    backgroundColor: isDark ? '#2c2c2e' : 'white', 
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 7,
  },
  iconContainer: {
    marginBottom: 20,
    
  
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '500',
    color: isDark?"white":"black",
    marginBottom: 12,
    textAlign: 'center', // Centered message
  },
  message: {
    fontSize: 16,
    color: isDark?"white":"black",
    marginBottom: 20,
    textAlign: 'center', // Centered message
    fontWeight: '400',
    lineHeight: 23,
  },
  buttonContainer: {
    flexDirection: 'row',
  
  },
  button: {
    width: '45%',
    paddingVertical: 10,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#FF6347',
    borderWidth: 1,
    borderColor: '#ccc',
  },
  okButton: {
    backgroundColor: '#3498db',
  },
  buttonText1: {
    color:'#FF0000',
    color: isDark?"white":"#FF0000",
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonText:{
    color: 'green',
    color: isDark?"white":"green",
    fontSize: 16,
    fontWeight: 'bold',
  }
});

export default Message3;