import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Share,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Bookmark, MapPin, Briefcase, IndianRupee, Share2 } from 'lucide-react-native';
import { Colors, Spacing, Radius } from '../../constants/theme';
import { apiRequest } from '../../services/api';
import { useAuth } from '../../services/auth';

interface JobDetail {
  id: string;
  title: string;
  description: string;
  taluka: string;
  district: string;
  salaryMin?: number;
  salaryMax?: number;
  employmentType: string;
  experienceMin?: number;
  employer: { companyName: string; isVerified: boolean; description?: string };
  category: { nameEn: string };
}

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [job, setJob] = useState<JobDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [applied, setApplied] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!id) return;
    apiRequest<JobDetail>(`/jobs/${id}`)
      .then(setJob)
      .catch((err) => Alert.alert('Error', err.message || 'Could not load job'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleApply = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    setApplying(true);
    try {
      await apiRequest(`/applications/jobs/${id}/apply`, { method: 'POST', body: JSON.stringify({}) });
      setApplied(true);
      Alert.alert('Application Submitted', 'Your application has been sent to the employer.');
    } catch (err: any) {
      Alert.alert('Could Not Apply', err.message || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  const handleToggleSave = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    setSaving(true);
    try {
      await apiRequest(`/applications/jobs/${id}/save`, { method: 'POST' });
      setSaved(!saved);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Could not update saved job');
    } finally {
      setSaving(false);
    }
  };

  const handleShare = async () => {
    if (!job) return;
    await Share.share({
      message: `${job.title} at ${job.employer.companyName} (${job.taluka}, ${job.district}) — Kokan Job Connect`,
    });
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.ocean} />
      </View>
    );
  }

  if (!job) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Job not found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{job.title}</Text>
              <Text style={styles.company}>
                {job.employer.companyName} {job.employer.isVerified ? '✓' : ''}
              </Text>
            </View>
            <TouchableOpacity onPress={handleShare} style={styles.iconBtn}>
              <Share2 size={20} color={Colors.ocean} />
            </TouchableOpacity>
          </View>

          <View style={styles.metaRow}>
            <MapPin size={16} color={Colors.textMuted} />
            <Text style={styles.metaText}>{job.taluka}, {job.district}</Text>
          </View>
          <View style={styles.metaRow}>
            <Briefcase size={16} color={Colors.textMuted} />
            <Text style={styles.metaText}>{job.employmentType} • {job.category?.nameEn}</Text>
          </View>
          {job.salaryMin || job.salaryMax ? (
            <View style={styles.metaRow}>
              <IndianRupee size={16} color={Colors.green} />
              <Text style={styles.salaryText}>
                ₹{job.salaryMin ?? 0} - ₹{job.salaryMax ?? 'Negotiable'} / month
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Job Description</Text>
          <Text style={styles.body}>{job.description}</Text>
        </View>

        {job.employer.description ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>About {job.employer.companyName}</Text>
            <Text style={styles.body}>{job.employer.description}</Text>
          </View>
        ) : null}
      </ScrollView>

      {user?.role !== 'EMPLOYER' ? (
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.saveBtn}
            onPress={handleToggleSave}
            disabled={saving}
          >
            <Bookmark size={20} color={saved ? Colors.orange : Colors.navy} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.applyBtn, (applying || applied) && styles.applyBtnDisabled]}
            onPress={handleApply}
            disabled={applying || applied}
          >
            <Text style={styles.applyBtnText}>
              {applied ? 'Applied ✓' : applying ? 'Submitting...' : 'Apply Now'}
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: Colors.textMuted, fontSize: 15 },
  container: { padding: Spacing.md, gap: Spacing.md },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: Spacing.sm },
  title: { fontSize: 20, fontWeight: '800', color: Colors.navy },
  company: { fontSize: 15, fontWeight: '600', color: Colors.ocean, marginTop: 4 },
  iconBtn: { padding: Spacing.xs },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  metaText: { fontSize: 14, color: Colors.textMuted },
  salaryText: { fontSize: 14, fontWeight: '700', color: Colors.green },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.navy, marginBottom: 8 },
  body: { fontSize: 14, color: Colors.text, lineHeight: 22 },
  footer: {
    flexDirection: 'row',
    padding: Spacing.md,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: Spacing.sm,
  },
  saveBtn: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtn: {
    flex: 1,
    backgroundColor: Colors.navy,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
  },
  applyBtnDisabled: { opacity: 0.7 },
  applyBtnText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
});
