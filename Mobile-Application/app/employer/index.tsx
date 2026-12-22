import { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Users } from 'lucide-react-native';
import { Colors, Spacing, Radius } from '../../constants/theme';
import { apiRequest } from '../../services/api';
import { useAuth } from '../../services/auth';

interface EmployerJob {
  id: string;
  title: string;
  taluka: string;
  status: string;
  _count?: { applications: number };
}

export default function EmployerDashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [jobs, setJobs] = useState<EmployerJob[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.replace('/login');
      return;
    }
    apiRequest<{ data: EmployerJob[] }>('/jobs/employer/my-jobs')
      .then((res) => setJobs(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <View style={styles.container}>
      <View style={styles.topActions}>
        <TouchableOpacity
          style={styles.postBtn}
          onPress={() => router.push('/employer/post-job')}
        >
          <Plus size={18} color={Colors.white} />
          <Text style={styles.postBtnText}>Post a New Job</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.profileBtn}
          onPress={() => router.push('/profile')}
        >
          <Text style={styles.profileBtnText}>Company Profile</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.ocean} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: Spacing.md, gap: Spacing.sm }}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No jobs posted yet. Tap "Post a New Job" to start.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.status}>{item.status}</Text>
              </View>
              <Text style={styles.meta}>{item.taluka}</Text>
              <TouchableOpacity
                style={styles.applicantsBtn}
                onPress={() => router.push(`/employer/applicants?jobId=${item.id}`)}
              >
                <Users size={16} color={Colors.ocean} />
                <Text style={styles.applicantsText}>View Applicants</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  topActions: {
    flexDirection: 'row',
    padding: Spacing.md,
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  postBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: Colors.navy,
    padding: Spacing.sm,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  postBtnText: { color: Colors.white, fontWeight: '700', fontSize: 14 },
  profileBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.ocean,
    justifyContent: 'center',
  },
  profileBtnText: { color: Colors.ocean, fontWeight: '700', fontSize: 13 },
  emptyText: { color: Colors.textMuted, textAlign: 'center', marginTop: 40 },
  card: {
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 16, fontWeight: '700', color: Colors.navy, flex: 1 },
  status: { fontSize: 12, fontWeight: '700', color: Colors.ocean },
  meta: { fontSize: 13, color: Colors.textMuted, marginTop: 4 },
  applicantsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  applicantsText: { color: Colors.ocean, fontWeight: '700', fontSize: 14 },
});
