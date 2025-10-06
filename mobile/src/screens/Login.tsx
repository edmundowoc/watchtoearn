import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert } from 'react-native';
import { api } from '../lib/api';
import { saveToken } from '../lib/session';

export default function Login({ navigation }: any) {
  const [email, setEmail] = useState('demo@user.local');
  const [password, setPassword] = useState('demo1234');
  const [referral, setReferral] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    try {
      const data = await api('/auth', 'POST', { email, password, referralCode: referral || undefined });
      await saveToken(data.token);
      navigation.replace('Home');
    } catch (e: any) {
      Alert.alert('Błąd', e?.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={{ flex:1, padding:16, gap:12 }}>
      <Text>Email</Text>
      <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" style={{ borderWidth:1, padding:8 }} />
      <Text>Hasło</Text>
      <TextInput value={password} onChangeText={setPassword} secureTextEntry style={{ borderWidth:1, padding:8 }} />
      <Text>Kod polecający (opcjonalnie)</Text>
      <TextInput value={referral} onChangeText={setReferral} autoCapitalize="characters" style={{ borderWidth:1, padding:8 }} />
      <Button title={loading ? 'Logowanie...' : 'Zaloguj'} onPress={submit} />
    </View>
  );
}
