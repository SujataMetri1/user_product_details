import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useState } from 'react';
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
import { useProducts } from '@/context/ProductsContext';
import { CATEGORIES, Category } from '@/data/products';

const { width: SW } = Dimensions.get('window');

const FALLBACK_IMAGES: { label: string; url: string }[] = [
  { label: '📱 Electronics', url: 'https://picsum.photos/seed/elec2025/400/220' },
  { label: '🪑 Furniture',   url: 'https://picsum.photos/seed/furn2025/400/220' },
  { label: '🏥 Health',      url: 'https://picsum.photos/seed/hlth2025/400/220' },
  { label: '⚽ Sports',      url: 'https://picsum.photos/seed/sprt2025/400/220' },
  { label: '🍳 Kitchen',     url: 'https://picsum.photos/seed/ktch2025/400/220' },
  { label: '👗 Fashion',     url: 'https://picsum.photos/seed/fash2025/400/220' },
  { label: '📚 Books',       url: 'https://picsum.photos/seed/book2025/400/220' },
  { label: '🧸 Toys',        url: 'https://picsum.photos/seed/toys2025/400/220' },
];

const RATING_OPTIONS = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];

export default function AddProductScreen() {
  const { addProduct } = useProducts();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<Category>('Electronics');
  const [description, setDescription] = useState('');
  const [inStock, setInStock] = useState(true);
  const [rating, setRating] = useState(4.0);
  const [reviews, setReviews] = useState('0');

  // Image state — uri can be a local file:// path or a remote https:// URL
  const [imageUri, setImageUri] = useState<string>(FALLBACK_IMAGES[0].url);
  const [imageSource, setImageSource] = useState<'fallback' | 'gallery' | 'camera'>('fallback');
  const [selectedFallback, setSelectedFallback] = useState(FALLBACK_IMAGES[0].url);

  // ── Image picker helpers ──────────────────────────────────────────────────

  const pickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please allow access to your photo library in Settings to pick a product image.',
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.85,
    });
    if (!result.canceled && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
      setImageSource('gallery');
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please allow camera access in Settings to take a product photo.',
      );
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.85,
    });
    if (!result.canceled && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
      setImageSource('camera');
    }
  };

  const useFallback = (url: string) => {
    setImageUri(url);
    setSelectedFallback(url);
    setImageSource('fallback');
  };

  const clearImage = () => {
    setImageUri(FALLBACK_IMAGES[0].url);
    setSelectedFallback(FALLBACK_IMAGES[0].url);
    setImageSource('fallback');
  };

  // ── Validation & save ────────────────────────────────────────────────────

  const validate = () => {
    if (!name.trim()) return 'Product name is required.';
    const p = parseFloat(price);
    if (!price.trim() || isNaN(p) || p <= 0) return 'Enter a valid price greater than 0.';
    if (!description.trim() || description.trim().length < 10)
      return 'Description must be at least 10 characters.';
    return null;
  };

  const handleSave = () => {
    const error = validate();
    if (error) { Alert.alert('Missing Info', error); return; }

    addProduct({
      name: name.trim(),
      price: parseFloat(parseFloat(price).toFixed(2)),
      category,
      description: description.trim(),
      image: imageUri,
      inStock,
      rating,
      reviews: parseInt(reviews, 10) || 0,
    });

    Alert.alert('Product Added! 🎉', `"${name.trim()}" is now live in the catalogue.`, [
      { text: 'Add Another', onPress: resetForm },
      { text: 'Go to Products', onPress: () => router.back() },
    ]);
  };

  const resetForm = () => {
    setName(''); setPrice(''); setCategory('Electronics');
    setDescription(''); setInStock(true); setRating(4.0); setReviews('0');
    clearImage();
  };

  // ── Render ───────────────────────────────────────────────────────────────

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

          {/* ══ PRODUCT IMAGE ══════════════════════════════════════════════ */}
          <Section title="PRODUCT IMAGE" colors={colors}>

            {/* Large image preview */}
            <View style={styles.previewBox}>
              <Image
                source={{ uri: imageUri }}
                style={styles.previewImg}
                resizeMode="cover"
              />
              {/* Source badge */}
              <View style={[styles.sourceBadge, {
                backgroundColor:
                  imageSource === 'gallery' ? '#4CAF5088'
                  : imageSource === 'camera' ? '#208AEF88'
                  : '#00000055',
              }]}>
                <Text style={styles.sourceBadgeText}>
                  {imageSource === 'gallery' ? '🖼️ From Gallery'
                    : imageSource === 'camera' ? '📷 Camera Photo'
                    : '🌐 Stock Image'}
                </Text>
              </View>
              {/* Clear button when using picked image */}
              {imageSource !== 'fallback' && (
                <TouchableOpacity style={styles.clearBtn} onPress={clearImage} activeOpacity={0.8}>
                  <Text style={styles.clearBtnText}>✕</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Primary action buttons */}
            <View style={styles.imgActionRow}>
              <TouchableOpacity
                style={[styles.imgBtn, { backgroundColor: '#208AEF' }]}
                onPress={pickFromGallery}
                activeOpacity={0.85}>
                <Text style={styles.imgBtnIcon}>🖼️</Text>
                <Text style={styles.imgBtnText}>Choose from{'\n'}Gallery</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.imgBtn, { backgroundColor: '#FF9800' }]}
                onPress={takePhoto}
                activeOpacity={0.85}>
                <Text style={styles.imgBtnIcon}>📷</Text>
                <Text style={styles.imgBtnText}>Take a{'\n'}Photo</Text>
              </TouchableOpacity>
            </View>

            {/* Divider */}
            <View style={styles.orRow}>
              <View style={[styles.orLine, { backgroundColor: colors.backgroundSelected }]} />
              <Text style={[styles.orText, { color: colors.textSecondary }]}>
                or pick a stock image
              </Text>
              <View style={[styles.orLine, { backgroundColor: colors.backgroundSelected }]} />
            </View>

            {/* Fallback image grid */}
            <View style={styles.fallbackGrid}>
              {FALLBACK_IMAGES.map(img => {
                const isSelected = imageSource === 'fallback' && selectedFallback === img.url;
                return (
                  <TouchableOpacity
                    key={img.url}
                    style={[
                      styles.fallbackBtn,
                      isSelected
                        ? { borderColor: '#208AEF', backgroundColor: '#208AEF12' }
                        : { borderColor: colors.backgroundSelected, backgroundColor: colors.background },
                    ]}
                    onPress={() => useFallback(img.url)}
                    activeOpacity={0.8}>
                    <Text style={styles.fallbackLabel}>{img.label}</Text>
                    {isSelected && (
                      <Text style={{ color: '#208AEF', fontSize: 13, fontWeight: '800' }}>✓</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </Section>

          {/* ══ PRODUCT INFO ═══════════════════════════════════════════════ */}
          <Section title="PRODUCT INFO" colors={colors}>
            <Field label="Product Name *" colors={colors}>
              <TextInput
                style={[styles.input, inputStyle(colors)]}
                placeholder="e.g. Wireless Noise-Cancelling Headphones"
                placeholderTextColor={colors.textSecondary}
                value={name}
                onChangeText={setName}
              />
            </Field>

            <Field label="Price (₹) *" colors={colors}>
              <TextInput
                style={[styles.input, inputStyle(colors)]}
                placeholder="e.g. 1299.99"
                placeholderTextColor={colors.textSecondary}
                value={price}
                onChangeText={setPrice}
                keyboardType="decimal-pad"
              />
            </Field>

            <Field label="Description *" colors={colors}>
              <TextInput
                style={[styles.input, inputStyle(colors), styles.textArea]}
                placeholder="Describe the product — features, materials, what makes it special…"
                placeholderTextColor={colors.textSecondary}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </Field>
          </Section>

          {/* ══ CATEGORY ═══════════════════════════════════════════════════ */}
          <Section title="CATEGORY *" colors={colors}>
            <View style={styles.chipGrid}>
              {(CATEGORIES.filter(c => c !== 'All') as Category[]).map(c => (
                <TouchableOpacity
                  key={c}
                  style={[
                    styles.chip,
                    category === c
                      ? { backgroundColor: '#208AEF', borderColor: '#208AEF' }
                      : { backgroundColor: colors.background, borderColor: colors.backgroundSelected },
                  ]}
                  onPress={() => setCategory(c)}
                  activeOpacity={0.8}>
                  <Text style={[styles.chipText, { color: category === c ? '#fff' : colors.textSecondary }]}>
                    {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Section>

          {/* ══ RATING ═════════════════════════════════════════════════════ */}
          <Section title="INITIAL RATING" colors={colors}>
            <View style={styles.ratingRow}>
              {RATING_OPTIONS.map(r => (
                <TouchableOpacity
                  key={r}
                  style={[
                    styles.ratingBtn,
                    rating === r
                      ? { backgroundColor: '#FFB300', borderColor: '#FFB300' }
                      : { backgroundColor: colors.background, borderColor: colors.backgroundSelected },
                  ]}
                  onPress={() => setRating(r)}
                  activeOpacity={0.8}>
                  <Text style={[styles.ratingBtnText, { color: rating === r ? '#fff' : colors.textSecondary }]}>
                    {r}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={[styles.ratingDisplay]}>
              {'⭐'.repeat(Math.floor(rating))}
              {rating % 1 !== 0 ? '½' : ''}
              {'  '}
              <Text style={[styles.ratingValue, { color: colors.text }]}>{rating} / 5</Text>
            </Text>

            <Field label="Initial Review Count" colors={colors}>
              <TextInput
                style={[styles.input, inputStyle(colors)]}
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
                value={reviews}
                onChangeText={setReviews}
                keyboardType="number-pad"
              />
            </Field>
          </Section>

          {/* ══ AVAILABILITY ═══════════════════════════════════════════════ */}
          <Section title="AVAILABILITY" colors={colors}>
            <View style={[styles.stockRow, { backgroundColor: colors.background }]}>
              <View style={styles.stockLeft}>
                <Text style={styles.stockIcon}>{inStock ? '✅' : '❌'}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.stockLabel, { color: colors.text }]}>
                    {inStock ? 'In Stock' : 'Out of Stock'}
                  </Text>
                  <Text style={[styles.stockSub, { color: colors.textSecondary }]}>
                    {inStock
                      ? 'Customers can order this product'
                      : 'Product is unavailable for ordering'}
                  </Text>
                </View>
              </View>
              <Switch
                value={inStock}
                onValueChange={setInStock}
                trackColor={{ false: '#FFCDD2', true: '#C8E6C9' }}
                thumbColor={inStock ? '#4CAF50' : '#F44336'}
              />
            </View>
          </Section>

          {/* ══ LIVE PREVIEW ═══════════════════════════════════════════════ */}
          <View style={[styles.previewCard, { backgroundColor: colors.backgroundElement }]}>
            <Text style={[styles.previewTitle, { color: colors.textSecondary }]}>LIVE PREVIEW</Text>
            <Text style={[styles.previewName, { color: colors.text }]} numberOfLines={1}>
              {name || 'Product Name'}
            </Text>
            <View style={styles.previewRow}>
              <Text style={styles.previewPrice}>
                {price ? `₹${parseFloat(price).toFixed(2)}` : '₹0.00'}
              </Text>
              <View style={[styles.previewCat, { backgroundColor: '#208AEF18' }]}>
                <Text style={[styles.previewCatText, { color: '#208AEF' }]}>{category}</Text>
              </View>
              <View style={[styles.previewStock, { backgroundColor: inStock ? '#E8F5E9' : '#FFEBEE' }]}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: inStock ? '#4CAF50' : '#F44336' }}>
                  {inStock ? '● In Stock' : '● Out of Stock'}
                </Text>
              </View>
            </View>
          </View>

          {/* ══ ACTION BUTTONS ═════════════════════════════════════════════ */}
          <View style={styles.actionArea}>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85}>
              <Text style={styles.saveBtnText}>📦  Add Product</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.cancelBtn, { borderColor: colors.backgroundSelected }]}
              onPress={() => router.back()}
              activeOpacity={0.8}>
              <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function Section({
  title, children, colors,
}: {
  title: string;
  children: React.ReactNode;
  colors: (typeof Colors)['light'] | (typeof Colors)['dark'];
}) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{title}</Text>
      <View style={[styles.sectionCard, { backgroundColor: colors.backgroundElement }]}>{children}</View>
    </View>
  );
}

function Field({
  label, children, colors,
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
  return { backgroundColor: colors.background, color: colors.text, borderColor: colors.backgroundSelected };
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 40 },

  section: { paddingHorizontal: 16, paddingTop: 20, gap: 8 },
  sectionTitle: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  sectionCard: { borderRadius: 16, padding: 16, gap: 14 },

  // Image picker
  previewBox: {
    width: '100%',
    height: 200,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#e0e0e0',
  },
  previewImg: { width: '100%', height: '100%' },
  sourceBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  sourceBadgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  clearBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: { color: '#fff', fontSize: 14, fontWeight: '800' },

  imgActionRow: { flexDirection: 'row', gap: 12 },
  imgBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  imgBtnIcon: { fontSize: 22 },
  imgBtnText: { color: '#fff', fontWeight: '700', fontSize: 13, textAlign: 'center' },

  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  orLine: { flex: 1, height: 1 },
  orText: { fontSize: 12, fontWeight: '600' },

  fallbackGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  fallbackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1.5,
    width: (SW - 32 - 16 - 8) / 2,
  },
  fallbackLabel: { fontSize: 13, fontWeight: '500' },

  // Fields
  fieldWrap: { gap: 5 },
  fieldLabel: { fontSize: 12, fontWeight: '700' },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15 },
  textArea: { minHeight: 100, paddingTop: 12 },

  // Category chips
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5 },
  chipText: { fontSize: 13, fontWeight: '600' },

  // Rating
  ratingRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ratingBtn: { width: 46, paddingVertical: 8, borderRadius: 10, borderWidth: 1.5, alignItems: 'center' },
  ratingBtnText: { fontSize: 13, fontWeight: '700' },
  ratingDisplay: { fontSize: 16, marginTop: 4, color: '#FFB300' },
  ratingValue: { fontSize: 14, fontWeight: '700' },

  // Stock
  stockRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 14, padding: 14 },
  stockLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  stockIcon: { fontSize: 28 },
  stockLabel: { fontSize: 15, fontWeight: '700' },
  stockSub: { fontSize: 12, marginTop: 2 },

  // Live preview card
  previewCard: { marginHorizontal: 16, marginTop: 20, borderRadius: 14, padding: 16, gap: 8 },
  previewTitle: { fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  previewName: { fontSize: 17, fontWeight: '800' },
  previewRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  previewPrice: { fontSize: 18, fontWeight: '900', color: '#208AEF' },
  previewCat: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  previewCatText: { fontSize: 12, fontWeight: '700' },
  previewStock: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },

  // Actions
  actionArea: { paddingHorizontal: 16, paddingTop: 24, gap: 12 },
  saveBtn: {
    backgroundColor: '#208AEF', paddingVertical: 17, borderRadius: 16, alignItems: 'center',
    elevation: 3, shadowColor: '#208AEF', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8,
  },
  saveBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  cancelBtn: { paddingVertical: 15, borderRadius: 16, alignItems: 'center', borderWidth: 1.5 },
  cancelBtnText: { fontSize: 15, fontWeight: '600' },
});
