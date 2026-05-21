import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { useUsers } from '@/context/UsersContext';

const { width: SW } = Dimensions.get('window');

const ROLES = [
  'Developer',
  'Senior Developer',
  'Frontend Engineer',
  'Backend Engineer',
  'Mobile Developer',
  'Full Stack Developer',
  'Product Manager',
  'UX Designer',
  'UI Designer',
  'QA Engineer',
  'DevOps Engineer',
  'Data Analyst',
  'Data Scientist',
  'Tech Lead',
  'Engineering Manager',
];

const AVATARS = [
  'https://i.pravatar.cc/150?img=1',
  'https://i.pravatar.cc/150?img=5',
  'https://i.pravatar.cc/150?img=9',
  'https://i.pravatar.cc/150?img=12',
  'https://i.pravatar.cc/150?img=16',
  'https://i.pravatar.cc/150?img=20',
  'https://i.pravatar.cc/150?img=32',
  'https://i.pravatar.cc/150?img=47',
  'https://i.pravatar.cc/150?img=61',
  'https://i.pravatar.cc/150?img=67',
  'https://i.pravatar.cc/150?img=68',
  'https://i.pravatar.cc/150?img=70',
];

export default function UserFormScreen() {
  const { userId } = useLocalSearchParams<{ userId?: string }>();
  const isEditing = !!userId;
  const navigation = useNavigation();
  const { users, addUser, updateUser, deleteUser } = useUsers();

  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];

  const existing = isEditing ? users.find(u => u.id === userId) : null;

  // Form state — pre-fill when editing
  const [name, setName] = useState(existing?.name ?? '');
  const [email, setEmail] = useState(existing?.email ?? '');
  const [phone, setPhone] = useState(existing?.phone ?? '');
  const [role, setRole] = useState(existing?.role ?? '');
  const [avatar, setAvatar] = useState(existing?.avatar ?? AVATARS[0]);
  const [isActive, setIsActive] = useState(existing?.isActive ?? true);
  const [customRole, setCustomRole] = useState('');
  const [showCustomRole, setShowCustomRole] = useState(false);

  // Dynamic header title
  useEffect(() => {
    navigation.setOptions({ title: isEditing ? 'Edit User' : 'Add User' });
  }, [isEditing, navigation]);

  const handleRoleChip = (r: string) => {
    setRole(r);
    setShowCustomRole(false);
    setCustomRole('');
  };

  const handleCustomRole = () => {
    setShowCustomRole(true);
    setRole('');
  };

  const effectiveRole = showCustomRole ? customRole : role;

  const validate = () => {
    if (!name.trim()) return 'Full name is required.';
    if (!email.trim() || !email.includes('@')) return 'A valid email is required.';
    if (!phone.trim()) return 'Phone number is required.';
    if (!effectiveRole.trim()) return 'Please select or enter a role.';
    return null;
  };

  const handleSave = () => {
    const error = validate();
    if (error) {
      Alert.alert('Missing Info', error);
      return;
    }
    const userData = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      role: effectiveRole.trim(),
      avatar,
      isActive,
      joinDate: existing?.joinDate ?? new Date().toISOString().split('T')[0],
    };
    if (isEditing && existing) {
      updateUser({ ...userData, id: existing.id });
    } else {
      addUser(userData);
    }
    router.back();
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete User',
      `Remove ${name} from the team? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteUser(userId!);
            router.back();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">

          {/* ── Avatar picker ── */}
          <Section title="CHOOSE AVATAR" colors={colors}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.avatarRow}>
              {AVATARS.map(url => (
                <TouchableOpacity
                  key={url}
                  onPress={() => setAvatar(url)}
                  activeOpacity={0.8}
                  style={[
                    styles.avatarWrap,
                    avatar === url && styles.avatarSelected,
                  ]}>
                  <Image source={{ uri: url }} style={styles.avatarImg} />
                  {avatar === url && (
                    <View style={styles.avatarCheck}>
                      <Text style={{ color: '#fff', fontSize: 10, fontWeight: '900' }}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Section>

          {/* ── Basic info ── */}
          <Section title="BASIC INFO" colors={colors}>
            <Field label="Full Name *" colors={colors}>
              <TextInput
                style={[styles.input, inputStyle(colors)]}
                placeholder="e.g. Alice Johnson"
                placeholderTextColor={colors.textSecondary}
                value={name}
                onChangeText={setName}
              />
            </Field>

            <Field label="Email Address *" colors={colors}>
              <TextInput
                style={[styles.input, inputStyle(colors)]}
                placeholder="e.g. alice@company.com"
                placeholderTextColor={colors.textSecondary}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </Field>

            <Field label="Phone Number *" colors={colors}>
              <TextInput
                style={[styles.input, inputStyle(colors)]}
                placeholder="e.g. +1 (555) 234-5678"
                placeholderTextColor={colors.textSecondary}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </Field>
          </Section>

          {/* ── Role ── */}
          <Section title="ROLE *" colors={colors}>
            <View style={styles.chipGrid}>
              {ROLES.map(r => (
                <TouchableOpacity
                  key={r}
                  style={[
                    styles.chip,
                    role === r && !showCustomRole
                      ? { backgroundColor: '#208AEF', borderColor: '#208AEF' }
                      : { backgroundColor: colors.backgroundElement, borderColor: colors.backgroundSelected },
                  ]}
                  onPress={() => handleRoleChip(r)}
                  activeOpacity={0.8}>
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color:
                          role === r && !showCustomRole ? '#fff' : colors.textSecondary,
                      },
                    ]}>
                    {r}
                  </Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={[
                  styles.chip,
                  showCustomRole
                    ? { backgroundColor: '#208AEF', borderColor: '#208AEF' }
                    : { backgroundColor: colors.backgroundElement, borderColor: colors.backgroundSelected },
                ]}
                onPress={handleCustomRole}
                activeOpacity={0.8}>
                <Text
                  style={[
                    styles.chipText,
                    { color: showCustomRole ? '#fff' : colors.textSecondary },
                  ]}>
                  + Custom
                </Text>
              </TouchableOpacity>
            </View>

            {showCustomRole && (
              <TextInput
                style={[styles.input, inputStyle(colors), { marginTop: 8 }]}
                placeholder="Enter custom role…"
                placeholderTextColor={colors.textSecondary}
                value={customRole}
                onChangeText={setCustomRole}
                autoFocus
              />
            )}

            {effectiveRole ? (
              <View style={[styles.selectedRoleBox, { backgroundColor: '#208AEF18' }]}>
                <Text style={[styles.selectedRoleLabel, { color: colors.textSecondary }]}>
                  SELECTED
                </Text>
                <Text style={[styles.selectedRoleValue, { color: '#208AEF' }]}>
                  {effectiveRole}
                </Text>
              </View>
            ) : null}
          </Section>

          {/* ── Status ── */}
          <Section title="STATUS" colors={colors}>
            <View style={[styles.statusRow, { backgroundColor: colors.backgroundElement }]}>
              <View style={styles.statusLeft}>
                <Text style={styles.statusIcon}>{isActive ? '🟢' : '🔴'}</Text>
                <View>
                  <Text style={[styles.statusLabel, { color: colors.text }]}>
                    {isActive ? 'Active Member' : 'Inactive Member'}
                  </Text>
                  <Text style={[styles.statusSub, { color: colors.textSecondary }]}>
                    {isActive
                      ? 'User has full access to the system'
                      : 'User access is currently suspended'}
                  </Text>
                </View>
              </View>
              <Switch
                value={isActive}
                onValueChange={setIsActive}
                trackColor={{ false: '#FFCDD2', true: '#C8E6C9' }}
                thumbColor={isActive ? '#4CAF50' : '#F44336'}
              />
            </View>
          </Section>

          {/* ── Action buttons ── */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSave}
              activeOpacity={0.85}>
              <Text style={styles.saveBtnText}>
                {isEditing ? '💾  Save Changes' : '👤  Add User'}
              </Text>
            </TouchableOpacity>

            {isEditing && (
              <TouchableOpacity
                style={[styles.deleteBtn, { borderColor: '#F44336' }]}
                onPress={handleDelete}
                activeOpacity={0.8}>
                <Text style={styles.deleteBtnText}>🗑  Delete User</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Helper components ────────────────────────────────────────────────────────

function Section({
  title,
  children,
  colors,
}: {
  title: string;
  children: React.ReactNode;
  colors: (typeof Colors)['light'] | (typeof Colors)['dark'];
}) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{title}</Text>
      <View style={[styles.sectionCard, { backgroundColor: colors.backgroundElement }]}>
        {children}
      </View>
    </View>
  );
}

function Field({
  label,
  children,
  colors,
}: {
  label: string;
  children: React.ReactNode;
  colors: (typeof Colors)['light'] | (typeof Colors)['dark'];
}) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
      {children}
    </View>
  );
}

function inputStyle(colors: (typeof Colors)['light'] | (typeof Colors)['dark']) {
  return {
    backgroundColor: colors.background,
    color: colors.text,
    borderColor: colors.backgroundSelected,
  };
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 40 },

  section: { paddingHorizontal: 16, paddingTop: 20, gap: 8 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  sectionCard: {
    borderRadius: 16,
    padding: 16,
    gap: 14,
  },

  // Avatar
  avatarRow: { gap: 10, paddingVertical: 4 },
  avatarWrap: {
    borderRadius: 36,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  avatarSelected: { borderColor: '#208AEF' },
  avatarImg: { width: 58, height: 58, borderRadius: 29 },
  avatarCheck: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#208AEF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Fields
  fieldWrap: { gap: 5 },
  fieldLabel: { fontSize: 12, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
  },

  // Role chips
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  chipText: { fontSize: 12, fontWeight: '600' },
  selectedRoleBox: {
    borderRadius: 12,
    padding: 12,
    marginTop: 4,
    gap: 2,
  },
  selectedRoleLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  selectedRoleValue: { fontSize: 15, fontWeight: '700' },

  // Status
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    padding: 14,
  },
  statusLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  statusIcon: { fontSize: 28 },
  statusLabel: { fontSize: 15, fontWeight: '700' },
  statusSub: { fontSize: 12, marginTop: 2, flexShrink: 1 },

  // Actions
  actions: { paddingHorizontal: 16, paddingTop: 24, gap: 12 },
  saveBtn: {
    backgroundColor: '#208AEF',
    paddingVertical: 17,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#208AEF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  saveBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  deleteBtn: {
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  deleteBtnText: { color: '#F44336', fontWeight: '700', fontSize: 15 },
});
