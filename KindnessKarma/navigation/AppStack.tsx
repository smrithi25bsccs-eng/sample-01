import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import HomeScreen from '../screens/HomeScreen';
import LogKindnessScreen from '../screens/LogKindnessScreen';

export type AppStackParamList = {
  Home: undefined;
  LogKindness: undefined;
};

const Stack = createNativeStackNavigator<AppStackParamList>();

export default function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home">
        {({ navigation }) => (
          <HomeScreen onLogKindness={() => navigation.navigate('LogKindness')} />
        )}
      </Stack.Screen>
      <Stack.Screen name="LogKindness">
        {({ navigation }) => (
          <LogKindnessScreen onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
