import * as Location from 'expo-location';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  PixelRatio,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const scale = SCREEN_WIDTH / 375;
const normalize = (size: number) =>
  Math.round(PixelRatio.roundToNearestPixel(size * scale));

type PermState = 'checking' | 'granted' | 'denied';

export default function LocationScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];

  const [permState, setPermState] = useState<PermState>('checking');
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [watching, setWatching] = useState(false);
  const watchSub = useRef<Location.LocationSubscription | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Request permissions and fetch initial location on mount
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        setPermState('granted');
        fetchLocation();
      } else {
        setPermState('denied');
      }
    })();
    return () => {
      watchSub.current?.remove();
    };
  }, []);

  // Pulse animation when live tracking is active
  useEffect(() => {
    if (watching) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.25,
            duration: 750,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 750,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [watching, pulseAnim]);

  const fetchLocation = async () => {
    setLoading(true);
    try {
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLocation(loc);
      // Reverse geocode to get a human-readable address
      const [geo] = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
      if (geo) {
        const parts = [geo.streetNumber, geo.street, geo.city, geo.region, geo.country]
          .filter(Boolean)
          .join(', ');
        setAddress(parts || null);
      }
    } catch {
      setAddress('Could not determine address');
    } finally {
      setLoading(false);
    }
  };

  const toggleWatching = async () => {
    if (watching) {
      watchSub.current?.remove();
      watchSub.current = null;
      setWatching(false);
    } else {
      setWatching(true);
      watchSub.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          distanceInterval: 5, // update every 5 metres
        },
        loc => setLocation(loc)
      );
    }
  };

  const confirmOrder = () => {
    if (!location) return;
    Alert.alert(
      '📦 Order Confirmed!',
      `Delivery location set to:\n\nLat: ${location.coords.latitude.toFixed(6)}°\nLon: ${location.coords.longitude.toFixed(6)}°${address ? `\n\n${address}` : ''}`,
      [{ text: 'Done', onPress: () => router.back() }]
    );
  };

  // Checking permissions
  if (permState === 'checking') {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color="#208AEF" />
        <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
          Checking permissions…
        </Text>
      </View>
    );
  }

  // Permission denied
  if (permState === 'denied') {
    return (
      <SafeAreaView
        style={[styles.centered, { backgroundColor: colors.background }]}
        edges={['top', 'bottom']}>
        <Text style={styles.permIcon}>📍</Text>
        <Text style={[styles.permTitle, { color: colors.text }]}>
          Location Access Required
        </Text>
        <Text style={[styles.permDesc, { color: colors.textSecondary }]}>
          Grant location access to show your delivery coordinates when placing
          a product order.
        </Text>
        <TouchableOpacity
          style={styles.grantBtn}
          activeOpacity={0.85}
          onPress={async () => {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status === 'granted') {
              setPermState('granted');
              fetchLocation();
            }
          }}>
          <Text style={styles.grantBtnText}>Grant Permission</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.backBtn, { borderColor: colors.backgroundElement }]}
          onPress={() => router.back()}
          activeOpacity={0.8}>
          <Text style={[styles.backBtnText, { color: colors.textSecondary }]}>
            Go Back
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>
            Order Location
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Your delivery coordinates
          </Text>
        </View>
        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
          <View
            style={[
              styles.liveBadge,
              { backgroundColor: watching ? '#4CAF5020' : colors.backgroundElement },
            ]}>
            <Text
              style={[
                styles.liveBadgeText,
                { color: watching ? '#4CAF50' : colors.textSecondary },
              ]}>
              {watching ? '● LIVE' : '○ STATIC'}
            </Text>
          </View>
        </Animated.View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>

        {/* Map placeholder with pin icon */}
        <View
          style={[styles.mapPlaceholder, { backgroundColor: colors.backgroundElement }]}>
          <Text style={styles.mapPin}>📍</Text>
          <Text style={[styles.mapLabel, { color: colors.textSecondary }]}>
            {loading ? 'Locating…' : 'Current Position'}
          </Text>
          {location && !loading && (
            <Text style={[styles.mapCoords, { color: colors.text }]}>
              {location.coords.latitude.toFixed(4)}°,{' '}
              {location.coords.longitude.toFixed(4)}°
            </Text>
          )}
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#208AEF" />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              Fetching your location…
            </Text>
          </View>
        ) : location ? (
          <>
            {/* Coordinates card */}
            <View style={[styles.card, { backgroundColor: colors.backgroundElement }]}>
              <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>
                COORDINATES
              </Text>
              <View style={styles.coordRow}>
                <View
                  style={[
                    styles.coordBox,
                    { backgroundColor: colors.backgroundSelected },
                  ]}>
                  <Text
                    style={[styles.coordTitle, { color: colors.textSecondary }]}>
                    LATITUDE
                  </Text>
                  <Text style={[styles.coordValue, { color: '#208AEF' }]}>
                    {location.coords.latitude.toFixed(6)}°
                  </Text>
                </View>
                <View
                  style={[
                    styles.coordBox,
                    { backgroundColor: colors.backgroundSelected },
                  ]}>
                  <Text
                    style={[styles.coordTitle, { color: colors.textSecondary }]}>
                    LONGITUDE
                  </Text>
                  <Text style={[styles.coordValue, { color: '#208AEF' }]}>
                    {location.coords.longitude.toFixed(6)}°
                  </Text>
                </View>
              </View>
            </View>

            {/* Details card */}
            <View style={[styles.card, { backgroundColor: colors.backgroundElement }]}>
              <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>
                DETAILS
              </Text>
              {address && (
                <DetailRow icon="🏠" label={address} colors={colors} />
              )}
              <DetailRow
                icon="🎯"
                label={`±${Math.round(location.coords.accuracy ?? 0)} m accuracy`}
                colors={colors}
              />
              {location.coords.altitude != null && (
                <DetailRow
                  icon="⛰️"
                  label={`${Math.round(location.coords.altitude)} m altitude`}
                  colors={colors}
                />
              )}
              <DetailRow
                icon="🕐"
                label={`Updated: ${new Date(location.timestamp).toLocaleTimeString()}`}
                colors={colors}
              />
              <DetailRow
                icon="📱"
                label={`Screen: ${SCREEN_WIDTH}px · Pixel ratio: ${PixelRatio.get()}x`}
                colors={colors}
              />
            </View>

            {/* Action buttons */}
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[
                  styles.actionBtn,
                  { backgroundColor: watching ? '#FF6B6B' : '#4CAF50' },
                ]}
                onPress={toggleWatching}
                activeOpacity={0.8}>
                <Text style={styles.actionBtnText}>
                  {watching ? '⏹ Stop Tracking' : '▶ Live Track'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: '#208AEF' }]}
                onPress={fetchLocation}
                activeOpacity={0.8}>
                <Text style={styles.actionBtnText}>🔄 Refresh</Text>
              </TouchableOpacity>
            </View>

            {/* Confirm order button */}
            <TouchableOpacity
              style={styles.confirmBtn}
              onPress={confirmOrder}
              activeOpacity={0.85}>
              <Text style={styles.confirmBtnText}>
                📦 Confirm Delivery Location
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.loadingBox}>
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              Unable to get location
            </Text>
            <TouchableOpacity
              style={[styles.grantBtn, { marginTop: 16 }]}
              onPress={fetchLocation}>
              <Text style={styles.grantBtnText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function DetailRow({
  icon,
  label,
  colors,
}: {
  icon: string;
  label: string;
  colors: (typeof Colors)['light'] | (typeof Colors)['dark'];
}) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailIcon}>{icon}</Text>
      <Text style={[styles.detailLabel, { color: colors.text }]} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  bodyText: { fontSize: 16, textAlign: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: { fontSize: 28, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 2 },
  liveBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  liveBadgeText: { fontSize: 12, fontWeight: '700' },
  scrollContent: { paddingBottom: 32, gap: 12 },
  mapPlaceholder: {
    marginHorizontal: 16,
    height: 160,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  mapPin: { fontSize: 52 },
  mapLabel: { fontSize: 14 },
  mapCoords: { fontSize: normalize(13), fontWeight: '600' },
  loadingBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    gap: 12,
  },
  loadingText: { fontSize: 16 },
  card: {
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16,
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 12,
  },
  coordRow: { flexDirection: 'row', gap: 12 },
  coordBox: {
    flex: 1,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  coordTitle: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  coordValue: {
    fontSize: normalize(18),
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
    gap: 10,
  },
  detailIcon: { fontSize: 18, width: 26 },
  detailLabel: { flex: 1, fontSize: normalize(13), lineHeight: 20 },
  actionRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  actionBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  confirmBtn: {
    marginHorizontal: 16,
    backgroundColor: '#208AEF',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  confirmBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  permIcon: { fontSize: 72, marginBottom: 8 },
  permTitle: { fontSize: 24, fontWeight: '800', textAlign: 'center', marginBottom: 10 },
  permDesc: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },
  grantBtn: {
    backgroundColor: '#208AEF',
    paddingHorizontal: 36,
    paddingVertical: 15,
    borderRadius: 14,
    width: '100%',
    alignItems: 'center',
  },
  grantBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  backBtn: {
    paddingHorizontal: 36,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1.5,
    width: '100%',
    alignItems: 'center',
  },
  backBtnText: { fontSize: 15, fontWeight: '600' },
});
