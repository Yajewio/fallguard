import * as SMS from 'expo-sms';

export async function sendFallAlert(contacts, location) {
  const isAvailable = await SMS.isAvailableAsync();
  if (!isAvailable) {
    console.warn('SMS is not available on this device');
    return false;
  }

  const locationText = location
    ? `Location: https://maps.google.com/?q=${location.coords.latitude},${location.coords.longitude}`
    : 'Location unavailable';

  const message = `FALL ALERT: A fall has been detected. Please check on this person immediately.\n${locationText}`;

  const phoneNumbers = contacts.map((c) => c.phone);

  const { result } = await SMS.sendSMSAsync(phoneNumbers, message);
  return result === 'sent';
}
