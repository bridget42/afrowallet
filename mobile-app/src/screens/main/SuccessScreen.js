import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet, Share } from 'react-native';
import { Button } from '../../components/UI';
import { COLORS } from '../../utils/theme';
import { formatUGX, formatDate } from '../../utils/helpers';

export default function SuccessScreen({ navigation, route }) {
  const { amount, recipient, reference } = route.params;
  const scale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scale, { toValue:1, friction:5, tension:80, useNativeDriver:true }).start();
  }, []);

  const shareReceipt = async () => {
    await Share.share({
      message: `AfroWallet Receipt\n\nSent: ${formatUGX(amount)}\nTo: ${recipient.name} (${recipient.phone})\nRef: ${reference}\nDate: ${formatDate(new Date())}`,
    });
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.circle, { transform:[{ scale }] }]}>
        <Text style={{ fontSize:40 }}>✅</Text>
      </Animated.View>

      <Text style={styles.title}>Money Sent!</Text>
      <Text style={styles.sub}>{formatUGX(amount)} sent to {recipient.name} successfully.</Text>

      <View style={styles.receipt}>
        <ReceiptRow label="Recipient"  value={recipient.name} />
        <ReceiptRow label="Phone"      value={recipient.phone} />
        <ReceiptRow label="Amount"     value={formatUGX(amount)} />
        <ReceiptRow label="Fee"        value="FREE" />
        <ReceiptRow label="Reference"  value={reference} mono />
        <ReceiptRow label="Time"       value={formatDate(new Date())} />
        <ReceiptRow label="Status"     value="✅ Completed" green />
      </View>

      <Button title="Back to Home"    onPress={() => navigation.navigate('Tabs')} style={{ marginBottom:10 }} />
      <Button title="Share Receipt 📤" onPress={shareReceipt} variant="outline" />
    </View>
  );
}

function ReceiptRow({ label, value, mono, green }) {
  return (
    <View style={styles.rRow}>
      <Text style={styles.rLabel}>{label}</Text>
      <Text style={[styles.rValue, mono && { fontFamily:'monospace', fontSize:12 }, green && { color: COLORS.green }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor: COLORS.bg, padding:24, alignItems:'center', justifyContent:'center' },
  circle:    { width:96, height:96, borderRadius:48, backgroundColor: COLORS.greenLight, justifyContent:'center', alignItems:'center', marginBottom:20 },
  title:     { fontSize:26, fontWeight:'700', color: COLORS.text, marginBottom:6 },
  sub:       { fontSize:14, color: COLORS.muted, textAlign:'center', marginBottom:28, lineHeight:20 },
  receipt:   { backgroundColor: COLORS.card, borderRadius:16, padding:18, width:'100%', marginBottom:24 },
  rRow:      { flexDirection:'row', justifyContent:'space-between', paddingVertical:8, borderBottomWidth:1, borderBottomColor: COLORS.border },
  rLabel:    { fontSize:13, color: COLORS.muted },
  rValue:    { fontSize:13, fontWeight:'600', color: COLORS.text, maxWidth:'55%', textAlign:'right' },
});
