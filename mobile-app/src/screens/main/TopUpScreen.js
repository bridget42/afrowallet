// TopUpScreen.js
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { ScreenHeader, Input, Button, Alert } from '../../components/UI';
import { paymentService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../utils/theme';
import { formatUGX } from '../../utils/helpers';

const PROVIDERS = [
  { id:'mtn_momo',    label:'MTN Mobile Money', short:'MTN', bg:'#FFC107', color:'#333' },
  { id:'airtel_money',label:'Airtel Money',      short:'AIR', bg:'#E50000', color:'#fff' },
];
const QUICK = [10000,20000,50000,100000,200000,500000];

export function TopUpScreen({ navigation }) {
  const { updateBalance } = useAuth();
  const [provider,setProvider]= useState('');
  const [number,  setNumber]  = useState('');
  const [amount,  setAmount]  = useState('');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState('');

  const submit = async () => {
    setError(''); setSuccess('');
    if (!provider) return setError('Select a mobile money provider.');
    if (!number.trim()) return setError('Enter your mobile money number.');
    const amt = parseInt(amount);
    if (!amt || amt < 1000) return setError('Minimum deposit is UGX 1,000.');

    setLoading(true);
    try {
      const res = await paymentService.deposit({ provider, phoneNumber: number, amount: amt });
      updateBalance(res.data?.data?.newBalance);
      setSuccess(`✅ UGX ${amt.toLocaleString()} deposited successfully!`);
      setAmount(''); setNumber('');
    } catch (err) {
      setError(err.response?.data?.message || 'Deposit failed.');
    } finally { setLoading(false); }
  };

  return (
    <View style={{ flex:1, backgroundColor: COLORS.bg }}>
      <ScreenHeader title="Top Up Wallet" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding:16, paddingBottom:40 }}>
        <Alert type="error"   message={error} />
        <Alert type="success" message={success} />

        <Text style={styles.sLabel}>Select Provider</Text>
        {PROVIDERS.map(p => (
          <TouchableOpacity key={p.id} style={[styles.provRow, provider===p.id && styles.provSelected]}
            onPress={() => setProvider(p.id)}>
            <View style={[styles.logo, { backgroundColor: p.bg }]}>
              <Text style={{ color: p.color, fontWeight:'700', fontSize:11 }}>{p.short}</Text>
            </View>
            <Text style={styles.provName}>{p.label}</Text>
            <Text style={{ fontSize:18 }}>{provider===p.id ? '✅' : '⬜'}</Text>
          </TouchableOpacity>
        ))}

        <Input label="Mobile Money Number" placeholder="0700000000" value={number}
          onChangeText={setNumber} keyboardType="phone-pad" style={{ marginTop:12 }} />

        <Input label="Amount (UGX)" placeholder="Enter amount" value={amount}
          onChangeText={setAmount} keyboardType="numeric" />
        <View style={styles.quickRow}>
          {QUICK.map(v => (
            <TouchableOpacity key={v} style={styles.qChip} onPress={() => setAmount(String(v))}>
              <Text style={styles.qChipText}>{v>=1000?(v/1000)+'K':v}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Button title="Deposit ➕" onPress={submit} loading={loading} variant="success" style={{ marginTop:16 }} />
      </ScrollView>
    </View>
  );
}

// ── WithdrawScreen ────────────────────────────────────────────────────────────
export function WithdrawScreen({ navigation }) {
  const { wallet, user, updateBalance } = useAuth();
  const [provider,setProvider]= useState('');
  const [number,  setNumber]  = useState('');
  const [amount,  setAmount]  = useState('');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState('');

  const submit = async () => {
    setError(''); setSuccess('');
    if (!provider) return setError('Select a provider.');
    if (!number.trim()) return setError('Enter your mobile money number.');
    const amt = parseInt(amount);
    if (!amt || amt < 1000) return setError('Minimum withdrawal is UGX 1,000.');
    if (amt > (wallet?.balance ?? 0)) return setError('Insufficient balance.');

    setLoading(true);
    try {
      const res = await paymentService.withdraw({ provider, phoneNumber: number, amount: amt });
      updateBalance(res.data?.data?.newBalance);
      setSuccess(`✅ UGX ${amt.toLocaleString()} withdrawn successfully!`);
      setAmount(''); setNumber('');
    } catch (err) {
      setError(err.response?.data?.message || 'Withdrawal failed.');
    } finally { setLoading(false); }
  };

  return (
    <View style={{ flex:1, backgroundColor: COLORS.bg }}>
      <ScreenHeader title="Withdraw Money" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding:16, paddingBottom:40 }}>
        <View style={styles.balBanner}>
          <Text style={{ color: COLORS.muted, fontSize:13 }}>Available balance</Text>
          <Text style={{ color: COLORS.green, fontWeight:'700', fontSize:16 }}>{formatUGX(wallet?.balance ?? 0)}</Text>
        </View>
        <Alert type="error"   message={error} />
        <Alert type="success" message={success} />

        <Text style={styles.sLabel}>Withdraw To</Text>
        {PROVIDERS.map(p => (
          <TouchableOpacity key={p.id} style={[styles.provRow, provider===p.id && styles.provSelected]}
            onPress={() => setProvider(p.id)}>
            <View style={[styles.logo, { backgroundColor: p.bg }]}>
              <Text style={{ color: p.color, fontWeight:'700', fontSize:11 }}>{p.short}</Text>
            </View>
            <Text style={styles.provName}>{p.label}</Text>
            <Text style={{ fontSize:18 }}>{provider===p.id ? '✅' : '⬜'}</Text>
          </TouchableOpacity>
        ))}

        <Input label="Mobile Money Number" placeholder="0700000000" value={number}
          onChangeText={setNumber} keyboardType="phone-pad" style={{ marginTop:12 }} />
        <Input label="Amount (UGX)" placeholder="Enter amount" value={amount}
          onChangeText={setAmount} keyboardType="numeric" />

        <Button title="Withdraw 🏧" onPress={submit} loading={loading} variant="danger" style={{ marginTop:16 }} />
      </ScrollView>
    </View>
  );
}

// ── SettingsScreen ────────────────────────────────────────────────────────────
export function SettingsScreen() {
  const { user, logout } = useAuth();
  return (
    <View style={{ flex:1, backgroundColor: COLORS.bg }}>
      <View style={[styles.header2, { backgroundColor: COLORS.primary, paddingTop:52, paddingBottom:20, paddingHorizontal:20 }]}>
        <Text style={{ color:'#fff', fontSize:20, fontWeight:'700' }}>Settings</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding:16, paddingBottom:40 }}>
        <View style={styles.profileBox}>
          <View style={styles.profileAvatar}>
            <Text style={{ color: COLORS.primary, fontWeight:'700', fontSize:22 }}>
              {(user?.fullName||'').split(' ').map(w=>w[0]).join('').substring(0,2).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.profileName}>{user?.fullName}</Text>
          <Text style={styles.profilePhone}>{user?.phone}</Text>
          <View style={styles.kycBadge}>
            <Text style={{ color: COLORS.green, fontSize:12, fontWeight:'600' }}>
              KYC: {user?.kycStatus || 'pending'}
            </Text>
          </View>
        </View>

        <View style={styles.menuCard}>
          {[
            { icon:'👤', label:'Edit Profile' },
            { icon:'🔑', label:'Change Password' },
            { icon:'🔔', label:'Notifications' },
            { icon:'🏦', label:'Linked Accounts' },
          ].map(item => (
            <TouchableOpacity key={item.label} style={styles.menuRow}>
              <Text style={{ fontSize:20 }}>{item.icon}</Text>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Text style={{ color: COLORS.muted }}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.menuCard, { marginTop:12 }]}>
          <TouchableOpacity style={styles.menuRow}>
            <Text style={{ fontSize:20 }}>🏛️</Text>
            <Text style={styles.menuLabel}>Compliance & Legal</Text>
            <Text style={{ color: COLORS.muted }}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuRow}>
            <Text style={{ fontSize:20 }}>🔒</Text>
            <Text style={styles.menuLabel}>Privacy & Security</Text>
            <Text style={{ color: COLORS.muted }}>›</Text>
          </TouchableOpacity>
        </View>

        <Button title="Sign Out" variant="danger" onPress={logout} style={{ marginTop:20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sLabel:      { fontSize:13, fontWeight:'600', color: COLORS.muted, marginBottom:10 },
  provRow:     { flexDirection:'row', alignItems:'center', gap:12, padding:14, backgroundColor: COLORS.card, borderRadius:12, borderWidth:1.5, borderColor: COLORS.border, marginBottom:8 },
  provSelected:{ borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  logo:        { width:40, height:40, borderRadius:10, justifyContent:'center', alignItems:'center' },
  provName:    { flex:1, fontSize:14, fontWeight:'500', color: COLORS.text },
  quickRow:    { flexDirection:'row', gap:8, flexWrap:'wrap', marginBottom:4 },
  qChip:       { paddingHorizontal:14, paddingVertical:6, borderRadius:20, borderWidth:1.5, borderColor: COLORS.border, backgroundColor: COLORS.card },
  qChipText:   { fontSize:13, color: COLORS.text },
  balBanner:   { flexDirection:'row', justifyContent:'space-between', alignItems:'center', backgroundColor: COLORS.card, borderRadius:12, padding:14, marginBottom:14 },
  profileBox:  { alignItems:'center', paddingVertical:20 },
  profileAvatar:{ width:72, height:72, borderRadius:36, backgroundColor: COLORS.primaryLight, justifyContent:'center', alignItems:'center', marginBottom:10 },
  profileName: { fontSize:18, fontWeight:'700', color: COLORS.text },
  profilePhone:{ fontSize:14, color: COLORS.muted, marginTop:4 },
  kycBadge:    { backgroundColor: COLORS.greenLight, paddingHorizontal:16, paddingVertical:4, borderRadius:20, marginTop:8 },
  menuCard:    { backgroundColor: COLORS.card, borderRadius:14, overflow:'hidden', shadowColor:'#000', shadowOffset:{width:0,height:2}, shadowOpacity:.05, shadowRadius:8, elevation:2 },
  menuRow:     { flexDirection:'row', alignItems:'center', gap:14, padding:16, borderBottomWidth:1, borderBottomColor: COLORS.border },
  menuLabel:   { flex:1, fontSize:15, color: COLORS.text },
  header2:     {},
});

export default SettingsScreen;
