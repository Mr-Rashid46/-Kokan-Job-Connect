import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Eye, EyeOff } from 'lucide-react-native';
import { Colors, Spacing, Radius } from '../constants/theme';
import { useAuth } from '../services/auth';

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [selectedRole, setSelectedRole] = useState<'JOB_SEEKER' | 'EMPLOYER'>('JOB_SEEKER');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setError('');
    if (!identifier.trim() || !password) {
      setError('Please enter your phone/email and password.');
      return;
    }

    setLoading(true);
    try {
      const user = await login(identifier.trim(), password);
      if (selectedRole === 'EMPLOYER' && user.role !== 'EMPLOYER') {
        setError('This account is a Job Seeker account. Please select "Job Seeker" above to sign in.');
        return;
      }
      if (selectedRole === 'JOB_SEEKER' && user.role === 'EMPLOYER') {
        setError('This account is an Employer account. Please select "Employer" above to sign in.');
        return;
      }
      if (user.role === 'EMPLOYER') {
        router.replace('/employer');
      } else {
        router.replace('/');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.card}>
        <Text style={styles.brand}>Kokan Job Connect</Text>
        <Text style={styles.subtitle}>Sign in to your account</Text>

        <View style={styles.roleRow}>
          {(['JOB_SEEKER', 'EMPLOYER'] as const).map((r) => (
            <TouchableOpacity
              key={r}
              onPress={() => setSelectedRole(r)}
              style={[styles.roleBtn, selectedRole === r && styles.roleBtnActive]}
            >
              <Text style={[styles.roleText, selectedRole === r && styles.roleTextActive]}>
                {r === 'JOB_SEEKER' ? 'Job Seeker' : 'Employer'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Text style={styles.label}>Phone Number or Email</Text>
        <TextInput
          style={styles.input}
          placeholder="+919876543210 or email@example.com"
          placeholderTextColor={Colors.textMuted}
          value={identifier}
          onChangeText={setIdentifier}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={styles.label}>Password</Text>
        <View style={styles.passwordRow}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Enter your password"
            placeholderTextColor={Colors.textMuted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeBtn}
            accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <EyeOff size={20} color={Colors.textMuted} />
            ) : (
              <Eye size={20} color={Colors.textMuted} />
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => router.push('/forgot-password')}
          style={styles.forgotLink}
        >
          <Text style={styles.forgotText}>Forgot Password?</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <Text style={styles.buttonText}>Sign In</Text>
          )}
        </TouchableOpacity>

        <View style={styles.divider}>
          <Text style={styles.dividerText}>New to Kokan Job Connect?</Text>
        </View>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.push(`/register?role=${selectedRole}`)}
        >
          <Text style={styles.secondaryButtonText}>
            Create {selectedRole === 'EMPLOYER' ? 'Employer' : 'Job Seeker'} Account
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: Spacing.lg,
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  brand: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.navy,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: Spacing.md,
  },
  roleRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  roleBtn: {
    flex: 1,
    padding: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  roleBtnActive: { backgroundColor: Colors.navy, borderColor: Colors.navy },
  roleText: { fontWeight: '600', color: Colors.text },
  roleTextActive: { color: Colors.white },
  errorBox: {
    backgroundColor: '#FEE2E2',
    borderRadius: Radius.sm,
    padding: Spacing.sm,
    marginBottom: Spacing.md,
  },
  errorText: { color: Colors.red, fontSize: 13, fontWeight: '500' },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 6,
  },
  input: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    fontSize: 15,
    color: Colors.text,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    marginBottom: Spacing.sm,
  },
  passwordInput: {
    flex: 1,
    padding: Spacing.md,
    fontSize: 15,
    color: Colors.text,
  },
  eyeBtn: { paddingHorizontal: Spacing.md },
  forgotLink: { alignSelf: 'flex-end', marginBottom: Spacing.lg },
  forgotText: { color: Colors.ocean, fontSize: 13, fontWeight: '600' },
  button: {
    backgroundColor: Colors.navy,
    padding: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  divider: { alignItems: 'center', marginVertical: Spacing.md },
  dividerText: { color: Colors.textMuted, fontSize: 13 },
  secondaryButton: {
    borderWidth: 1.5,
    borderColor: Colors.ocean,
    padding: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  secondaryButtonText: { color: Colors.ocean, fontSize: 15, fontWeight: '700' },
});
