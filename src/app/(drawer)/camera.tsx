import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  Dimensions,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const FRAME_SIZE = SCREEN_WIDTH * 0.78;

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [capturedUri, setCapturedUri] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];

  const handleCapture = async () => {
    if (!cameraRef.current || isCapturing) return;
    setIsCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.85 });
      if (photo) setCapturedUri(photo.uri);
    } finally {
      setIsCapturing(false);
    }
  };

  // Permission not yet loaded
  if (!permission) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
          Checking camera permissions…
        </Text>
      </View>
    );
  }

  // Permission denied — show request UI
  if (!permission.granted) {
    return (
      <SafeAreaView
        style={[styles.centered, { backgroundColor: colors.background }]}
        edges={['top', 'bottom']}>
        <Text style={styles.permIcon}>📷</Text>
        <Text style={[styles.permTitle, { color: colors.text }]}>
          Camera Access Required
        </Text>
        <Text style={[styles.permDesc, { color: colors.textSecondary }]}>
          Grant camera permission to capture photos of damaged products for
          your damage report.
        </Text>
        <TouchableOpacity
          style={styles.grantBtn}
          onPress={requestPermission}
          activeOpacity={0.85}>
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

  // Photo captured — show preview
  if (capturedUri) {
    return (
      <SafeAreaView
        style={[styles.previewContainer, { backgroundColor: '#000' }]}
        edges={['top', 'bottom']}>
        <Text style={styles.previewTitle}>📸 Photo Captured</Text>
        <Image
          source={{ uri: capturedUri }}
          style={styles.previewImage}
          resizeMode="contain"
        />
        <View style={styles.previewActions}>
          <TouchableOpacity
            style={styles.retakeBtn}
            onPress={() => setCapturedUri(null)}
            activeOpacity={0.8}>
            <Text style={styles.actionBtnText}>🔄 Retake</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.useBtn}
            onPress={() => router.back()}
            activeOpacity={0.8}>
            <Text style={styles.actionBtnText}>✅ Submit Report</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Camera viewfinder
  return (
    <View style={styles.cameraContainer}>
      <CameraView style={styles.camera} ref={cameraRef} facing={facing}>
        <SafeAreaView style={styles.overlay} edges={['top', 'bottom']}>

          {/* Top bar */}
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => router.back()}>
              <Text style={styles.iconBtnText}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.cameraTitle}>Capture Damage</Text>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() =>
                setFacing(f => (f === 'back' ? 'front' : 'back'))
              }>
              <Text style={styles.iconBtnText}>🔄</Text>
            </TouchableOpacity>
          </View>

          {/* Targeting frame */}
          <View style={[styles.frame, { width: FRAME_SIZE, height: FRAME_SIZE }]}>
            <View style={[styles.corner, styles.tl]} />
            <View style={[styles.corner, styles.tr]} />
            <View style={[styles.corner, styles.bl]} />
            <View style={[styles.corner, styles.br]} />
          </View>

          {/* Bottom controls */}
          <View style={styles.bottomBar}>
            <Text style={styles.hintText}>Align damage within the frame</Text>
            <TouchableOpacity
              style={[
                styles.captureBtn,
                isCapturing && styles.captureBtnPressed,
              ]}
              onPress={handleCapture}
              disabled={isCapturing}
              activeOpacity={0.8}>
              <View style={styles.captureBtnInner} />
            </TouchableOpacity>
            <Text style={styles.facingLabel}>
              {facing === 'back' ? 'Rear Camera' : 'Front Camera'}
            </Text>
          </View>
        </SafeAreaView>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  bodyText: { fontSize: 16, textAlign: 'center' },
  permIcon: { fontSize: 72, marginBottom: 16 },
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
    marginBottom: 12,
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
  previewContainer: { flex: 1 },
  previewTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    paddingVertical: 16,
  },
  previewImage: { flex: 1, width: '100%' },
  previewActions: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
  },
  retakeBtn: {
    flex: 1,
    backgroundColor: '#FF6B6B',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  useBtn: {
    flex: 1,
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  actionBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  cameraContainer: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  overlay: { flex: 1, justifyContent: 'space-between' },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  cameraTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnText: { fontSize: 18, color: '#fff' },
  frame: {
    alignSelf: 'center',
  },
  corner: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: '#fff',
  },
  tl: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 4 },
  tr: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 4 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 4 },
  br: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 4 },
  bottomBar: {
    alignItems: 'center',
    paddingBottom: 16,
    gap: 10,
  },
  hintText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
  },
  captureBtn: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(255,255,255,0.28)',
    borderWidth: 3,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureBtnPressed: { opacity: 0.5 },
  captureBtnInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
  },
  facingLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
  },
});
