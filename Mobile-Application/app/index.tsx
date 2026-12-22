import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Bell,
  User as UserIcon,
  Search,
  Briefcase,
  Bookmark,
  FileText,
  MapPin,
} from 'lucide-react-native';
import { Colors, Spacing, Radius } from '../constants/theme';
import { Language, Translations } from '../constants/i18n';
import { apiRequest } from '../services/api';
import { useAuth } from '../services/auth';

interface JobItem {
  id: string;
  title: string;
  taluka: string;
  district: string;
  salaryMin?: number;
  salaryMax?: number;
  employmentType: string;
  employer: { companyName: string; isVerified: boolean };
  category: { nameEn: string };
}

interface CategoryItem {
  id: string;
  nameEn: string;
}

interface LocationItem {
  id: string;
  taluka: string;
  district: string;
}

export default function HomeScreen() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [lang, setLang] = useState<Language>('en');
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedTaluka, setSelectedTaluka] = useState<string>('');
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const t = Translations[lang];

  const fetchJobs = async (search = query, catId = selectedCategory, taluka = selectedTaluka) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('q', search.trim());
      if (catId) params.append('categoryId', catId);
      if (taluka) params.append('taluka', taluka);
      const qs = params.toString();
      const res = await apiRequest<{ data: JobItem[] }>(`/jobs${qs ? `?${qs}` : ''}`);
      setJobs(res.data || []);
    } catch (err: any) {
      setError(err.message || 'Could not connect to server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'EMPLOYER') {
      router.replace('/employer');
      return;
    }
    fetchJobs();
    apiRequest<CategoryItem[]>('/catalog/categories')
      .then((c) => setCategories(c || []))
      .catch(() => {});
    apiRequest<LocationItem[]>('/catalog/locations')
      .then((l) => setLocations(l || []))
      .catch(() => {});
  }, [user]);

  if (authLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.ocean} />
      </View>
    );
  }

  // Guest Entry Experience
  if (!user) {
    return (
      <ScrollView contentContainerStyle={styles.guestContainer}>
        <View style={styles.heroCard}>
          <Text style={styles.heroBrand}>Kokan Job Connect</Text>
          <Text style={styles.heroSubtitle}>
            Connecting Job Seekers and Employers across Raigad & Konkan.
          </Text>

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => router.push('/register?role=JOB_SEEKER')}
          >
            <Text style={styles.primaryBtnText}>Continue as Job Seeker</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => router.push('/register?role=EMPLOYER')}
          >
            <Text style={styles.secondaryBtnText}>Continue as Employer</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.loginLinkBtn}
            onPress={() => router.push('/login')}
          >
            <Text style={styles.loginLinkText}>Existing User? Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: Spacing.xl }}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.greeting}>Welcome, {user.fullName?.split(' ')[0]}</Text>
          <Text style={styles.tagline}>{t.tagline}</Text>
        </View>
        <View style={styles.headerIcons}>
          <TouchableOpacity
            onPress={() => router.push('/notifications')}
            style={styles.iconCircle}
            accessibilityLabel="Notifications"
          >
            <Bell size={18} color={Colors.white} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/profile')}
            style={styles.iconCircle}
            accessibilityLabel="Profile"
          >
            <UserIcon size={18} color={Colors.white} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <Search size={18} color={Colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder={t.searchPlaceholder}
          placeholderTextColor={Colors.textMuted}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => fetchJobs(query, selectedCategory, selectedTaluka)}
          returnKeyType="search"
        />
      </View>

      {/* Quick Access */}
      <View style={styles.quickGrid}>
        <TouchableOpacity style={styles.quickCard} onPress={() => router.push('/applications')}>
          <FileText size={20} color={Colors.ocean} />
          <Text style={styles.quickLabel}>Applications</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickCard} onPress={() => router.push('/saved')}>
          <Bookmark size={20} color={Colors.orange} />
          <Text style={styles.quickLabel}>Saved Jobs</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickCard} onPress={() => router.push('/notifications')}>
          <Bell size={20} color={Colors.navy} />
          <Text style={styles.quickLabel}>Alerts</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickCard} onPress={() => router.push('/profile')}>
          <UserIcon size={20} color={Colors.green} />
          <Text style={styles.quickLabel}>Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Popular Categories */}
      {categories.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Popular Categories</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipList}>
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => {
                    const next = active ? '' : cat.id;
                    setSelectedCategory(next);
                    fetchJobs(query, next, selectedTaluka);
                  }}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {cat.nameEn}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {/* Locations */}
      {locations.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Raigad Locations</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipList}>
            {locations.map((loc) => {
              const active = selectedTaluka === loc.taluka;
              return (
                <TouchableOpacity
                  key={loc.id}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => {
                    const next = active ? '' : loc.taluka;
                    setSelectedTaluka(next);
                    fetchJobs(query, selectedCategory, next);
                  }}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {loc.taluka}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {/* Language Switcher */}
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
      </View>

      {/* Published Jobs */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Latest Opportunities</Text>

        {loading ? (
          <ActivityIndicator size="large" color={Colors.ocean} style={{ marginTop: 24 }} />
        ) : error ? (
          <View style={styles.stateCard}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => fetchJobs()}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : jobs.length === 0 ? (
          <View style={styles.stateCard}>
            <Briefcase size={28} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No jobs available right now</Text>
            <Text style={styles.emptySub}>
              New approved opportunities in Konkan will appear here.
            </Text>
            {(query || selectedCategory || selectedTaluka) ? (
              <TouchableOpacity
                style={styles.retryBtn}
                onPress={() => {
                  setQuery('');
                  setSelectedCategory('');
                  setSelectedTaluka('');
                  fetchJobs('', '', '');
                }}
              >
                <Text style={styles.retryText}>Clear Filters</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : (
          jobs.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.jobCard}
              onPress={() => router.push(`/job/${item.id}`)}
            >
              <Text style={styles.jobTitle}>{item.title}</Text>
              <Text style={styles.jobCompany}>
                {item.employer?.companyName} {item.employer?.isVerified ? '✓' : ''}
              </Text>
              <View style={styles.jobMetaRow}>
                <MapPin size={14} color={Colors.textMuted} />
                <Text style={styles.jobMeta}>
                  {item.taluka}, {item.district} • {item.employmentType}
                </Text>
              </View>
              {item.salaryMin || item.salaryMax ? (
                <Text style={styles.jobSalary}>
                  ₹{item.salaryMin ?? 0} - ₹{item.salaryMax ?? 'Negotiable'} / month
                </Text>
              ) : null}
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  guestContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.navy,
  },
  heroCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
  },
  heroBrand: { fontSize: 26, fontWeight: '800', color: Colors.navy, textAlign: 'center' },
  heroSubtitle: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: Spacing.lg,
    lineHeight: 20,
  },
  primaryBtn: {
    backgroundColor: Colors.navy,
    padding: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  primaryBtnText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  secondaryBtn: {
    borderWidth: 1.5,
    borderColor: Colors.ocean,
    padding: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  secondaryBtnText: { color: Colors.ocean, fontSize: 16, fontWeight: '700' },
  loginLinkBtn: { alignItems: 'center', padding: Spacing.xs },
  loginLinkText: { color: Colors.navy, fontWeight: '600', fontSize: 14 },
  header: {
    backgroundColor: Colors.navy,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  greeting: { color: Colors.white, fontSize: 18, fontWeight: '800' },
  tagline: { color: '#CBD5E1', fontSize: 12, marginTop: 2 },
  headerIcons: { flexDirection: 'row', gap: Spacing.sm },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.navyLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    margin: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 15, color: Colors.text },
  quickGrid: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  quickCard: {
    flex: 1,
    backgroundColor: Colors.white,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 4,
  },
  quickLabel: { fontSize: 11, fontWeight: '700', color: Colors.navy },
  section: { paddingHorizontal: Spacing.md, marginBottom: Spacing.md },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: Colors.navy, marginBottom: Spacing.sm },
  chipList: { gap: Spacing.sm },
  chip: {
    backgroundColor: Colors.white,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: { backgroundColor: Colors.navy, borderColor: Colors.navy },
  chipText: { fontSize: 13, fontWeight: '600', color: Colors.text },
  chipTextActive: { color: Colors.white },
  langRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  langBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  langBtnActive: { backgroundColor: Colors.amber, borderColor: Colors.amber },
  langText: { fontSize: 12, fontWeight: '700', color: Colors.text },
  langTextActive: { color: Colors.navy },
  stateCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.navy, marginTop: 4 },
  emptySub: { fontSize: 13, color: Colors.textMuted, textAlign: 'center' },
  errorText: { color: Colors.red, fontSize: 14, textAlign: 'center' },
  retryBtn: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.ocean,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: Radius.md,
  },
  retryText: { color: Colors.white, fontWeight: '700', fontSize: 13 },
  jobCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  jobTitle: { fontSize: 16, fontWeight: '700', color: Colors.navy },
  jobCompany: { fontSize: 14, fontWeight: '600', color: Colors.ocean, marginTop: 2 },
  jobMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  jobMeta: { fontSize: 12, color: Colors.textMuted },
  jobSalary: { fontSize: 13, fontWeight: '700', color: Colors.green, marginTop: 6 },
});
