import React from 'react';
import { View, Text, StyleSheet, TextInput, KeyboardAvoidingView, Platform, TouchableOpacity, StatusBar, Dimensions } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { Footprints, ArrowRight } from 'lucide-react-native';
import GoogleButton from '../components/GoogleButton';

const { width, height } = Dimensions.get('window');
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { supabase } from '../lib/supabase';

WebBrowser.maybeCompleteAuthSession();

export default function AuthScreen({ navigation }) {
  
  // Generate the exact Deep Link for your physical device
  const redirectTo = Linking.createURL('');

  React.useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        navigation.replace('Home');
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const handleDeepLink = async (url) => {
    if (!url) return;
    try {
      // Parse the Supabase tokens directly from the URL hash
      const parsed = Linking.parse(url.replace('#', '?'));
      const { access_token, refresh_token } = parsed.queryParams || {};
      
      if (access_token && refresh_token) {
        await supabase.auth.setSession({ access_token, refresh_token });
      }
    } catch (e) {
      console.log('Error parsing deep link tokens', e);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,             
          skipBrowserRedirect: true, 
        },
      });

      if (error) throw error;
      
      if (data?.url) {
        const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
        
        if (result.type === 'success' && result.url) {
          handleDeepLink(result.url);
        }
      }
    } catch (error) {
      console.error('Login error:', error.message);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Topographic contour lines drawn as overlapping circles */}
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
        {[1,2,3,4,5,6,7,8].map(i => (
          <View key={i} style={[styles.topoRing, {
            width: 80 + i * 80, height: 80 + i * 80,
            borderRadius: (80 + i * 80) / 2,
            top: height * 0.12 - (40 + i * 40),
            left: width * 0.45 - (40 + i * 40),
          }]} />
        ))}
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          {/* Glow behind icon */}
          <View style={styles.iconGlow} />
          <Footprints size={72} color={colors.primary} />
          <Text style={styles.appName}>CleanStride</Text>
        </View>

        <View style={styles.authBox}>
          {/* Glow behind button */}
          <View style={styles.btnGlow} />
          <GoogleButton onPress={() => handleGoogleLogin()} />

          <View style={styles.inputContainer}>
            <TextInput 
              style={styles.input}
              placeholder="Enter Group Invite Code"
              placeholderTextColor={colors.textSecondary}
            />
            <TouchableOpacity style={styles.inputArrow}>
              <ArrowRight size={20} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Don't have an account? <Text style={styles.link}>Sign up.</Text>
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  // Topographic ring lines
  topoRing: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: `${colors.primary}18`,
  },

  content: {
    flex: 1, justifyContent: 'center',
    alignItems: 'center', paddingHorizontal: 28,
  },

  header: { alignItems: 'center', marginBottom: 52, position: 'relative' },
  iconGlow: {
    position: 'absolute', width: 120, height: 120, borderRadius: 60,
    backgroundColor: colors.primary, opacity: 0.12,
    top: -24, shadowColor: colors.primary, shadowOpacity: 0.8, shadowRadius: 40,
  },
  appName: {
    color: colors.primary, fontFamily: 'Inter-Bold',
    fontSize: 34, marginTop: 16, letterSpacing: 0.5,
  },

  authBox: { width: '100%', marginBottom: 32, position: 'relative' },
  btnGlow: {
    position: 'absolute', left: '10%', right: '10%', top: 0, height: 60,
    backgroundColor: colors.primary, opacity: 0.18, borderRadius: 30,
    shadowColor: colors.primary, shadowOpacity: 1, shadowRadius: 30,
  },

  inputContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16, borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)', marginTop: 16,
  },
  input: {
    flex: 1, paddingVertical: 18, paddingHorizontal: 18,
    color: colors.textPrimary, fontSize: 16, fontFamily: 'Inter-Regular',
  },
  inputArrow: { padding: 18 },

  footer: { position: 'absolute', bottom: 48 },
  footerText: { color: colors.textSecondary, fontSize: 14, fontFamily: 'Inter-Regular' },
  link: { color: colors.textPrimary, fontWeight: 'bold' },
});
