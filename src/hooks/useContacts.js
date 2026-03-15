import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@fallguard_contacts';

export default function useContacts() {
  const [contacts, setContacts] = useState([]);
  const [loaded, setLoaded] = useState(false);

  // Load contacts from storage on mount
  useEffect(() => {
    async function load() {
      try {
        const json = await AsyncStorage.getItem(STORAGE_KEY);
        if (json) setContacts(JSON.parse(json));
      } catch (e) {
        console.error('Failed to load contacts:', e);
      } finally {
        setLoaded(true);
      }
    }
    load();
  }, []);

  // Save contacts to storage whenever they change
  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(contacts)).catch((e) =>
      console.error('Failed to save contacts:', e)
    );
  }, [contacts, loaded]);

  return { contacts, setContacts };
}
