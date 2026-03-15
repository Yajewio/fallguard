import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';

import HomeScreen from './src/screens/HomeScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import SupportScreen from './src/screens/SupportScreen';
import OnboardingScreen, { ONBOARDING_KEY } from './src/screens/OnboardingScreen';
import useContacts from './src/hooks/useContacts';

// Ensure background task is defined at app startup
import './src/services/backgroundService';

const Stack = createNativeStackNavigator();

export default function App() {
  const { contacts, setContacts } = useContacts();
  // null = loading, false = needs onboarding, true = onboarded
  const [onboarded, setOnboarded] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem(ONBOARDING_KEY).then((val) => {
      setOnboarded(val === 'true');
    });
  }, []);

  // Splash / loading state while checking AsyncStorage
  if (onboarded === null) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#1a1a2e' }}>
        <ActivityIndicator color="#1a73e8" size="large" />
      </View>
    );
  }

  // Show onboarding on first launch
  if (!onboarded) {
    return (
      <>
        <StatusBar style="light" />
        <OnboardingScreen onComplete={() => setOnboarded(true)} />
      </>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home" options={{ title: 'FallGuard' }}>
          {(props) => <HomeScreen {...props} contacts={contacts} />}
        </Stack.Screen>
        <Stack.Screen
          name="Settings"
          options={{ title: 'Emergency Contacts' }}
        >
          {(props) => <SettingsScreen {...props} contacts={contacts} setContacts={setContacts} />}
        </Stack.Screen>
        <Stack.Screen
          name="Support"
          options={{
            title: 'Emergency Support',
            headerStyle: { backgroundColor: '#1a1a2e' },
            headerTintColor: '#fff',
          }}
          component={SupportScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
