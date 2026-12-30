import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import ActivityHistoryScreen from '../screens/ActivityHistoryScreen';
import CommunityScreen from '../screens/CommunityScreen';
import HomeScreen from '../screens/HomeScreen';
import LeaderboardScreen from '../screens/LeaderboardScreen';
import LogKindnessScreen from '../screens/LogKindnessScreen';
import ProfileScreen from '../screens/ProfileScreen';
import RemindersScreen from '../screens/RemindersScreen';

export type AppStackParamList = {
  Home: undefined;
  LogKindness: undefined;
  ActivityHistory: undefined;
  Reminders: undefined;
  Community: undefined;
  Profile: undefined;
  Leaderboard: undefined;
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
            onOpenReminders={() => navigation.navigate('Reminders')}
            onOpenCommunity={() => navigation.navigate('Community')}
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
      <Stack.Screen name="Reminders">
        {({ navigation }) => (
          <RemindersScreen onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>
      <Stack.Screen name="Community">
        {({ navigation }) => (
          <CommunityScreen onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>
      <Stack.Screen name="Profile">
        {({ navigation }) => (
          <ProfileScreen onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>
      <Stack.Screen name="Leaderboard">
        {({ navigation }) => (
          <LeaderboardScreen onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
