import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import HomeScreen from './src/screens/HomeScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import SupportScreen from './src/screens/SupportScreen';
import useContacts from './src/hooks/useContacts';

const Stack = createNativeStackNavigator();

export default function App() {
  const { contacts, setContacts } = useContacts();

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
          options={{ title: 'Emergency Support', headerStyle: { backgroundColor: '#1a1a2e' }, headerTintColor: '#fff' }}
          component={SupportScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
