import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Spacing, Radius } from '../constants/theme';
import { Language, Translations } from '../constants/i18n';
import { apiRequest } from '../services/api';

interface JobItem {
  id: string;
  title: string;
  taluka: string;
  district: string;
  salaryMin?: number;
  salaryMax?: number;
  employmentType: string;
  employer: { companyName: string; isVerified: boolean };
  category: { nameEn: string; nameMr?: string; nameHi?: string };
}

export default function HomeScreen() {
  const router = useRouter();
  const [lang, setLang] = useState<Language>('en');
  const [query, setQuery] = useState('');
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const t = Translations[lang];

  const fetchJobs = async (search = '') => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<{ data: JobItem[] }>(
        `/jobs${search ? `?q=${encodeURIComponent(search)}` : ''}`,
      );
      setJobs(res.data);
    } catch (err: any) {
      setError(err.message || 'Could not load jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.tagline}>{t.tagline}</Text>
        <View style={styles.langRow}>
          {(['en', 'mr', 'hi'] as Language[]).map((l) => (
            <TouchableOpacity
              key={l}
              onPress={() => setLang(l)}
              style={[styles.langBtn, lang === l && styles.langBtnActive]}
            >
              <Text style={[styles.langText, lang === l && styles.langTextActive]}>
                {l.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            onPress={() => router.push('/login')}
            style={styles.loginBtn}
          >
            <Text style={styles.loginBtnText}>{t.login}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchBox}>
        <TextInput
          style={styles.searchInput}
          placeholder={t.searchPlaceholder}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => fetchJobs(query)}
          returnKeyType="search"
        />
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {loading ? (
        <ActivityIndicator size="large" color={Colors.ocean} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: Spacing.md }}
          ListEmptyComponent={<Text style={styles.emptyText}>{t.noJobs}</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.jobTitle}>{item.title}</Text>
              <Text style={styles.companyName}>
                {item.employer.companyName} • {item.taluka}, {item.district}
              </Text>
              <View style={styles.metaRow}>
                <Text style={styles.badge}>{item.category.nameEn}</Text>
                <Text style={styles.salary}>
                  {item.salaryMin || item.salaryMax
                    ? `₹${item.salaryMin ?? 0} - ₹${item.salaryMax ?? 0}`
                    : item.employmentType}
                </Text>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  topBar: { backgroundColor: Colors.navyLight, padding: Spacing.md },
  tagline: { color: Colors.white, fontSize: 13, marginBottom: Spacing.sm },
  langRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  langBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.ocean,
  },
  langBtnActive: { backgroundColor: Colors.amber, borderColor: Colors.amber },
  langText: { color: Colors.white, fontSize: 12, fontWeight: '600' },
  langTextActive: { color: Colors.navy },
  loginBtn: {
    marginLeft: 'auto',
    backgroundColor: Colors.ocean,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.sm,
  },
  loginBtnText: { color: Colors.white, fontSize: 12, fontWeight: '700' },
  searchBox: { padding: Spacing.md, paddingBottom: 0 },
  searchInput: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontSize: 15,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  jobTitle: { fontSize: 16, fontWeight: '700', color: Colors.navy },
  companyName: { fontSize: 13, color: Colors.textMuted, marginTop: 4 },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  badge: {
    fontSize: 12,
    color: Colors.oceanDark,
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.sm,
  },
  salary: { fontSize: 13, fontWeight: '600', color: Colors.green },
  emptyText: { textAlign: 'center', color: Colors.textMuted, marginTop: 40 },
  errorText: { color: Colors.red, textAlign: 'center', marginTop: 12 },
});
