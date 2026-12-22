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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors, Spacing, Radius } from '../../constants/theme';
import { apiRequest } from '../../services/api';
import { useAuth } from '../../services/auth';

export default function ApplyJobScreen() {
  const { jobId, title, company } = useLocalSearchParams<{
    jobId: string;
    title?: string;
    company?: string;
  }>();
  const router = useRouter();
  const { user } = useAuth();

  const [step, setStep] = useState<'form' | 'review' | 'success'>('form');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [applicationRef, setApplicationRef] = useState('');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [taluka, setTaluka] = useState('');
  const [education, setEducation] = useState('');
  const [experience, setExperience] = useState('');
  const [coverLetter, setCoverLetter] = useState('');

  useEffect(() => {
    if (!user) {
      router.replace('/login');
      return;
    }
    apiRequest<any>('/auth/profile')
      .then((p) => {
        setFullName(p.fullName || '');
        setPhone(p.phone || '');
        setEmail(p.email || '');
        if (p.jobSeekerProfile) {
          setTaluka(p.jobSeekerProfile.preferredTalukas?.[0] || '');
          setEducation(p.jobSeekerProfile.education || '');
          setExperience(p.jobSeekerProfile.experienceSummary || '');
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const handleReview = () => {
    if (!fullName.trim() || !phone.trim()) {
      Alert.alert('Required Fields', 'Full name and mobile number are required.');
      return;
    }
    setStep('review');
  };

  const handleSubmit = async () => {
    if (!jobId) return;
    setSubmitting(true);
    try {
      const note = [
        `Location: ${taluka || 'Raigad'}`,
        education ? `Education: ${education}` : '',
        experience ? `Experience: ${experience}` : '',
        coverLetter ? `Cover Letter: ${coverLetter}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const res = await apiRequest<{ id: string }>(`/applications/jobs/${jobId}/apply`, {
        method: 'POST',
        body: JSON.stringify({ coverNote: note }),
      });
      setApplicationRef(res.id || 'SUBMITTED');
      setStep('success');
    } catch (err: any) {
      Alert.alert('Submission Failed', err.message || 'Could not submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.ocean} />
      </View>
    );
  }

  if (step === 'success') {
    return (
      <View style={styles.center}>
        <View style={styles.card}>
          <Text style={styles.successTitle}>Application Submitted!</Text>
          <Text style={styles.subtitle}>
            Your application for {title || 'this job'} at {company || 'the employer'} has been saved.
          </Text>
          <Text style={styles.refText}>Reference ID: {applicationRef}</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.replace('/applications')}
          >
            <Text style={styles.buttonText}>View My Applications</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.card}>
        <Text style={styles.jobHeader}>{title || 'Job Application'}</Text>
        {company ? <Text style={styles.companyHeader}>{company}</Text> : null}

        {step === 'form' ? (
          <>
            <Text style={styles.label}>Full Name *</Text>
            <TextInput style={styles.input} value={fullName} onChangeText={setFullName} />

            <Text style={styles.label}>Mobile Number *</Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.label}>Current Location (Taluka)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Alibag, Panvel"
              value={taluka}
              onChangeText={setTaluka}
            />

            <Text style={styles.label}>Education / Qualification</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. B.Com, ITI, Diploma"
              value={education}
              onChangeText={setEducation}
            />

            <Text style={styles.label}>Work Experience</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 2 years in retail"
              value={experience}
              onChangeText={setExperience}
            />

            <Text style={styles.label}>Cover Letter / Introduction</Text>
            <TextInput
              style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
              multiline
              placeholder="Why are you a good fit for this role?"
              value={coverLetter}
              onChangeText={setCoverLetter}
            />

            <TouchableOpacity style={styles.button} onPress={handleReview}>
              <Text style={styles.buttonText}>Review Application</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.reviewTitle}>Review Your Application</Text>
            <Text style={styles.reviewItem}>Name: {fullName}</Text>
            <Text style={styles.reviewItem}>Phone: {phone}</Text>
            {email ? <Text style={styles.reviewItem}>Email: {email}</Text> : null}
            <Text style={styles.reviewItem}>Location: {taluka || 'Raigad'}</Text>
            {education ? <Text style={styles.reviewItem}>Education: {education}</Text> : null}
            {experience ? <Text style={styles.reviewItem}>Experience: {experience}</Text> : null}
            {coverLetter ? <Text style={styles.reviewItem}>Cover Note: {coverLetter}</Text> : null}

            <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.lg }}>
              <TouchableOpacity
                style={[styles.secondaryBtn, { flex: 1 }]}
                onPress={() => setStep('form')}
              >
                <Text style={styles.secondaryBtnText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, { flex: 1 }, submitting && { opacity: 0.7 }]}
                onPress={handleSubmit}
                disabled={submitting}
              >
                <Text style={styles.buttonText}>
                  {submitting ? 'Submitting...' : 'Confirm & Submit'}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: Spacing.md, backgroundColor: Colors.background, flexGrow: 1 },
  center: { flex: 1, justifyContent: 'center', padding: Spacing.lg, backgroundColor: Colors.background },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  jobHeader: { fontSize: 18, fontWeight: '800', color: Colors.navy },
  companyHeader: { fontSize: 14, fontWeight: '600', color: Colors.ocean, marginBottom: Spacing.md },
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
  button: {
    backgroundColor: Colors.navy,
    padding: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  buttonText: { color: Colors.white, fontSize: 15, fontWeight: '700' },
  secondaryBtn: {
    borderWidth: 1.5,
    borderColor: Colors.ocean,
    padding: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  secondaryBtnText: { color: Colors.ocean, fontSize: 15, fontWeight: '700' },
  reviewTitle: { fontSize: 16, fontWeight: '700', color: Colors.navy, marginBottom: Spacing.sm },
  reviewItem: { fontSize: 14, color: Colors.text, marginBottom: 6 },
  successTitle: { fontSize: 20, fontWeight: '800', color: Colors.green, textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 14, color: Colors.textMuted, textAlign: 'center', marginBottom: Spacing.md },
  refText: { fontSize: 13, fontWeight: '700', color: Colors.navy, textAlign: 'center', marginBottom: Spacing.lg },
});
