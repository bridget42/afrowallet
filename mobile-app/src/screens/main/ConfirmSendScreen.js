// ConfirmSendScreen.js
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { ScreenHeader, Button, Alert, Divider } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';
import { paymentService } from '../../services/api';
import { COLORS } from '../../utils/theme';
import { formatUGX, getInitials } from '../../utils/helpers';

export function ConfirmSendScreen({ navigation, route }) {
  const { recipient, amount } = route.params;
  const { updateBalance } = useAuth();
  const [pin,     setPin]     = useState('');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const confirm = async () => {
    if (pin.length < 4) return setError('Enter your PIN to confirm.');
    setLoading(true); setError('');
    try {
      const res = await paymentService.transfer({
        receiverPhone: recipient.phone,
        amount,
        channel: 'phone_number',
      });
      updateBalance(res.data.data.newBalance);
      navigation.replace('Success', {
        amount,
        recipient,
        reference: res.data.data.reference,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Transfer failed. Try again.');
      setPin('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex:1, backgroundColor: COLORS.bg }}>
      <ScreenHeader title="Confirm Payment" onBack={() => navigation.goBack()} />
      <View style={{ padding:16 }}>
        <Alert type="error" message={error} />

        {/* Recipient */}
        <View style={styles.recipCard}>
          <View style={styles.avatar}>
            <Text style={{ fontWeight:'700', color: COLORS.primary, fontSize:18 }}>
              {getInitials(recipient.name)}
            </Text>
          </View>
          <View>
            <Text style={styles.recName}>{recipient.name}</Text>
            <Text style={styles.recPhone}>{recipient.phone}</Text>
          </View>
        </View>

        {/* Summary */}
        <View style={styles.summaryCard}>
          <Row label="Amount"     value={formatUGX(amount)} />
          <Row label="Fee"        value="FREE" valueColor={COLORS.green} />
          <Divider />
          <Row label="Total deducted" value={formatUGX(amount)} bold />
        </View>

        {/* PIN */}
        <Text style={styles.pinLabel}>Enter your PIN to confirm</Text>
        <View style={styles.pinDots}>
          {[0,1,2,3,4,5].map(i => (
            <View key={i} style={[styles.dot, i < pin.length && styles.dotFilled]} />
          ))}
        </View>
        <View style={styles.numpad}>
          {['1','2','3','4','5','6','7','8','9','','0','⌫'].map((k,i) => (
            <TouchableOpacity key={i} style={[styles.key, !k && styles.keyDisabled]}
              onPress={() => {
                if (!k) return;
                if (k === '⌫') setPin(p => p.slice(0,-1));
                else if (pin.length < 6) setPin(p => p + k);
              }}
              disabled={!k}
            >
              <Text style={styles.keyText}>{k}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Button title="Confirm & Send 💸" onPress={confirm} loading={loading} style={{ marginTop:12 }} />
      </View>
    </View>
  );
}

function Row({ label, value, bold, valueColor }) {
  return (
    <View style={{ flexDirection:'row', justifyContent:'space-between', marginBottom:10 }}>
      <Text style={{ color: COLORS.muted, fontSize:13, fontWeight: bold?'600':'400' }}>{label}</Text>
      <Text style={{ fontSize:14, fontWeight: bold?'700':'500', color: valueColor||COLORS.text }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  recipCard:   { flexDirection:'row', alignItems:'center', gap:14, backgroundColor: COLORS.card, borderRadius:16, padding:16, marginBottom:14 },
  avatar:      { width:56, height:56, borderRadius:28, backgroundColor: COLORS.primaryLight, justifyContent:'center', alignItems:'center' },
  recName:     { fontSize:16, fontWeight:'600' },
  recPhone:    { fontSize:13, color: COLORS.muted, marginTop:3 },
  summaryCard: { backgroundColor: COLORS.bg, borderRadius:14, padding:16, marginBottom:20 },
  pinLabel:    { textAlign:'center', color: COLORS.muted, fontSize:14, marginBottom:12 },
  pinDots:     { flexDirection:'row', gap:14, justifyContent:'center', marginBottom:16 },
  dot:         { width:16, height:16, borderRadius:8, borderWidth:2, borderColor: COLORS.border, backgroundColor: COLORS.card },
  dotFilled:   { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  numpad:      { flexDirection:'row', flexWrap:'wrap', borderTopWidth:1, borderTopColor: COLORS.border, borderRadius:12, overflow:'hidden' },
  key:         { width:'33.33%', paddingVertical:16, alignItems:'center', borderRightWidth:1, borderRightColor: COLORS.border, borderBottomWidth:1, borderBottomColor: COLORS.border },
  keyDisabled: { opacity:0 },
  keyText:     { fontSize:22, fontWeight:'500', color: COLORS.text },
});

export default ConfirmSendScreen;
