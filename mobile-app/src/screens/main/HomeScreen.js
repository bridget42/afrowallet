import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { txService, walletService } from '../../services/api';
import { SectionHeader } from '../../components/UI';
import { COLORS, RADIUS, SHADOW } from '../../utils/theme';
import { formatUGX, formatShortDate, getInitials } from '../../utils/helpers';

const QUICK = [
  { label:'Send',     icon:'💸', screen:'Send',     color: COLORS.primaryLight },
  { label:'My QR',   icon:'🔲', screen:'QR',        color: COLORS.primaryLight },
  { label:'Scan',    icon:'📷', screen:'Scan',      color: '#FFF3E0' },
  { label:'Top Up',  icon:'➕', screen:'TopUp',     color: COLORS.greenLight },
  { label:'Withdraw',icon:'🏧', screen:'Withdraw',  color: COLORS.redLight },
  { label:'History', icon:'📋', screen:'History',   color: COLORS.primaryLight },
  { label:'Wallet',  icon:'👛', screen:'Wallet',    color: COLORS.greenLight },
  { label:'Settings',icon:'⚙️', screen:'Settings',  color: '#FFF3E0' },
];

export default function HomeScreen({ navigation }) {
  const { user, wallet, updateBalance } = useAuth();
  const [txs,       setTxs]       = useState([]);
  const [summary,   setSummary]   = useState({ totalSent:0, totalReceived:0 });
  const [refreshing,setRefreshing]= useState(false);

  const load = async () => {
    try {
      const [walRes, txRes, sumRes] = await Promise.all([
        walletService.getBalance(),
        txService.getAll({ limit:5 }),
        txService.getSummary({ period:'month' }),
      ]);
      updateBalance(walRes.data.data.balance);
      setTxs(txRes.data.data.transactions || []);
      setSummary(sumRes.data.data);
    } catch {}
  };

  useFocusEffect(useCallback(() => { load(); }, []));
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
    >
      {/* Hero header */}
      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.greeting}>Good day,</Text>
            <Text style={styles.name}>{user?.fullName?.split(' ')[0]} 👋</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={styles.avatarBtn}>
            <Text style={styles.avatarText}>{getInitials(user?.fullName)}</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.balanceCard}>
          <Text style={styles.balLabel}>AfroWallet Balance</Text>
          <Text style={styles.balAmount}>{formatUGX(wallet?.balance ?? user?.balance ?? 0)}</Text>
        </View>
      </View>

      <View style={styles.body}>
        {/* Quick actions */}
        <View style={styles.qaGrid}>
          {QUICK.map(q => (
            <TouchableOpacity key={q.label} style={styles.qaBtn}
              onPress={() => navigation.navigate(q.screen)}>
              <View style={[styles.qaIcon, { backgroundColor: q.color }]}>
                <Text style={{ fontSize:20 }}>{q.icon}</Text>
              </View>
              <Text style={styles.qaLabel}>{q.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Sent this month</Text>
            <Text style={[styles.statVal, { color: COLORS.red }]}>− {formatUGX(summary.totalSent)}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Received this month</Text>
            <Text style={[styles.statVal, { color: COLORS.green }]}>+ {formatUGX(summary.totalReceived)}</Text>
          </View>
        </View>

        {/* Recent transactions */}
        <SectionHeader title="Recent Transactions" action="See all →" onAction={() => navigation.navigate('History')} />

        <View style={styles.txCard}>
          {txs.length === 0
            ? <View style={styles.txEmpty}>
                <Text style={{ fontSize:32, marginBottom:8 }}>📭</Text>
                <Text style={{ color: COLORS.muted, textAlign:'center' }}>No transactions yet.</Text>
              </View>
            : txs.map(tx => <TxRow key={tx._id} tx={tx} userPhone={user?.phone} />)
          }
        </View>
      </View>
    </ScrollView>
  );
}

function TxRow({ tx, userPhone }) {
  const isSent = tx.direction === 'sent' || tx.type === 'withdrawal';
  const isDeposit = tx.type === 'deposit';
  const icon = isDeposit ? '📲' : tx.type === 'withdrawal' ? '🏧' : isSent ? '📤' : '📥';
  const name = isDeposit ? 'Mobile Money Top-up'
    : tx.type === 'withdrawal' ? 'Withdrawal'
    : isSent ? (tx.receiver || 'Unknown') : (tx.sender || 'Unknown');
  const color = isDeposit ? COLORS.green : tx.type === 'withdrawal' ? COLORS.amber : isSent ? COLORS.red : COLORS.green;
  const prefix = (!isSent || isDeposit) ? '+ ' : '− ';

  return (
    <View style={styles.txRow}>
      <View style={[styles.txIcon, { backgroundColor: isDeposit ? COLORS.primaryLight : isSent ? COLORS.redLight : COLORS.greenLight }]}>
        <Text style={{ fontSize:18 }}>{icon}</Text>
      </View>
      <View style={{ flex:1 }}>
        <Text style={styles.txName}>{name}</Text>
        <Text style={styles.txDate}>{formatShortDate(tx.createdAt)}</Text>
      </View>
      <Text style={[styles.txAmt, { color }]}>{prefix}{formatUGX(tx.amount)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex:1, backgroundColor: COLORS.bg },
  container: { flexGrow:1, paddingBottom:32 },
  hero: { backgroundColor: COLORS.primary, padding:20, paddingTop:52, paddingBottom:44 },
  heroTop: { flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:18 },
  greeting: { color:'rgba(255,255,255,.75)', fontSize:13 },
  name:     { color:'#fff', fontSize:20, fontWeight:'700', marginTop:2 },
  avatarBtn:{ width:40, height:40, borderRadius:20, backgroundColor:'rgba(255,255,255,.2)', justifyContent:'center', alignItems:'center' },
  avatarText:{ color:'#fff', fontWeight:'700', fontSize:14 },
  balanceCard:{ backgroundColor:'rgba(255,255,255,.15)', borderRadius:16, padding:18, borderWidth:1, borderColor:'rgba(255,255,255,.2)' },
  balLabel:  { color:'rgba(255,255,255,.7)', fontSize:12, marginBottom:4 },
  balAmount: { color:'#fff', fontSize:28, fontWeight:'700', letterSpacing:-0.5 },
  body: { marginTop:-22, paddingHorizontal:16, paddingTop:0, position:'relative', zIndex:2 },
  qaGrid: { backgroundColor: COLORS.card, borderRadius:18, padding:14, ...SHADOW.sm, display:'flex', flexDirection:'row', flexWrap:'wrap', marginBottom:14 },
  qaBtn: { width:'25%', alignItems:'center', paddingVertical:10, gap:6 },
  qaIcon:{ width:46, height:46, borderRadius:14, justifyContent:'center', alignItems:'center' },
  qaLabel:{ fontSize:11, fontWeight:'500', color: COLORS.text },
  statsRow:{ flexDirection:'row', gap:10, marginBottom:16 },
  statCard:{ flex:1, backgroundColor: COLORS.card, borderRadius:14, padding:14, ...SHADOW.sm },
  statLabel:{ fontSize:11, color: COLORS.muted, fontWeight:'500' },
  statVal:  { fontSize:15, fontWeight:'700', marginTop:4 },
  txCard: { backgroundColor: COLORS.card, borderRadius:14, overflow:'hidden', ...SHADOW.sm },
  txEmpty:{ padding:28, alignItems:'center' },
  txRow: { flexDirection:'row', alignItems:'center', gap:12, padding:14, borderBottomWidth:1, borderBottomColor: COLORS.border },
  txIcon:{ width:42, height:42, borderRadius:13, justifyContent:'center', alignItems:'center', flexShrink:0 },
  txName:{ fontSize:14, fontWeight:'500', color: COLORS.text },
  txDate:{ fontSize:12, color: COLORS.muted, marginTop:2 },
  txAmt: { fontSize:14, fontWeight:'700' },
});
