import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { UserCard } from '@/components/UserCard';
import { Colors } from '@/constants/theme';
import { useUsers } from '@/context/UsersContext';
import { User } from '@/data/users';

type FilterType = 'all' | 'active' | 'inactive';

export default function UsersScreen() {
  const router = useRouter();
  const { users, toggleUser } = useUsers();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredUsers = users.filter(u => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      filter === 'all' ||
      (filter === 'active' && u.isActive) ||
      (filter === 'inactive' && !u.isActive);
    return matchesSearch && matchesFilter;
  });

  const activeCount = users.filter(u => u.isActive).length;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['top']}>
      <StatusBar
        barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>User Profiles</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Manage your team members
          </Text>
        </View>
        <View style={styles.headerRight}>
          <View style={[styles.statBadge, { backgroundColor: '#208AEF18' }]}>
            <Text style={styles.statText}>{activeCount} Active</Text>
            <Text style={[styles.statSub, { color: colors.textSecondary }]}>
              of {users.length}
            </Text>
          </View>
          {/* Shortcut: Add User button */}
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => router.push('/user-form')}
            activeOpacity={0.8}>
            <Text style={styles.addBtnText}>+ Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search */}
      <TextInput
        style={[
          styles.searchInput,
          {
            backgroundColor: colors.backgroundElement,
            color: colors.text,
            borderColor: colors.backgroundSelected,
          },
        ]}
        placeholder="Search by name, email or role…"
        placeholderTextColor={colors.textSecondary}
        value={search}
        onChangeText={setSearch}
        clearButtonMode="while-editing"
      />

      {/* Filter chips */}
      <View style={styles.filterRow}>
        {(['all', 'active', 'inactive'] as FilterType[]).map(f => (
          <TouchableOpacity
            key={f}
            style={[
              styles.filterChip,
              filter === f
                ? { backgroundColor: '#208AEF' }
                : { backgroundColor: colors.backgroundElement },
            ]}
            onPress={() => setFilter(f)}
            activeOpacity={0.8}>
            <Text
              style={[
                styles.filterChipText,
                { color: filter === f ? '#fff' : colors.textSecondary },
              ]}>
              {f === 'all' ? 'All' : f === 'active' ? '✓ Active' : '✗ Inactive'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* User list */}
      {filteredUsers.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyIcon}>🔍</Text>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {users.length === 0 ? 'No users yet. Tap "+ Add" to create one.' : 'No users match your search.'}
          </Text>
          {users.length === 0 && (
            <TouchableOpacity
              style={[styles.addBtn, { marginTop: 16, paddingHorizontal: 24, paddingVertical: 12 }]}
              onPress={() => router.push('/user-form')}
              activeOpacity={0.8}>
              <Text style={styles.addBtnText}>+ Add First User</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={filteredUsers}
          keyExtractor={item => item.id}
          renderItem={({ item }: { item: User }) => (
            <UserCard user={item} onToggle={toggleUser} />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: { fontSize: 26, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statBadge: {
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statText: { fontSize: 15, fontWeight: '800', color: '#208AEF' },
  statSub: { fontSize: 11 },
  addBtn: {
    backgroundColor: '#208AEF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  addBtnText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  searchInput: {
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
    fontSize: 14,
    borderWidth: 1,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 10,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
  },
  filterChipText: { fontSize: 13, fontWeight: '600' },
  list: { paddingBottom: 24 },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 32,
  },
  emptyIcon: { fontSize: 48 },
  emptyText: { fontSize: 15, textAlign: 'center' },
});
