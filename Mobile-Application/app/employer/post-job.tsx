import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Spacing, Radius } from '../../constants/theme';
import { apiRequest } from '../../services/api';

interface Category {
  id: string;
  nameEn: string;
}

export default function PostJobScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [taluka, setTaluka] = useState('Alibag');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiRequest<Category[]>('/catalog/categories')
      .then((cats) => {
        setCategories(cats || []);
        if (cats?.length) setCategoryId(cats[0].id);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim() || !categoryId) {
      Alert.alert('Missing Fields', 'Please fill in job title, description, and category.');
      return;
    }
    setLoading(true);
    try {
      await apiRequest('/jobs', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          categoryId,
          district: 'Raigad',
          taluka: taluka.trim() || 'Alibag',
          employmentType: 'FULL_TIME',
          paymentFrequency: 'MONTHLY',
          salaryMin: salaryMin ? Number(salaryMin) : undefined,
          salaryMax: salaryMax ? Number(salaryMax) : undefined,
        }),
      });
      Alert.alert('Job Posted', 'Your job listing has been submitted.');
      router.replace('/employer');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Could not post job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.label}>Job Title *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Store Supervisor"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Category *</Text>
        <View style={styles.chipRow}>
          {categories.slice(0, 6).map((c) => (
            <TouchableOpacity
              key={c.id}
              onPress={() => setCategoryId(c.id)}
              style={[styles.chip, categoryId === c.id && styles.chipActive]}
            >
              <Text style={[styles.chipText, categoryId === c.id && styles.chipTextActive]}>
                {c.nameEn}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Taluka (Raigad District) *</Text>
        <TextInput
          style={styles.input}
          placeholder="Alibag"
          value={taluka}
          onChangeText={setTaluka}
        />

        <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Min Salary (₹)</Text>
            <TextInput
              style={styles.input}
              placeholder="12000"
              value={salaryMin}
              onChangeText={setSalaryMin}
              keyboardType="numeric"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Max Salary (₹)</Text>
            <TextInput
              style={styles.input}
              placeholder="18000"
              value={salaryMax}
              onChangeText={setSalaryMax}
              keyboardType="numeric"
            />
          </View>
        </View>

        <Text style={styles.label}>Job Description *</Text>
        <TextInput
          style={[styles.input, { height: 110, textAlignVertical: 'top' }]}
          multiline
          placeholder="Describe responsibilities, timings, and requirements..."
          value={description}
          onChangeText={setDescription}
        />

        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.7 }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <Text style={styles.buttonText}>Publish Job</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: Spacing.md, backgroundColor: Colors.background, flexGrow: 1 },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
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
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: Spacing.md },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: { backgroundColor: Colors.navy, borderColor: Colors.navy },
  chipText: { fontSize: 12, color: Colors.text },
  chipTextActive: { color: Colors.white, fontWeight: '700' },
  button: {
    backgroundColor: Colors.navy,
    padding: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  buttonText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
});
