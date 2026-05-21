import * as Location from 'expo-location';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { PRODUCTS } from '@/data/products';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type Step = 'location' | 'payment' | 'confirm';
type PaymentMethod = 'card' | 'upi' | 'netbanking' | 'cod';

const STEPS: { key: Step; label: string }[] = [
  { key: 'location', label: 'Delivery' },
  { key: 'payment', label: 'Payment' },
  { key: 'confirm', label: 'Confirm' },
];

const BANKS = [
  'State Bank of India',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Punjab National Bank',
  'Bank of Baroda',
  'Canara Bank',
];

const PAYMENT_OPTIONS: { key: PaymentMethod; icon: string; label: string; sub: string }[] = [
  { key: 'card', icon: '💳', label: 'Credit / Debit Card', sub: 'Visa, Mastercard, Rupay' },
  { key: 'upi', icon: '📱', label: 'UPI', sub: 'GPay, PhonePe, Paytm, BHIM' },
  { key: 'netbanking', icon: '🏦', label: 'Net Banking', sub: 'All major banks supported' },
  { key: 'cod', icon: '💵', label: 'Cash on Delivery', sub: 'Pay when delivered' },
];

export default function OrderScreen() {
  const { productId } = useLocalSearchParams<{ productId: string }>();
  const product = PRODUCTS.find(p => p.id === productId);

  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];

  const [step, setStep] = useState<Step>('location');
  const [orderPlaced, setOrderPlaced] = useState(false);

  // Location state
  const [locationLoading, setLocationLoading] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoAddress, setGeoAddress] = useState('');
  const [flatNo, setFlatNo] = useState('');
  const [landmark, setLandmark] = useState('');

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  const [selectedBank, setSelectedBank] = useState('');

  // Success animation
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const checkAnim = useRef(new Animated.Value(0)).current;

  const stepIndex = STEPS.findIndex(s => s.key === step);

  const deliveryFee = product && product.price >= 500 ? 0 : 49;
  const total = product ? product.price + deliveryFee : 0;

  const fetchLocation = async () => {
    setLocationLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setCoords({ lat: loc.coords.latitude, lng: loc.coords.longitude });
      const [geo] = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
      if (geo) {
        const parts = [geo.streetNumber, geo.street, geo.city, geo.region, geo.country]
          .filter(Boolean)
          .join(', ');
        setGeoAddress(parts);
      }
    } finally {
      setLocationLoading(false);
    }
  };

  const canGoNextFromLocation = geoAddress.length > 0 || flatNo.trim().length > 2;

  const canGoNextFromPayment = () => {
    if (paymentMethod === 'cod') return true;
    if (paymentMethod === 'card')
      return (
        cardNumber.replace(/\s/g, '').length === 16 &&
        cardExpiry.length === 5 &&
        cardCvv.length === 3
      );
    if (paymentMethod === 'upi') return upiId.includes('@') && upiId.length > 4;
    if (paymentMethod === 'netbanking') return selectedBank.length > 0;
    return false;
  };

  const goNext = () => {
    if (step === 'location') setStep('payment');
    else if (step === 'payment') setStep('confirm');
  };

  const goBack = () => {
    if (step === 'payment') setStep('location');
    else if (step === 'confirm') setStep('payment');
    else router.back();
  };

  const placeOrder = () => {
    setOrderPlaced(true);
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }),
      Animated.timing(checkAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const formatCard = (t: string) => {
    const d = t.replace(/\D/g, '').slice(0, 16);
    return d.replace(/(.{4})/g, '$1 ').trim();
  };
  const formatExpiry = (t: string) => {
    const d = t.replace(/\D/g, '').slice(0, 4);
    return d.length >= 3 ? d.slice(0, 2) + '/' + d.slice(2) : d;
  };

  const maskedPaymentLabel = () => {
    if (paymentMethod === 'card')
      return `💳 Card ****${cardNumber.replace(/\s/g, '').slice(-4) || '----'}`;
    if (paymentMethod === 'upi') return `📱 UPI: ${upiId}`;
    if (paymentMethod === 'netbanking') return `🏦 ${selectedBank}`;
    return '💵 Cash on Delivery';
  };

  if (!product) {
    return (
      <SafeAreaView style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={styles.notFoundIcon}>😕</Text>
        <Text style={[styles.notFoundText, { color: colors.text }]}>Product not found</Text>
        <TouchableOpacity style={styles.grantBtn} onPress={() => router.back()}>
          <Text style={styles.grantBtnText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // ─── SUCCESS SCREEN ───────────────────────────────────────────────────────────
  if (orderPlaced) {
    return (
      <SafeAreaView
        style={[styles.successScreen, { backgroundColor: colors.background }]}
        edges={['top', 'bottom']}>
        <Animated.View
          style={[
            styles.successCard,
            { backgroundColor: colors.backgroundElement, transform: [{ scale: scaleAnim }] },
          ]}>
          <Text style={styles.successEmoji}>🎉</Text>
          <Text style={[styles.successTitle, { color: colors.text }]}>Order Placed!</Text>
          <Text style={[styles.successSub, { color: colors.textSecondary }]}>
            {product.name} is on its way to you.
          </Text>

          <View style={[styles.orderIdBox, { backgroundColor: colors.backgroundSelected }]}>
            <Text style={[styles.orderIdLabel, { color: colors.textSecondary }]}>ORDER ID</Text>
            <Text style={[styles.orderId, { color: '#208AEF' }]}>
              #ORD-{Date.now().toString().slice(-8).toUpperCase()}
            </Text>
          </View>

          <View style={[styles.successMeta, { backgroundColor: colors.backgroundSelected }]}>
            <SuccessMetaRow
              icon="📍"
              label="Delivery to"
              value={[flatNo, geoAddress].filter(Boolean).join(', ') || 'Address provided'}
              colors={colors}
            />
            <View style={[styles.metaDivider, { backgroundColor: colors.backgroundElement }]} />
            <SuccessMetaRow
              icon="💳"
              label="Payment"
              value={maskedPaymentLabel()}
              colors={colors}
            />
            <View style={[styles.metaDivider, { backgroundColor: colors.backgroundElement }]} />
            <SuccessMetaRow
              icon="💰"
              label="Total charged"
              value={`₹${total.toFixed(2)}`}
              colors={colors}
            />
            <View style={[styles.metaDivider, { backgroundColor: colors.backgroundElement }]} />
            <SuccessMetaRow
              icon="🕐"
              label="Estimated delivery"
              value="3–5 business days"
              colors={colors}
            />
          </View>

          <TouchableOpacity
            style={styles.doneBtn}
            onPress={() => router.dismissAll()}
            activeOpacity={0.85}>
            <Text style={styles.doneBtnText}>🏠 Continue Shopping</Text>
          </TouchableOpacity>
        </Animated.View>
      </SafeAreaView>
    );
  }

  // ─── ORDER FORM ───────────────────────────────────────────────────────────────
  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['top', 'bottom']}>

      {/* ── Top bar ── */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.backgroundElement }]}
          onPress={goBack}
          activeOpacity={0.8}>
          <Text style={[styles.backBtnText, { color: colors.text }]}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.topTitle, { color: colors.text }]}>Place Order</Text>
        <View style={{ width: 64 }} />
      </View>

      {/* ── Stepper ── */}
      <View style={styles.stepper}>
        {STEPS.map((s, i) => (
          <React.Fragment key={s.key}>
            <View style={styles.stepItem}>
              <View
                style={[
                  styles.stepCircle,
                  i < stepIndex && { backgroundColor: '#4CAF50' },
                  i === stepIndex && { backgroundColor: '#208AEF' },
                  i > stepIndex && {
                    backgroundColor: colors.backgroundElement,
                    borderWidth: 2,
                    borderColor: colors.backgroundSelected,
                  },
                ]}>
                <Text
                  style={[
                    styles.stepNum,
                    { color: i >= stepIndex && i !== stepIndex ? colors.textSecondary : '#fff' },
                  ]}>
                  {i < stepIndex ? '✓' : i + 1}
                </Text>
              </View>
              <Text
                style={[
                  styles.stepLabel,
                  i === stepIndex && { color: '#208AEF', fontWeight: '700' },
                  i !== stepIndex && { color: colors.textSecondary },
                ]}>
                {s.label}
              </Text>
            </View>
            {i < STEPS.length - 1 && (
              <View
                style={[
                  styles.stepLine,
                  { backgroundColor: i < stepIndex ? '#4CAF50' : colors.backgroundElement },
                ]}
              />
            )}
          </React.Fragment>
        ))}
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">

          {/* ══════════════════════════════════════════
              STEP 1 — DELIVERY ADDRESS
          ══════════════════════════════════════════ */}
          {step === 'location' && (
            <View style={styles.stepBody}>
              <Text style={[styles.stepTitle, { color: colors.text }]}>📍 Delivery Address</Text>
              <Text style={[styles.stepHint, { color: colors.textSecondary }]}>
                Where should we deliver your order?
              </Text>

              {/* GPS button */}
              <TouchableOpacity
                style={[
                  styles.gpsBtn,
                  { borderColor: '#208AEF', backgroundColor: '#208AEF12' },
                ]}
                onPress={fetchLocation}
                disabled={locationLoading}
                activeOpacity={0.8}>
                {locationLoading ? (
                  <ActivityIndicator size="small" color="#208AEF" />
                ) : (
                  <>
                    <Text style={styles.gpsBtnIcon}>📡</Text>
                    <Text style={[styles.gpsBtnText, { color: '#208AEF' }]}>
                      {coords ? 'Refresh My Location' : 'Use My Current Location'}
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              {/* Detected address tile */}
              {coords && (
                <View style={[styles.detectedBox, { backgroundColor: colors.backgroundElement }]}>
                  <View style={styles.detectedHeader}>
                    <Text style={[styles.detectedTitle, { color: colors.textSecondary }]}>
                      GPS DETECTED
                    </Text>
                    <Text style={[styles.detectedCoords, { color: '#208AEF' }]}>
                      {coords.lat.toFixed(5)}°, {coords.lng.toFixed(5)}°
                    </Text>
                  </View>
                  {geoAddress ? (
                    <Text style={[styles.detectedAddr, { color: colors.text }]}>
                      {geoAddress}
                    </Text>
                  ) : null}
                </View>
              )}

              {/* Manual fields */}
              <View style={styles.fieldGroup}>
                <FieldLabel label="Flat / House No. / Street *" colors={colors} />
                <TextInput
                  style={[styles.input, { backgroundColor: colors.backgroundElement, color: colors.text, borderColor: colors.backgroundSelected }]}
                  placeholder="e.g. Flat 4B, Sunrise Apartments"
                  placeholderTextColor={colors.textSecondary}
                  value={flatNo}
                  onChangeText={setFlatNo}
                />
              </View>

              <View style={styles.fieldGroup}>
                <FieldLabel label="Landmark / Area" colors={colors} />
                <TextInput
                  style={[styles.input, { backgroundColor: colors.backgroundElement, color: colors.text, borderColor: colors.backgroundSelected }]}
                  placeholder="e.g. Near City Mall, Bandra West"
                  placeholderTextColor={colors.textSecondary}
                  value={landmark}
                  onChangeText={setLandmark}
                />
              </View>

              {!canGoNextFromLocation && (
                <Text style={[styles.validationHint, { color: '#FF9800' }]}>
                  ⚠️ Use GPS or enter your address to continue
                </Text>
              )}
            </View>
          )}

          {/* ══════════════════════════════════════════
              STEP 2 — PAYMENT METHOD
          ══════════════════════════════════════════ */}
          {step === 'payment' && (
            <View style={styles.stepBody}>
              <Text style={[styles.stepTitle, { color: colors.text }]}>💳 Payment Method</Text>
              <Text style={[styles.stepHint, { color: colors.textSecondary }]}>
                How would you like to pay?
              </Text>

              {/* Payment option tiles */}
              <View style={styles.paymentOptions}>
                {PAYMENT_OPTIONS.map(opt => (
                  <TouchableOpacity
                    key={opt.key}
                    style={[
                      styles.payTile,
                      paymentMethod === opt.key
                        ? { borderColor: '#208AEF', backgroundColor: '#208AEF10' }
                        : { borderColor: colors.backgroundElement, backgroundColor: colors.backgroundElement },
                    ]}
                    onPress={() => setPaymentMethod(opt.key)}
                    activeOpacity={0.8}>
                    <Text style={styles.payTileIcon}>{opt.icon}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.payTileLabel, { color: colors.text }]}>{opt.label}</Text>
                      <Text style={[styles.payTileSub, { color: colors.textSecondary }]}>{opt.sub}</Text>
                    </View>
                    <View
                      style={[
                        styles.radio,
                        paymentMethod === opt.key && { borderColor: '#208AEF' },
                        paymentMethod !== opt.key && { borderColor: colors.textSecondary },
                      ]}>
                      {paymentMethod === opt.key && <View style={styles.radioDot} />}
                    </View>
                  </TouchableOpacity>
                ))}
              </View>

              {/* ── Card fields ── */}
              {paymentMethod === 'card' && (
                <View style={[styles.payFields, { backgroundColor: colors.backgroundElement }]}>
                  <View style={styles.fieldGroup}>
                    <FieldLabel label="Card Number" colors={colors} />
                    <TextInput
                      style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.backgroundSelected, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace', letterSpacing: 2 }]}
                      placeholder="1234  5678  9012  3456"
                      placeholderTextColor={colors.textSecondary}
                      value={cardNumber}
                      onChangeText={t => setCardNumber(formatCard(t))}
                      keyboardType="number-pad"
                      maxLength={19}
                    />
                  </View>
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <View style={{ flex: 1 }}>
                      <FieldLabel label="Expiry (MM/YY)" colors={colors} />
                      <TextInput
                        style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.backgroundSelected }]}
                        placeholder="MM/YY"
                        placeholderTextColor={colors.textSecondary}
                        value={cardExpiry}
                        onChangeText={t => setCardExpiry(formatExpiry(t))}
                        keyboardType="number-pad"
                        maxLength={5}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <FieldLabel label="CVV" colors={colors} />
                      <TextInput
                        style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.backgroundSelected }]}
                        placeholder="•••"
                        placeholderTextColor={colors.textSecondary}
                        value={cardCvv}
                        onChangeText={setCardCvv}
                        keyboardType="number-pad"
                        maxLength={3}
                        secureTextEntry
                      />
                    </View>
                  </View>
                  <Text style={[styles.secureNote, { color: colors.textSecondary }]}>
                    🔒 Your card data is encrypted and never stored
                  </Text>
                </View>
              )}

              {/* ── UPI fields ── */}
              {paymentMethod === 'upi' && (
                <View style={[styles.payFields, { backgroundColor: colors.backgroundElement }]}>
                  <FieldLabel label="UPI ID" colors={colors} />
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.backgroundSelected }]}
                    placeholder="yourname@upi"
                    placeholderTextColor={colors.textSecondary}
                    value={upiId}
                    onChangeText={setUpiId}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <Text style={[styles.secureNote, { color: colors.textSecondary }]}>
                    ✅ Supports GPay, PhonePe, Paytm, BHIM, and all UPI apps
                  </Text>
                </View>
              )}

              {/* ── Net Banking ── */}
              {paymentMethod === 'netbanking' && (
                <View style={[styles.payFields, { backgroundColor: colors.backgroundElement }]}>
                  <Text style={[styles.bankTitle, { color: colors.textSecondary }]}>SELECT YOUR BANK</Text>
                  {BANKS.map(bank => (
                    <TouchableOpacity
                      key={bank}
                      style={[
                        styles.bankRow,
                        selectedBank === bank
                          ? { backgroundColor: '#208AEF12', borderColor: '#208AEF' }
                          : { backgroundColor: colors.background, borderColor: colors.backgroundSelected },
                      ]}
                      onPress={() => setSelectedBank(bank)}
                      activeOpacity={0.8}>
                      <Text style={styles.bankIcon}>🏦</Text>
                      <Text style={[styles.bankName, { color: colors.text }]}>{bank}</Text>
                      {selectedBank === bank && (
                        <Text style={{ color: '#208AEF', fontWeight: '800', fontSize: 16 }}>✓</Text>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* ── COD ── */}
              {paymentMethod === 'cod' && (
                <View style={[styles.payFields, { backgroundColor: colors.backgroundElement }]}>
                  <View style={styles.codBox}>
                    <Text style={styles.codIcon}>💵</Text>
                    <Text style={[styles.codTitle, { color: colors.text }]}>Cash on Delivery</Text>
                    <Text style={[styles.codDesc, { color: colors.textSecondary }]}>
                      Pay in cash when your order arrives at your door. No pre-payment needed.
                    </Text>
                    <View style={[styles.codNote, { backgroundColor: '#FFF3E0', borderColor: '#FF9800' }]}>
                      <Text style={{ color: '#E65100', fontSize: 13, fontWeight: '600', textAlign: 'center' }}>
                        ⚠️  Please keep exact change of ₹{total.toFixed(2)} ready
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </View>
          )}

          {/* ══════════════════════════════════════════
              STEP 3 — ORDER SUMMARY
          ══════════════════════════════════════════ */}
          {step === 'confirm' && (
            <View style={styles.stepBody}>
              <Text style={[styles.stepTitle, { color: colors.text }]}>🧾 Order Summary</Text>
              <Text style={[styles.stepHint, { color: colors.textSecondary }]}>
                Review everything before placing your order
              </Text>

              {/* Product */}
              <SummaryCard title="PRODUCT" colors={colors}>
                <View style={styles.confirmProduct}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.confirmProductName, { color: colors.text }]}>
                      {product.name}
                    </Text>
                    <Text style={[styles.confirmProductCat, { color: colors.textSecondary }]}>
                      {product.category}
                    </Text>
                    <View style={[styles.inStockChip, { backgroundColor: '#E8F5E9' }]}>
                      <Text style={{ color: '#4CAF50', fontSize: 12, fontWeight: '700' }}>
                        ● In Stock
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.confirmProductPrice}>₹{product.price.toFixed(2)}</Text>
                </View>
              </SummaryCard>

              {/* Delivery address */}
              <SummaryCard title="DELIVERY ADDRESS" colors={colors}>
                {flatNo ? (
                  <Text style={[styles.confirmValue, { color: colors.text }]}>{flatNo}</Text>
                ) : null}
                <Text style={[styles.confirmValue, { color: colors.text }]}>
                  {geoAddress || landmark || 'No address entered'}
                </Text>
                {landmark && geoAddress ? (
                  <Text style={[styles.confirmSub, { color: colors.textSecondary }]}>{landmark}</Text>
                ) : null}
                {coords && (
                  <Text style={[styles.confirmCoords, { color: '#208AEF' }]}>
                    📡 {coords.lat.toFixed(5)}°, {coords.lng.toFixed(5)}°
                  </Text>
                )}
              </SummaryCard>

              {/* Payment */}
              <SummaryCard title="PAYMENT METHOD" colors={colors}>
                <Text style={[styles.confirmValue, { color: colors.text }]}>
                  {maskedPaymentLabel()}
                </Text>
                {paymentMethod !== 'cod' && (
                  <Text style={[styles.confirmSub, { color: '#4CAF50' }]}>
                    🔒 Secure payment
                  </Text>
                )}
              </SummaryCard>

              {/* Price breakdown */}
              <SummaryCard title="PRICE BREAKDOWN" colors={colors}>
                <PriceRow label="Item total" value={`₹${product.price.toFixed(2)}`} colors={colors} />
                <PriceRow
                  label="Delivery fee"
                  value={deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}.00`}
                  valueColor={deliveryFee === 0 ? '#4CAF50' : undefined}
                  colors={colors}
                />
                <View style={[styles.priceDivider, { backgroundColor: colors.backgroundSelected }]} />
                <View style={styles.priceRow}>
                  <Text style={[styles.totalLabel, { color: colors.text }]}>Total Amount</Text>
                  <Text style={styles.totalValue}>₹{total.toFixed(2)}</Text>
                </View>
                {deliveryFee === 0 && (
                  <View style={[styles.savingsBadge, { backgroundColor: '#E8F5E9' }]}>
                    <Text style={{ color: '#4CAF50', fontSize: 13, fontWeight: '700' }}>
                      🎉 You saved ₹49 on delivery!
                    </Text>
                  </View>
                )}
              </SummaryCard>

              <Text style={[styles.tnc, { color: colors.textSecondary }]}>
                By placing this order you agree to our Terms of Service and
                acknowledge our Privacy Policy.
              </Text>
            </View>
          )}

          {/* ── Action button ── */}
          <View style={styles.actionArea}>
            {step !== 'confirm' ? (
              <TouchableOpacity
                style={[
                  styles.nextBtn,
                  { backgroundColor: '#208AEF' },
                  !(step === 'location' ? canGoNextFromLocation : canGoNextFromPayment()) && {
                    backgroundColor: '#BBDEFB',
                  },
                ]}
                onPress={goNext}
                disabled={!(step === 'location' ? canGoNextFromLocation : canGoNextFromPayment())}
                activeOpacity={0.85}>
                <Text style={styles.nextBtnText}>
                  {step === 'location' ? 'Continue to Payment  →' : 'Review Order  →'}
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.placeOrderBtn}
                onPress={placeOrder}
                activeOpacity={0.85}>
                <Text style={styles.placeOrderText}>
                  🎉  Place Order · ₹{total.toFixed(2)}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Small helper components ──────────────────────────────────────────────────

function FieldLabel({
  label,
  colors,
}: {
  label: string;
  colors: (typeof Colors)['light'] | (typeof Colors)['dark'];
}) {
  return (
    <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
  );
}

function SummaryCard({
  title,
  children,
  colors,
}: {
  title: string;
  children: React.ReactNode;
  colors: (typeof Colors)['light'] | (typeof Colors)['dark'];
}) {
  return (
    <View style={[styles.summaryCard, { backgroundColor: colors.backgroundElement }]}>
      <Text style={[styles.summaryCardTitle, { color: colors.textSecondary }]}>{title}</Text>
      {children}
    </View>
  );
}

function PriceRow({
  label,
  value,
  valueColor,
  colors,
}: {
  label: string;
  value: string;
  valueColor?: string;
  colors: (typeof Colors)['light'] | (typeof Colors)['dark'];
}) {
  return (
    <View style={styles.priceRow}>
      <Text style={[styles.priceLabel, { color: colors.text }]}>{label}</Text>
      <Text style={[styles.priceValue, { color: valueColor ?? colors.text }]}>{value}</Text>
    </View>
  );
}

function SuccessMetaRow({
  icon,
  label,
  value,
  colors,
}: {
  icon: string;
  label: string;
  value: string;
  colors: (typeof Colors)['light'] | (typeof Colors)['dark'];
}) {
  return (
    <View style={styles.metaRow}>
      <Text style={styles.metaIcon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>{label}</Text>
        <Text style={[styles.metaValue, { color: colors.text }]} numberOfLines={2}>
          {value}
        </Text>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  notFoundIcon: { fontSize: 56 },
  notFoundText: { fontSize: 18, fontWeight: '700' },

  // Top bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backBtn: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12 },
  backBtnText: { fontSize: 14, fontWeight: '600' },
  topTitle: { fontSize: 18, fontWeight: '800' },

  // Stepper
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 28,
    marginBottom: 6,
  },
  stepItem: { alignItems: 'center', gap: 5 },
  stepCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNum: { fontSize: 14, fontWeight: '800' },
  stepLine: { flex: 1, height: 2.5, marginBottom: 20, borderRadius: 2 },
  stepLabel: { fontSize: 11, fontWeight: '600', marginTop: 2 },

  // Scroll
  scroll: { paddingBottom: 40 },

  // Step body
  stepBody: { paddingHorizontal: 16, paddingTop: 10, gap: 14 },
  stepTitle: { fontSize: 22, fontWeight: '800' },
  stepHint: { fontSize: 14, marginTop: -6 },

  // GPS button
  gpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 15,
  },
  gpsBtnIcon: { fontSize: 20 },
  gpsBtnText: { fontSize: 15, fontWeight: '700' },

  // Detected address
  detectedBox: { borderRadius: 14, padding: 14, gap: 6 },
  detectedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detectedTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8 },
  detectedCoords: { fontSize: 12, fontWeight: '700' },
  detectedAddr: { fontSize: 14, lineHeight: 20 },

  // Field group
  fieldGroup: { gap: 5 },
  fieldLabel: { fontSize: 12, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
  },
  validationHint: { fontSize: 13, fontWeight: '500' },

  // Payment
  paymentOptions: { gap: 10 },
  payTile: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 12,
  },
  payTileIcon: { fontSize: 26 },
  payTileLabel: { fontSize: 15, fontWeight: '700' },
  payTileSub: { fontSize: 12, marginTop: 1 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#208AEF' },
  payFields: { borderRadius: 14, padding: 16, gap: 8 },
  secureNote: { fontSize: 12, marginTop: 4 },

  // Net banking
  bankTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, marginBottom: 4 },
  bankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  bankIcon: { fontSize: 18 },
  bankName: { flex: 1, fontSize: 14 },

  // COD
  codBox: { alignItems: 'center', gap: 8, paddingVertical: 4 },
  codIcon: { fontSize: 48 },
  codTitle: { fontSize: 18, fontWeight: '800' },
  codDesc: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  codNote: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    width: '100%',
  },

  // Summary cards
  summaryCard: { borderRadius: 14, padding: 16, gap: 6 },
  summaryCardTitle: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 4,
  },
  confirmProduct: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  confirmProductName: { fontSize: 15, fontWeight: '700' },
  confirmProductCat: { fontSize: 12, marginTop: 2 },
  inStockChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 6,
  },
  confirmProductPrice: { fontSize: 20, fontWeight: '900', color: '#208AEF' },
  confirmValue: { fontSize: 14, lineHeight: 20 },
  confirmSub: { fontSize: 12 },
  confirmCoords: { fontSize: 12, fontWeight: '600', marginTop: 2 },

  // Price breakdown
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 3,
  },
  priceLabel: { fontSize: 14 },
  priceValue: { fontSize: 14, fontWeight: '600' },
  priceDivider: { height: 1, marginVertical: 8, borderRadius: 1 },
  totalLabel: { fontSize: 16, fontWeight: '800' },
  totalValue: { fontSize: 20, fontWeight: '900', color: '#208AEF' },
  savingsBadge: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  tnc: { fontSize: 11, textAlign: 'center', lineHeight: 16, paddingHorizontal: 16 },

  // Action area
  actionArea: { paddingHorizontal: 16, paddingTop: 16 },
  nextBtn: {
    paddingVertical: 17,
    borderRadius: 16,
    alignItems: 'center',
  },
  nextBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  placeOrderBtn: {
    backgroundColor: '#4CAF50',
    paddingVertical: 19,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  placeOrderText: { color: '#fff', fontWeight: '900', fontSize: 18 },

  // Success screen
  successScreen: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  successCard: {
    borderRadius: 28,
    padding: 28,
    alignItems: 'center',
    width: '100%',
    gap: 12,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
  },
  successEmoji: { fontSize: 80 },
  successTitle: { fontSize: 30, fontWeight: '900' },
  successSub: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
  orderIdBox: {
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 12,
    alignItems: 'center',
    width: '100%',
  },
  orderIdLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginBottom: 4 },
  orderId: { fontSize: 22, fontWeight: '900' },
  successMeta: { borderRadius: 16, padding: 16, width: '100%', gap: 0 },
  metaRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 10 },
  metaDivider: { height: 1, marginHorizontal: 4 },
  metaIcon: { fontSize: 20, width: 26 },
  metaLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5, marginBottom: 2 },
  metaValue: { fontSize: 14, fontWeight: '500', maxWidth: SCREEN_WIDTH - 130 },
  doneBtn: {
    backgroundColor: '#208AEF',
    paddingVertical: 16,
    borderRadius: 16,
    width: '100%',
    alignItems: 'center',
  },
  doneBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },

  // Grant button (reused for not found)
  grantBtn: {
    backgroundColor: '#208AEF',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 4,
  },
  grantBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
