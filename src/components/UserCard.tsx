import { useRouter } from 'expo-router';
import React from 'react';
import {
  Dimensions,
  Image,
  PixelRatio,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from 'react-native';

import { Colors } from '@/constants/theme';
import { User } from '@/data/users';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const scale = SCREEN_WIDTH / 375;
const normalize = (size: number) =>
  Math.round(PixelRatio.roundToNearestPixel(size * scale));

interface UserCardProps {
  user: User;
  onToggle: (id: string) => void;
}

export function UserCard({ user, onToggle }: UserCardProps) {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];

  return (
    <View style={[styles.card, { backgroundColor: colors.backgroundElement }]}>
      {/* Avatar */}
      <Image source={{ uri: user.avatar }} style={styles.avatar} />

      {/* Info block */}
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
          {user.name}
        </Text>
        <Text style={[styles.role, { color: '#208AEF' }]}>{user.role}</Text>
        <Text style={[styles.detail, { color: colors.textSecondary }]}>{user.email}</Text>
        <Text style={[styles.detail, { color: colors.textSecondary }]}>{user.phone}</Text>
        <Text style={[styles.detail, { color: colors.textSecondary }]}>
          Joined{' '}
          {new Date(user.joinDate).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </Text>

        {/* Edit + Toggle row */}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.editBtn, { borderColor: '#208AEF' }]}
            onPress={() => router.push(`/user-form?userId=${user.id}`)}
            activeOpacity={0.8}>
            <Text style={[styles.editBtnText, { color: '#208AEF' }]}>✏️ Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.toggleBtn,
              { backgroundColor: user.isActive ? '#FF6B6B' : '#4CAF50' },
            ]}
            onPress={() => onToggle(user.id)}
            activeOpacity={0.8}>
            <Text style={styles.toggleText}>
              {user.isActive ? 'Deactivate' : 'Activate'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Status badge */}
      <View
        style={[
          styles.statusBadge,
          { backgroundColor: user.isActive ? '#E8F5E9' : '#FFEBEE' },
        ]}>
        <Text
          style={[
            styles.statusText,
            { color: user.isActive ? '#4CAF50' : '#F44336' },
          ]}>
          {user.isActive ? '● Active' : '● Inactive'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 14,
    alignItems: 'flex-start',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  avatar: {
    width: normalize(58),
    height: normalize(58),
    borderRadius: normalize(29),
    marginRight: 12,
    backgroundColor: '#e0e0e0',
  },
  info: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontSize: normalize(15),
    fontWeight: '700',
    marginBottom: 1,
  },
  role: {
    fontSize: normalize(12),
    fontWeight: '600',
    marginBottom: 3,
  },
  detail: {
    fontSize: normalize(11),
    lineHeight: normalize(16),
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  editBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  editBtnText: {
    fontSize: normalize(11),
    fontWeight: '700',
  },
  toggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  toggleText: {
    color: '#fff',
    fontSize: normalize(11),
    fontWeight: '700',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 10,
    marginLeft: 8,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: normalize(10),
    fontWeight: '700',
  },
});
