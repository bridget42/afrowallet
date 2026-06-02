import React from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ActivityIndicator, StyleSheet, Platform,
} from 'react-native';
import { COLORS, RADIUS, SHADOW, FONTS } from '../utils/theme';

// ── Button ────────────────────────────────────────────────────────────────────
export function Button({ title, onPress, variant='primary', loading=false, style, disabled, icon }) {
  const bg = {
    primary: COLORS.primary,
    success: COLORS.green,
    danger:  COLORS.red,
    outline: 'transparent',
    ghost:   COLORS.bg,
  }[variant] || COLORS.primary;

  const color = (variant === 'outline' || variant === 'ghost') ? COLORS.primary : '#fff';
  const border = variant === 'outline' ? { borderWidth:1.5, borderColor: COLORS.primary } : {};

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={loading || disabled}
      activeOpacity={0.82}
      style={[styles.btn, { backgroundColor: bg, opacity: disabled ? 0.6 : 1 }, border, style]}
    >
      {loading
        ? <ActivityIndicator color={color} size="small" />
        : <>
            {icon ? <Text style={{ fontSize:18, marginRight:6 }}>{icon}</Text> : null}
            <Text style={[styles.btnText, { color }]}>{title}</Text>
          </>
      }
    </TouchableOpacity>
  );
}

// ── Input ─────────────────────────────────────────────────────────────────────
export function Input({ label, error, hint, style, inputStyle, ...props }) {
  return (
    <View style={[styles.inputGroup, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        style={[styles.input, error && { borderColor: COLORS.red }, inputStyle]}
        placeholderTextColor={COLORS.muted}
        {...props}
      />
      {error ? <Text style={styles.inputErr}>{error}</Text> : null}
      {hint  ? <Text style={styles.hint}>{hint}</Text>     : null}
    </View>
  );
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// ── Alert ─────────────────────────────────────────────────────────────────────
export function Alert({ type='error', message }) {
  if (!message) return null;
  const colors = {
    error:   { bg: COLORS.redLight,   text: COLORS.red,   border: COLORS.red },
    success: { bg: COLORS.greenLight, text: COLORS.green, border: COLORS.green },
    info:    { bg: COLORS.primaryLight,text: COLORS.primary, border: COLORS.primary },
  };
  const c = colors[type] || colors.error;
  return (
    <View style={[styles.alert, { backgroundColor: c.bg, borderLeftColor: c.border }]}>
      <Text style={{ color: c.text, fontSize:13, fontWeight:'500' }}>{message}</Text>
    </View>
  );
}

// ── Section Header ────────────────────────────────────────────────────────────
export function SectionHeader({ title, action, onAction }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? (
        <TouchableOpacity onPress={onAction}>
          <Text style={styles.sectionAction}>{action}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

// ── Screen Header ─────────────────────────────────────────────────────────────
export function ScreenHeader({ title, onBack, right }) {
  return (
    <View style={styles.screenHeader}>
      {onBack
        ? <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <Text style={{ color:'#fff', fontSize:18 }}>←</Text>
          </TouchableOpacity>
        : <View style={{ width:36 }} />
      }
      <Text style={styles.screenTitle}>{title}</Text>
      <View style={{ width:36 }}>{right || null}</View>
    </View>
  );
}

// ── Badge ─────────────────────────────────────────────────────────────────────
export function Badge({ label, type='green' }) {
  const c = {
    green:  { bg: COLORS.greenLight, text: COLORS.green },
    red:    { bg: COLORS.redLight,   text: COLORS.red },
    blue:   { bg: COLORS.primaryLight, text: COLORS.primary },
    amber:  { bg: COLORS.amberLight, text: COLORS.amber },
  }[type] || { bg: COLORS.greenLight, text: COLORS.green };
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <Text style={{ color: c.text, fontSize:11, fontWeight:'600' }}>{label}</Text>
    </View>
  );
}

// ── Divider ───────────────────────────────────────────────────────────────────
export function Divider({ style }) {
  return <View style={[styles.divider, style]} />;
}

// ── Avatar ────────────────────────────────────────────────────────────────────
export function Avatar({ initials, size=44, color=COLORS.primary }) {
  return (
    <View style={[styles.avatar, { width:size, height:size, borderRadius:size/2, backgroundColor: COLORS.primaryLight }]}>
      <Text style={{ color, fontSize: size*0.36, fontWeight:'700' }}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  btn: { flexDirection:'row', alignItems:'center', justifyContent:'center', borderRadius: RADIUS.md, paddingVertical:13, paddingHorizontal:20, minHeight:46 },
  btnText: { fontSize:15, fontWeight:'600', fontFamily: Platform.OS==='ios'?'System':'Roboto' },
  inputGroup: { marginBottom:14 },
  label: { fontSize:13, fontWeight:'500', color: COLORS.muted, marginBottom:6 },
  input: { backgroundColor: COLORS.card, borderWidth:1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal:14, paddingVertical:12, fontSize:15, color: COLORS.text },
  inputErr: { color: COLORS.red, fontSize:12, marginTop:4 },
  hint: { color: COLORS.muted, fontSize:12, marginTop:4 },
  card: { backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding:18, ...SHADOW.sm },
  alert: { padding:12, borderRadius: RADIUS.sm, borderLeftWidth:4, marginBottom:14 },
  sectionHeader: { flexDirection:'row', alignItems:'center', justifyContent:'space-between', marginBottom:10 },
  sectionTitle:  { fontSize:15, fontWeight:'600', color: COLORS.text },
  sectionAction: { fontSize:13, color: COLORS.primary },
  screenHeader: { backgroundColor: COLORS.primary, flexDirection:'row', alignItems:'center', justifyContent:'space-between', paddingTop:48, paddingBottom:16, paddingHorizontal:20 },
  screenTitle: { color:'#fff', fontSize:17, fontWeight:'600', flex:1, textAlign:'center' },
  backBtn: { width:36, height:36, borderRadius:18, backgroundColor:'rgba(255,255,255,.15)', justifyContent:'center', alignItems:'center' },
  badge: { paddingHorizontal:10, paddingVertical:3, borderRadius:20 },
  divider: { height:1, backgroundColor: COLORS.border, marginVertical:14 },
  avatar: { justifyContent:'center', alignItems:'center' },
});
