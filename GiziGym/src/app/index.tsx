import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Redirect, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSQLiteContext } from 'expo-sqlite';
import { getProfile } from '../db/queries';
import { ThemeColors } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';

export default function IndexScreen() {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [loading, setLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      async function checkProfile() {
        setLoading(true);
        try {
          const profile = await getProfile(db);
          if (isMounted) {
            setHasProfile(!!profile);
          }
        } catch (e) {
          console.error('Gagal membaca profil:', e);
          if (isMounted) {
            setHasProfile(false);
          }
        } finally {
          if (isMounted) {
            setLoading(false);
          }
        }
      }

      checkProfile();

      return () => {
        isMounted = false;
      };
    }, [db])
  );

  if (loading || hasProfile === null) {
    return (
      <View
        style={[
          styles.container,
          {
            paddingTop: insets.top,
            paddingBottom: insets.bottom,
          },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Memeriksa profil...</Text>
      </View>
    );
  }

  if (hasProfile) {
    return <Redirect href="/beranda" />;
  }

  return <Redirect href="/onboarding" />;
}

function makeStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.bg,
      padding: 16,
    },
    loadingText: {
      marginTop: 12,
      fontSize: 15,
      color: colors.textMuted,
    },
  });
}
