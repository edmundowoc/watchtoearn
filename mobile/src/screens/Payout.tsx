import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert } from 'react-native';
import { api } from '../lib/api';

export default function Payout() {
  const [email, setEmail] = useState('user-paypal@example.com');
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    try {
      await api('/request-payout', 'POST', { paypalEmail: email });
      Alert.alert('OK', 'Zgłoszenie wypłaty wysłane do admina.');
    } catch (e: any) {
      Alert.alert('Błąd', e?.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={{ flex:1, padding:16, gap:12 }}>
      <Text>Wypłata 10 USD (2000 pkt) na PayPal</Text>
      <Text>Email PayPal</Text>
      <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" style={{ borderWidth:1, padding:8 }} />
      <Button title={loading ? 'Wysyłanie...' : 'Zgłoś wypłatę'} onPress={submit} />
    </View>
  );
}
