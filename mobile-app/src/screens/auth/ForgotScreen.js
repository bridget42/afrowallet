import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Input, Button, Alert } from '../../components/UI';
import { authService } from '../../services/api';
import { COLORS } from '../../utils/theme';
import { normalizePhone } from '../../utils/helpers';

export default function ForgotScreen({ navigation }) {
  const [step,     setStep]    = useState('phone'); // phone | otp | done
  const [phone,    setPhone]   = useState('');
  const [otp,      setOtp]     = useState('');
  const [newPass,  setNewPass] = useState('');
  const [confirm,  setConfirm] = useState('');
  const [loading,  setLoading] = useState(false);
  const [error,    setError]   = useState('');
  const [success,  setSuccess] = useState('');

  /* ── Step 1: send OTP ──────────────────────────────────────────────── */
  const sendOTP = async () => {
    setError('');
    if (!phone.trim()) return setError('Enter your phone number.');
    setLoading(true);
    try {
      const norm = normalizePhone(phone);
      await authService.sendOTP({ phone: norm, purpose: 'reset' });
      setPhone(norm);
      setStep('otp');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send OTP. Check the phone number.');
    } finally { setLoading(false); }
  };

  /* ── Step 2: verify OTP + set new password ──────────────────────────── */
  const resetPassword = async () => {
    setError('');
    if (otp.length < 6)        return setError('Enter the 6-digit OTP.');
    if (newPass.length < 6)    return setError('New password must be at least 6 characters.');
    if (newPass !== confirm)   return setError('Passwords do not match.');
    setLoading(true);
    try {
      await authService.resetPin({ phone, otp, newPin: newPass });
      setStep('done');
      setSuccess('Password reset successfully! You can now log in.');
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed. Check your OTP.');
    } finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.heroIcon}>{step === 'done' ? '✅' : '🔑'}</Text>
          <Text style={styles.heroTitle}>
            {step === 'phone' ? 'Forgot Password?' :
             step === 'otp'   ? 'Reset Password'   : 'All Done!'}
          </Text>
          <Text style={styles.heroSub}>
            {step === 'phone' ? "Enter your phone number and we'll send an OTP." :
             step === 'otp'   ? `Enter the code sent to ${phone} and choose a new password.` :
             'Your password has been reset.'}
          </Text>
        </View>

        <View style={styles.card}>
          <Alert type="error"   message={error} />
          <Alert type="success" message={success} />

          {/* ── Phone step ──────────────────────────────────────────────── */}
          {step === 'phone' && (
            <>
              <View style={styles.devHint}>
                <Text style={styles.devText}>⚙️ Dev mode: OTP prints to terminal/console</Text>
              </View>
              <Input
                label="Phone Number"
                placeholder="0700000000 or +256700000000"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
              <Button
                title="Send OTP →"
                onPress={sendOTP}
                loading={loading}
              />
            </>
          )}

          {/* ── OTP + new password step ─────────────────────────────────── */}
          {step === 'otp' && (
            <>
              <View style={styles.devHint}>
                <Text style={styles.devText}>⚙️ Dev mode: check terminal for OTP</Text>
              </View>
              <Input
                label="OTP Code"
                placeholder="6-digit code"
                value={otp}
                onChangeText={setOtp}
                keyboardType="numeric"
                maxLength={6}
              />
              <Input
                label="New Password"
                placeholder="Min. 6 characters"
                value={newPass}
                onChangeText={setNewPass}
                secureTextEntry
              />
              <Input
                label="Confirm New Password"
                placeholder="Repeat new password"
                value={confirm}
                onChangeText={setConfirm}
                secureTextEntry
              />
              <Button
                title="Reset Password →"
                onPress={resetPassword}
                loading={loading}
                style={{ marginTop: 4 }}
              />
              <TouchableOpacity
                onPress={() => { setStep('phone'); setError(''); setOtp(''); }}
                style={styles.backLink}
              >
                <Text style={styles.backLinkText}>← Change phone number</Text>
              </TouchableOpacity>
            </>
          )}

          {/* ── Done step ───────────────────────────────────────────────── */}
          {step === 'done' && (
            <Button
              title="Go to Login →"
              onPress={() => navigation.replace('Login')}
            />
          )}
        </View>

        <Text style={styles.footer}>
          Remember your password?{' '}
          <Text
            style={styles.link}
            onPress={() => navigation.navigate('Login')}
          >
            Sign in
          </Text>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll:     { flex: 1, backgroundColor: COLORS.bg },
  container:  { flexGrow: 1, paddingBottom: 40 },
  hero:       {
    backgroundColor: COLORS.primary,
    padding: 32, paddingTop: 64,
    alignItems: 'center',
  },
  heroIcon:   { fontSize: 48, marginBottom: 12 },
  heroTitle:  { color: '#fff', fontSize: 24, fontWeight: '700', textAlign: 'center' },
  heroSub:    {
    color: 'rgba(255,255,255,.75)', fontSize: 14,
    marginTop: 8, textAlign: 'center', lineHeight: 20,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 24, margin: 16, marginTop: -20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06, shadowRadius: 12, elevation: 4,
  },
  devHint:    {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 8, padding: 10, marginBottom: 16,
  },
  devText:    { color: COLORS.primary, fontSize: 12, textAlign: 'center' },
  backLink:   { alignItems: 'center', marginTop: 14 },
  backLinkText: { color: COLORS.primary, fontSize: 13 },
  footer:     { textAlign: 'center', fontSize: 13, color: COLORS.muted, padding: 16 },
  link:       { color: COLORS.primary, fontWeight: '600' },
});
