import React, { useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet, Share, ScrollView, ActivityIndicator } from 'react-native';
import { ScreenHeader, Button, Card } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';
import { qrService } from '../../services/api';
import { COLORS } from '../../utils/theme';

export default function MyQRScreen() {
  const { user } = useAuth();
  const [qrData,   setQrData]   = useState(null);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => { fetchQR(); }, []);

  const fetchQR = async () => {
    try {
      const res = await qrService.getMyQR();
      setQrData(res.data.data);
    } catch {
      // fallback to local user data
    } finally {
      setLoading(false);
    }
  };

  const shareQR = async () => {
    await Share.share({
      message: `Pay me on AfroWallet!\nName: ${user?.fullName}\nPhone: ${user?.phone}\nWallet: ${qrData?.walletId || user?.walletId}`,
    });
  };

  return (
    <View style={{ flex:1, backgroundColor: COLORS.bg }}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My QR Code</Text>
        <Text style={styles.headerSub}>Show this to receive payments</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.qrCard}>
          {loading
            ? <ActivityIndicator size="large" color={COLORS.primary} style={{ margin:32 }} />
            : qrData?.qrDataUrl
              ? <Image source={{ uri: qrData.qrDataUrl }} style={styles.qrImage} />
              : <View style={styles.qrPlaceholder}><Text style={{ fontSize:64 }}>🔲</Text></View>
          }
          <Text style={styles.userName}>{user?.fullName}</Text>
          <Text style={styles.userPhone}>{user?.phone}</Text>
          <View style={styles.walletBadge}>
            <Text style={styles.walletBadgeText}>Wallet: {qrData?.walletId || user?.walletId}</Text>
          </View>

          <View style={styles.shareRow}>
            <Button title="⬇️ Download" variant="ghost" style={{ flex:1 }} onPress={() => {}} />
            <Button title="📤 Share"    variant="ghost" style={{ flex:1 }} onPress={shareQR} />
          </View>
        </View>

        <Card style={{ marginTop:16 }}>
          <Text style={{ fontSize:13, fontWeight:'600', color: COLORS.muted, marginBottom:10 }}>QR PAYLOAD</Text>
          <View style={styles.payloadBox}>
            <Text style={styles.payloadText}>{JSON.stringify({
              userId:   user?._id,
              walletId: qrData?.walletId || user?.walletId,
              phone:    user?.phone,
              type:     'personal',
            }, null, 2)}</Text>
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header:     { backgroundColor: COLORS.primary, paddingTop:52, paddingBottom:20, paddingHorizontal:20, alignItems:'center' },
  headerTitle:{ color:'#fff', fontSize:20, fontWeight:'700' },
  headerSub:  { color:'rgba(255,255,255,.7)', fontSize:13, marginTop:4 },
  body:       { padding:16, paddingBottom:40 },
  qrCard:     { backgroundColor: COLORS.card, borderRadius:20, padding:24, alignItems:'center', shadowColor:'#000', shadowOffset:{width:0,height:3}, shadowOpacity:.07, shadowRadius:12, elevation:4 },
  qrImage:    { width:220, height:220, borderRadius:12, marginBottom:18, borderWidth:1, borderColor: COLORS.border },
  qrPlaceholder:{ width:220, height:220, borderRadius:12, backgroundColor: COLORS.bg, justifyContent:'center', alignItems:'center', marginBottom:18 },
  userName:   { fontSize:18, fontWeight:'700', color: COLORS.text },
  userPhone:  { fontSize:14, color: COLORS.muted, marginTop:4 },
  walletBadge:{ backgroundColor: COLORS.primaryLight, paddingHorizontal:16, paddingVertical:5, borderRadius:20, marginTop:10, marginBottom:18 },
  walletBadgeText:{ color: COLORS.primary, fontSize:12, fontWeight:'600' },
  shareRow:   { flexDirection:'row', gap:10, width:'100%' },
  payloadBox: { backgroundColor: COLORS.bg, borderRadius:10, padding:12 },
  payloadText:{ fontFamily:'monospace', fontSize:12, color: COLORS.text, lineHeight:18 },
});
