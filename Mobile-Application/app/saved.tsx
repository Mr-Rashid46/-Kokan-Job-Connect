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

interface SavedJobItem {
  id: string;
  job: {
    id: string;
    title: string;
    taluka: string;
    district: string;
    employer: { companyName: string };
  };
}

export default function SavedJobsScreen() {
  const router = useRouter();
  const [items, setItems] = useState<SavedJobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSaved = () => {
    setLoading(true);
    apiRequest<{ data: SavedJobItem[] }>('/applications/saved')
      .then((res) => setItems(res.data || []))
      .catch((err) => setError(err.message || 'Could not load saved jobs'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSaved();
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
          <Text style={styles.emptyText}>No saved jobs yet.</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/job/${item.job.id}`)}
          >
            <Text style={styles.title}>{item.job.title}</Text>
            <Text style={styles.company}>{item.job.employer?.companyName}</Text>
            <Text style={styles.meta}>
              {item.job.taluka}, {item.job.district}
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
  title: { fontSize: 16, fontWeight: '700', color: Colors.navy },
  company: { fontSize: 14, color: Colors.ocean, marginTop: 4, fontWeight: '600' },
  meta: { fontSize: 12, color: Colors.textMuted, marginTop: 4 },
});
