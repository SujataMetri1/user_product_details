import {
  DrawerContentComponentProps,
  DrawerContentScrollView,
  DrawerItemList,
} from '@react-navigation/drawer';
import { Drawer } from 'expo-router/drawer';
import React from 'react';
import { StyleSheet, Text, View, useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';

function CustomDrawerContent(props: DrawerContentComponentProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];

  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={{ flex: 1 }}
      style={{ backgroundColor: colors.background }}>
      <View style={[styles.drawerHeader, { backgroundColor: '#208AEF' }]}>
        <Text style={styles.appIcon}>👤</Text>
        <Text style={styles.appName}>Profile Manager</Text>
        <Text style={styles.appTagline}>User Profile Manager App</Text>
      </View>
      <DrawerItemList {...props} />
      <View style={styles.drawerFooter}>
        <Text style={[styles.footerText, { color: colors.textSecondary }]}>
          React Native Demo App
        </Text>
        <Text style={[styles.footerVersion, { color: colors.textSecondary }]}>
          v1.0.0 · Expo SDK 55
        </Text>
      </View>
    </DrawerContentScrollView>
  );
}

export default function DrawerLayout() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];

  return (
    <Drawer
      drawerContent={CustomDrawerContent}
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        drawerStyle: { backgroundColor: colors.background },
        drawerActiveTintColor: '#208AEF',
        drawerInactiveTintColor: colors.textSecondary,
        drawerActiveBackgroundColor: '#208AEF18',
        drawerLabelStyle: { fontWeight: '600', fontSize: 15 },
      }}>

      {/* ── Visible drawer items ── */}
      <Drawer.Screen
        name="(tabs)"
        options={{
          drawerLabel: 'Home',
          title: 'User Profile Manager',
          drawerIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>🏠</Text>,
        }}
      />
      <Drawer.Screen
        name="user-form"
        options={{
          drawerLabel: 'Add User',
          title: 'Add User',
          drawerIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>👤</Text>,
        }}
      />
      <Drawer.Screen
        name="add-product"
        options={{
          drawerLabel: 'Add Product',
          title: 'Add Product',
          drawerIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>📦</Text>,
        }}
      />

      {/* ── Hidden screens (still navigable) ── */}
      <Drawer.Screen
        name="camera"
        options={{ title: 'Camera', drawerItemStyle: { display: 'none' } }}
      />
      <Drawer.Screen
        name="location"
        options={{ title: 'Location', drawerItemStyle: { display: 'none' } }}
      />
      <Drawer.Screen
        name="order"
        options={{ title: 'Place Order', drawerItemStyle: { display: 'none' } }}
      />
    </Drawer>
  );
}

const styles = StyleSheet.create({
  drawerHeader: {
    padding: 20,
    paddingTop: 48,
    paddingBottom: 22,
    marginBottom: 8,
    alignItems: 'flex-start',
    gap: 2,
  },
  appIcon: { fontSize: 36, marginBottom: 6 },
  appName: { fontSize: 22, fontWeight: '800', color: '#fff' },
  appTagline: { fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  drawerFooter: {
    padding: 20,
    marginTop: 'auto',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#e0e0e0',
  },
  footerText: { fontSize: 12, fontWeight: '500' },
  footerVersion: { fontSize: 11, marginTop: 2 },
});
