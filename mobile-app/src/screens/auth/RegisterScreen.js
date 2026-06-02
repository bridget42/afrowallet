import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Input, Button, Alert } from '../../components/UI';
import { authService } from '../../services/api';
import { COLORS } from '../../utils/theme';
import { normalizePhone } from '../../utils/helpers';

export default function RegisterScreen({ navigation }) {
  const [form, setForm] = useState({ fullName:'', phone:'', email:'', nationalId:'', password:'', confirm:'' });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const set = (k) => (v) => setForm(f => ({ ...f, [k]: v }));

  const handleRegister = async () => {
    setError('');
    if (form.fullName.trim().length < 3) return setError('Full name must be at least 3 characters.');
    if (!form.phone.trim())              return setError('Phone number is required.');
    if (form.password.length < 6)        return setError('Password must be at least 6 characters.');
    if (form.password !== form.confirm)  return setError('Passwords do not match.');

    setLoading(true);
    try {
      const normalPhone = normalizePhone(form.phone);
      await authService.register({
        fullName:   form.fullName.trim(),
        phone:      normalPhone,
        email:      form.email.trim() || undefined,
        nationalId: form.nationalId.trim() || undefined,
        password:   form.password,
      });
      navigation.navigate('OTP', { phone: normalPhone, purpose: 'registration' });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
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
          <Text style={styles.heroSub}>Create your free account</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.tabs}>
            <TouchableOpacity style={styles.tab} onPress={() => navigation.navigate('Login')}>
              <Text style={styles.tabText}>Sign In</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tab, styles.tabActive]}>
              <Text style={styles.tabTextActive}>Register</Text>
            </TouchableOpacity>
          </View>

          <Alert type="error" message={error} />

          <Input label="Full Name *" placeholder="e.g. Amara Nakato" value={form.fullName} onChangeText={set('fullName')} />
          <Input label="Phone Number *" placeholder="0700000000" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" hint="Uganda format: 07XX or +2567XX" />
          <Input label="Email (optional)" placeholder="your@email.com" value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" />
          <Input label="National ID (optional)" placeholder="CM9001001234…" value={form.nationalId} onChangeText={set('nationalId')} autoCapitalize="characters" />
          <Input label="Password *" placeholder="Min. 6 characters" value={form.password} onChangeText={set('password')} secureTextEntry />
          <Input label="Confirm Password *" placeholder="Repeat password" value={form.confirm} onChangeText={set('confirm')} secureTextEntry />

          <Button title="Create Account →" onPress={handleRegister} loading={loading} style={{ marginTop:4 }} />
        </View>

        <Text style={styles.footer}>
          Already have an account?{' '}
          <Text style={styles.link} onPress={() => navigation.navigate('Login')}>Sign in here</Text>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex:1, backgroundColor: COLORS.bg },
  container: { flexGrow:1, paddingBottom:32 },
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
  footer: { textAlign:'center', fontSize:13, color: COLORS.muted, padding:16 },
  link: { color: COLORS.primary, fontWeight:'600' },
});
