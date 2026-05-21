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

import { ProductCard } from '@/components/ProductCard';
import { Colors } from '@/constants/theme';
import { useProducts } from '@/context/ProductsContext';
import { CATEGORIES, Category, Product } from '@/data/products';

export default function ProductsScreen() {
  const router = useRouter();
  const { products } = useProducts();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category>('All');

  const filteredProducts = products.filter(p => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'All' || p.category === category;
    return matchesSearch && matchesCategory;
  });

  const inStockCount = filteredProducts.filter(p => p.inStock).length;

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
          <Text style={[styles.title, { color: colors.text }]}>Products</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Browse &amp; order items
          </Text>
        </View>
        <View style={styles.headerRight}>
          <View style={[styles.statBadge, { backgroundColor: '#208AEF18' }]}>
            <Text style={styles.statText}>{filteredProducts.length}</Text>
            <Text style={[styles.statSub, { color: colors.textSecondary }]}>
              {inStockCount} in stock
            </Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => router.push('/add-product')}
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
        placeholder="Search products…"
        placeholderTextColor={colors.textSecondary}
        value={search}
        onChangeText={setSearch}
        clearButtonMode="while-editing"
      />

      {/* Category chips */}
      <FlatList
        horizontal
        data={CATEGORIES as unknown as Category[]}
        keyExtractor={c => c}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.catChip,
              item === category
                ? { backgroundColor: '#208AEF' }
                : { backgroundColor: colors.backgroundElement },
            ]}
            onPress={() => setCategory(item)}
            activeOpacity={0.8}>
            <Text
              style={[
                styles.catChipText,
                { color: item === category ? '#fff' : colors.textSecondary },
              ]}>
              {item}
            </Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.catList}
        showsHorizontalScrollIndicator={false}
        style={styles.catScroll}
      />

      {/* Product list */}
      {filteredProducts.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {products.length === 0
              ? 'No products yet. Tap "+ Add" to add one.'
              : 'No products match your search.'}
          </Text>
          {products.length === 0 && (
            <TouchableOpacity
              style={[styles.addBtn, { marginTop: 16, paddingHorizontal: 24, paddingVertical: 12 }]}
              onPress={() => router.push('/add-product')}
              activeOpacity={0.8}>
              <Text style={styles.addBtnText}>+ Add First Product</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={(item: Product) => item.id}
          renderItem={({ item }: { item: Product }) => <ProductCard product={item} />}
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
  catScroll: { flexGrow: 0, marginBottom: 10 },
  catList: { paddingHorizontal: 16, gap: 8 },
  catChip: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20 },
  catChipText: { fontSize: 13, fontWeight: '600' },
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
