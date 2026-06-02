import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { ScreenHeader, Input, Button, Alert, Card, Divider } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';
import { COLORS, RADIUS } from '../../utils/theme';
import { formatUGX, normalizePhone, getInitials } from '../../utils/helpers';

const RECENTS = [
  { name:'Kirabo Apio',     phone:'+256781200300', initials:'KA', color: COLORS.primaryLight },
  { name:'David Ssekandi',  phone:'+256704500600', initials:'DS', color:'#FFF3E0' },
  { name:'Fatuma Nankya',   phone:'+256700100200', initials:'FN', color: COLORS.greenLight },
];

const QUICK_AMTS = [5000, 10000, 50000, 100000, 200000, 500000];

export default function SendScreen({ navigation }) {
  const { wallet, user } = useAuth();
  const [step,      setStep]      = useState('recipient'); // recipient | amount
  const [recipient, setRecipient] = useState(null);
  const [phone,     setPhone]     = useState('');
  const [amount,    setAmount]    = useState('');

  const selectRecipient = (r) => { setRecipient(r); setStep('amount'); };

  const handleManualLookup = () => {
    if (!phone.trim()) return;
    const norm = normalizePhone(phone);
    selectRecipient({ name: norm, phone: norm, initials: '?', color: COLORS.primaryLight });
  };

  const addDigit = (d) => {
    if (amount.length >= 9) return;
    setAmount(a => (a === '0' ? d : a + d));
  };
  const delDigit  = () => setAmount(a => a.slice(0,-1) || '');
  const setQuick  = (v) => setAmount(String(v));

  const proceed = () => {
    const amt = parseInt(amount);
    if (!amt || amt < 500) return;
    navigation.navigate('ConfirmSend', { recipient, amount: amt });
  };

  if (step === 'amount') return (
    <View style={{ flex:1, backgroundColor: COLORS.bg }}>
      <ScreenHeader title="Send Money" onBack={() => setStep('recipient')} />
      <View style={styles.recipientRow}>
        <View style={[styles.recAvatar, { backgroundColor: recipient.color }]}>
          <Text style={{ fontWeight:'700', color: COLORS.primary }}>{recipient.initials || getInitials(recipient.name)}</Text>
        </View>
        <View>
          <Text style={styles.recName}>{recipient.name}</Text>
          <Text style={styles.recPhone}>{recipient.phone}</Text>
        </View>
        <TouchableOpacity onPress={() => setStep('recipient')} style={styles.changeBtn}>
          <Text style={styles.changeTxt}>Change</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.amountDisplay}>
        <Text style={styles.amtCurrency}>UGX</Text>
        <Text style={styles.amtValue}>{parseInt(amount||0).toLocaleString()}</Text>
        <Text style={styles.amtAvail}>Available: {formatUGX(wallet?.balance ?? 0)}</Text>
      </View>

      <View style={styles.quickAmts}>
        {QUICK_AMTS.map(v => (
          <TouchableOpacity key={v} style={styles.qaBubble} onPress={() => setQuick(v)}>
            <Text style={styles.qaText}>{v >= 1000 ? (v/1000)+'K' : v}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.numpad}>
        {['1','2','3','4','5','6','7','8','9','000','0','⌫'].map(k => (
          <TouchableOpacity key={k} style={styles.key}
            onPress={() => k === '⌫' ? delDigit() : addDigit(k)}>
            <Text style={styles.keyText}>{k}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={{ padding:16 }}>
        <Button title="Continue →" onPress={proceed} disabled={!amount || parseInt(amount)<500} />
      </View>
    </View>
  );

  return (
    <View style={{ flex:1, backgroundColor: COLORS.bg }}>
      <ScreenHeader title="Send Money" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding:16 }}>
        <Card style={{ marginBottom:14 }}>
          <View style={{ flexDirection:'row', justifyContent:'space-between' }}>
            <Text style={{ color: COLORS.muted, fontSize:13 }}>Your balance</Text>
            <Text style={{ fontWeight:'700', color: COLORS.green }}>{formatUGX(wallet?.balance ?? 0)}</Text>
          </View>
        </Card>

        <Text style={styles.sectionLbl}>Recent Contacts</Text>
        {RECENTS.map(r => (
          <TouchableOpacity key={r.phone} style={styles.contactRow} onPress={() => selectRecipient(r)}>
            <View style={[styles.recAvatar, { backgroundColor: r.color }]}>
              <Text style={{ fontWeight:'700', color: COLORS.primary }}>{r.initials}</Text>
            </View>
            <View style={{ flex:1 }}>
              <Text style={styles.recName}>{r.name}</Text>
              <Text style={styles.recPhone}>{r.phone}</Text>
            </View>
            <Text style={{ color: COLORS.muted }}>›</Text>
          </TouchableOpacity>
        ))}

        <Text style={[styles.sectionLbl, { marginTop:20 }]}>Or Enter Phone Number</Text>
        <Card>
          <Input
            label="Recipient Phone"
            placeholder="0700000000 or +256700000000"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
          <Button title="Look Up Recipient →" onPress={handleManualLookup} variant="outline" />
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionLbl:   { fontSize:12, fontWeight:'600', color: COLORS.muted, textTransform:'uppercase', letterSpacing:.5, marginBottom:10 },
  contactRow:   { flexDirection:'row', alignItems:'center', gap:12, padding:14, backgroundColor: COLORS.card, borderRadius:14, marginBottom:8 },
  recAvatar:    { width:44, height:44, borderRadius:22, justifyContent:'center', alignItems:'center' },
  recName:      { fontSize:14, fontWeight:'600', color: COLORS.text },
  recPhone:     { fontSize:12, color: COLORS.muted, marginTop:2 },
  changeBtn:    { marginLeft:'auto' },
  changeTxt:    { color: COLORS.primary, fontSize:13 },
  recipientRow: { flexDirection:'row', alignItems:'center', gap:12, padding:16, backgroundColor: COLORS.card, borderBottomWidth:1, borderBottomColor: COLORS.border },
  amountDisplay:{ alignItems:'center', paddingVertical:28 },
  amtCurrency:  { fontSize:16, color: COLORS.muted, fontWeight:'500' },
  amtValue:     { fontSize:44, fontWeight:'700', letterSpacing:-2, color: COLORS.text },
  amtAvail:     { fontSize:13, color: COLORS.muted, marginTop:6 },
  quickAmts:    { flexDirection:'row', flexWrap:'wrap', gap:8, justifyContent:'center', paddingHorizontal:16, marginBottom:12 },
  qaBubble:     { paddingHorizontal:18, paddingVertical:7, borderRadius:20, borderWidth:1.5, borderColor: COLORS.border, backgroundColor: COLORS.card },
  qaText:       { fontSize:13, color: COLORS.text },
  numpad:       { flexDirection:'row', flexWrap:'wrap', borderTopWidth:1, borderTopColor: COLORS.border },
  key:          { width:'33.33%', paddingVertical:18, alignItems:'center', borderRightWidth:1, borderRightColor: COLORS.border, borderBottomWidth:1, borderBottomColor: COLORS.border },
  keyText:      { fontSize:22, fontWeight:'500', color: COLORS.text },
});
