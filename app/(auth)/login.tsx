// app/(auth)/login.tsx
import React from 'react';
import { 
  StyleSheet, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  View, 
  ScrollView, 
  ActivityIndicator 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { useDriverLogin } from '../../hooks/useDriverLogin';

export default function DriverLoginScreen() {
  const router = useRouter();
  
  const {
    formData,
    showPassword,
    setShowPassword,
    error,
    loading,
    updateField,
    handleSubmit,
    navigateToRegister,
    navigateToForgotPassword
  } = useDriverLogin();

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer} className="bg-gray-50">
      {/* Back to Home Navigation */}
      <TouchableOpacity 
        style={styles.backButton} 
        onPress={() => router.replace('/')}
      >
        <Ionicons name="arrow-back" size={20} color="#4b5563" />
        <Text style={styles.backButtonText}>Back to Home</Text>
      </TouchableOpacity>

      <View style={styles.innerContainer}>
        {/* Driver Brand Header */}
        <View style={styles.headerContainer}>
          <View style={styles.logoBadge}>
            <FontAwesome5 name="car" size={32} color="#fff" />
          </View>
          <Text style={styles.mainTitle}>Welcome Back</Text>
          <Text style={styles.subtitleText}>Sign in to your driver terminal</Text>
        </View>

        {/* Error Notification Banner */}
        {error ? (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle" size={24} color="#ef4444" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Credentials Form Base */}
        <View style={styles.formCard}>
          
          {/* Email Address Input */}
          <Text style={styles.label}>Email Address</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="mail-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="driver@yourdomain.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={formData.email}
              onChangeText={(text) => updateField('email', text)}
            />
          </View>

          {/* Password Input */}
          <Text style={styles.label}>Password</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="lock-closed-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              secureTextEntry={!showPassword}
              placeholder="Enter your security password"
              autoCapitalize="none"
              value={formData.password}
              onChangeText={(text) => updateField('password', text)}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#9ca3af" />
            </TouchableOpacity>
          </View>

          {/* Forgot Security Credentials Link */}
          <TouchableOpacity style={styles.forgotContainer} onPress={navigateToForgotPassword}>
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          {/* Primary Action Button */}
          <TouchableOpacity 
            style={styles.primarySubmitBtn} 
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryBtnText}>Login to Terminal</Text>
            )}
          </TouchableOpacity>

          {/* Structural Redirection Link to Register */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>New to the platform?</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity style={styles.secondaryBtn} onPress={navigateToRegister}>
            <Text style={styles.secondaryBtnText}>Register Driver Fleet Account</Text>
          </TouchableOpacity>

        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    paddingVertical: 60,
    paddingHorizontal: 16,
  },
  innerContainer: {
    width: '100%',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  backButtonText: {
    marginLeft: 8,
    fontWeight: '500',
    color: '#4b5563',
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoBadge: {
    backgroundColor: '#16a34a', // theme green-600
    padding: 16,
    borderRadius: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    marginBottom: 16,
  },
  mainTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitleText: {
    color: '#4b5563',
    marginTop: 4,
  },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 2,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
    marginTop: 14,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: '100%',
    color: '#111827',
  },
  forgotContainer: {
    alignSelf: 'flex-end',
    marginTop: 12,
  },
  forgotText: {
    color: '#16a34a',
    fontSize: 14,
    fontWeight: '500',
  },
  primarySubmitBtn: {
    backgroundColor: '#16a34a',
    borderRadius: 12,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  primaryBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e5e7eb',
  },
  dividerText: {
    paddingHorizontal: 10,
    fontSize: 12,
    color: '#6b7280',
  },
  secondaryBtn: {
    borderColor: '#16a34a',
    borderWidth: 2,
    borderRadius: 12,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: '#16a34a',
    fontWeight: '600',
  },
  errorCard: {
    backgroundColor: '#fef2f2',
    borderColor: '#fca5a5',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
    alignItems: 'center',
  },
  errorText: { 
    color: '#b91c1c', 
    fontWeight: '500',
    flex: 1,
    fontSize: 13,
  },
});