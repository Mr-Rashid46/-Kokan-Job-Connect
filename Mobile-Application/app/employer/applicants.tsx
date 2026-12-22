import { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Colors, Spacing, Radius } from '../../constants/theme';
import { apiRequest } from '../../services/api';

interface Applicant {
  id: string;
  status: string;
  jobSeeker: {
    user: { fullName: string; phone: string; email?: string };
    education?: string;
    experienceYears?: number;
  };
}

export default function ApplicantsScreen() {
  const { jobId } = useLocalSearchParams<{ jobId: string }>();
  const [items, setItems] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!jobId) return;
    apiRequest<{ data: Applicant[] }>(`/applications/jobs/${jobId}/applicants`)
      .then((res) => setItems(res.data || []))
      .catch((err) => Alert.alert('Error', err.message || 'Could not load applicants'))
      .finally(() => setLoading(false));
  }, [jobId]);

  const updateStatus = async (applicationId: string, status: string) => {
    try {
      await apiRequest(`/applications/${applicationId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setItems((prev) =>
        prev.map((a) => (a.id === applicationId ? { ...a, status } : a)),
      );
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Could not update status');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.ocean} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: Spacing.md, gap: Spacing.sm }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No applicants for this job yet.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.name}>{item.jobSeeker?.user?.fullName}</Text>
              <Text style={styles.status}>{item.status}</Text>
            </View>
            <Text style={styles.meta}>{item.jobSeeker?.user?.phone}</Text>
            {item.jobSeeker?.education ? (
              <Text style={styles.meta}>Education: {item.jobSeeker.education}</Text>
            ) : null}
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: Colors.green }]}
                onPress={() => updateStatus(item.id, 'SHORTLISTED')}
              >
                <Text style={styles.actionText}>Shortlist</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: Colors.red }]}
                onPress={() => updateStatus(item.id, 'REJECTED')}
              >
                <Text style={styles.actionText}>Reject</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: Colors.textMuted, textAlign: 'center', marginTop: 40 },
  card: {
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 16, fontWeight: '700', color: Colors.navy },
  status: { fontSize: 12, fontWeight: '700', color: Colors.ocean },
  meta: { fontSize: 13, color: Colors.textMuted, marginTop: 4 },
  actions: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm },
  actionBtn: {
    flex: 1,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  actionText: { color: Colors.white, fontWeight: '700', fontSize: 13 },
});
