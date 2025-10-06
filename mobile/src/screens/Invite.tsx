import React from 'react';
import { View, Text } from 'react-native';

export default function Invite({ route }: any) {
  const { referralCode } = route.params || { referralCode: '' };
  return (
    <View style={{ flex:1, padding:16, gap:12 }}>
      <Text style={{ fontSize:16 }}>Twój kod polecający:</Text>
      <Text style={{ fontSize:28, fontWeight:'bold' }}>{referralCode || '—'}</Text>
      <Text>Udostępnij znajomym. Gdy się zarejestrują z tym kodem, dostaniesz +50 pkt oraz +20% z ich punktów przez 6 miesięcy.</Text>
    </View>
  );
}
