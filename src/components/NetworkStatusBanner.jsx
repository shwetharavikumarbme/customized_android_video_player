import React, { useContext } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { NetworkContext } from './NetworkContext';


const NetworkStatusBanner = () => {
  const { isConnected } = useContext(NetworkContext);

  if (isConnected) return null;

  return (
    <View style={styles.container}>
      <Icon name="wifi-off" size={16} color="white" style={styles.icon} />
      <Text style={styles.text}>
        Offline mode. Connect to the internet to refresh content.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: 'red',
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 6,
  },
  text: {
    color: 'white',
    fontSize: 12,
  },
});

export default NetworkStatusBanner;