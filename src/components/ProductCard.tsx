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
import { Product } from '@/data/products';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const scale = SCREEN_WIDTH / 375;
const normalize = (size: number) =>
  Math.round(PixelRatio.roundToNearestPixel(size * scale));

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];

  return (
    <View style={[styles.card, { backgroundColor: colors.backgroundElement }]}>
      <Image
        source={{ uri: product.image }}
        style={styles.image}
        resizeMode="cover"
      />

      <View style={styles.body}>
        <View style={styles.headerRow}>
          <Text
            style={[styles.name, { color: colors.text }]}
            numberOfLines={1}>
            {product.name}
          </Text>
          <Text style={styles.price}>${product.price.toFixed(2)}</Text>
        </View>

        <View style={styles.metaRow}>
          <View
            style={[
              styles.categoryBadge,
              { backgroundColor: colors.backgroundSelected },
            ]}>
            <Text style={[styles.categoryText, { color: colors.textSecondary }]}>
              {product.category}
            </Text>
          </View>
          <Text style={[styles.rating, { color: colors.textSecondary }]}>
            ⭐ {product.rating} ({product.reviews.toLocaleString()} reviews)
          </Text>
        </View>

        <Text
          style={[styles.description, { color: colors.textSecondary }]}
          numberOfLines={2}>
          {product.description}
        </Text>

        <View style={styles.footer}>
          <View
            style={[
              styles.stockBadge,
              { backgroundColor: product.inStock ? '#E8F5E9' : '#FFEBEE' },
            ]}>
            <Text
              style={[
                styles.stockText,
                { color: product.inStock ? '#4CAF50' : '#F44336' },
              ]}>
              {product.inStock ? '● In Stock' : '● Out of Stock'}
            </Text>
          </View>

          <View style={styles.btnRow}>
            <TouchableOpacity
              style={styles.btnReport}
              onPress={() => router.push('/camera')}
              activeOpacity={0.8}>
              <Text style={styles.btnText}>📷 Report</Text>
            </TouchableOpacity>
            {product.inStock && (
              <TouchableOpacity
                style={styles.btnOrder}
                onPress={() => router.push(`/order?productId=${product.id}`)}
                activeOpacity={0.8}>
                <Text style={styles.btnText}>🛒 Order Now</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  image: {
    width: '100%',
    height: 170,
    backgroundColor: '#e0e0e0',
  },
  body: {
    padding: 14,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: normalize(15),
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  price: {
    fontSize: normalize(16),
    fontWeight: '800',
    color: '#208AEF',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  categoryText: {
    fontSize: normalize(11),
    fontWeight: '600',
  },
  rating: {
    fontSize: normalize(11),
  },
  description: {
    fontSize: normalize(12),
    lineHeight: normalize(18),
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  stockBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  stockText: {
    fontSize: normalize(11),
    fontWeight: '700',
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  btnReport: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  btnOrder: {
    backgroundColor: '#208AEF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  btnText: {
    color: '#fff',
    fontSize: normalize(12),
    fontWeight: '700',
  },
});
