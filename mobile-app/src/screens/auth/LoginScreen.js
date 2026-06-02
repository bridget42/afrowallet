import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Input, Button, Alert } from '../../components/UI';
import { authService } from '../../services/api';
import { COLORS, RADIUS } from '../../utils/theme';
import { normalizePhone } from '../../utils/helpers';

export default function LoginScreen({ navigation }) {
  const [phone,    setPhone]    = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const handleLogin = async () => {
    setError('');
    if (!phone.trim())    return setError('Enter your phone number.');
    if (!password.trim()) return setError('Enter your password.');

    setLoading(true);
    try {
      const normalPhone = normalizePhone(phone);
      await authService.login({ phone: normalPhone, password });
      navigation.navigate('OTP', { phone: normalPhone, purpose: 'login' });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex:1 }} behavior={Platform.OS==='ios'?'padding':'height'}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

        <View style={styles.hero}>
          <Text style={styles.logoEmoji}>💳</Text>
          <Text style={styles.heroTitle}>AfroWallet</Text>
          <Text style={styles.heroSub}>Sign in to your wallet</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.tabs}>
            <TouchableOpacity style={[styles.tab, styles.tabActive]}>
              <Text style={styles.tabTextActive}>Sign In</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tab} onPress={() => navigation.navigate('Register')}>
              <Text style={styles.tabText}>Register</Text>
            </TouchableOpacity>
          </View>

          <Alert type="error" message={error} />

          <Input
            label="Phone Number"
            placeholder="0700000000 or +256700000000"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            autoComplete="tel"
          />
          <Input
            label="Password"
            placeholder="Your password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Button title="Sign In →" onPress={handleLogin} loading={loading} style={{ marginTop:4 }} />

          <TouchableOpacity onPress={() => navigation.navigate('Forgot')} style={styles.forgotBtn}>
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>
          New to AfroWallet?{' '}
          <Text style={styles.link} onPress={() => navigation.navigate('Register')}>Create an account</Text>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex:1, backgroundColor: COLORS.bg },
  container: { flexGrow:1 },
  hero: { backgroundColor: COLORS.primary, padding:32, paddingTop:64, alignItems:'center' },
  logoEmoji: { fontSize:48, marginBottom:12 },
  heroTitle: { color:'#fff', fontSize:28, fontWeight:'700' },
  heroSub:   { color:'rgba(255,255,255,.75)', fontSize:14, marginTop:6 },
  card: { backgroundColor: COLORS.card, borderRadius:24, margin:16, marginTop:-20, padding:24, shadowColor:'#000', shadowOffset:{width:0,height:-2}, shadowOpacity:.06, shadowRadius:12, elevation:4 },
  tabs: { flexDirection:'row', backgroundColor: COLORS.bg, borderRadius:10, padding:4, marginBottom:20 },
  tab: { flex:1, paddingVertical:9, alignItems:'center', borderRadius:8 },
  tabActive: { backgroundColor: COLORS.primary },
  tabText: { fontSize:14, fontWeight:'500', color: COLORS.muted },
  tabTextActive: { fontSize:14, fontWeight:'600', color:'#fff' },
  forgotBtn: { alignItems:'center', marginTop:14 },
  forgotText: { color: COLORS.primary, fontSize:13 },
  footer: { textAlign:'center', fontSize:13, color: COLORS.muted, padding:16 },
  link: { color: COLORS.primary, fontWeight:'600' },
});
