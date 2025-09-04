import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';


import LoginPhoneScreen from '../screens/AuthRegister/LoginPhone';
import LoginVerifyOTPScreen from '../screens/AuthRegister/LoginVerifyOTP';
import UserSignupScreen from '../screens/AuthRegister/UserSignup';
import EnterPhoneScreen from '../screens/AuthRegister/EnterPhone';
import VerifyOTPScreen from '../screens/AuthRegister/VerifyOTP';
import ProfileTypeScreen from '../screens/AuthRegister/ProfileType';
import CompanyUserSignupScreen from '../screens/AuthRegister/CompanyUserSignup';
import UserSubscriptionScreen from '../screens/subscription/UserSubscriptionScreen';
import UserBottomTabNav from './UserNav/UserBottomTabNav';
import CompanyBottomTab from './CompanyNav/CompanyBottomTabNav';
import AdminBottomTabNav from './AdminNav/AdminBottomTabNav';


import UserSettingScreen from '../screens/Profile/UserSettingScreen';
import LoginTimeUserSubscriptionScreen from '../screens/subscription/LoginTimeUserSubscriptionScreen';
import LoginTimeCompanySubscrption from '../screens/subscription/LoginTimeCompanySubscrption';

import TermsAndConditionsScreen from '../screens/Bme_content/TermsAndConditions';
import CreateProductScreen from '../screens/Products/CreateproductScreen';
import RegisterCreateproduct from '../screens/Products/RegisterCreateproduct';
import DeleteAccountpage from '../screens/Bme_content/DeleteAccountpage';
import PrivacypolicyDelete from '../screens/Bme_content/PrivacypolicyDelete';


const AuthRegisterStack = createNativeStackNavigator();
const UserLoginStack = createNativeStackNavigator();


const screenOptionStyle = {
  statusBarColor: '#075cab',
  headerStyle: {
    backgroundColor: '#075cab',
    height: 10, // Reduced height for the header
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

const UsersRegister = () => (
  <AuthRegisterStack.Navigator screenOptions={screenOptionStyle}  initialRouteName='ProfileType'  options={screenOption} >
    <AuthRegisterStack.Screen name="ProfileType" component={ProfileTypeScreen} options={screenOption}  /  >
    <AuthRegisterStack.Screen name="EnterPhone" component={EnterPhoneScreen}options={screenOption} />
    <AuthRegisterStack.Screen name="VerifyOTP" component={VerifyOTPScreen} options={screenOption} />
    <AuthRegisterStack.Screen name="UserSignup" component={UserSignupScreen} options={screenOption}/>
    <AuthRegisterStack.Screen name="CompanyUserSignup" component={CompanyUserSignupScreen}options={screenOption} />
    <AuthRegisterStack.Screen name="UserBottom" component={UserBottomTabNav}  options={screenOption}/>
    <AuthRegisterStack.Screen name="CompanyBottom" component={CompanyBottomTab} options={screenOption} />
    <AuthRegisterStack.Screen name="AdminBottom" component={AdminBottomTabNav}  options={screenOption}/>
    <AuthRegisterStack.Screen name="LoginStack" component={LoginStack} options={screenOption} />
    <AuthRegisterStack.Screen name="PrivacyPolicy" component={PrivacypolicyDelete} options={screenOption} />
    <AuthRegisterStack.Screen name="DeleteAccountpage" component={DeleteAccountpage} options={screenOption} />
<AuthRegisterStack.Screen name="TermsAndConditions" component={TermsAndConditionsScreen} options={screenOption} />
  </AuthRegisterStack.Navigator>
);

const LoginStack =()=>(
  <UserLoginStack.Navigator screenOptions={screenOptionStyle} >
   <UserLoginStack.Screen name="LoginPhone" component={LoginPhoneScreen} options={screenOption} />
   <UserLoginStack.Screen name="LoginVerifyOTP" component={LoginVerifyOTPScreen} options={screenOption}   />
   <UserLoginStack.Screen name="UserBottom" component={UserBottomTabNav}  options={screenOption} />
   <UserLoginStack.Screen name="CompanyBottom" component={CompanyBottomTab}  options={screenOption}/>
   <UserLoginStack.Screen name="AdminBottom" component={AdminBottomTabNav}  options={screenOption}/>
   <UserLoginStack.Screen name="Register" component={UsersRegister} options={screenOption}/>
   <UserLoginStack.Screen name="UserSetting" component={UserSettingScreen} />
   <UserLoginStack.Screen name="UserSubscriptionLogin" component={LoginTimeUserSubscriptionScreen} options={screenOption} />
   <UserLoginStack.Screen name="CompanySubscriptionLogin" component={LoginTimeCompanySubscrption} options={screenOption} />
   <UserLoginStack.Screen name="PrivacyPolicy" component={PrivacypolicyDelete} options={screenOption} />
   <UserLoginStack.Screen name="DeleteAccountpage" component={DeleteAccountpage} options={screenOption} />
   <UserLoginStack.Screen name="CreateProductScreen" component={CreateProductScreen} options={screenOption} />
   <UserLoginStack.Screen name="RegisterCreateproduct" component={RegisterCreateproduct} options={screenOption} />
<UserLoginStack.Screen name="TermsAndConditions" component={TermsAndConditionsScreen} options={screenOption} />
  </UserLoginStack.Navigator>
)

export  {UsersRegister,LoginStack};


