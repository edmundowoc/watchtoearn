import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Login from './src/screens/Login';
import Home from './src/screens/Home';
import Redeem from './src/screens/Redeem';
import Payout from './src/screens/Payout';
import Invite from './src/screens/Invite';
import { getToken } from './src/lib/session';

const Stack = createNativeStackNavigator();

export default function App() {
  const [initial, setInitial] = useState<'Login'|'Home'>('Login');
  useEffect(() => {
    (async () => {
      const t = await getToken();
      setInitial(t ? 'Home' : 'Login');
    })();
  }, []);
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={initial}>
        <Stack.Screen name="Login" component={Login} options={{ title: 'Zaloguj się' }} />
        <Stack.Screen name="Home" component={Home} options={{ title: 'WatchToEarn' }} />
        <Stack.Screen name="Redeem" component={Redeem} options={{ title: 'Odbierz kod' }} />
        <Stack.Screen name="Payout" component={Payout} options={{ title: 'Wypłata' }} />
        <Stack.Screen name="Invite" component={Invite} options={{ title: 'Zaproszenia' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
