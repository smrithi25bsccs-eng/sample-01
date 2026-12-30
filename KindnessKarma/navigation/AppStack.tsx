import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import ActivityHistoryScreen from '../screens/ActivityHistoryScreen';
import HomeScreen from '../screens/HomeScreen';
import LogKindnessScreen from '../screens/LogKindnessScreen';

export type AppStackParamList = {
  Home: undefined;
  LogKindness: undefined;
  ActivityHistory: undefined;
};

const Stack = createNativeStackNavigator<AppStackParamList>();

export default function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home">
        {({ navigation }) => (
          <HomeScreen
            onLogKindness={() => navigation.navigate('LogKindness')}
            onViewHistory={() => navigation.navigate('ActivityHistory')}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="LogKindness">
        {({ navigation }) => (
          <LogKindnessScreen onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>
      <Stack.Screen name="ActivityHistory">
        {({ navigation }) => (
          <ActivityHistoryScreen onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
