import { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';

interface AppSplashProps {
  onFinish: () => void;
}

const BAR_WIDTH = 220;
const BAR_HEIGHT = 8;

export default function AppSplash({ onFinish }: AppSplashProps) {
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.9)).current;
  const barProgress = useRef(new Animated.Value(0)).current;
  const overlayOpacity = useRef(new Animated.Value(1)).current;
  const onFinishRef = useRef(onFinish);

  onFinishRef.current = onFinish;

  useEffect(() => {
    let isCancelled = false;
    let waitTimer: ReturnType<typeof setTimeout> | null = null;
    let fadeOutAnim: Animated.CompositeAnimation | null = null;

    const entranceAnim = Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(logoScale, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]);

    const progressAnim = Animated.timing(barProgress, {
      toValue: 1,
      duration: 2200,
      useNativeDriver: false,
    });

    entranceAnim.start();
    progressAnim.start(({ finished }) => {
      if (!finished || isCancelled) return;
      waitTimer = setTimeout(() => {
        if (isCancelled) return;
        fadeOutAnim = Animated.timing(overlayOpacity, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        });
        fadeOutAnim.start(({ finished: fadeFinished }) => {
          if (fadeFinished && !isCancelled) {
            onFinishRef.current();
          }
        });
      }, 300);
    });

    return () => {
      isCancelled = true;
      entranceAnim.stop();
      progressAnim.stop();
      fadeOutAnim?.stop();
      if (waitTimer) {
        clearTimeout(waitTimer);
      }
    };
  }, [barProgress, logoOpacity, logoScale, overlayOpacity]);

  const barWidth = barProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, BAR_WIDTH],
  });

  return (
    <Animated.View
      style={[styles.overlay, { opacity: overlayOpacity }]}
      pointerEvents="auto"
    >
      <Animated.View
        style={{
          opacity: logoOpacity,
          transform: [{ scale: logoScale }],
        }}
      >
        <Image
          source={require('../../assets/images/gizigym-logo.png')}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="Logo GiziGym"
        />
      </Animated.View>

      <View style={styles.track}>
        <Animated.View style={[styles.fill, { width: barWidth }]}>
          <View style={styles.fillTip} />
        </Animated.View>
      </View>

      <Text style={styles.loadingText}>Memuat GiziGym...</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
    elevation: 9999,
    backgroundColor: '#030816',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  logo: {
    width: 180,
    height: 180,
    borderRadius: 36,
  },
  track: {
    marginTop: 32,
    width: BAR_WIDTH,
    height: BAR_HEIGHT,
    borderRadius: 4,
    backgroundColor: '#1B2438',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: '#29B6FF',
    borderRadius: 4,
    overflow: 'hidden',
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  fillTip: {
    width: 24,
    height: '100%',
    backgroundColor: '#FF9500',
  },
  loadingText: {
    marginTop: 14,
    fontSize: 13,
    color: '#9FB3C8',
  },
});
