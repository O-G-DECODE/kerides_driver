import React from 'react';
import { 
  StyleSheet, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  View, 
  ScrollView, 
  ActivityIndicator,
  Switch
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons'; 
import { useDriverRegistration } from '../../hooks/useDriverRegistration';

export default function DriverRegistrationScreen() {
  const router = useRouter();
  
  // Connect cleanly to our single-responsibility driver hook
  const {
    formData,
    errors,
    isLoading,
    error,
    success,
    showPassword,
    setShowPassword,
    emailOtp,
    setEmailOtp,
    otpSent,
    otpVerified,
    otpLoading,
    otpTimer,
    updateField,
    handleSendOtp,
    handleVerifyOtp,
    handleSubmit,
    navigateToLogin
  } = useDriverRegistration();

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer} className="bg-gray-50">
      {/* Back to Home Button */}
      <TouchableOpacity 
        style={styles.backButton} 
        onPress={() => router.replace('/')}
      >
        <Ionicons name="arrow-back" size={20} color="#4b5563" />
        <Text style={styles.backButtonText}>Back to Home</Text>
      </TouchableOpacity>

      <View style={styles.innerContainer}>
        {/* Logo and Title Header */}
        <View style={styles.headerContainer}>
          <View style={styles.logoBadge}>
            <FontAwesome5 name="car" size={32} color="#fff" />
          </View>
          <Text style={styles.mainTitle}>Driver Registration</Text>
          <Text style={styles.subtitleText}>Join our fleet and start earning</Text>
        </View>

        {/* Info Status Cards */}
        {success && (
          <View style={styles.successCard}>
            <Ionicons name="checkmark-circle" size={24} color="#22c55e" />
            <View style={{ flex: 1 }}>
              <Text style={styles.successTitle}>Registration successful!</Text>
              <Text style={styles.successSubtitle}>Preparing your dashboard routing...</Text>
            </View>
          </View>
        )}

        {error && (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle" size={24} color="#ef4444" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Input Form Fields */}
        <View style={styles.formCard}>
          
          {/* Full Name Input */}
          <Text style={styles.label}>Full Name</Text>
          <View style={[styles.inputWrapper, errors.fullName ? styles.inputErrorBorder : null]}>
            <Ionicons name="person-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="John Doe"
              value={formData.fullName}
              onChangeText={(text) => updateField('fullName', text)}
            />
          </View>
          {errors.fullName ? <Text style={styles.errorLabel}>{errors.fullName}</Text> : null}

          {/* Email Row with Action Button */}
          <Text style={styles.label}>Email Address</Text>
          <View style={styles.row}>
            <View style={[
              styles.inputWrapper, 
              { flex: 1 },
              errors.email ? styles.inputErrorBorder : null,
              otpVerified ? styles.inputSuccessBorder : null
            ]}>
              <Ionicons name="mail-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="driver@kerides.com"
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!otpVerified}
                value={formData.email}
                onChangeText={(text) => updateField('email', text)}
              />
            </View>
            <TouchableOpacity 
              style={[styles.rowButton, otpVerified ? styles.btnSuccess : styles.btnActive]}
              onPress={handleSendOtp}
              disabled={otpLoading || otpVerified || !formData.email}
            >
              <Text style={[styles.rowButtonText, otpVerified && { color: '#15803d' }]}>
                {otpVerified ? "✓ Verified" : otpLoading ? "..." : "Verify"}
              </Text>
            </TouchableOpacity>
          </View>
          {errors.email ? <Text style={styles.errorLabel}>{errors.email}</Text> : null}
          {otpSent && !otpVerified && otpTimer > 0 && (
            <Text style={styles.timerHint}>
              OTP sent! Expires in {Math.floor(otpTimer / 60)}:{(otpTimer % 60).toString().padStart(2, '0')}
            </Text>
          )}

          {/* Inline OTP Input Field */}
          {otpSent && !otpVerified && (
            <View style={styles.animatedBlock}>
              <Text style={styles.label}>Email Verification OTP</Text>
              <View style={styles.row}>
                <View style={[styles.inputWrapper, { flex: 1 }, errors.emailOtp ? styles.inputErrorBorder : null]}>
                  <Ionicons name="shield-checkmark-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="6-digit OTP"
                    keyboardType="number-pad"
                    maxLength={6}
                    value={emailOtp}
                    onChangeText={setEmailOtp}
                  />
                </View>
                <TouchableOpacity style={styles.rowButton} onPress={handleVerifyOtp} disabled={otpLoading}>
                  <Text style={styles.rowButtonText}>Submit</Text>
                </TouchableOpacity>
              </View>
              {errors.emailOtp ? <Text style={styles.errorLabel}>{errors.emailOtp}</Text> : null}
            </View>
          )}

          {/* Phone Input Field */}
          <Text style={styles.label}>Phone Number</Text>
          <View style={[styles.inputWrapper, errors.phoneNumber ? styles.inputErrorBorder : null]}>
            <Ionicons name="call-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="9876543210"
              keyboardType="phone-pad"
              value={formData.phoneNumber}
              onChangeText={(text) => updateField('phoneNumber', text)}
            />
          </View>
          {errors.phoneNumber ? <Text style={styles.errorLabel}>{errors.phoneNumber}</Text> : null}

          {/* Password Input Field */}
          <Text style={styles.label}>Password</Text>
          <View style={[styles.inputWrapper, errors.password ? styles.inputErrorBorder : null]}>
            <Ionicons name="lock-closed-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              secureTextEntry={!showPassword}
              placeholder="Create a strong password"
              value={formData.password}
              onChangeText={(text) => updateField('password', text)}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#9ca3af" />
            </TouchableOpacity>
          </View>
          {errors.password ? <Text style={styles.errorLabel}>{errors.password}</Text> : null}

          {/* Confirm Password Input Field */}
          <Text style={styles.label}>Confirm Password</Text>
          <View style={[styles.inputWrapper, errors.confirmPassword ? styles.inputErrorBorder : null]}>
            <Ionicons name="lock-closed-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              secureTextEntry={!showPassword}
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChangeText={(text) => updateField('confirmPassword', text)}
            />
          </View>
          {errors.confirmPassword ? <Text style={styles.errorLabel}>{errors.confirmPassword}</Text> : null}

          {/* Agreement Checkbox Row */}
          <View style={styles.switchRow}>
            <Switch
              value={formData.agreement}
              onValueChange={(val) => updateField('agreement', val)}
              trackColor={{ false: '#767577', true: '#16a34a' }}
            />
            <Text style={styles.switchText}>I agree to the Terms & Privacy Policy</Text>
          </View>
          {errors.agreement ? <Text style={styles.errorLabel}>{errors.agreement}</Text> : null}

          {/* Main Submit CTA */}
          <TouchableOpacity 
            style={styles.primarySubmitBtn} 
            onPress={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryBtnText}>Create Driver Account</Text>
            )}
          </TouchableOpacity>

          {/* Secondary Sign In Options */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Already have an account?</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity style={styles.secondaryBtn} onPress={navigateToLogin}>
            <Text style={styles.secondaryBtnText}>Sign In to Driver Account</Text>
          </TouchableOpacity>

        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    paddingVertical: 40,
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
    backgroundColor: '#16a34a',
    padding: 16,
    borderRadius: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    marginBottom: 16,
  },
  mainTitle: {
    fontSize: 24,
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
    marginTop: 12,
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
  inputErrorBorder: {
    borderColor: '#f87171',
  },
  inputSuccessBorder: {
    borderColor: '#4ade80',
    backgroundColor: '#f0fdf4',
  },
  errorLabel: {
    color: '#dc2626',
    fontSize: 12,
    marginTop: 4,
  },
  timerHint: {
    color: '#16a34a',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  rowButton: {
    backgroundColor: '#16a34a',
    borderRadius: 12,
    justifyContent: 'center',
    paddingHorizontal: 16,
    height: 48,
  },
  rowButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  btnActive: { backgroundColor: '#16a34a' },
  btnSuccess: { backgroundColor: '#dcfce7' },
  animatedBlock: {
    marginTop: 4,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    gap: 8,
  },
  switchText: {
    color: '#374151',
    fontSize: 14,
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
    marginVertical: 20,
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
  successCard: {
    backgroundColor: '#f0fdf4',
    borderColor: '#bbf7d0',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  successTitle: { color: '#15803d', fontWeight: '600' },
  successSubtitle: { color: '#16a34a', fontSize: 13 },
  errorCard: {
    backgroundColor: '#fef2f2',
    borderColor: '#fca5a5',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  errorText: { color: '#b91c1c', fontWeight: '500' },
});