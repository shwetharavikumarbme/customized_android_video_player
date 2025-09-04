

//home screen


//Comapny job


//Admin Company List nav
import AdminCompanyListScreen from '../../screens/Admin/Company/AdminCompanyListScreen';
import AdminCompanyListDetialsScreen from '../../screens/Admin/Company/AdminCompanyListDetialsScreen';










import ForumListScreen from '../../screens/Forum/ForumAllPage';
import YourForumListScreen from '../../screens/Forum/YourForumListScreen';


//Company Profile nav
import AdminBmeTeamListScreen from '../../screens/Admin/Bme/AdminBmeTeamListScreen';
import AdminCreateBmeTeamScreen from '../../screens/Admin/Bme/AdminCreateBmeTeamScreen';
import AdminSettingScreen from '../../screens/Admin/AdminSettingScreen';
import AdminProfileScreen from '../../screens/Admin/AdminProfileScreen';
import AdminUpdateProfileScreen from '../../screens/Admin/AdminUpdateProfileScreen';
import AllTranscationListScreen from '../../screens/Admin/AllTranscationListScreen';

import AdminHomeBannerScreen from '../../screens/Admin/Banners/AdminHomeBannerScreen';
import AdminAdsBannerScreen from '../../screens/Admin/Banners/AdminAdsBannerScreen';
//redux



import { createNativeStackNavigator } from '@react-navigation/native-stack';


import UserForumDetails from '../../screens/Forum/UserForumDetails';

import AdminAllForumListScreen from '../../screens/Admin/Forum/AdminAllForumsList';






import AdminForumPostScreen from '../../screens/Admin/Forum/AdminForumPostScreen';

import AdminAdsBannerDownscreen from '../../screens/Admin/Banners/AdminAdsBannerDownscreen';

import AdminAlljobslist from '../../screens/Admin/Jobs/AdminAlljobslist';
import AdminAllJobListDetails from '../../screens/Admin/Jobs/AdminAllJobListDetails';

import AdminAllUsersDetailsScreen from '../../screens/Admin/Users/AdminAllUsersDetailsScreen';
import AdminAllUserEditScreen from '../../screens/Admin/Users/AdminAllUserEditScreen';
import CompanyDetailsPage from '../../screens/Profile/CompanyDetailsPage';
import UserDetailsPage from '../../screens/Profile/UserDetailPage';
import AdminNotfications from '../../screens/Admin/AdminNotfications';
import AdminCreateCompany from '../../screens/Admin/Company/AdminCreateCompany';

import AdminUpdateVersions from '../../screens/Admin/AdminUpdateVersions';
import AllNotification from '../../screens/AllNotification';
import AdminHomeScreen from '../../screens/Admin/AdminHomeScreen';
import ForumEditScreen from '../../screens/Forum/ForumEditScreen';


import CompanyListScreen from '../../screens/CompanyList/CompanyList';

import ProductDetailsScreen from '../../screens/Products/ProductDetailsScreen';
import CompanyDetailsScreen from '../../screens/CompanyList/CompanyDetialsScreen';
import CompanyProfileScreen from '../../screens/Profile/CompanyProfileScreen';
import ProductRelatedDetails from '../../screens/Products/ProductRelatedDetails';
import ProductUpadteScreen from '../../screens/Products/ProductUpadteScreen';





import AllResourcesList from '../../screens/Resources/AllResourcesList';
import AdminEventPost from '../../screens/Admin/Events/AdminEventPost';
import AdminEventUpdate from '../../screens/Admin/Events/AdminEventUpdate';
import AllEvents from '../../screens/Events/AllEvents';

import AdminCreateUser from '../../screens/Admin/Users/AdminCreateUser';
import AdminYourForumlistScreen from '../../screens/Admin/Forum/AdminYourForumlistScreen';
import AdminCommentScreen from '../../screens/Admin/Forum/AdminCommentScreen';
import AdminForumEditScreen from '../../screens/Admin/Forum/AdminForumEditScreen';
import AdminAllUsersScreen from '../../screens/Admin/Users/AdminAllUsersScreen';
import AdminJobpostScreen from '../../screens/Admin/Jobs/AdminJobpostScreen';
import AdminCreateproductScreen from '../../screens/Admin/Products/AdminCreateproductScreen';
import AdminAllProducts from '../../screens/Admin/Products/AdminAllProducts';
import AdminAllResourcesList from '../../screens/Admin/Resources/AdminAllResourcesList';
import AdminAllEvents from '../../screens/Admin/Events/AdminAllEvents';
import AdminAllLatestScreen from '../../screens/Admin/Forum/AdminAllLatestScreen';

import AdminBlockedUser from '../../screens/Admin/Settings/AdminBlockedUser';
import AdminPostedJobsScreen from '../../screens/Admin/Jobs/AdminPostedJobsScreen';
import CompanyGetAppliedJobsScreen from '../../screens/Job/CompanyGetAppliedJobsScreen';


import AdminJobEditScreen from '../../screens/Admin/Jobs/AdminJobEditScreen';
import AdminCompanyAppliedjobs from '../../screens/Admin/Jobs/AdminCompanyAppliedjobs';
import AllproductsUserScreen from '../../screens/Products/AllproductsUserScreen';
import AdminResourcesPost from '../../screens/Admin/Resources/AdminResourcesPost';
import AdminResourcesEdit from '../../screens/Admin/Resources/AdminResourcesEdit';

import { UserProvider } from '../../UserContext';


import AdminUpdateproduct from '../../screens/Admin/Products/AdminUpdateproduct';

import AdminServicesPostScreen from '../../screens/Admin/Services/AdminServicesPostScreen';
import AdminServicesUpdate from '../../screens/Admin/Services/AdminServicesUpdate';
import AdminMyservices from '../../screens/Admin/Services/AdminAllservices';
import AdminAllSevices from '../../screens/Admin/Services/AdminSevicesList';
import AdminAllServiceEnquries from '../../screens/Admin/Services/AdminAllServiceEnquries';
import ServiceEnquirydetails from '../../screens/Services/ServiceEnquirydetails';
import BlockedCompanyPage from '../../screens/Profile/BlockedCompanypage';
import AdminMyproduct from '../../screens/Admin/Products/AdminMyproduct';

import AdminCompanyUpadte from '../../screens/Admin/Company/AdminCompanyUpadte';


import AllResourcesDetails from '../../screens/Resources/AllResourcesDetails';

import UserJobDetailScreen from '../../screens/Job/UserJobDetailScreen';
;
import ServiceenquiryPost from '../../screens/Services/ServiceenquiryPost';

import CompanyGetJobCandidatesScreen from '../../screens/Job/CompanyGetJobCandiatesScreen';
import AdminAllJobSeekers from '../../screens/Admin/Users/AdminAllJobSeekers';
import ServicesDetailsScreen from '../../screens/Services/ServicesDetailsScreen';
import ServicesRelatedScreen from '../../screens/Services/ServicesRelatedScreen';
import YourResourcesList from '../../screens/Resources/YourResourcesList';




const Stack = createNativeStackNavigator();

const screenOptionStyle = {
  statusBarColor: 'red',
  headerStyle: {
    backgroundColor: '#075cab',
    height: 50, // Set a lower height for the header

  },
  headerTintColor: '#fff',
  headerTitleAlign: 'center',
  headerTitleStyle: {
    fontSize: 16, // Adjust title size if needed
  },
};


const screenOption = {
  title: null, // Removes the title
  headerBackTitleVisible: false,
  headerShown: false,
};



const AdminStackNav = () => {
  return (
    <Stack.Navigator screenOptions={screenOptionStyle}>
      <Stack.Screen name="AdminHome" component={AdminHomeScreen} options={screenOption} />
      <Stack.Screen name="AllNotification" component={AllNotification} options={screenOption} />
            <Stack.Screen name="UserDetailsPage" component={UserDetailsPage} options={screenOption} />
      <Stack.Screen name="Comment" component={AdminCommentScreen} options={screenOption} />
          <Stack.Screen name="AdminSetting" component={AdminSettingScreen} options={screenOption} />
      <Stack.Screen name="AdminProfile" component={AdminProfileScreen} options={screenOption} />
      <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />
  <Stack.Screen name="CompanyListJobCandiates" component={AdminAllJobSeekers} options={screenOption} />
    <Stack.Screen name="CompanyGetJobCandidates" component={CompanyGetJobCandidatesScreen} options={screenOption} />
          <Stack.Screen name="AdminUpdateProfile" component={AdminUpdateProfileScreen} options={screenOption} />
      <Stack.Screen name="AdminJobsDetails" component={AdminAllJobListDetails} options={screenOption} />
                  <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
      <Stack.Screen name="AdminJobpost" component={AdminJobpostScreen} options={screenOption} />

      <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />
      <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
      <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
      <Stack.Screen name="ProductRelatedDetails" component={ProductRelatedDetails} options={screenOption} />
      <Stack.Screen name="CompanyDetails" component={AdminCompanyListDetialsScreen} options={screenOption} />
    </Stack.Navigator>
  )
}

const AdminComapnyListNav = () => {
  return (
    <Stack.Navigator screenOptions={screenOptionStyle}>
      <Stack.Screen name="AdminCompanyList" component={AdminCompanyListScreen} options={screenOption} />
      <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
          <Stack.Screen name="Comment" component={AdminCommentScreen} options={screenOption} />
          <Stack.Screen
      name="AllResourcesDetails"
      component={AllResourcesDetails}
      options={screenOption}


    />
      <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />
            <Stack.Screen name="ServiceenquiryPost" component={ServiceenquiryPost} options={screenOption} />
                         <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />


      <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
            <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
      <Stack.Screen name="ProductRelatedDetails" component={ProductRelatedDetails} options={screenOption} />
      <Stack.Screen name="AdminCompanyUpadte" component={AdminCompanyUpadte} options={screenOption} />
  
      <Stack.Screen name="CompanyDetails" component={AdminCompanyListDetialsScreen} options={screenOption} />
    </Stack.Navigator>
  )
}



const AdminServiceListNav = () => {
  return (
    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='AllServicesScreen'>
      <Stack.Screen name="CreateServiceScreen" component={AdminServicesPostScreen} options={screenOption} />
      <Stack.Screen name="ServicesUpdateScreen" component={AdminServicesUpdate} options={screenOption} />

      <Stack.Screen name="UserDetailsPage" component={UserDetailsPage} options={screenOption} />
                  <Stack.Screen name="ServiceenquiryPost" component={ServiceenquiryPost} options={screenOption} />

      <Stack.Screen name="Comment" component={AdminCommentScreen} options={screenOption} />
          <Stack.Screen
      name="AllResourcesDetails"
      component={AllResourcesDetails}
      options={screenOption}


    />
            <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />

              <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
      <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
      <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
      <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />
      <Stack.Screen name="AllServicesScreen" component={AdminAllSevices} options={screenOption} />
      <Stack.Screen name="MyServicesscreen" component={AdminMyservices} options={screenOption} />
    </Stack.Navigator>
  )
}

const AdminServiceListNav1 = () => {
  return (
    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='MyServicesscreen'>
      <Stack.Screen name="CreateServiceScreen" component={AdminServicesPostScreen} options={screenOption} />
      <Stack.Screen name="ServicesUpdateScreen" component={AdminServicesUpdate} options={screenOption} />
                  <Stack.Screen name="ServiceenquiryPost" component={ServiceenquiryPost} options={screenOption} />

      <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />

          <Stack.Screen name="ProductRelatedDetails" component={ProductRelatedDetails} options={screenOption} />

      <Stack.Screen name="UserDetailsPage" component={UserDetailsPage} options={screenOption} />
      <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
      <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
      <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />
      <Stack.Screen name="AllServicesScreen" component={AdminAllSevices} options={screenOption} />
      <Stack.Screen name="MyServicesscreen" component={AdminMyservices} options={screenOption} />
      <Stack.Screen name="MyServiceEnquiryCompany" component={AdminAllServiceEnquries} options={screenOption} />
      <Stack.Screen
        name="ServiceEnquirydetails"
        component={ServiceEnquirydetails}
        options={screenOption}


      />
            <Stack.Screen
      name="AllResourcesDetails"
      component={AllResourcesDetails}
      options={screenOption}


    />
          <Stack.Screen name="Comment" component={AdminCommentScreen} options={screenOption} />
      {/* MyServiceEnquiryCompany */}
    </Stack.Navigator>
  )
}



const AdminJobNav = () => {
  return (
    <Stack.Navigator screenOptions={screenOptionStyle}>
      <Stack.Screen name="AdminJobList" component={AdminAlljobslist} options={screenOption} />

      <Stack.Screen name="AdminJobsDetails" component={AdminAllJobListDetails} options={screenOption} />
      <Stack.Screen name="AdminJobpost" component={AdminJobpostScreen} options={screenOption} />

    <Stack.Screen name="UserDetailsPage" component={UserDetailsPage} options={screenOption} />
      <Stack.Screen
      name="AllResourcesDetails"
      component={AllResourcesDetails}
      options={screenOption}


    />
                  <Stack.Screen name="ServiceenquiryPost" component={ServiceenquiryPost} options={screenOption} />
      <Stack.Screen name="Comment" component={AdminCommentScreen} options={screenOption} />
    
          <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
      <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />
            <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />

              <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
      <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
    </Stack.Navigator>
  )
}


const AdminBlockedNav = () => {
  return (
    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='Blocked Users'>
      <Stack.Screen name="Blocked Users" component={BlockedCompanyPage} options={screenOption} />

    </Stack.Navigator>
  )
}


const AdminJobNavDrawer = () => {
  return (
    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='AdminPostedJobsScreen' >
      <Stack.Screen name="AdminJobList" component={AdminAlljobslist} options={screenOption} />
      <Stack.Screen name="AdminPostedJobsScreen" component={AdminPostedJobsScreen} options={screenOption} />
      <Stack.Screen name="AdminJobsDetails" component={AdminAllJobListDetails} options={screenOption} />
      <Stack.Screen name="AdminJobpost" component={AdminJobpostScreen} options={screenOption} />
      <Stack.Screen name="CompanyJobEdit" component={AdminJobEditScreen} options={screenOption} />
      <Stack.Screen name="CompanyGetAppliedJobs" component={CompanyGetAppliedJobsScreen} options={screenOption} />
      <Stack.Screen name="CompanyAppliedJob" component={AdminCompanyAppliedjobs} options={screenOption} />

    <Stack.Screen name="UserDetailsPage" component={UserDetailsPage} options={screenOption} />
      <Stack.Screen
      name="AllResourcesDetails"
      component={AllResourcesDetails}
      options={screenOption}


    />
                  <Stack.Screen name="ServiceenquiryPost" component={ServiceenquiryPost} options={screenOption} />
      <Stack.Screen name="Comment" component={AdminCommentScreen} options={screenOption} />
    
          <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
      <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />
            <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />

              <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
      <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />

    </Stack.Navigator>
  )
}


const CompanyBlockeduserDrawer = () => {
  return (

    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='Blocked Users'>
      <Stack.Screen name="Blocked Users" component={BlockedCompanyPage} options={screenOption} />

    </Stack.Navigator>
  )
}

// AdminAllForumListScreen




const AdminForumMyNav = () => (

    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='AdminAllForumListScreen' >
      <Stack.Screen name="AdminYourForumlistScreen" component={AdminYourForumlistScreen} options={screenOption} />
      <Stack.Screen name="AdminAllForumListScreen" component={AdminAllForumListScreen} options={screenOption} />
      <Stack.Screen name="AdminHome" component={AdminHomeScreen} options={screenOption} />
      <Stack.Screen name="AllNotification" component={AllNotification} options={screenOption} />
      <Stack.Screen name="ForumEdit" component={ForumEditScreen} options={screenOption} />
      <Stack.Screen name="AdminForumPostScreen" component={AdminForumPostScreen} options={screenOption} />

                  <Stack.Screen name="ServiceenquiryPost" component={ServiceenquiryPost} options={screenOption} />
      
          <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
      <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />
            <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />

              <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
  
      <Stack.Screen name="Comment" component={AdminCommentScreen} options={screenOption} />

      <Stack.Screen name="UserDetailsPage" component={UserDetailsPage} options={screenOption} />
      <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
      <Stack.Screen name="YourForumList" component={YourForumListScreen} options={screenOption} />
      <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />
      <Stack.Screen name="CompanyList" component={CompanyListScreen} options={screenOption} />
    </Stack.Navigator>

);

const AdminForumNav = () => (

    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='AdminForumList' >
      <Stack.Screen name="ForumList" component={AdminAllLatestScreen} options={screenOption} />

      <Stack.Screen name="AdminHome" component={AdminHomeScreen} options={screenOption} />
      <Stack.Screen name="AllNotification" component={AllNotification} options={screenOption} />
      <Stack.Screen name="ForumEdit" component={ForumEditScreen} options={screenOption} />
      <Stack.Screen name="AdminForumPostScreen" component={AdminForumPostScreen} options={screenOption} />
   
      <Stack.Screen name="Comment" component={AdminCommentScreen} options={screenOption} />
                           <Stack.Screen name="ServiceenquiryPost" component={ServiceenquiryPost} options={screenOption} />
          <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
      <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />
                        <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
                  
                    <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
      <Stack.Screen name="CompanyProfile" component={CompanyProfileScreen} options={screenOption} />
                 <Stack.Screen
      name="AllResourcesDetails"
      component={AllResourcesDetails}
      options={screenOption}


    />
      <Stack.Screen name="UserDetailsPage" component={UserDetailsPage} options={screenOption} />
      <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
      <Stack.Screen name="YourForumList" component={YourForumListScreen} options={screenOption} />
      <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />
      <Stack.Screen name="CompanyList" component={CompanyListScreen} options={screenOption} />
    </Stack.Navigator>
 
);








const AdminProfileNav = () => (
  <UserProvider>
   


        <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='AdminSetting'>

          {/* AdminBlockedUser */}
          <Stack.Screen name="AdminSetting" component={AdminSettingScreen} options={screenOption} />
          <Stack.Screen
            name="AllEvents"
            component={AdminAllEvents}
            options={screenOption}


          />
          <Stack.Screen
            name="AdminBlockedUser"
            component={AdminBlockedUser}
            options={screenOption}


          />
                 <Stack.Screen
      name="AllResourcesDetails"
      component={AllResourcesDetails}
      options={screenOption}


    />
 <Stack.Screen
        name="ResourcesPost"
        component={AdminResourcesPost}
        options={screenOption}


      />
          <Stack.Screen
            name="AdminEventPost"
            component={AdminEventPost}
            options={screenOption}


          />
          <Stack.Screen
            name="AdminEventUpdate"
            component={AdminEventUpdate
            }
            options={screenOption}


          />
              <Stack.Screen
        name="ResourcesEditScreen"
        component={AdminResourcesEdit
        }
        options={screenOption}


      />
  <Stack.Screen name="CompanyListJobCandiates" component={AdminAllJobSeekers} options={screenOption} />
<Stack.Screen name="CreateServiceScreen" component={AdminServicesPostScreen} options={screenOption} />
          <Stack.Screen name="AdminMyservices" component={AdminMyservices} options={screenOption} />
          <Stack.Screen name="AdminMyResourcesList" component={YourResourcesList} options={screenOption} />
          <Stack.Screen name="AdminYourForumlistScreen" component={AdminYourForumlistScreen} options={screenOption} />
          <Stack.Screen name="CreateProductScreen" component={AdminCreateproductScreen} options={screenOption} />
          <Stack.Screen name="AdminMyproduct" component={AdminMyproduct} options={screenOption} />
          <Stack.Screen name="AdminCreateUser" component={AdminCreateUser} options={screenOption} />
          <Stack.Screen name="AdminCreateCompany" component={AdminCreateCompany} options={screenOption} />
          <Stack.Screen name="AdminBmeTeamList" component={AdminBmeTeamListScreen} options={screenOption} />
          <Stack.Screen name="AdminCreateBmeTeam" component={AdminCreateBmeTeamScreen} options={screenOption} />
          <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
          <Stack.Screen name="UserDetailsPage" component={UserDetailsPage} options={screenOption} />
          <Stack.Screen name="AdminProfile" component={AdminProfileScreen} options={screenOption} />
    <Stack.Screen name="CompanyGetJobCandidates" component={CompanyGetJobCandidatesScreen} options={screenOption} />
          <Stack.Screen name="AdminUpdateProfile" component={AdminUpdateProfileScreen} options={screenOption} />
          <Stack.Screen name="AdminNotfications" component={AdminNotfications} options={screenOption} />
          <Stack.Screen name="ForumEdit" component={AdminForumEditScreen} options={screenOption} />
          <Stack.Screen name="Comment" component={AdminCommentScreen} options={screenOption} />
          <Stack.Screen name="AdminForumPostScreen" component={AdminForumPostScreen} options={screenOption} />
          <Stack.Screen name="UserForumDetails" component={UserForumDetails} options={screenOption} />
          <Stack.Screen name="AdminAllForumListScreen" component={AdminAllForumListScreen} options={screenOption} />
          <Stack.Screen name="AllTranscationList" component={AllTranscationListScreen} options={screenOption} />
          <Stack.Screen name="AdminAllUsersScreen" component={AdminAllUsersScreen} options={screenOption} />
          <Stack.Screen name="AdminAllUserEdit" component={AdminAllUserEditScreen} options={screenOption} />
          <Stack.Screen name="AllUserDetails" component={AdminAllUsersDetailsScreen} options={screenOption} />
          <Stack.Screen name="AdminHomeBanner" component={AdminHomeBannerScreen} options={screenOption} />
          <Stack.Screen name="AdminAdsBanner" component={AdminAdsBannerScreen} options={screenOption} />
          <Stack.Screen name="AdminAdsBannerDown" component={AdminAdsBannerDownscreen} options={screenOption} />
          <Stack.Screen name="AdminUpdateVersions" component={AdminUpdateVersions} options={screenOption} />
        </Stack.Navigator>
      

   
  </UserProvider>
);




const AdminProductnav = () => {
  return (
    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='AllproductScreenList'>
      <Stack.Screen name="AllproductScreenList" component={AllproductsUserScreen} options={screenOption} />
      <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
      <Stack.Screen name="CompanyDetails" component={CompanyDetailsScreen} options={screenOption} />
                            <Stack.Screen name="ServiceenquiryPost" component={ServiceenquiryPost} options={screenOption} />
          <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
      <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />

      <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
                    <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
      <Stack.Screen name="CompanyProfile" component={CompanyProfileScreen} options={screenOption} />
                 <Stack.Screen
      name="AllResourcesDetails"
      component={AllResourcesDetails}
      options={screenOption}


    />
      <Stack.Screen name="CompanyListJobCandiates" component={AdminAllJobSeekers} options={screenOption} />

          <Stack.Screen name="Comment" component={AdminCommentScreen} options={screenOption} />
      <Stack.Screen name="ProductRelatedDetails" component={ProductRelatedDetails} options={screenOption} />
    </Stack.Navigator>
  )
}
// AdminProductDrawernav

const AdminProductDrawernav = () => {
  return (
    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='MyProductScreen'>
      <Stack.Screen name="AllproductScreenList" component={AllproductsUserScreen} options={screenOption} />

                    <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
              <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
      <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />
      <Stack.Screen name="CompanyDetails" component={CompanyDetailsScreen} options={screenOption} />
      <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />
      <Stack.Screen name="CompanyProfile" component={CompanyProfileScreen} options={screenOption} />
                  <Stack.Screen
      name="AllResourcesDetails"
      component={AllResourcesDetails}
      options={screenOption}


    />
          <Stack.Screen name="Comment" component={AdminCommentScreen} options={screenOption} />
      <Stack.Screen name="MyProductScreen" component={AdminAllProducts} options={screenOption} />
      <Stack.Screen name="ProductUpdateScreen" component={AdminUpdateproduct} options={screenOption} />
      <Stack.Screen name="CreateProductScreen" component={AdminCreateproductScreen} options={screenOption} />
      <Stack.Screen name="ProductRelatedDetails" component={ProductRelatedDetails} options={screenOption} />
    </Stack.Navigator>
  )
}




const AdminResourcesDrawerNavList = () => {


  return (
    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='AllResourcesList' >

      <Stack.Screen
        name="AllResourcesList"
        component={AllResourcesList}
        options={screenOption}


      />
            <Stack.Screen name="ProductRelatedDetails" component={ProductRelatedDetails} options={screenOption} />
         <Stack.Screen
      name="AllResourcesDetails"
      component={AllResourcesDetails}
      options={screenOption}


    />

      <Stack.Screen
        name="ResourcesPost"
        component={AdminResourcesPost}
        options={screenOption}


      />
      <Stack.Screen
        name="ResourcesEditScreen"
        component={AdminResourcesEdit
        }
        options={screenOption}


      />

      <Stack.Screen name="UserDetailsPage" component={UserDetailsPage} options={screenOption} />


      <Stack.Screen name="Comment" component={AdminCommentScreen} options={screenOption} />
                      <Stack.Screen name="ServiceenquiryPost" component={ServiceenquiryPost} options={screenOption} />
          <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
      <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />
            <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />

              <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
      <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />


    </Stack.Navigator>
  )
}

const AdminResourcesDrawerNav = () => {


  return (
    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='MyResourcesList' >

      <Stack.Screen
        name="MyResourcesList"
        component={AdminAllResourcesList}
        options={screenOption}


      />

      <Stack.Screen
        name="ResourcesPost"
        component={AdminResourcesPost}
        options={screenOption}


      />
        <Stack.Screen
      name="AllResourcesDetails"
      component={AllResourcesDetails}
      options={screenOption}


    />
      <Stack.Screen
        name="ResourcesEditScreen"
        component={AdminResourcesEdit
        }
        options={screenOption}


      />

      <Stack.Screen name="UserDetailsPage" component={UserDetailsPage} options={screenOption} />

                  <Stack.Screen name="ServiceenquiryPost" component={ServiceenquiryPost} options={screenOption} />
      <Stack.Screen name="Comment" component={AdminCommentScreen} options={screenOption} />
    
          <Stack.Screen name="ServicesDetailsScreen" component={ServicesDetailsScreen} options={screenOption} />
      <Stack.Screen name="ServicesRelatedScreen" component={ServicesRelatedScreen} options={screenOption} />
            <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={screenOption} />

              <Stack.Screen name="UserJobDetail" component={UserJobDetailScreen} options={screenOption} />
      <Stack.Screen name="CompanyDetailsPage" component={CompanyDetailsPage} options={screenOption} />



    </Stack.Navigator>
  )
}


const AdminEventsNav = () => {


  return (
    <Stack.Navigator screenOptions={screenOptionStyle} initialRouteName='MyResourcesList' >

      <Stack.Screen
        name="AllEvents"
        component={AllEvents}
        options={screenOption}


      />

      <Stack.Screen
        name="AdminEventPost"
        component={AdminEventPost}
        options={screenOption}


      />
      <Stack.Screen
        name="AdminEventUpdate"
        component={AdminEventUpdate
        }
        options={screenOption}


      />





    </Stack.Navigator>
  )
}

export {
  AdminStackNav,
  AdminForumNav,
  AdminJobNav,
  AdminResourcesDrawerNav,
  AdminProfileNav,
  AdminComapnyListNav,
  AdminProductnav,
  AdminProductDrawernav,
  AdminResourcesDrawerNavList,
  AdminEventsNav,

  AdminForumMyNav,
  AdminJobNavDrawer,
  AdminBlockedNav,
  AdminServiceListNav,
  AdminServiceListNav1,
  CompanyBlockeduserDrawer
}






