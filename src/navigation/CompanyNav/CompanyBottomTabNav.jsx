import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { CompanyJobNav, CompanyStackNav, CompanyForumNav, CompanyProfileNav, CompanyListNav, UserForumNavDrawer, UserEventDrawerNav, UserResourcesDrawerNav, CompanyProductnav, ComapnyHelpCenter } from './CompanyStackNav';
import {  SafeAreaView } from 'react-native-safe-area-context';
import { Dimensions, Image, Text, View } from 'react-native';
import { createDrawerNavigator, DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';

import { UserProvider } from '../../UserContext';
import DeviceInfo from 'react-native-device-info';
import { useTheme } from '../../screens/ThemeContext';

const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

const tabConfig = [
  { name: "Home", component: CompanyStackNav, focusedIcon: 'home', unfocusedIcon: 'home-outline', iconComponent: Icon },
  { name: "Jobs", component: CompanyJobNav, focusedIcon: 'briefcase', unfocusedIcon: 'briefcase-outline', iconComponent: Icon },
  { name: "Feed", component: CompanyForumNav, focusedIcon: 'rss', unfocusedIcon: 'rss-box', iconComponent: Icon },
  { name: "Products", component: CompanyProductnav, focusedIcon: 'shopping', unfocusedIcon: 'shopping-outline', iconComponent: Icon },
  { name: "Settings", component: CompanyProfileNav, focusedIcon: 'cog', unfocusedIcon: 'cog-outline', iconComponent: Icon },
];

const CustomDrawerContent = (props) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const appVersion = DeviceInfo.getVersion();
  
  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={{ flex: 1, paddingTop: 20,      // Adjust top padding
  paddingBottom: 20    // Adjust bottom padding
}}
      showsVerticalScrollIndicator={false}
      style={{ backgroundColor: isDark ? '#121212' : '#FFFFFF' }}
    >
      <View style={{ flex: 1, justifyContent: 'space-between' }}>
        {/* Top Logo */}
        <View style={{ alignItems: 'center', paddingHorizontal: 0 }}>
          <Image
            source={require('../../images/homepage/BME.png')}
            style={{
              width: '100%',
              height: 100,
              resizeMode: 'contain',
              borderRadius: 12,
            }}
          />
        </View>

        {/* Drawer Items */}
        <View style={{ flex: 1 }}>
          <DrawerItemList 
            {...props} 
            activeTintColor={isDark ? '#FFFFFF' : '#075cab'}
            inactiveTintColor={isDark ? '#CCCCCC' : '#000000'}
          />
        </View>

        {/* App Version at Bottom */}
        <View style={{ paddingVertical: 20, alignItems: 'center' }}>
          <Text style={{ fontSize: 12, color: isDark ? '#CCCCCC' : 'gray' }}>
            App Version: {appVersion}
          </Text>
        </View>
      </View>
    </DrawerContentScrollView>
  );
};

const screenOptionstyle = ({ route }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const routeConfig = tabConfig.find(config => config.name === route.name);

  const { height } = Dimensions.get('window');
  if (!routeConfig) return {};
  const tabBarHeight = height > 700 ? 55 : 55;
  const { focusedIcon, unfocusedIcon, iconComponent: IconComponent } = routeConfig;

  return {
    tabBarIcon: ({ focused, color, size }) => (
      <IconComponent 
        name={focused ? focusedIcon : unfocusedIcon} 
        size={size}    
        color={focused ? '#075CAB' : isDark ? '#ccc' : 'black'} 
      />
    ),
    headerShown: false,
    tabBarActiveTintColor: '#075cab',
    tabBarInactiveTintColor: isDark ? '#ccc' : 'black',
    tabBarLabelStyle: {
      fontSize: 10,
      paddingBottom: 10,
      overflow: 'hidden',
      fontWeight: '600',
    },
    tabBarStyle: {
      height: tabBarHeight,
      paddingTop: 10,       // Adjust top padding
      paddingBottom: 10,    // Adjust bottom padding
      backgroundColor: isDark ? '#000' : '#fff',
      borderTopWidth: 0,
      display: 'none'
    },
  };
};

const CompanyBottomTab = () => (

    <SafeAreaView style={{ flex: 1 }}>
  <UserProvider>
    <Tab.Navigator screenOptions={screenOptionstyle}>
      {tabConfig.map(routeConfig => (
        <Tab.Screen
          key={routeConfig.name}
          name={routeConfig.name}
          component={routeConfig.component}
        />
      ))}
    </Tab.Navigator>
  </UserProvider>

  </SafeAreaView>

);

const CompanyDrawerNav = () => {
  const { theme } = useTheme(); 
  const isDark = theme === 'dark';

  const screenWidth = Dimensions.get('window').width;
  return (

      <UserProvider>

          <Drawer.Navigator
            drawerContent={(props) => <CustomDrawerContent {...props} />}
            screenOptions={{
              headerShown: false,
              
              drawerActiveTintColor: isDark ? '#FFFFFF' : '#075cab',
              drawerInactiveTintColor: isDark ? '#CCCCCC' : '#000000',
              drawerLabelStyle: {
                fontSize: 14,
                fontWeight: '400',
              
              },
              drawerStyle: {
                width: screenWidth * 0.55, // 55% of screen width
                backgroundColor: isDark ? '#121212' : '#FFFFFF',
              },
            }}
          >
            <Drawer.Screen 
              name="Home "
              component={CompanyBottomTab} 
              options={{
                drawerIcon: ({ color, size }) => <Icon name="home" size={size} color={color} />,
                swipeEnabled: false, 
              }} 
            />
            {/* <Drawer.Screen 
              name="Trending" 
              component={UserForumNav1} 
              options={{
                drawerIcon: ({ color, size }) => <Icon name="flash" size={size} color={color} />,
                swipeEnabled: false, 
              }} 
            /> */}
            <Drawer.Screen 
              name="Companies" 
              component={CompanyListNav} 
              options={{
                drawerIcon: ({ color, size }) => <Icon name="office-building" size={size} color={color} />,
                
                swipeEnabled: false, 
              }} 
            />
            <Drawer.Screen 
              name="Events" 
              component={UserEventDrawerNav} 
              options={{
                drawerIcon: ({ color, size }) => <Icon name="calendar" size={size} color={color} />,
                swipeEnabled: false, 
              }} 
            />
            <Drawer.Screen 
              name="Resources" 
              component={UserResourcesDrawerNav} 
              options={{
                drawerIcon: ({ color, size }) => <Icon name="book-information-variant" size={size} color={color} />,
                swipeEnabled: false, 
              }} 
            />
            <Drawer.Screen 
              name="Services" 
              component={UserForumNavDrawer} 
              options={{
                drawerIcon: ({ color, size }) => <Icon name="tools" size={size} color={color} />,
                swipeEnabled: false, 
              }} 
            />
            <Drawer.Screen 
              name="Help" 
              component={ComapnyHelpCenter} 
              options={{
                drawerIcon: ({ color, size }) => <Icon name="help-circle" size={size} color={color} />,
                    swipeEnabled: false, 
              }} 
            />
          </Drawer.Navigator>
   
      </UserProvider>
 
  );
};

export default CompanyDrawerNav;





