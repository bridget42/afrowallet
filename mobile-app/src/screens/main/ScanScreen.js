import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Camera }  from 'expo-camera';
import { BarCodeScanner } from 'expo-camera';
import { qrService } from '../../services/api';
import { COLORS } from '../../utils/theme';
import { Button } from '../../components/UI';

export default function ScanScreen({ navigation }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned,       setScanned]       = useState(false);
  const [loading,       setLoading]       = useState(false);

  useEffect(() => {
    Camera.requestCameraPermissionsAsync().then(({ status }) =>
      setHasPermission(status === 'granted')
    );
  }, []);

  const handleScan = async ({ type, data }) => {
    if (scanned || loading) return;
    setScanned(true);
    setLoading(true);
    try {
      const parsed = JSON.parse(data);
      const res = await qrService.validate({ qrData: parsed });
      const { recipient, amount } = res.data.data;
      navigation.navigate('Send');
      // Pass recipient back to send screen
      navigation.navigate('ConfirmSend', {
        recipient: { name: recipient.name, phone: recipient.phone, initials: recipient.name.split(' ').map(w=>w[0]).join('').substring(0,2) },
        amount: amount || 0,
      });
    } catch {
      Alert.alert('Invalid QR', 'This QR code is not a valid AfroWallet code.', [
        { text: 'Try Again', onPress: () => setScanned(false) },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (hasPermission === null) return (
    <View style={styles.center}>
      <Text style={{ color: COLORS.muted }}>Requesting camera permission...</Text>
    </View>
  );

  if (hasPermission === false) return (
    <View style={styles.center}>
      <Text style={{ fontSize:32, marginBottom:12 }}>📷</Text>
      <Text style={{ color: COLORS.text, fontWeight:'600', marginBottom:8 }}>Camera Permission Required</Text>
      <Text style={{ color: COLORS.muted, textAlign:'center', marginBottom:20, paddingHorizontal:32 }}>
        Please allow camera access to scan QR codes.
      </Text>
      <Button title="Grant Permission" onPress={() => Camera.requestCameraPermissionsAsync()} />
    </View>
  );

  return (
    <View style={styles.container}>
      <Camera
        style={StyleSheet.absoluteFillObject}
        onBarCodeScanned={scanned ? undefined : handleScan}
        barCodeScannerSettings={{ barCodeTypes: [BarCodeScanner.Constants.BarCodeType.qr] }}
      />

      {/* Overlay */}
      <View style={styles.overlay}>
        <View style={styles.topShade} />
        <View style={styles.middle}>
          <View style={styles.sideShade} />
          <View style={styles.scanBox}>
            <View style={[styles.corner, styles.tl]} />
            <View style={[styles.corner, styles.tr]} />
            <View style={[styles.corner, styles.bl]} />
            <View style={[styles.corner, styles.br]} />
          </View>
          <View style={styles.sideShade} />
        </View>
        <View style={styles.bottomShade}>
          <Text style={styles.scanTip}>
            {loading ? '⏳ Processing...' : scanned ? '✅ QR Found!' : 'Point camera at an AfroWallet QR code'}
          </Text>
          {scanned && !loading && (
            <TouchableOpacity onPress={() => setScanned(false)} style={styles.rescanBtn}>
              <Text style={styles.rescanText}>Scan Again</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const BOX = 220;
const corner = { position:'absolute', width:36, height:36, borderColor:'#fff', borderWidth:0 };

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:'#000' },
  center:    { flex:1, backgroundColor: COLORS.bg, justifyContent:'center', alignItems:'center', padding:24 },
  overlay:   { ...StyleSheet.absoluteFillObject, flexDirection:'column' },
  topShade:  { flex:1, backgroundColor:'rgba(0,0,0,.55)' },
  middle:    { height: BOX, flexDirection:'row' },
  sideShade: { flex:1, backgroundColor:'rgba(0,0,0,.55)' },
  scanBox:   { width: BOX, height: BOX, position:'relative' },
  bottomShade:{ flex:1, backgroundColor:'rgba(0,0,0,.55)', alignItems:'center', paddingTop:24, gap:16 },
  corner:    { ...corner },
  tl: { ...corner, top:0, left:0,  borderTopWidth:3, borderLeftWidth:3,  borderTopLeftRadius:4 },
  tr: { ...corner, top:0, right:0, borderTopWidth:3, borderRightWidth:3, borderTopRightRadius:4 },
  bl: { ...corner, bottom:0, left:0,  borderBottomWidth:3, borderLeftWidth:3,  borderBottomLeftRadius:4 },
  br: { ...corner, bottom:0, right:0, borderBottomWidth:3, borderRightWidth:3, borderBottomRightRadius:4 },
  scanTip:   { color:'#fff', fontSize:14, textAlign:'center', paddingHorizontal:32 },
  rescanBtn: { backgroundColor: COLORS.primary, paddingHorizontal:24, paddingVertical:10, borderRadius:20 },
  rescanText:{ color:'#fff', fontWeight:'600' },
});
