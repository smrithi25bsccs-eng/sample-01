import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { KarmaProvider } from './context/KarmaContext';
import RootNavigator from './navigation/RootNavigator';

export default function App() {
  return (
    <AuthProvider>
      <KarmaProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </KarmaProvider>
    </AuthProvider>
  );
}
