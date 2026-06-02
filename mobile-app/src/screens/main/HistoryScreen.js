import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { txService } from '../../services/api';
import { COLORS } from '../../utils/theme';
import { formatUGX, formatDate } from '../../utils/helpers';

const FILTERS = ['all','sent','received'];
const PERIODS  = [
  { label:'All',   value:'all'   },
  { label:'Today', value:'today' },
  { label:'Week',  value:'week'  },
  { label:'Month', value:'month' },
];

export default function HistoryScreen() {
  const { user } = useAuth();
  const [txs,       setTxs]       = useState([]);
  const [filter,    setFilter]    = useState('all');
  const [period,    setPeriod]    = useState('all');
  const [loading,   setLoading]   = useState(true);
  const [refreshing,setRefreshing]= useState(false);

  const load = async () => {
    try {
      const params = { limit:50 };
      if (filter !== 'all') params.type = filter === 'sent' ? 'transfer,withdrawal' : 'transfer,deposit';
      const res = await txService.getAll(params);
      setTxs(res.data.data.transactions || []);
    } catch {}
    setLoading(false);
  };

  useFocusEffect(useCallback(() => { setLoading(true); load(); }, [filter, period]));
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const renderItem = ({ item: tx }) => {
    const isSent = tx.direction === 'sent' || tx.type === 'withdrawal';
    const isDeposit = tx.type === 'deposit';
    const icon   = isDeposit ? '📲' : tx.type === 'withdrawal' ? '🏧' : isSent ? '📤' : '📥';
    const name   = isDeposit ? 'Mobile Money Top-up'
      : tx.type === 'withdrawal' ? 'Withdrawal'
      : isSent ? (tx.receiver || 'Unknown') : (tx.sender || 'Unknown');
    const color  = isDeposit ? COLORS.green : tx.type === 'withdrawal' ? COLORS.amber : isSent ? COLORS.red : COLORS.green;
    const bgCol  = isDeposit ? COLORS.primaryLight : isSent ? COLORS.redLight : COLORS.greenLight;
    const prefix = (!isSent || isDeposit) ? '+' : '−';

    return (
      <View style={styles.txRow}>
        <View style={[styles.txIcon, { backgroundColor: bgCol }]}>
          <Text style={{ fontSize:20 }}>{icon}</Text>
        </View>
        <View style={{ flex:1 }}>
          <Text style={styles.txName}>{name}</Text>
          <Text style={styles.txDate}>{formatDate(tx.createdAt)}</Text>
          {tx.description ? <Text style={styles.txDesc}>{tx.description}</Text> : null}
        </View>
        <View style={{ alignItems:'flex-end' }}>
          <Text style={[styles.txAmt, { color }]}>{prefix} {formatUGX(tx.amount)}</Text>
          <Text style={styles.txRef}>{tx.reference?.substring(0,14)}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex:1, backgroundColor: COLORS.bg }}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Transaction History</Text>
      </View>

      {/* Filter chips */}
      <View style={styles.filtersWrap}>
        <View style={styles.filterRow}>
          {FILTERS.map(f => (
            <TouchableOpacity key={f} style={[styles.chip, filter===f && styles.chipActive]} onPress={() => setFilter(f)}>
              <Text style={[styles.chipText, filter===f && styles.chipTextActive]}>
                {f.charAt(0).toUpperCase()+f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={[styles.filterRow, { marginTop:6 }]}>
          {PERIODS.map(p => (
            <TouchableOpacity key={p.value} style={[styles.chip, period===p.value && styles.chipActive]} onPress={() => setPeriod(p.value)}>
              <Text style={[styles.chipText, period===p.value && styles.chipTextActive]}>{p.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {loading
        ? <View style={styles.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>
        : <FlatList
            data={txs}
            keyExtractor={item => item._id}
            renderItem={renderItem}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
            contentContainerStyle={{ padding:16, paddingBottom:40 }}
            ItemSeparatorComponent={() => <View style={{ height:8 }} />}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={{ fontSize:40, marginBottom:10 }}>📭</Text>
                <Text style={{ color: COLORS.muted, textAlign:'center' }}>No transactions found.</Text>
              </View>
            }
          />
      }
    </View>
  );
}

const styles = StyleSheet.create({
  header:     { backgroundColor: COLORS.primary, paddingTop:52, paddingBottom:16, paddingHorizontal:20 },
  headerTitle:{ color:'#fff', fontSize:20, fontWeight:'700' },
  filtersWrap:{ backgroundColor: COLORS.card, padding:12, borderBottomWidth:1, borderBottomColor: COLORS.border },
  filterRow:  { flexDirection:'row', gap:8, flexWrap:'wrap' },
  chip:       { paddingHorizontal:14, paddingVertical:6, borderRadius:20, borderWidth:1.5, borderColor: COLORS.border, backgroundColor: COLORS.card },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText:   { fontSize:13, fontWeight:'500', color: COLORS.muted },
  chipTextActive:{ color:'#fff' },
  center:     { flex:1, justifyContent:'center', alignItems:'center' },
  empty:      { alignItems:'center', padding:40 },
  txRow:      { flexDirection:'row', alignItems:'flex-start', gap:12, backgroundColor: COLORS.card, borderRadius:14, padding:14 },
  txIcon:     { width:44, height:44, borderRadius:14, justifyContent:'center', alignItems:'center', flexShrink:0, marginTop:2 },
  txName:     { fontSize:14, fontWeight:'600', color: COLORS.text },
  txDate:     { fontSize:12, color: COLORS.muted, marginTop:2 },
  txDesc:     { fontSize:11, color: COLORS.muted, marginTop:2, fontStyle:'italic' },
  txAmt:      { fontSize:14, fontWeight:'700' },
  txRef:      { fontSize:10, color: COLORS.muted, marginTop:2, fontFamily:'monospace' },
});
