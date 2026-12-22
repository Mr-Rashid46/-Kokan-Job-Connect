import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Spacing, Radius } from '../constants/theme';
import { apiRequest } from '../services/api';
import { useAuth } from '../services/auth';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [taluka, setTaluka] = useState('');
  const [education, setEducation] = useState('');
  const [bio, setBio] = useState('');

  // Employer fields
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (!user) {
      router.replace('/login');
      return;
    }
    apiRequest<any>('/auth/profile')
      .then((p) => {
        setFullName(p.fullName || '');
        setEmail(p.email || '');
        if (p.jobSeekerProfile) {
          setTaluka(p.jobSeekerProfile.preferredTalukas?.[0] || '');
          setEducation(p.jobSeekerProfile.education || '');
          setBio(p.jobSeekerProfile.experienceSummary || '');
        }
        if (p.employerProfile) {
          setCompanyName(p.employerProfile.companyName || '');
          setIndustry(p.employerProfile.industry || '');
          setWebsite(p.employerProfile.website || '');
          setTaluka(p.employerProfile.taluka || '');
          setDescription(p.employerProfile.description || '');
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiRequest('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim() || undefined,
          taluka: taluka.trim() || undefined,
          ...(user?.role === 'JOB_SEEKER'
            ? { education: education.trim(), bio: bio.trim() }
            : {
                companyName: companyName.trim(),
                industry: industry.trim(),
                website: website.trim(),
                description: description.trim(),
              }),
        }),
      });
      await refreshUser();
      Alert.alert('Saved', 'Your profile has been updated.');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.ocean} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.roleBadge}>{user?.role}</Text>
        <Text style={styles.phoneText}>{user?.phone}</Text>

        <Text style={styles.label}>Full Name</Text>
        <TextInput style={styles.input} value={fullName} onChangeText={setFullName} />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={styles.label}>Taluka (Raigad District)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Alibag, Panvel, Roha"
          value={taluka}
          onChangeText={setTaluka}
        />

        {user?.role === 'JOB_SEEKER' ? (
          <>
            <Text style={styles.label}>Education</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. B.Com, ITI, Diploma"
              value={education}
              onChangeText={setEducation}
            />
            <Text style={styles.label}>Experience Summary</Text>
            <TextInput
              style={[styles.input, { height: 90, textAlignVertical: 'top' }]}
              multiline
              placeholder="Briefly describe your skills and experience"
              value={bio}
              onChangeText={setBio}
            />
          </>
        ) : (
          <>
            <Text style={styles.label}>Company Name</Text>
            <TextInput style={styles.input} value={companyName} onChangeText={setCompanyName} />
            <Text style={styles.label}>Industry</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Hospitality, Manufacturing"
              value={industry}
              onChangeText={setIndustry}
            />
            <Text style={styles.label}>Website</Text>
            <TextInput
              style={styles.input}
              placeholder="https://example.com"
              value={website}
              onChangeText={setWebsite}
              autoCapitalize="none"
            />
            <Text style={styles.label}>Company Description</Text>
            <TextInput
              style={[styles.input, { height: 90, textAlignVertical: 'top' }]}
              multiline
              value={description}
              onChangeText={setDescription}
            />
          </>
        )}

        <TouchableOpacity
          style={[styles.saveBtn, saving && { opacity: 0.7 }]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save Profile'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutBtnText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: Spacing.md, backgroundColor: Colors.background, flexGrow: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#E0F2FE',
    color: Colors.oceanDark,
    fontWeight: '700',
    fontSize: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  phoneText: { fontSize: 14, color: Colors.textMuted, marginTop: 6, marginBottom: Spacing.md },
  label: { fontSize: 13, fontWeight: '600', color: Colors.text, marginBottom: 6 },
  input: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    fontSize: 15,
  },
  saveBtn: {
    backgroundColor: Colors.navy,
    padding: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  saveBtnText: { color: Colors.white, fontWeight: '700', fontSize: 16 },
  logoutBtn: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.red,
    alignItems: 'center',
  },
  logoutBtnText: { color: Colors.red, fontWeight: '700', fontSize: 15 },
});
