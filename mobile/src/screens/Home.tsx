import React, { useEffect, useState } from 'react';
import { View, Text, Button, Alert } from 'react-native';
import { api } from '../lib/api';

type Ledger = { id: string, amount: number, type: string, createdAt: string }
export default function Home({ navigation }: any) {
  const [points, setPoints] = useState(0);
  const [referralCode, setReferralCode] = useState('');
  const [loading, setLoading] = useState(false);

  async function load() {
    const data = await api('/me/points');
    setPoints(data.points);
    setReferralCode(data.referralCode);
  }

  async function watchAd() {
    setLoading(true);
    try {
      // Tu w prawdziwej integracji uruchamiasz ad SDK i po sukcesie:
      await api('/watch-ad', 'POST', {});
      await load();
      Alert.alert('Dzięki!', '+1 punkt za reklamę');
    } catch (e: any) {
      Alert.alert('Błąd', e?.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load() }, []);
  return (
    <View style={{ flex:1, padding:16, gap:12 }}>
      <Text style={{ fontSize:18, fontWeight:'bold' }}>Twoje punkty: {points}</Text>
      <Button title={loading ? 'Czekaj...' : 'Obejrzyj reklamę (+1)'} onPress={watchAd} />
      <Button title="Odbierz kod Roblox (-200)" onPress={() => navigation.navigate('Redeem')} />
      <Button title="Wypłata PayPal (2000 = 10 USD)" onPress={() => navigation.navigate('Payout')} />
      <Button title="Zaproszenia" onPress={() => navigation.navigate('Invite', { referralCode })} />
    </View>
  );
}
