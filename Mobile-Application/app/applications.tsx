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
import { Colors, Spacing, Radius } from '../constants/theme';
import { apiRequest } from '../services/api';

interface ApplicationItem {
  id: string;
  status: string;
  createdAt: string;
  job: {
    id: string;
    title: string;
    taluka: string;
    employer: { companyName: string };
  };
}

export default function ApplicationsScreen() {
  const router = useRouter();
  const [items, setItems] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<{ data: ApplicationItem[] }>('/applications/my')
      .then((res) => setItems(res.data || []))
      .catch((err) => setError(err.message || 'Could not load applications'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.ocean} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: Spacing.md, gap: Spacing.sm }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>You have not applied to any jobs yet.</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/job/${item.job.id}`)}
          >
            <View style={styles.row}>
              <Text style={styles.title}>{item.job.title}</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.status}</Text>
              </View>
            </View>
            <Text style={styles.company}>{item.job.employer?.companyName}</Text>
            <Text style={styles.meta}>
              {item.job.taluka} • Applied {new Date(item.createdAt).toLocaleDateString()}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { color: Colors.red, padding: Spacing.md, textAlign: 'center' },
  emptyText: { color: Colors.textMuted, textAlign: 'center', marginTop: 40, fontSize: 15 },
  card: {
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 16, fontWeight: '700', color: Colors.navy, flex: 1 },
  badge: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  badgeText: { fontSize: 11, fontWeight: '700', color: Colors.oceanDark },
  company: { fontSize: 14, color: Colors.ocean, marginTop: 4, fontWeight: '600' },
  meta: { fontSize: 12, color: Colors.textMuted, marginTop: 4 },
});
