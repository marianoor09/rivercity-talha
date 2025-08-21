import React, {useEffect, useState} from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {
  View,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  Platform,
} from 'react-native';
import Boards from './Boards';
import TicketDetails from './TicketDetails';
import Dashboard from './dashboard';
import Notification from './Notification';
import Setting from './Setting';
import {useSelector} from 'react-redux';
import Appointment from './Appointment';
import ArchiveBoards from './ArchiveBoards';
import {width} from '../../utils';
import CustomForm from './CustomForm';

const Tab = createBottomTabNavigator();
const BottomScreen = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#29314B',
          height: Platform.OS === 'ios' ? 95 : 60,
        },
        tabBarItemStyle: {backgroundColor: '#29314B'},

        tabBarHideOnKeyboard: true,
      }}>
      <Tab.Screen
        name="Dashboard"
        component={Dashboard}
        options={{
          tabBarIcon: ({focused, color, size}) => (
            <Image
              source={
                focused
                  ? require('../assets/home2.png')
                  : require('../assets/home.png')
              }
              style={{width: 20, height: 20}}
            />
          ),
          tabBarLabel: ({focused}) => (
            <Text
              style={{
                color: focused ? '#FFFFFF' : '#FFFFFF',
                marginBottom: 2,
                fontSize: width * 0.02,
                marginLeft:width*0.01
              }}>
              Home
            </Text>
          ),
        }}
      />
     
      <Tab.Screen
        name="CustomForm"
        component={CustomForm}
        options={{
          tabBarIcon: ({focused}) => (
            <Image
              source={
                focused
                  ? require('../assets/formIconblue.png')
                  : require('../assets/formIconwhite.png')
              }
              style={{width: 20, height: 20}}
            />
          ),
          tabBarLabel: ({focused}) => (
            <Text
              style={{
                color: focused ? '#FFFFFF' : '#FFFFFF',
                marginBottom: 2,
                fontSize: width * 0.02,
                marginLeft:width*0.01
              }}> 
              Custom Form 
            </Text>
          ),
        }}
      />
       <Tab.Screen
        name="Boards"
        component={Boards}
        options={{
          tabBarIcon: ({focused, color, size}) => (
            <Image
              source={
                focused
                  ? require('../assets/detail2.png')
                  : require('../assets/detail.png')
              }
              style={{width: 20, height: 20}}
            />
          ),
          tabBarLabel: ({focused}) => (
            <Text
              style={{
                color: focused ? '#FFFFFF' : '#FFFFFF',
                marginBottom: 2,
                fontSize: width * 0.02,
                marginLeft:width*0.01
              }}>
              Boards
            </Text>
          ),
        }}
      />
      <Tab.Screen
        name="Appointment"
        component={Appointment}
        options={{
          tabBarIcon: ({focused, color, size}) => (
            <Image
              source={
                focused
                  ? require('../assets/appointment2.png')
                  : require('../assets/appointment.png')
              }
              style={{width: 30, height: 30}}
            />
          ),
          tabBarLabel: ({focused}) => (
            <Text
              style={{
                color: focused ? '#FFFFFF' : '#FFFFFF',
                marginBottom: 2,
                flexShrink: 1,
                fontSize: width * 0.02,
                marginLeft:width*0.01
              }}>
              Calendar
            </Text>
          ),
        }}
      />
      <Tab.Screen
        name="ArchiveBoards"
        component={ArchiveBoards}
        options={{tabBarButton: () => null, tabBarItemStyle: {display: 'none'}}} // Hides the tab button
      />
      <Tab.Screen
        name="Setting"
        component={Setting}
        options={{tabBarButton: () => null, tabBarItemStyle: {display: 'none'}}} // Hides the tab button
      />
    </Tab.Navigator>
  );
};
const styles = StyleSheet.create({});
export default BottomScreen;
