//Comapny job
import CompanyJobListScreen from '../../screens/Job/CompanyJobListScreen';
import CompanyJobPostScreen from '../../screens/Job/CompanyJobPostScreen';

import CompanyJobEditScreen from '../../screens/Job/CompanyJobEditScreen';
import CompanyListJobCandiates from '../../screens/Job/CompanyListJobCandiates';










//Company forum nav
import ForumListScreen from '../../screens/Forum/ForumAllPage';
import YourForumListScreen from '../../screens/Forum/YourForumListScreen';

import ForumEditScreen from '../../screens/Forum/ForumEditScreen';

import UserForumDetails from '../../screens/Forum/UserForumDetails';





//Company Profile nav

import UserForumUpdate from '../../screens/Forum/ForumEditScreen';


import CompanySubscriptionScreen from '../../screens/subscription/CompanySubscriptionScreen';
import YourSubscriptionListScreen from '../../screens/subscription/YourSubscriptionListScreen'

//company ListCompanyP

import CompanyListScreen from '../../screens/CompanyList/CompanyList';
import CompanyDetailsScreen from '../../screens/CompanyList/CompanyDetialsScreen';

//content
import AboutUs from '../../screens/Bme_content/AboutUs';
import PrivacyPolicy from '../../screens/Bme_content/PrivacyPolicy';

//delete account
import { LoginStack, UsersRegister } from '../UsersRegister';

//redux



import ComapanyPostedJob from '../../screens/Job/ComapanyPostedJob';


import { createNativeStackNavigator } from '@react-navigation/native-stack';

import CompanySettingScreen from '../../screens/Profile/CompanySettingScreen';
import CompanyProfileUpdateScreen from '../../screens/Profile/CompanyProfileUpdateScreen';
import CompanyProfileScreen from '../../screens/Profile/CompanyProfileScreen';

import CompanyAppliedJobScreen from '../../screens/Job/CompanyJobApplications';
import CompanyGetAppliedJobsScreen from '../../screens/Job/CompanyGetAppliedJobsScreen';
import CompanyGetJobCandidatesScreen from '../../screens/Job/CompanyGetJobCandiatesScreen';





import UserJobDetailScreen from '../../screens/Job/UserJobDetailScreen';

import CancellationPolicy from '../../screens/Bme_content/CancellationPolicy';
import LegalPolicy from '../../screens/Bme_content/LegalPolicy';
import TermsAndConditionsScreen from '../../screens/Bme_content/TermsAndConditions';


import CompanyHomeScreen from '../../screens/HomeScreen';


import UserDetailsPage from '../../screens/Profile/UserDetailPage';
import CompanyDetailsPage from '../../screens/Profile/CompanyDetailsPage';

import AllNotification from '../../screens/AllNotification';

import BlockedUserPage from '../../screens/Profile/BlockedCompanypage';
import { useCallback, useState } from 'react';

import AllEvents from '../../screens/Events/AllEvents';
import ResourcesDetails from '../../screens/Resources/ShareResourcesDetails';
import AllResourcesList from '../../screens/Resources/AllResourcesList';
import ResourcesPost from '../../screens/Resources/ResourcesPost';
import ResourcesEditScreen from '../../screens/Resources/ResourcesEditScreen';
import YourResourcesList from '../../screens/Resources/YourResourcesList';


import ShareUserJobDetails from '../../screens/Job/ShareUserJobDetails';
import ShareCommentScreen from '../../screens/Forum/ShareCommentScreen';


import CreateProductScreen from '../../screens/Products/CreateproductScreen';

import ProductDetailsScreen from '../../screens/Products/ProductDetailsScreen';
import MyProductScreen from '../../screens/Products/MyProductScreen';
import ProductUpadteScreen from '../../screens/Products/ProductUpadteScreen';
import ProductRelatedDetails from '../../screens/Products/ProductRelatedDetails';
import RegisterCreateproduct from '../../screens/Products/RegisterCreateproduct';

import ShareCompanyScreen from '../../screens/CompanyList/ShareCompanyScreen';



import ProductDetailsShare from '../../screens/Products/ProductDetailsShare';
import DeleteAccountPage from '../../screens/Bme_content/DeleteAccountpage';
import ForumPostScreen from '../../screens/Forum/ForumPostUserScreen';
import AllproductsUserScreen from '../../screens/Products/AllproductsUserScreen';
import AllResourcesDetails from '../../screens/Resources/AllResourcesDetails';
import { UserProvider } from '../../UserContext';
import CreateServiceScreen from '../../screens/Services/CreateServiceScreen';
import AllServicesScreen from '../../screens/Services/AllServicesScreen';
import MyServicesscreen from '../../screens/Services/MyServicesscreen';
import ServicesUpdateScreen from '../../screens/Services/ServicesUpdateScreen';
import ServicesDetailsScreen from '../../screens/Services/ServicesDetailsScreen';
import Shareservicedetails from '../../screens/Services/Shareservicedetails';
import MyServiceEnquiryCompany from '../../screens/Services/MyServiceEnquiryCompany';
import ServicesRelatedScreen from '../../screens/Services/ServicesRelatedScreen';
import MyServicesEnquiry from '../../screens/Services/MyServicesEnquiry';

import HelpCenter from '../../screens/Bme_content/HelpCenter';
import ServiceEnquirydetails from '../../screens/Services/ServiceEnquirydetails';
import ServiceenquiryPost from '../../screens/Services/ServiceenquiryPost';
import ForumReactionsScreen from '../../screens/Forum/ForumAllReactions';
import ForumAllLatestPage from '../../screens/Forum/ForumAllLatestPage';
import ForumAllTrendingPage from '../../screens/Forum/ForumAllTrendingPage';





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

const CompanyStackNav = () => {
  return (

    <UserProvider>
      <Stack.Navigator screenOptions={screenOptionStyle}>
        <Stack.Screen name="Home3" component={CompanyHomeScreen} options={screenOption} />
        <Stack.Screen name="AboutUs" component={AboutUs} options={screenOption} />
        <Stack.Screen name="ServiceenquiryPost" component={ServiceenquiryPost} options={screenOption} />
                <Stack.Screen name="ForumAllTrendingPage" component={ForumAllTrendingPage} options={screenOption} />
                                <Stack.Screen name="ForumAllLatestPage" component={ForumAllLatestPage} options={screenOption} />
        <Stack.Screen name="CompanyProfile" component={CompanyProfileScreen} options={screenOption} />
        <Stack.Screen name="ResourcesDetails" component={ResourcesDetails} options={screenOption} />
        <Stack.Screen name="AllResourcesDetails" component={AllResourcesDetails} options={screenOption} />
        <Stack.Screen name="ServiceEnquirydetails" component={ServiceEnquirydetails} options={screenOption} />
        <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />
        <Stack.Screen name="MyServiceEnquiryCompany" component={MyServiceEnquiryCompany} options={screenOption} />
        <Stack.Screen name="Shareservicedetails" component={Shareservicedetails} options={screenOption} />
        <Stack.Screen name="CreateServiceScreen" component={CreateServiceScreen} options={screenOption} />
        <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
        <Stack.Screen name="AllNotification" component={AllNotification} options={screenOption} />
        <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
        <Stack.Screen name="CompanyProfileUpdate" component={CompanyProfileUpdateScreen} options={screenOption} />
        <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicy} options={screenOption} />
        <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
        <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />
        <Stack.Screen name="ForumReactionsScreen" component={ForumReactionsScreen} options={screenOption} />
        <Stack.Screen name="ShareCompanyScreen" component={ShareCompanyScreen} options={screenOption} />
        <Stack.Screen name="CompanyGetAppliedJobs" component={CompanyGetAppliedJobsScreen} options={screenOption} />
        <Stack.Screen name="CompanySubscription" component={CompanySubscriptionScreen} options={screenOption} />
        <Stack.Screen name="CompanyDetails" component={CompanyDetailsScreen} options={screenOption} />
        <Stack.Screen name="CreateProductScreen" component={CreateProductScreen} options={screenOption} />
        <Stack.Screen name="UserDetailsPage" component={UserDetailsPage} options={screenOption} />
        <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
        <Stack.Screen name="ProductRelatedDetails" component={ProductRelatedDetails} options={screenOption} />
        <Stack.Screen name="CompanyJobEdit" component={CompanyJobEditScreen} options={screenOption} />
      </Stack.Navigator>
    </UserProvider>

  )
}

const CompanyListNav = () => {
  return (
    <UserProvider>
      <Stack.Navigator screenOptions={screenOptionStyle}>
        <Stack.Screen name="CompanyList" component={CompanyListScreen} options={screenOption} />
        <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
        <Stack.Screen name="AllResourcesDetails" component={AllResourcesDetails} options={screenOption} />
        <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />
        <Stack.Screen name="CompanyDetails" component={CompanyDetailsScreen} options={screenOption} />
        <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
        <Stack.Screen name="ProductRelatedDetails" component={ProductRelatedDetails} options={screenOption} />
                <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
        <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />

        <Stack.Screen name="CompanyProfile" component={CompanyProfileScreen} options={screenOption} />
        <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
        <Stack.Screen name="CompanyProfileUpdate" component={CompanyProfileUpdateScreen} options={screenOption} />
      </Stack.Navigator>
    </UserProvider>
  )
}


const CompanyProductnav = () => {
  return (
    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='AllproductScreenList'>
      <Stack.Screen name="AllproductScreenList" component={AllproductsUserScreen} options={screenOption} />
      <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
      <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
      <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
      <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
      <Stack.Screen name="AllResourcesDetails" component={AllResourcesDetails} options={screenOption} />
      <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />
      <Stack.Screen name="ProductDetailsShare" component={ProductDetailsShare} options={screenOption} />
      <Stack.Screen name="ProductRelatedDetails" component={ProductRelatedDetails} options={screenOption} />
    </Stack.Navigator>
  )
}










const UserForumNavDrawer = () => {
  return (

    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='AllServicesScreen'>
      <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
      <Stack.Screen name="AllResourcesDetails" component={AllResourcesDetails} options={screenOption} />
      <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />
      <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
      <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
      <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />
      <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
      <Stack.Screen name="ProductRelatedDetails" component={ProductRelatedDetails} options={screenOption} />
      <Stack.Screen name="CreateServiceScreen" component={CreateServiceScreen} options={screenOption} />
      <Stack.Screen name="ServicesUpdateScreen" component={ServicesUpdateScreen} options={screenOption} />
      <Stack.Screen name="AllServicesScreen" component={AllServicesScreen} options={screenOption} />
      <Stack.Screen name="ServiceenquiryPost" component={ServiceenquiryPost} options={screenOption} />
    </Stack.Navigator>


  );
};


const ComapnyHelpCenter = () => {
  return (

    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='HelpCenter'>
      <Stack.Screen name="HelpCenter" component={HelpCenter} options={screenOption} />
    </Stack.Navigator>
  )
}


const CompanyJobNav = () => {
  const Stack = createNativeStackNavigator();

  return (
    <UserProvider>
      <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='UserJobList'>
        <Stack.Screen name="UserJobList" component={CompanyJobListScreen} options={screenOption} />
        <Stack.Screen name="CompanyJobPost" component={CompanyJobPostScreen} options={screenOption} />
        <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
        <Stack.Screen name="ShareUserJobDetails" component={ShareUserJobDetails} options={screenOption} />
        <Stack.Screen name="AllResourcesDetails" component={AllResourcesDetails} options={screenOption} />
        <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />
        <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
        <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
        <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
        <Stack.Screen name="CompanyJobEdit" component={CompanyJobEditScreen} options={screenOption} />
        <Stack.Screen name="PostedJob" component={ComapanyPostedJob} options={screenOption} />
      </Stack.Navigator>
    </UserProvider>
  )
}






const UserEventDrawerNav = () => {


  return (
    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='EventList' >
      <Stack.Screen name="EventList" component={AllEvents} options={screenOption} />
      <Stack.Screen name="Home3" component={CompanyHomeScreen} options={screenOption} />
    </Stack.Navigator>
  )
}


const CompanyForumNav = () => (


  <UserProvider>
    <Stack.Navigator screenOptions={screenOptionStyle}>
      <Stack.Screen name="ForumList" component={ForumListScreen} options={screenOption} />
      <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
      <Stack.Screen name="Home3" component={CompanyHomeScreen} options={screenOption} />
      <Stack.Screen name="AllNotification" component={AllNotification} options={screenOption} />
      <Stack.Screen name="ForumEdit" component={ForumEditScreen} options={screenOption} />
      <Stack.Screen name="ShareCommentScreen" component={ShareCommentScreen} options={screenOption} />

      <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
      <Stack.Screen name="ForumPost" component={ForumPostScreen} options={screenOption} />

      <Stack.Screen
        name="AllResourcesDetails"
        component={AllResourcesDetails}
        options={screenOption}


      />
      <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />



      <Stack.Screen name="UserDetailsPage" component={UserDetailsPage} options={screenOption} />
      <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
      <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
      <Stack.Screen name="YourForumList" component={YourForumListScreen} options={screenOption} />

      <Stack.Screen name="CompanyList" component={CompanyListScreen} options={screenOption} />
    </Stack.Navigator>
  </UserProvider>

);






const CompanyProfileNav = () => (




  <Stack.Navigator screenOptions={screenOptionStyle}>
    <Stack.Screen name="CompanySetting" component={CompanySettingScreen} options={screenOption} />
    <Stack.Screen name="CompanyProfile" component={CompanyProfileScreen} options={screenOption} />
    <Stack.Screen name="CompanyProfileUpdate" component={CompanyProfileUpdateScreen} options={screenOption} />
    <Stack.Screen name="Home3" component={CompanyHomeScreen} options={screenOption} />

    <Stack.Screen
      name="ResourcesPost"
      component={ResourcesPost}
      options={screenOption}


    />
    <Stack.Screen
      name="ResourcesEditScreen"
      component={ResourcesEditScreen}
      options={screenOption}


    />

    <Stack.Screen
      name="AllResourcesList"
      component={AllResourcesList}
      options={screenOption}

    // ServiceEnquirydetails
    />
    <Stack.Screen
      name="ResourcesDetails"
      component={ResourcesDetails}
      options={screenOption}


    />


    <Stack.Screen
      name="ServiceEnquirydetails"
      component={ServiceEnquirydetails}
      options={screenOption}


    />


    <Stack.Screen name="UserForumUpdate" component={UserForumUpdate} options={screenOption} />
    <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
    <Stack.Screen name="CompanyJobPost" component={CompanyJobPostScreen} options={screenOption} />
    <Stack.Screen name="UserJobList" component={CompanyJobListScreen} options={screenOption} />
    <Stack.Screen name="PostedJob" component={ComapanyPostedJob} options={screenOption} />

    <Stack.Screen name="CreateProductScreen" component={CreateProductScreen} options={screenOption} />

    <Stack.Screen name="CompanyGetAppliedJobs" component={CompanyGetAppliedJobsScreen} options={screenOption} />
    <Stack.Screen name="CompanyGetJobCandidates" component={CompanyGetJobCandidatesScreen} options={screenOption} />

    <Stack.Screen
      name="AllResourcesDetails"
      component={AllResourcesDetails}
      options={screenOption}


    />
    <Stack.Screen
      name="EventList"
      component={AllEvents}
      options={screenOption}


    />

    <Stack.Screen name="AllproductScreenList" component={AllproductsUserScreen} options={screenOption} />
    <Stack.Screen name="ProductUpdateScreen" component={ProductUpadteScreen} options={screenOption} />
    <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
    <Stack.Screen name="ProductRelatedDetails" component={ProductRelatedDetails} options={screenOption} />
    <Stack.Screen name="CompanyDetails" component={CompanyDetailsScreen} options={screenOption} />
    <Stack.Screen name="DeleteAccountpage" component={DeleteAccountPage} options={screenOption} />
    <Stack.Screen name="MyServicesEnquiry" component={MyServicesEnquiry} options={screenOption} />
    <Stack.Screen name="MyProductScreen" component={MyProductScreen} options={screenOption} />

    <Stack.Screen name="RegisterCreateproduct" component={RegisterCreateproduct} options={screenOption} />

    <Stack.Screen name="CompanyAppliedJob" component={CompanyAppliedJobScreen} options={screenOption} />
    <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
    <Stack.Screen name="UserDetailsPage" component={UserDetailsPage} options={screenOption} />
    <Stack.Screen name="CompanyJobEdit" component={CompanyJobEditScreen} options={screenOption} />
    <Stack.Screen name="CompanyListJobCandiates" component={CompanyListJobCandiates} options={screenOption} />

    <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />
    <Stack.Screen name="ForumPost" component={ForumPostScreen} options={screenOption} />
    <Stack.Screen name="YourForumList" component={YourForumListScreen} options={screenOption} />
    <Stack.Screen name="ForumEdit" component={ForumEditScreen} options={screenOption} />

    <Stack.Screen
      name="YourResourcesList"
      component={YourResourcesList}
      options={screenOption}


    />




    <Stack.Screen name="CompanySubscription" component={CompanySubscriptionScreen} options={screenOption} />

    <Stack.Screen name='YourSubscriptionList' component={YourSubscriptionListScreen} options={screenOption} />
    <Stack.Screen name="ServiceenquiryPost" component={ServiceenquiryPost} options={screenOption} />
    <Stack.Screen name="AboutUs" component={AboutUs} options={screenOption} />
    <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicy} options={screenOption} />
    <Stack.Screen name="BlockedUserpage" component={BlockedUserPage} options={screenOption} />
    <Stack.Screen name="CreateServiceScreen" component={CreateServiceScreen} options={screenOption} />
    <Stack.Screen name="ServicesUpdateScreen" component={ServicesUpdateScreen} options={screenOption} />
    <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
    <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />
    <Stack.Screen name="MyServiceEnquiryCompany" component={MyServiceEnquiryCompany} options={screenOption} />
    <Stack.Screen name="AllServicesScreen" component={AllServicesScreen} options={screenOption} />
    <Stack.Screen name="MyServicesscreen" component={MyServicesscreen} options={screenOption} />
    <Stack.Screen name="Register" component={UsersRegister} options={screenOption} />
    <Stack.Screen name="LoginStack" component={LoginStack} options={screenOption} />
    <Stack.Screen name="CancellationPolicy" component={CancellationPolicy} options={screenOption} />
    <Stack.Screen name="LegalPolicy" component={LegalPolicy} options={screenOption} />
    <Stack.Screen name="TermsAndConditions" component={TermsAndConditionsScreen} options={screenOption} />
  </Stack.Navigator>



);






const UserResourcesDrawerNav = () => {


  return (

    <UserProvider>
      <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='AllResourcesList' >

        <Stack.Screen
          name="AllResourcesList"
          component={AllResourcesList}
          options={screenOption}


        />
        <Stack.Screen
          name="ResourcesDetails"
          component={ResourcesDetails}
          options={screenOption}


        />
        <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />


        <Stack.Screen
          name="ResourcesPost"
          component={ResourcesPost}
          options={screenOption}


        />
        <Stack.Screen
          name="ResourcesEditScreen"
          component={ResourcesEditScreen}
          options={screenOption}


        />

        <Stack.Screen name="UserDetailsPage" component={UserDetailsPage} options={screenOption} />



        <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
        <Stack.Screen name="AllResourcesDetails" component={AllResourcesDetails} options={screenOption} />
        <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />

        <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />

        <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />
        <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
        <Stack.Screen name="ProductRelatedDetails" component={ProductRelatedDetails} options={screenOption} />
      </Stack.Navigator>
    </UserProvider>
  )
}




export {
  CompanyStackNav,
  CompanyJobNav,
  CompanyForumNav,
  CompanyProfileNav,
  CompanyListNav,



  UserEventDrawerNav,
  UserResourcesDrawerNav,

  CompanyProductnav,


  ComapnyHelpCenter,
  UserForumNavDrawer
}