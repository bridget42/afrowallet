import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert as RNAlert } from 'react-native';
import { Button } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/api';
import * as SecureStore from 'expo-secure-store';
import { COLORS, RADIUS } from '../../utils/theme';

export default function OTPScreen({ navigation, route }) {
  const { phone, purpose } = route.params;
  const { login } = useAuth();
  const [digits,  setDigits]  = useState(['','','','','','']);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [timer,   setTimer]   = useState(60);
  const refs = useRef([]);

  useEffect(() => {
    const interval = setInterval(() => setTimer(t => t > 0 ? t - 1 : 0), 1000);
    return () => clearInterval(interval);
  }, []);

  const handleDigit = (val, i) => {
    const d = [...digits];
    d[i] = val.replace(/\D/g,'').slice(0,1);
    setDigits(d);
    if (val && i < 5) refs.current[i+1]?.focus();
    if (d.every(x => x)) setTimeout(() => handleVerify(d.join('')), 100);
  };

  const handleKey = (e, i) => {
    if (e.nativeEvent.key === 'Backspace' && !digits[i] && i > 0) {
      refs.current[i-1]?.focus();
    }
  };

  const handleVerify = async (code) => {
    const otp = code || digits.join('');
    if (otp.length < 6) return setError('Enter all 6 digits.');
    setLoading(true); setError('');
    try {
      const res = await authService.verifyOTP({ phone, otp, purpose });
      const { token, user, wallet } = res.data.data;
      await login(token, user, wallet);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP. Try again.');
      setDigits(['','','','','','']);
      refs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    if (timer > 0) return;
    try {
      await authService.sendOTP({ phone, purpose });
      setTimer(60);
      RNAlert.alert('OTP Sent', 'A new code has been sent to ' + phone);
    } catch {
      setError('Failed to resend OTP.');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.icon}>📱</Text>
        <Text style={styles.title}>Verify Your Phone</Text>
        <Text style={styles.sub}>We sent a 6-digit code to{'\n'}<Text style={styles.phone}>{phone}</Text></Text>
      </View>

      <View style={styles.card}>
        {error ? <View style={styles.errBox}><Text style={styles.errText}>{error}</Text></View> : null}

        <Text style={styles.prompt}>Enter the 6-digit OTP</Text>
        <View style={styles.otpRow}>
          {digits.map((d, i) => (
            <TextInput
              key={i}
              ref={r => refs.current[i] = r}
              style={[styles.digit, d ? styles.digitFilled : null]}
              value={d}
              onChangeText={v => handleDigit(v, i)}
              onKeyPress={e => handleKey(e, i)}
              keyboardType="numeric"
              maxLength={1}
              autoFocus={i === 0}
              selectTextOnFocus
            />
          ))}
        </View>

        <Button title="Verify OTP →" onPress={() => handleVerify()} loading={loading} style={{ marginTop:4 }} />

        <TouchableOpacity onPress={resend} style={styles.resendBtn} disabled={timer > 0}>
          <Text style={[styles.resendText, timer > 0 && { opacity:.5 }]}>
            {timer > 0 ? `Resend in ${timer}s` : 'Resend OTP'}
          </Text>
        </TouchableOpacity>

        <View style={styles.devHint}>
          <Text style={styles.devText}>⚙️ Dev mode: check terminal for OTP code</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor: COLORS.bg },
  hero: { backgroundColor: COLORS.primary, padding:32, paddingTop:64, alignItems:'center' },
  icon:  { fontSize:44, marginBottom:12 },
  title: { color:'#fff', fontSize:22, fontWeight:'700' },
  sub:   { color:'rgba(255,255,255,.75)', fontSize:14, marginTop:8, textAlign:'center', lineHeight:20 },
  phone: { color:'#fff', fontWeight:'700' },
  card:  { backgroundColor: COLORS.card, borderRadius:24, margin:16, marginTop:-20, padding:24, shadowColor:'#000', shadowOffset:{width:0,height:-2}, shadowOpacity:.06, shadowRadius:12, elevation:4 },
  errBox:{ backgroundColor: COLORS.redLight, borderLeftWidth:4, borderLeftColor: COLORS.red, padding:10, borderRadius:8, marginBottom:14 },
  errText:{ color: COLORS.red, fontSize:13, fontWeight:'500' },
  prompt:{ textAlign:'center', color: COLORS.muted, fontSize:14, marginBottom:16 },
  otpRow:{ flexDirection:'row', gap:10, justifyContent:'center', marginBottom:20 },
  digit: { width:46, height:54, borderWidth:1.5, borderColor: COLORS.border, borderRadius:10, textAlign:'center', fontSize:20, fontWeight:'700', color: COLORS.text, backgroundColor: COLORS.card },
  digitFilled: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  resendBtn: { alignItems:'center', marginTop:14 },
  resendText:{ color: COLORS.primary, fontSize:13, fontWeight:'600' },
  devHint:{ backgroundColor: COLORS.primaryLight, borderRadius:8, padding:10, marginTop:16 },
  devText:{ color: COLORS.primary, fontSize:12, textAlign:'center' },
});
