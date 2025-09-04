import React, { useCallback, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import UserJobProfileScreen from '../../screens/Job/UserJobProfileScreen';

import UserJobDetailScreen from '../../screens/Job/UserJobDetailScreen';



//company list
import CompanyListScreen from '../../screens/CompanyList/CompanyList';
import CompanyDetailsScreen from '../../screens/CompanyList/CompanyDetialsScreen';
//user forum nav
import ForumListScreen from '../../screens/Forum/ForumAllPage';

import ForumEditScreen from '../../screens/Forum/ForumEditScreen';
import YourForumListScreen from '../../screens/Forum/YourForumListScreen';

import UserForumDetails from '../../screens/Forum/UserForumDetails';
//user Profile nav
import UserProfilescreen from '../../screens/Profile/UserProfilescreen';
import UserSettingScreen from '../../screens/Profile/UserSettingScreen';
import UserJobAppliedScreen from '../../screens/Job/UserJobAppliedScreen';
import UserAppliedJobDetailsScreen from '../../screens/Job/UserAppliedJobDetailsScreen';

import UserSubscriptionScreen from '../../screens/subscription/UserSubscriptionScreen';


//content
import AboutUs from '../../screens/Bme_content/AboutUs';
import PrivacyPolicy from '../../screens/Bme_content/PrivacyPolicy';


import UserProfileUpdateScreen from '../../screens/Profile/UserProfileUpdateScreen';
import YourSubscriptionListScreen from '../../screens/subscription/YourSubscriptionListScreen';
import UserJobProfileUpdateScreen from '../../screens/Job/UserJobProfileUpdateScreen';


import UserJobProfileCreateScreen from '../../screens/Job/UserJobProfileCreateScreen';
import CancellationPolicy from '../../screens/Bme_content/CancellationPolicy';
import LegalPolicy from '../../screens/Bme_content/LegalPolicy';
import TermsAndConditionsScreen from '../../screens/Bme_content/TermsAndConditions';

import CompanyDetailsPage from '../../screens/Profile/CompanyDetailsPage';


import UserDetailsPage from '../../screens/Profile/UserDetailPage';
import AllNotification from '../../screens/AllNotification';
import ForumPostUserScreen from '../../screens/Forum/ForumPostUserScreen';





import AllEvents from '../../screens/Events/AllEvents';
import AllResourcesList from '../../screens/Resources/AllResourcesList';
import ResourcesDetails from '../../screens/Resources/ShareResourcesDetails';
import ResourcesPost from '../../screens/Resources/ResourcesPost';
import ResourcesEditScreen from '../../screens/Resources/ResourcesEditScreen';

import YourResourcesList from '../../screens/Resources/YourResourcesList';

import ShareUserJobDetails from '../../screens/Job/ShareUserJobDetails';
import ShareCommentScreen from '../../screens/Forum/ShareCommentScreen';


import ProductDetailsScreen from '../../screens/Products/ProductDetailsScreen';
import CompanyProfileScreen from '../../screens/Profile/CompanyProfileScreen';

import AllproductsUserScreen from '../../screens/Products/AllproductsUserScreen';
import ProductRelatedDetails from '../../screens/Products/ProductRelatedDetails';
import ShareCompanyScreen from '../../screens/CompanyList/ShareCompanyScreen';

import ProductDetailsShare from '../../screens/Products/ProductDetailsShare';
import DeleteAccountpage from '../../screens/Bme_content/DeleteAccountpage';
import AllResourcesDetails from '../../screens/Resources/AllResourcesDetails';
import BlockedCompanyPage from '../../screens/Profile/BlockedCompanypage';
import { UserProvider } from '../../UserContext';

import ServicesDetailsScreen from '../../screens/Services/ServicesDetailsScreen';
import AllServicesScreen from '../../screens/Services/AllServicesScreen';
import MyServicesEnquiry from '../../screens/Services/MyServicesEnquiry';
import Shareservicedetails from '../../screens/Services/Shareservicedetails';
import ServicesRelatedScreen from '../../screens/Services/ServicesRelatedScreen';
import ServiceEnquirydetails from '../../screens/Services/ServiceEnquirydetails';
import ServiceenquiryPost from '../../screens/Services/ServiceenquiryPost';
import HomeScreen from '../../screens/HomeScreen';
import CompanyJobListScreen from '../../screens/Job/CompanyJobListScreen';
import ForumAllTrendingPage from '../../screens/Forum/ForumAllTrendingPage';
import ForumAllLatestPage from '../../screens/Forum/ForumAllLatestPage';
import InlineVideo from '../../FullScreenMediaViewer';






const Stack = createNativeStackNavigator();


const screenOptionStyle = (isDark) => ({

  statusBarStyle: isDark ? 'light' : 'dark',
  headerStyle: {
    backgroundColor: '#075cab',
  },
  headerTintColor: isDark ? '#FFFFFF' : '#075cab',
  headerTitleAlign: 'center',
  headerTitleStyle: {
    fontSize: 16,
    color: isDark ? '#FFFFFF' : '#000000',
  },
});


const screenOption = {
  title: null, // Removes the title
  headerBackTitleVisible: false,
  headerShown: false,
};






const UserStackNav = () => {


  return (
    <Stack.Navigator screenOptions={screenOptionStyle}>
      <Stack.Screen name="Home3" component={HomeScreen} options={screenOption} />
      <Stack.Screen name="InlineVideo" component={InlineVideo} options={screenOption} />

      <Stack.Screen name="AboutUs" component={AboutUs} options={screenOption} />
      <Stack.Screen name="ForumPost" component={ForumPostUserScreen} options={screenOption} />
      <Stack.Screen name="AllNotification" component={AllNotification} options={screenOption} />
      <Stack.Screen name="UserSubscription" component={UserSubscriptionScreen} options={screenOption} />
      <Stack.Screen name="ForumAllTrendingPage" component={ForumAllTrendingPage} options={screenOption} />
      <Stack.Screen name="ForumAllLatestPage" component={ForumAllLatestPage} options={screenOption} />
      <Stack.Screen name="UserProfileUpdate" component={UserProfileUpdateScreen} options={screenOption} />
      <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
      <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />
      <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicy} options={screenOption} />
      <Stack.Screen name="UserProfile" component={UserProfilescreen} options={screenOption} />
      <Stack.Screen name="CompanyDetails" component={CompanyDetailsScreen} options={screenOption} />
      <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
      <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
      <Stack.Screen name="UserJobProfileCreate" component={UserJobProfileCreateScreen} options={screenOption} />
      <Stack.Screen name="Shareservicedetails" component={Shareservicedetails} options={screenOption} />
      <Stack.Screen name="ShareCompanyScreen" component={ShareCompanyScreen} options={screenOption} />
      <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />
      <Stack.Screen name="ForumList" component={ForumListScreen} options={screenOption} />
      <Stack.Screen name="ResourcesDetails" component={ResourcesDetails} options={screenOption} />
      <Stack.Screen name="AllResourcesDetails" component={AllResourcesDetails} options={screenOption} />
      <Stack.Screen name="UserDetailsPage" component={UserDetailsPage} options={screenOption} />
      <Stack.Screen name="ProductRelatedDetails" component={ProductRelatedDetails} options={screenOption} />
      <Stack.Screen name="ServiceenquiryPost" component={ServiceenquiryPost} options={screenOption} />
      <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
    </Stack.Navigator>

  )
}

const UserJobNav = () => (
  <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='UserJobList' >
    <Stack.Screen name="UserJobProfile" component={UserJobProfileScreen} options={screenOption} />
    <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />
    <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
    <Stack.Screen name="UserJobProfileUpdate" component={UserJobProfileUpdateScreen} options={screenOption} />
    <Stack.Screen name="UserJobProfileCreate" component={UserJobProfileCreateScreen} options={screenOption} />
    <Stack.Screen name="UserJobList" component={CompanyJobListScreen} options={screenOption} />
    <Stack.Screen name="AllResourcesDetails" component={AllResourcesDetails} options={screenOption} />
    <Stack.Screen name="ShareUserJobDetails" component={ShareUserJobDetails} options={screenOption} />
    <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
    <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
    <Stack.Screen name="UserJobApplied" component={UserJobAppliedScreen} options={screenOption} />
    <Stack.Screen name="UserAppliedJobDetails" component={UserAppliedJobDetailsScreen} options={screenOption} />
  </Stack.Navigator>
);




const UserCompanyListNav = () => {
  return (
    <Stack.Navigator screenOptions={screenOptionStyle}>
      <Stack.Screen name="CompanyList" component={CompanyListScreen} options={screenOption} />
      <Stack.Screen name="AllResourcesDetails" component={AllResourcesDetails} options={screenOption} />
      <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />
      <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
      <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
      <Stack.Screen name="CompanyDetails" component={CompanyDetailsScreen} options={screenOption} />
      <Stack.Screen name="ProductRelatedDetails" component={ProductRelatedDetails} options={screenOption} />
      <Stack.Screen name="CompanyProfile" component={CompanyProfileScreen} options={screenOption} />
      <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
      <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
      <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />
    </Stack.Navigator>
  )
}



const UserEventDrawerNav = () => {
  return (
    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='EventList' >
      <Stack.Screen name="EventList" component={AllEvents} options={screenOption} />
      <Stack.Screen name="UserJobProfileCreate" component={UserJobProfileCreateScreen} options={screenOption} />
      <Stack.Screen name="Home3" component={HomeScreen} options={screenOption} />
    </Stack.Navigator>
  )
}





const UserResourcesDrawerNav = () => {


  return (
    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='AllResourcesList' >
      <Stack.Screen name="AllResourcesList" component={AllResourcesList} options={screenOption} />
      <Stack.Screen name="ResourcesDetails" component={ResourcesDetails} options={screenOption} />
      <Stack.Screen name="ResourcesPost" component={ResourcesPost} options={screenOption} />
      <Stack.Screen name="ResourcesEditScreen" component={ResourcesEditScreen} options={screenOption} />
      <Stack.Screen name="AllResourcesDetails" component={AllResourcesDetails} options={screenOption} />
      <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />
      <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
      <Stack.Screen name="UserDetailsPage" component={UserDetailsPage} options={screenOption} />
      <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
      <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
      <Stack.Screen name="ProductRelatedDetails" component={ProductRelatedDetails} options={screenOption} />
      <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
      <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />
    </Stack.Navigator>
  )
}




const CompanyProductnav = () => {
  return (
    <UserProvider>
      <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='AllproductScreenList'>
        <Stack.Screen name="AllproductScreenList" component={AllproductsUserScreen} options={screenOption} />
        <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
        <Stack.Screen name="CompanyDetails" component={CompanyDetailsScreen} options={screenOption} />
        <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
        <Stack.Screen name="ProductDetailsShare" component={ProductDetailsShare} options={screenOption} />
        <Stack.Screen name="AllResourcesDetails" component={AllResourcesDetails} options={screenOption} />
        <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />
        <Stack.Screen name="CompanyProfile" component={CompanyProfileScreen} options={screenOption} />
        <Stack.Screen name="ProductRelatedDetails" component={ProductRelatedDetails} options={screenOption} />
      </Stack.Navigator>
    </UserProvider>
  )
}










const UserForumNav = () => {
  return (
    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='ForumList' >
      <Stack.Screen name="ForumList" component={ForumListScreen} options={screenOption} />
      <Stack.Screen name="InlineVideo" component={InlineVideo} options={screenOption} />

      <Stack.Screen name="Home3" component={HomeScreen} options={screenOption} />
      <Stack.Screen name="ForumPost" component={ForumPostUserScreen} options={screenOption} />
      <Stack.Screen name="ForumEdit" component={ForumEditScreen} options={screenOption} />
      <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />
      <Stack.Screen name="ShareCommentScreen" component={ShareCommentScreen} options={screenOption} />
      <Stack.Screen name="AllNotification" component={AllNotification} options={screenOption} />
      <Stack.Screen name="UserDetailsPage" component={UserDetailsPage} options={screenOption} />
      <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
      <Stack.Screen name="YourForumList" component={YourForumListScreen} options={screenOption} />
      <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
      <Stack.Screen name="AllResourcesDetails" component={AllResourcesDetails} options={screenOption} />
      <Stack.Screen name="CompanyList" component={CompanyListScreen} options={screenOption} />
    </Stack.Navigator>
  );
};



const UserForumNavDrawer = () => {
  return (
    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='AllServicesScreen' >
      <Stack.Screen name="ServiceenquiryPost" component={ServiceenquiryPost} options={screenOption} />
      <Stack.Screen name="InlineVideo" component={InlineVideo} options={screenOption} />

      <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
      <Stack.Screen name="AllResourcesDetails" component={AllResourcesDetails} options={screenOption} />
      <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />
      <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
      <Stack.Screen name="ProductRelatedDetails" component={ProductRelatedDetails} options={screenOption} />
      <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
      <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />
      <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
      <Stack.Screen name="AllServicesScreen" component={AllServicesScreen} options={screenOption} />
    </Stack.Navigator>
  );
};



const UserProfileNav = () => (
  <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='UserSetting' >
    <Stack.Screen name="Home3" component={HomeScreen} options={screenOption} />
    <Stack.Screen name="UserSetting" component={UserSettingScreen} options={screenOption} />
    <Stack.Screen name="ServiceenquiryPost" component={ServiceenquiryPost} options={screenOption} />
    <Stack.Screen name="UserProfile" component={UserProfilescreen} options={screenOption} />
    <Stack.Screen name="UserProfileUpdate" component={UserProfileUpdateScreen} options={screenOption} />
    <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />
    <Stack.Screen name="AllResourcesDetails" component={AllResourcesDetails} options={screenOption} />
    <Stack.Screen name="ServiceEnquirydetails" component={ServiceEnquirydetails} options={screenOption} />
    <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />
    <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
    <Stack.Screen name="UserJobProfile" component={UserJobProfileScreen} options={screenOption} />
    <Stack.Screen name="UserJobProfileCreate" component={UserJobProfileCreateScreen} options={screenOption} />
    <Stack.Screen name="UserJobProfileUpdate" component={UserJobProfileUpdateScreen} options={screenOption} />
    <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
    <Stack.Screen name="UserDetailsPage" component={UserDetailsPage} options={screenOption} />
    <Stack.Screen name="UserJobApplied" component={UserJobAppliedScreen} options={screenOption} />
    <Stack.Screen name="UserAppliedJobDetails" component={UserAppliedJobDetailsScreen} options={screenOption} />
    <Stack.Screen name="EventList" component={AllEvents} options={screenOption} />
    <Stack.Screen name="ResourcesEditScreen" component={ResourcesEditScreen} options={screenOption} />
    <Stack.Screen name="ResourcesPost" component={ResourcesPost} options={screenOption} />
    <Stack.Screen name="BlockedUserpage" component={BlockedCompanyPage} options={screenOption} />
    <Stack.Screen name="ForumPost" component={ForumPostUserScreen} options={screenOption} />
    <Stack.Screen name="ForumEdit" component={ForumEditScreen} options={screenOption} />
    <Stack.Screen name="YourForumList" component={YourForumListScreen} options={screenOption} />
    <Stack.Screen name="ForumList" component={ForumListScreen} options={screenOption} />
    <Stack.Screen name="YourResourcesList" component={YourResourcesList} options={screenOption} />
    <Stack.Screen name="AllResourcesList" component={AllResourcesList} options={screenOption} />
    <Stack.Screen name="ResourcesDetails" component={ResourcesDetails} options={screenOption} />
    <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
    <Stack.Screen name="AllServicesScreen" component={AllServicesScreen} options={screenOption} />
    <Stack.Screen name="MyServicesEnquiry" component={MyServicesEnquiry} options={screenOption} />
    <Stack.Screen name="UserSubscription" component={UserSubscriptionScreen} options={screenOption} />
    <Stack.Screen name='YourSubscriptionList' component={YourSubscriptionListScreen} options={screenOption} />
    <Stack.Screen name="AboutUs" component={AboutUs} options={screenOption} />
    <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicy} options={screenOption} />
    <Stack.Screen name="CancellationPolicy" component={CancellationPolicy} options={screenOption} />
    <Stack.Screen name="LegalPolicy" component={LegalPolicy} options={screenOption} />
    <Stack.Screen name="DeleteAccountpage" component={DeleteAccountpage} options={screenOption} />
    <Stack.Screen name="TermsAndConditions" component={TermsAndConditionsScreen} options={screenOption} />
  </Stack.Navigator>
);

export {
  UserForumNav,
  UserJobNav,
  UserProfileNav,
  UserStackNav,
  UserCompanyListNav,
  UserForumNavDrawer,
  UserEventDrawerNav,
  UserResourcesDrawerNav,
  CompanyProductnav,

};