import 'react-native-gesture-handler';
import 'react-native-reanimated';
import React, {useEffect, useState} from 'react';
import {NavigationContainer, ThemeProvider} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {LogBox, StatusBar} from 'react-native';
import {Provider} from 'react-redux';
import SplashScreen from './src/screen/splashscreen';
import Signin from './src/screen/Signin';
import Signup from './src/screen/Signup';
import ForgetPassword from './src/screen/ForgetPassword';
import OTPVerification from './src/screen/OTPVerification';
import BottomScreen from './src/screen/BottomScreen';
import BoardsDetail from './src/screen/BoardsDetail';
import TicketDetails from './src/screen/TicketDetails';
import Setting from './src/screen/Setting';
import ResetPassword from './src/screen/ResetPassword';
import store from './src/redux/store';
import {useDispatch} from 'react-redux';
import {setToken} from './src/redux/main/mainSlice';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import UserManagement from './src/screen/UserManagement';
import UserDetails from './src/screen/UserDetails';

const Stack = createStackNavigator();
LogBox.ignoreLogs(['Warning: ...']);
LogBox.ignoreAllLogs();

function App() {
  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <Provider store={store}>
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName={'Splash'}
            screenOptions={{headerShown: false}}>
            <Stack.Screen name="Splash" component={SplashScreen} />
            <Stack.Screen name="Signin" component={Signin} />
            <Stack.Screen name="Signup" component={Signup} />
            <Stack.Screen name="User" component={UserManagement} />
            <Stack.Screen name="UserDetail" component={UserDetails} />
            <Stack.Screen name="ForgetPassword" component={ForgetPassword} />
            <Stack.Screen name="OTPVerification" component={OTPVerification} />
            <Stack.Screen name="BottomScreen" component={BottomScreen} />
            <Stack.Screen name="BoardsDetail" component={BoardsDetail} />
            <Stack.Screen name="TicketDetails" component={TicketDetails} />
            {/* <Stack.Screen name="Setting" component={Setting} /> */}
            <Stack.Screen name="ResetPassword" component={ResetPassword} />
            <Stack.Screen
              name="BoardDetails"
              component={BoardsDetail}
              options={{gestureEnabled: false}}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </Provider>
    </GestureHandlerRootView>
  );
}

export default App;
