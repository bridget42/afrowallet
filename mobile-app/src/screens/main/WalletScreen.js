// WalletScreen.js
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { walletService } from '../../services/api';
import { ScreenHeader, Card, Button, Badge, Divider } from '../../components/UI';
import { COLORS } from '../../utils/theme';
import { formatUGX } from '../../utils/helpers';

export function WalletScreen() {
  const navigation = useNavigation();
  const { user, wallet, updateBalance } = useAuth();
  const [linked, setLinked] = useState(user?.linkedAccounts || []);

  useEffect(() => {
    walletService.getBalance().then(r => { updateBalance(r.data.data.balance); }).catch(()=>{});
  }, []);

  return (
    <View style={{ flex:1, backgroundColor: COLORS.bg }}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Wallet</Text>
        <View style={styles.balCard}>
          <Text style={styles.balLabel}>AfroWallet Balance</Text>
          <Text style={styles.balAmt}>{formatUGX(wallet?.balance ?? user?.balance ?? 0)}</Text>
        </View>
        <View style={{ flexDirection:'row', gap:8, marginTop:14 }}>
          <TouchableOpacity style={styles.hBtn} onPress={() => navigation.navigate('TopUp')}><Text style={styles.hBtnText}>➕ Top Up</Text></TouchableOpacity>
          <TouchableOpacity style={styles.hBtn} onPress={() => navigation.navigate('Withdraw')}><Text style={styles.hBtnText}>🏧 Withdraw</Text></TouchableOpacity>
          <TouchableOpacity style={styles.hBtn} onPress={() => navigation.navigate('Send')}><Text style={styles.hBtnText}>💸 Send</Text></TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding:16, paddingBottom:40 }}>
        <Text style={styles.sectionLabel}>Linked Accounts</Text>
        {linked.length === 0
          ? <Card style={{ marginBottom:12 }}>
              <Text style={{ color: COLORS.muted, textAlign:'center', fontSize:14 }}>No linked accounts yet.</Text>
            </Card>
          : linked.map((a,i) => (
              <View key={i} style={styles.momoRow}>
                <View style={[styles.momoLogo, a.provider==='mtn_momo'?{backgroundColor:'#FFC107'}:a.provider==='airtel_money'?{backgroundColor:'#E50000'}:{backgroundColor:COLORS.primary}]}>
                  <Text style={{ color: a.provider==='mtn_momo'?'#333':'#fff', fontSize:11, fontWeight:'700' }}>
                    {a.provider==='mtn_momo'?'MTN':a.provider==='airtel_money'?'AIR':'BNK'}
                  </Text>
                </View>
                <View style={{ flex:1 }}>
                  <Text style={styles.momoName}>{a.provider==='mtn_momo'?'MTN Mobile Money':a.provider==='airtel_money'?'Airtel Money':'Bank Account'}</Text>
                  <Text style={styles.momoNum}>{a.number}</Text>
                </View>
                <Badge label="Active" type="green" />
              </View>
            ))
        }

        <Divider />
        <Text style={styles.sectionLabel}>Account Details</Text>
        <Card>
          <InfoRow label="Wallet ID"       value={user?.walletId}             mono />
          <InfoRow label="KYC Status"      value={user?.kycStatus || 'pending'} />
          <InfoRow label="Total Sent"      value={formatUGX(user?.totalSent     || 0)} red />
          <InfoRow label="Total Received"  value={formatUGX(user?.totalReceived || 0)} green />
        </Card>
      </ScrollView>
    </View>
  );
}

function InfoRow({ label, value, mono, red, green }) {
  return (
    <View style={{ flexDirection:'row', justifyContent:'space-between', paddingVertical:10, borderBottomWidth:1, borderBottomColor: COLORS.border }}>
      <Text style={{ color: COLORS.muted, fontSize:13 }}>{label}</Text>
      <Text style={[{ fontSize:13, fontWeight:'600', color: COLORS.text }, mono && { fontFamily:'monospace', fontSize:12 }, red && { color: COLORS.red }, green && { color: COLORS.green }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header:      { backgroundColor: COLORS.primary, paddingTop:52, paddingBottom:24, paddingHorizontal:20 },
  headerTitle: { color:'#fff', fontSize:20, fontWeight:'700', marginBottom:14 },
  balCard:     { backgroundColor:'rgba(255,255,255,.15)', borderRadius:14, padding:16, borderWidth:1, borderColor:'rgba(255,255,255,.2)' },
  balLabel:    { color:'rgba(255,255,255,.7)', fontSize:12 },
  balAmt:      { color:'#fff', fontSize:26, fontWeight:'700', marginTop:4 },
  hBtn:        { flex:1, backgroundColor:'rgba(255,255,255,.15)', borderRadius:10, paddingVertical:9, alignItems:'center', borderWidth:1, borderColor:'rgba(255,255,255,.2)' },
  hBtnText:    { color:'#fff', fontSize:12, fontWeight:'600' },
  sectionLabel:{ fontSize:12, fontWeight:'600', color: COLORS.muted, textTransform:'uppercase', letterSpacing:.5, marginBottom:10 },
  momoRow:     { flexDirection:'row', alignItems:'center', gap:12, padding:14, backgroundColor: COLORS.card, borderRadius:12, marginBottom:8 },
  momoLogo:    { width:40, height:40, borderRadius:10, justifyContent:'center', alignItems:'center' },
  momoName:    { fontSize:14, fontWeight:'500', color: COLORS.text },
  momoNum:     { fontSize:12, color: COLORS.muted, marginTop:2 },
});

export default WalletScreen;
