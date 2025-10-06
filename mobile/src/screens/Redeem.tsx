import React, { useState } from 'react';
import { View, Text, Button, Alert } from 'react-native';
import { api } from '../lib/api';

export default function Redeem() {
  const [loading, setLoading] = useState(false);

  async function redeem(codeKey: 'girl'|'boy'|'accessory') {
    setLoading(true);
    try {
      const data = await api('/redeem-code', 'POST', { codeKey });
      Alert.alert('Kod odebrany', `${data.codeKey}: ${data.code}`);
    } catch (e: any) {
      Alert.alert('Błąd', e?.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={{ flex:1, padding:16, gap:12 }}>
      <Text>Wybierz kod do odbioru (200 pkt każdy, każdy tylko 1x):</Text>
      <Button title={loading ? '...' : '👧 Dla dziewczyny'} onPress={() => redeem('girl')} />
      <Button title={loading ? '...' : '👦 Dla chłopaka'} onPress={() => redeem('boy')} />
      <Button title={loading ? '...' : '🧙 Akcesoria'} onPress={() => redeem('accessory')} />
    </View>
  );
}
