


import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';



import {  AdminStackNav,
  AdminJobNav,
  AdminForumNav,
  AdminProfileNav,
  AdminComapnyListNav,
  AdminProductnav,
  AdminProductDrawernav,
  AdminResourcesDrawerNav,
  AdminResourcesDrawerNavList,

  AdminForumMyNav,
  AdminJobNavDrawer,
  AdminServiceListNav,
  AdminServiceListNav1,
  CompanyBlockeduserDrawer} from './AdminStackNav';

import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Dimensions, SafeAreaView } from 'react-native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { useNavigationState } from '@react-navigation/native';

import { UserCompanyListNav, UserEventDrawerNav, UserForumNav1, UserResourcesDrawerNav } from '../UserNav/UserStackNav';


import { UserProvider } from '../../UserContext';
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();
const tabConfig = [
  { name: "Home", component: AdminStackNav, focusedIcon: 'home', unfocusedIcon: 'home-outline', iconComponent: Icon },
  { name: "Jobs", component: AdminJobNav, focusedIcon: 'bag-suitcase', unfocusedIcon: 'bag-suitcase-outline', iconComponent: Icon },
  { name: "Feed", component: AdminForumNav, focusedIcon: 'forum', unfocusedIcon: 'forum-outline', iconComponent: Icon },
  { name: "Products", component: AdminProductnav, focusedIcon: 'shopping', unfocusedIcon: 'shopping-outline', iconComponent: Icon },
  { name: "Settings", component: AdminProfileNav, focusedIcon: 'account-circle', unfocusedIcon: 'account-circle-outline', iconComponent: Icon },
];

const screenOptionstyle = ({ route }) => {
  const routeConfig = tabConfig.find(config => config.name === route.name);
  const insets = useSafeAreaInsets();
  const { height, width } = Dimensions.get('window');
  if (!routeConfig) return {};
  const tabBarHeight = height > 700 ? 55 : 55; // Example thresholds for taller/shorter devices
  const { focusedIcon, unfocusedIcon, iconComponent: IconComponent } = routeConfig;

  return {
    tabBarIcon: ({ focused, color, size }) => (
      <IconComponent name={focused ? focusedIcon : unfocusedIcon} size={size} color={focused ? '#075CAB' : 'black'} />
    ),
    headerShown: false,
    tabBarActiveTintColor: '#075cab',
    tabBarInactiveTintColor: 'black',
    tabBarLabelStyle: {
      fontSize: 10,
      paddingBottom: 10,
      overflow :'hidden',
      fontWeight: '600',
    },
    tabBarStyle: {
      height: tabBarHeight,
      paddingTop: 0,
      backgroundColor: 'white', // Ensuring the background is white
      borderTopWidth: 0, 
         display:'none'
    },
    
  };
};

const CompanyBottomTab = () => (
  <SafeAreaProvider>
  <Tab.Navigator screenOptions={screenOptionstyle}>
  {tabConfig.map(routeConfig => (
          <Tab.Screen
            key={routeConfig.name}
            name={routeConfig.name}
            component={routeConfig.component}
     
          />
        ))}
  </Tab.Navigator>
  </SafeAreaProvider>
);


const CompanyDrawerNav = () => {
  const currentRoute = useNavigationState(state => state?.routes[state?.index]?.name);
  const insets = useSafeAreaInsets();
  return (

      <SafeAreaView style={{ flex: 1,  paddingTop: insets.top,
    paddingBottom: insets.bottom,}}>
      <UserProvider>

      <Drawer.Navigator
      
        screenOptions={({ route }) => ({
          headerShown: false,
          gestureEnabled: route.name !== "Home", // Disable drawer swipe inside bottom tabs
          drawerActiveTintColor: '#075cab', // Active drawer item color
          drawerInactiveTintColor: 'black', // Inactive drawer item color
          drawerLabelStyle: {
            fontSize: 14, // Optional: Adjust label font size if needed
            fontWeight: '400', // Make sure the font weight isn't bold by default
          },
          drawerContentStyle: { marginTop: 30 }
        })}
      >
        <Drawer.Screen 
          name="Home "
          component={CompanyBottomTab} 
          options={{
            drawerIcon: ({ color, size }) => <Icon name="home" size={size} color={color} style={{ fontWeight: 'normal' }} />,
          }} 
        />


        <Drawer.Screen 
          name="Companies" 
          component={AdminComapnyListNav} 
          options={{
            drawerIcon: ({ color, size }) => <Icon name="office-building" size={size} color={color} style={{ fontWeight: 'normal' }} />,
          }} 
        />


<Drawer.Screen 
          name="Services" 
          component={AdminServiceListNav} 
          options={{
            drawerIcon: ({ color, size }) => <Icon name="tools" size={size} color={color} style={{ fontWeight: 'normal' }} />,
          }} 
        />

     

     {/* AdminResourcesDrawerNavList */}
         
           <Drawer.Screen 
          name="Resources" 
          component={AdminResourcesDrawerNavList} 
          options={{
            drawerIcon: ({ color, size }) => <Icon name="information" size={size} color={color} style={{ fontWeight: 'normal' }} />,
          }} 
        />

<Drawer.Screen 
          name="All Forums" 
          component={AdminForumMyNav} 
          options={{
            drawerIcon: ({ color, size }) => <Icon name="calendar" size={size} color={color} style={{ fontWeight: 'normal' }} />,
          }} 
        />
<Drawer.Screen 
          name="All Resources" 
          component={AdminResourcesDrawerNav} 
          options={{
            drawerIcon: ({ color, size }) => <Icon name="book-information-variant" size={size} color={color} style={{ fontWeight: 'normal' }} />,
          }} 
        />


           
        
        <Drawer.Screen 
          name="All Jobs" 
          component={AdminJobNavDrawer} 
          options={{
            drawerIcon: ({ color, size }) => <Icon name="briefcase" size={size} color={color} style={{ fontWeight: 'normal' }} />,
          }} 
        />
         




<Drawer.Screen 
          name="All Services" 
          component={AdminServiceListNav1} 
          options={{
            drawerIcon: ({ color, size }) => <Icon name="tools" size={size} color={color} style={{ fontWeight: 'normal' }} />,
          }} 
        />




             <Drawer.Screen 
          name="All Products" 
          component={AdminProductDrawernav} 
          options={{
            drawerIcon: ({ color, size }) => <Icon name="shopping" size={size} color={color} style={{ fontWeight: 'normal' }} />,
          }} 
        />
    
        <Drawer.Screen 
          name="Blocked Users " 
          component={CompanyBlockeduserDrawer} 
          options={{
            drawerIcon: ({ color, size }) => <Icon name="account-off" size={size} color={color} style={{ fontWeight: 'normal' }} />,
          }} 
        />
           

        
      </Drawer.Navigator>

    </UserProvider>
    </SafeAreaView>
  );
};




export default CompanyDrawerNav;




