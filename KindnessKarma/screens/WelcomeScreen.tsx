import React from 'react';
import {
  Alert,
  Image,
  type ImageStyle,
  Platform,
  Pressable,
  ScrollView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { borderRadius, colors, spacing, typography } from '../utils/theme';

const welcomeIllustration = require('../assets/welcome-illustration.png');

export interface WelcomeScreenProps {
  onLogin?: () => void;
  onRegister?: () => void;
}

export default function WelcomeScreen({
  onLogin,
  onRegister,
}: WelcomeScreenProps) {
  const { width } = useWindowDimensions();
  const illustrationSize = Math.min(Math.max(width - spacing.xl * 2, 220), 320);

  const handleLogin = () => {
    if (onLogin) {
      onLogin();
      return;
    }
    Alert.alert('Login', 'Login screen coming soon.');
  };

  const handleRegister = () => {
    if (onRegister) {
      onRegister();
      return;
    }
    Alert.alert('Register', 'Register screen coming soon.');
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.header}>
          <View style={styles.badge}>
            <View style={[styles.dot, { backgroundColor: colors.purple }]} />
            <View style={[styles.dot, { backgroundColor: colors.pink }]} />
            <View style={[styles.dot, { backgroundColor: colors.yellow }]} />
            <View style={[styles.dot, { backgroundColor: colors.green }]} />
          </View>

          <Text style={styles.brandTitle} accessibilityRole="header">
            <Text style={styles.brandPurple}>Kindness</Text>
            <Text style={styles.brandPink}>Karma</Text>
          </Text>

          <Text style={styles.tagline}>Small Acts, Big Impact</Text>
        </View>

        <View style={styles.illustrationContainer}>
          <View
            style={[
              styles.illustrationCard,
              { width: illustrationSize, height: illustrationSize },
            ]}
          >
            <Image
              source={welcomeIllustration}
              style={illustrationStyle}
              resizeMode="contain"
              accessibilityLabel="Illustration of two hands cradling a glowing pink heart with a sprouting green plant"
            />
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [
              styles.button,
              styles.primaryButton,
              pressed && styles.primaryButtonPressed,
            ]}
            onPress={handleLogin}
            accessibilityRole="button"
            accessibilityLabel="Login"
            testID="login-button"
          >
            <Text style={styles.primaryButtonText}>Login</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.button,
              styles.secondaryButton,
              pressed && styles.secondaryButtonPressed,
            ]}
            onPress={handleRegister}
            accessibilityRole="button"
            accessibilityLabel="Register"
            testID="register-button"
          >
            <Text style={styles.secondaryButtonText}>Register</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const illustrationStyle: ImageStyle = {
  width: '100%',
  height: '100%',
};

const topSafePadding =
  Platform.OS === 'android' ? (RNStatusBar.currentHeight ?? spacing.lg) : spacing.xxl;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: topSafePadding + spacing.lg,
    paddingBottom: spacing.xl,
  },
  header: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: borderRadius.full,
  },
  brandTitle: {
    fontSize: typography.fontSizes.display,
    fontWeight: typography.fontWeights.bold,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  brandPurple: {
    color: colors.purple,
  },
  brandPink: {
    color: colors.pink,
  },
  tagline: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.medium,
    lineHeight: typography.lineHeights.normal,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  illustrationContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.lg,
  },
  illustrationCard: {
    backgroundColor: '#F6F4FF',
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    gap: spacing.md,
  },
  button: {
    width: '100%',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: colors.purple,
    shadowColor: colors.purple,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 4,
  },
  primaryButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.semibold,
  },
  secondaryButton: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.purple,
  },
  secondaryButtonPressed: {
    backgroundColor: '#EFEAFF',
    transform: [{ scale: 0.99 }],
  },
  secondaryButtonText: {
    color: colors.purple,
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.semibold,
  },
});
