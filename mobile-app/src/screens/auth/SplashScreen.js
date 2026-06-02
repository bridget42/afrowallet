import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS } from '../../utils/theme';

export default function SplashScreen({ navigation }) {
  const scale = new Animated.Value(0.7);
  const opacity = new Animated.Value(0);

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale,   { toValue: 1, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();
    const t = setTimeout(() => navigation.replace('Login'), 2200);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.logoBox, { transform: [{ scale }], opacity }]}>
        <Text style={styles.logoEmoji}>💳</Text>
      </Animated.View>
      <Animated.View style={{ opacity }}>
        <Text style={styles.title}>AfroWallet</Text>
        <Text style={styles.subtitle}>Uganda's QR Money Transfer</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor: COLORS.primary, justifyContent:'center', alignItems:'center', gap:16 },
  logoBox:   { width:90, height:90, backgroundColor:'rgba(255,255,255,.2)', borderRadius:26, justifyContent:'center', alignItems:'center' },
  logoEmoji: { fontSize:44 },
  title:     { color:'#fff', fontSize:30, fontWeight:'700', textAlign:'center', letterSpacing:-0.5 },
  subtitle:  { color:'rgba(255,255,255,.75)', fontSize:14, textAlign:'center', marginTop:4 },
});
