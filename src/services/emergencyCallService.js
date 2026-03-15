import { Linking, Platform } from 'react-native';

export async function callEmergencyServices() {
  const number = '911';
  const url = `tel:${number}`;
  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
    return true;
  }
  return false;
}

export async function callContact(phone) {
  const url = `tel:${phone}`;
  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
    return true;
  }
  return false;
}
