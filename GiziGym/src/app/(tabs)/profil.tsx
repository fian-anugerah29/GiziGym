import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSQLiteContext } from 'expo-sqlite';
import { getProfile } from '../../db/queries';
import { TAB_BAR_SPACE } from '../../lib/layout';
import {
  calculateNutrition,
  formatKalori,
  formatProtein,
} from '../../lib/nutrition';
import { ThemeColors } from '../../theme/colors';
import { useTheme } from '../../theme/ThemeProvider';
import { NutritionTargets, Profile } from '../../types';

export default function ProfilScreen() {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const { colors, mode, setMode } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [targets, setTargets] = useState<NutritionTargets | null>(null);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      async function loadData() {
        setLoading(true);
        try {
          const currentProfile = await getProfile(db);
          if (isMounted) {
            setProfile(currentProfile);
            if (currentProfile) {
              const nutrition = calculateNutrition(currentProfile);
              setTargets(nutrition);
            } else {
              setTargets(null);
            }
          }
        } catch (e) {
          console.error('Gagal memuat profil:', e);
        } finally {
          if (isMounted) {
            setLoading(false);
          }
        }
      }

      loadData();

      return () => {
        isMounted = false;
      };
    }, [db])
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Memuat profil...</Text>
      </View>
    );
  }

  if (!profile || !targets) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyTitle}>Profil Belum Diisi</Text>
        <Text style={styles.emptySubtitle}>
          Silakan isi data diri Anda terlebih dahulu untuk menghitung target gizi.
        </Text>
        <Pressable
          style={styles.primaryButton}
          onPress={() => router.push('/onboarding')}
        >
          <Text style={styles.primaryButtonText}>Isi Data Diri</Text>
        </Pressable>
      </View>
    );
  }

  const labelAktivitas = {
    ringan: 'Ringan (Jarang olahraga)',
    sedang: 'Sedang (3-5 hari/minggu)',
    berat: 'Berat (6-7 hari/minggu)',
  }[profile.aktivitas];

  const labelTujuan = {
    cutting: 'Cutting (Turun Lemak)',
    bulking: 'Bulking (Naik Otot)',
  }[profile.tujuan];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.contentContainer,
        { paddingBottom: insets.bottom + TAB_BAR_SPACE },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      {/* Target Nutrisi Harian */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Target Harian</Text>
        <View style={styles.targetRow}>
          <View style={[styles.targetBox, styles.targetBoxKalori]}>
            <Text style={styles.targetLabel}>Target Kalori</Text>
            <Text style={styles.targetValue}>
              {formatKalori(targets.targetKalori)}{' '}
              <Text style={styles.unitText}>kkal</Text>
            </Text>
          </View>
          <View style={[styles.targetBox, styles.targetBoxProtein]}>
            <Text style={styles.targetLabel}>Target Protein</Text>
            <Text style={styles.targetValue}>
              {formatProtein(targets.targetProtein)}{' '}
              <Text style={styles.unitText}>g</Text>
            </Text>
          </View>
        </View>

        <View style={styles.detailStats}>
          <View style={styles.detailStatItem}>
            <Text style={styles.detailStatLabel}>BMR (Metabolisme Dasar)</Text>
            <Text style={styles.detailStatValue}>
              {formatKalori(targets.bmr)} kkal
            </Text>
          </View>
          <View style={styles.detailStatItem}>
            <Text style={styles.detailStatLabel}>TDEE (Total Energi Harian)</Text>
            <Text style={styles.detailStatValue}>
              {formatKalori(targets.tdee)} kkal
            </Text>
          </View>
        </View>
      </View>

      {/* Data Diri */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Data Diri Pengguna</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Jenis Kelamin</Text>
          <Text style={styles.infoValue}>
            {profile.jenis_kelamin === 'pria' ? 'Pria' : 'Wanita'}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Usia</Text>
          <Text style={styles.infoValue}>{profile.usia} tahun</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Berat Badan</Text>
          <Text style={styles.infoValue}>{profile.berat} kg</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Tinggi Badan</Text>
          <Text style={styles.infoValue}>{profile.tinggi} cm</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Aktivitas</Text>
          <Text style={styles.infoValue}>{labelAktivitas}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Tujuan</Text>
          <Text style={styles.infoValue}>{labelTujuan}</Text>
        </View>
      </View>

      {/* Tampilan */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Tampilan</Text>
        <View style={styles.themeRow}>
          <Pressable
            style={[
              styles.themeOption,
              mode === 'light' && styles.themeOptionActive,
            ]}
            onPress={() => setMode('light')}
          >
            <Ionicons
              name={mode === 'light' ? 'sunny' : 'sunny-outline'}
              size={18}
              color={mode === 'light' ? colors.primary : colors.textMuted}
            />
            <Text
              style={[
                styles.themeOptionText,
                mode === 'light' && styles.themeOptionTextActive,
              ]}
            >
              Terang
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.themeOption,
              mode === 'dark' && styles.themeOptionActive,
            ]}
            onPress={() => setMode('dark')}
          >
            <Ionicons
              name={mode === 'dark' ? 'moon' : 'moon-outline'}
              size={18}
              color={mode === 'dark' ? colors.primary : colors.textMuted}
            />
            <Text
              style={[
                styles.themeOptionText,
                mode === 'dark' && styles.themeOptionTextActive,
              ]}
            >
              Gelap
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Tombol Ubah Data */}
      <Pressable
        style={({ pressed }) => [
          styles.primaryButton,
          pressed && styles.primaryButtonPressed,
        ]}
        onPress={() => router.push('/onboarding?mode=edit')}
      >
        <Text style={styles.primaryButtonText}>Ubah Data</Text>
      </Pressable>

      {/* Disclaimer */}
      <View style={styles.disclaimerBox}>
        <Text style={styles.disclaimerText}>
          Perkiraan, bukan pengganti ahli gizi.
        </Text>
      </View>
    </ScrollView>
  );
}

function makeStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    contentContainer: {
      padding: 16,
    },
    centerContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.bg,
      padding: 20,
    },
    loadingText: {
      marginTop: 12,
      fontSize: 15,
      color: colors.textMuted,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 8,
    },
    emptySubtitle: {
      fontSize: 14,
      color: colors.textMuted,
      textAlign: 'center',
      marginBottom: 20,
      lineHeight: 20,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: 20,
      padding: 18,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 14,
    },
    targetRow: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 14,
    },
    targetBox: {
      flex: 1,
      borderRadius: 12,
      padding: 14,
    },
    targetBoxKalori: {
      backgroundColor: colors.primarySoft,
      borderWidth: 1,
      borderColor: colors.primaryBorder,
    },
    targetBoxProtein: {
      backgroundColor: colors.successSoft,
      borderWidth: 1,
      borderColor: colors.successBorder,
    },
    targetLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
      marginBottom: 4,
    },
    targetValue: {
      fontSize: 22,
      fontWeight: '700',
      color: colors.text,
    },
    unitText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textMuted,
    },
    detailStats: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 12,
      gap: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    detailStatItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    detailStatLabel: {
      fontSize: 13,
      color: colors.textMuted,
    },
    detailStatValue: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    infoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 10,
    },
    infoLabel: {
      fontSize: 14,
      color: colors.textMuted,
    },
    infoValue: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
    },
    divider: {
      height: 1,
      backgroundColor: colors.divider,
    },
    themeRow: {
      flexDirection: 'row',
      gap: 12,
    },
    themeOption: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 12,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    themeOptionActive: {
      backgroundColor: colors.primarySoft,
      borderColor: colors.primary,
    },
    themeOptionText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textMuted,
    },
    themeOptionTextActive: {
      color: colors.primary,
    },
    primaryButton: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 4,
      marginBottom: 12,
    },
    primaryButtonPressed: {
      backgroundColor: colors.primaryPressed,
    },
    primaryButtonText: {
      color: colors.onPrimary,
      fontSize: 16,
      fontWeight: '700',
    },
    disclaimerBox: {
      paddingVertical: 12,
      paddingHorizontal: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    disclaimerText: {
      fontSize: 13,
      color: colors.textMuted,
      fontStyle: 'italic',
      textAlign: 'center',
      lineHeight: 18,
    },
  });
}
