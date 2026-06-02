import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen        from '../screens/main/HomeScreen';
import SendScreen        from '../screens/main/SendScreen';
import ScanScreen        from '../screens/main/ScanScreen';
import MyQRScreen        from '../screens/main/MyQRScreen';
import HistoryScreen     from '../screens/main/HistoryScreen';
import WalletScreen      from '../screens/main/WalletScreen';
import SettingsScreen    from '../screens/main/SettingsScreen';
import TopUpScreen       from '../screens/main/TopUpScreen';
import WithdrawScreen    from '../screens/main/WithdrawScreen';
import ConfirmSendScreen from '../screens/main/ConfirmSendScreen';
import SuccessScreen     from '../screens/main/SuccessScreen';
import { COLORS }        from '../utils/theme';

const Tab   = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const tabIcon = (label) => {
  const icons = { Home:'🏠', Scan:'📷', QR:'🔲', History:'📋', Settings:'⚙️' };
  return ({ focused }) => (
    <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{icons[label]}</Text>
  );
};

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor:   COLORS.primary,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: {
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
          backgroundColor: COLORS.card,
          borderTopColor: COLORS.border,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '500' },
      }}
    >
      <Tab.Screen name="Home"     component={HomeScreen}    options={{ tabBarIcon: tabIcon('Home') }} />
      <Tab.Screen name="Scan"     component={ScanScreen}    options={{ tabBarIcon: tabIcon('Scan') }} />
      <Tab.Screen name="QR"       component={MyQRScreen}    options={{ tabBarLabel:'My QR', tabBarIcon: tabIcon('QR') }} />
      <Tab.Screen name="History"  component={HistoryScreen} options={{ tabBarIcon: tabIcon('History') }} />
      <Tab.Screen name="Settings" component={SettingsScreen}options={{ tabBarIcon: tabIcon('Settings') }} />
    </Tab.Navigator>
  );
}

export default function MainNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs"        component={TabNavigator} />
      <Stack.Screen name="Send"        component={SendScreen} />
      <Stack.Screen name="ConfirmSend" component={ConfirmSendScreen} />
      <Stack.Screen name="Success"     component={SuccessScreen} />
      <Stack.Screen name="TopUp"       component={TopUpScreen} />
      <Stack.Screen name="Withdraw"    component={WithdrawScreen} />
      <Stack.Screen name="Wallet"      component={WalletScreen} />
    </Stack.Navigator>
  );
}
