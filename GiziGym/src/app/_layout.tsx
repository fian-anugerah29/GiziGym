import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import AppSplash from '../components/AppSplash';
import { DATABASE_NAME, migrateDbIfNeeded } from '../db/database';
import { ThemeProvider, useTheme } from '../theme/ThemeProvider';

function RootNavigator({ splashDone }: { splashDone: boolean }) {
  const { colors, isDark } = useTheme();
  const webBackdropColor = isDark ? colors.cardAlt : colors.track;

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.body.style.backgroundColor = webBackdropColor;
    }
  }, [webBackdropColor]);

  const navigatorContent = (
    <>
      <StatusBar style={!splashDone || isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="food/[id]"
          options={{
            headerShown: true,
            title: 'Detail Makanan',
            headerStyle: { backgroundColor: colors.card },
            headerTitleStyle: { fontWeight: '700', color: colors.text },
            headerTintColor: colors.primary,
          }}
        />
      </Stack>
    </>
  );

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.webBackdrop, { backgroundColor: webBackdropColor }]}>
        <View
          style={[
            styles.webFrame,
            {
              backgroundColor: colors.bg,
              borderColor: colors.border,
            },
          ]}
        >
          {navigatorContent}
        </View>
      </View>
    );
  }

  return navigatorContent;
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
  },
  webBackdrop: {
    flex: 1,
    width: '100%',
  },
  webFrame: {
    flex: 1,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 480,
    overflow: 'hidden',
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
});

export default function RootLayout() {
  const [splashDone, setSplashDone] = useState(false);

  return (
    <View style={styles.rootContainer}>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDbIfNeeded}>
        <ThemeProvider>
          <RootNavigator splashDone={splashDone} />
        </ThemeProvider>
      </SQLiteProvider>
      {!splashDone && <AppSplash onFinish={() => setSplashDone(true)} />}
    </View>
  );
}
