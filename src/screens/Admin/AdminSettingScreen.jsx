
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, Modal, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { useNavigation, useNavigationState } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from '../../assets/Constants';

import RNRestart from 'react-native-restart';

const NavigationItem = ({ icon, label, onPress, showSubItems, children }) => (
  <View>
    <TouchableOpacity onPress={onPress} style={styles.navItem}>
      <Icon name={icon} size={24} color="black" />
      <Text style={styles.navLabel}>{label}</Text>
      {showSubItems && <Icon name="chevron-down" size={24} color={COLORS.primary} style={styles.chevron} />}
    </TouchableOpacity>
    {showSubItems && <View style={styles.subItemsContainer}>{children}</View>}
  </View>
);
    //   if (response.status === 200) {
    //     ToastAndroid.show('Notification sent to all users', ToastAndroid.LONG);
    //   }
const ProductsList = React.lazy(() => import('./Products/AdminAllProducts'));
const AdminAlljobslist = React.lazy(() => import('./Jobs/AdminAlljobslist'));
const AdminHomeScreen = React.lazy(() => import('./AdminHomeScreen'));
const PageView = React.lazy(() => import('./Forum/AdminAllLatestScreen'));

const AdminSettingScreen = () => {
  const navigation = useNavigation();

    const currentRouteName = useNavigationState((state) => {
          const route = state.routes[state.index];

          return route.name;
        });
  const [expandedItem, setExpandedItem] = useState(null);

  const [loading, setLoading] = useState(false);

  async function getData() {
    if (AdminUserData){
      const AdminUserData = await AsyncStorage.getItem("AdminUserData");
    }
    const AdminUserData = await AsyncStorage.getItem('AdminUserData')
 
  }
  const [showLogoutModal, setShowLogoutModal] = useState(false);

      const tabNameMap = {
        AdminSetting: 'Settings',
      };
      const tabConfig = [
        { name: "Home", component: AdminHomeScreen, focusedIcon: 'home', unfocusedIcon: 'home-outline', iconComponent: Icon },
        { name: "Jobs", component: AdminAlljobslist, focusedIcon: 'briefcase', unfocusedIcon: 'briefcase-outline', iconComponent: Icon },
        { name: "Feed", component: PageView, focusedIcon: 'rss', unfocusedIcon: 'rss-box', iconComponent: Icon },
        { name: "Products", component: ProductsList, focusedIcon: 'shopping', unfocusedIcon: 'shopping-outline', iconComponent: Icon },
        { name: "Settings", component: AdminSettingScreen, focusedIcon: 'cog', unfocusedIcon: 'cog-outline', iconComponent: Icon },
      ];
  
  React.useEffect(() => {
    getData();
  }, []);


  const confirmLogout = () => {
    setShowLogoutModal(true);
  };
      const flatListRef = useRef(null);
      const scrollOffsetY = useRef(0);

  const handleLogout = async () => {
    try {
      setLoading(true)
      await AsyncStorage.setItem('AdminUserData','');   
      const AdminUserData = await AsyncStorage.getItem('AdminUserData');


      RNRestart.Restart();
    } catch (error) {
      setLoading(false)
      // console.error('Error during logout:', error);
    }
  };

  const handleToggle = (item) => {
    setExpandedItem(expandedItem === item ? null : item);
  };

 //BME TEAM
  const  navigateToCreateTeam = () => navigation.navigate('AdminCreateBmeTeam');
  const navigateToBmeTeamList = () => navigation.navigate('AdminBmeTeamList');


//Events
const navigateToEventPost =() =>navigation.navigate('AdminEventPost');

const navigateToEvent =()=>navigation.navigate('AllEvents');
// AllEvents

  const navigateToCompanyListJobCandiates = () => navigation.navigate('CompanyListJobCandiates');

const navigateToYourForumList =()=>navigation.navigate('AdminYourForumlistScreen');

//ADMIN PRFOIILE
const navigateToProfile = () => navigation.navigate('AdminProfile');

const navigateToUser = () => navigation.navigate('AdminAllUsersScreen');
const navigateToNotication = () => navigation.navigate('AdminNotfications');
//transction list
const navigateToTransctaionList = () => navigation.navigate('AllTranscationList');
const navigateToMyProduct =()=>navigation.navigate("AdminMyproduct")
const navigateToMyServices =()=>navigation.navigate("AdminMyservices")
const navigateToMyResources =()=>navigation.navigate("AdminMyResourcesList")
//Banners
const navigateToAdsBanner = () => navigation.navigate('AdminAdsBanner');
const navigateToHomeBanner = () => navigation.navigate('AdminHomeBanner');
const navigateToAdsBanner2 = () => navigation.navigate('AdminAdsBannerDown');
const navigateToAdminCreateCompany = () => navigation.navigate('AdminCreateCompany');
const navigateToAdminCreateVersion = () => navigation.navigate('AdminUpdateVersions');

const navigateToAdminCreateUser = () => navigation.navigate('AdminCreateUser');

const DrawerList = [
  { icon: 'account-circle', label: 'Profile', onPress: navigateToProfile },
  {
    icon: 'group', label: 'Teams', onPress: () => handleToggle('Teams'), subItems: [
      { label: 'Create Team', onPress: navigateToCreateTeam },
      { label: 'Team List ', onPress: navigateToBmeTeamList },
    ]
  },
  {
    icon: 'post-outline', label: 'My posts', onPress: () => handleToggle('My posts'), subItems: [
      { label: 'Forum', onPress: navigateToYourForumList },
      { label: 'Resources', onPress: navigateToMyResources }

    ]
  },
      { icon: 'account-tie', label: 'Job Seekers', onPress: navigateToCompanyListJobCandiates },
  {
    icon: 'calendar-month', label: 'Events', onPress: () => handleToggle('Events'), subItems: [
      { label: 'Events', onPress: navigateToEvent },
      { label: 'Events Post', onPress: navigateToEventPost },
    ]
  },
  {
    icon: 'image', label: 'Banner', onPress: () => handleToggle('Banner'), subItems: [
      { label: 'HomeBanner ', onPress: navigateToHomeBanner },
      { label: 'AdsBanner01', onPress: navigateToAdsBanner },
      { label: 'AdsBannner02 ', onPress: navigateToAdsBanner2 },
    ]
  },
  {
    icon: 'shield-account', label: 'Administrator', onPress: () => handleToggle('Administrator'), subItems: [
      { label: 'Create User ', onPress: navigateToAdminCreateUser },
      { label: 'Create Company', onPress: navigateToAdminCreateCompany },
      { label: 'Version', onPress: navigateToAdminCreateVersion },
    ]
  },
  { icon: 'bank', label: 'Transaction List', onPress: navigateToTransctaionList },
  { icon: 'account-multiple', label: 'Users', onPress: navigateToUser },
  { icon: 'bell-ring', label: 'Notifications', onPress: navigateToNotication },
];


  
  return (

    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-left" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={styles.headerRightPlaceholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollView} showsVerticalScrollIndicator={false}>
        {DrawerList.map((item, index) => (
          <NavigationItem
            key={index}
            icon={item.icon}
            label={item.label}
            onPress={item.onPress}
            showSubItems={expandedItem === item.label}
          >
            {item.subItems && item.subItems.map((subItem, subIndex) => (
              <TouchableOpacity
                key={subIndex}
                onPress={subItem.onPress}
                style={styles.subItemContainer}
                activeOpacity={0.6}
              >
                <View style={styles.subItemBullet} />
                <Text style={styles.subItem}>{subItem.label}</Text>
              </TouchableOpacity>
            ))}
          </NavigationItem>
        ))}

        <TouchableOpacity 
          style={styles.signOutButton} 
          onPress={confirmLogout}
          activeOpacity={0.7}
        >
          <Icon name="logout" size={20} color="#fff" />
          <Text style={styles.signOutButtonText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    <View style={styles.bottomNavContainer}>
      {tabConfig.map((tab, index) => {
        const isFocused = tabNameMap[currentRouteName] === tab.name;
        return (
          <TouchableOpacity
            key={index}
            onPress={() => {
              const targetTab = tab.name;
              if (isFocused) {
                if (scrollOffsetY.current > 0) {
                  flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
                  setTimeout(() => {
                    //  handleRefresh();
                  }, 300);
                } else {
                  // handleRefresh();
                }
              } else {
                navigation.navigate(targetTab);
              }
            }}
            style={styles.navItem1}
          >
            <tab.iconComponent
              name={isFocused ? tab.focusedIcon : tab.unfocusedIcon}
              size={22}
              color={isFocused ? '#075cab' : 'black'}
            />
            <Text style={[styles.navText, { color: isFocused ? '#075cab' : 'black' }]}>
              {tab.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>

      <Modal
        visible={showLogoutModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Confirm Logout</Text>
            <Text style={styles.modalText}>Are you sure you want to sign out?</Text>
            
            <View style={styles.modalButtonContainer}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowLogoutModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleLogout}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.confirmButtonText}>Sign Out</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
  </SafeAreaView>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  headerRightPlaceholder: {
    width: 24,
  },
  scrollView: {
    paddingBottom: 100,
  },
  navItemContainer: {
    marginHorizontal: 15,
    marginVertical: 5,
    borderRadius: 10,
    overflow: 'hidden',
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
  },
  activeNavItem: {
    backgroundColor: '#f0f7ff',
  },
  navLabel: {
    marginLeft: 15,
    fontSize: 16,
    color: '#555',
    fontWeight: '500',
    flex: 1,
  },
  activeNavLabel: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  chevron: {
    marginLeft: 'auto',
  },
  subItemsContainer: {
    backgroundColor: '#f8f8f8',
    paddingVertical: 5,
  },
  subItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingLeft: 30,
    paddingRight: 20,
  },
  subItemBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
    marginRight: 10,
  },
  subItem: {
    fontSize: 15,
    color: '#555',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e74c3c',
    paddingVertical: 15,
    margin: 20,
    borderRadius: 10,
    marginTop: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  signOutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  modalText: {
    fontSize: 16,
    color: '#555',
    marginBottom: 20,
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  modalButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginLeft: 10,
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#555',
    fontWeight: '500',
  },
  confirmButton: {
    backgroundColor: '#e74c3c',
  },
  confirmButtonText: {
    color: '#fff',
    fontWeight: '600',
  },

  bottomNavContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 10,
    paddingBottom:2,
    // backgroundColor: '#ffffff',
    backgroundColor: 'white',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },


  navItem1: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  navText: {
    fontSize: 12,
    color: "black",
    marginTop: 2,
  },
});


export default AdminSettingScreen;
