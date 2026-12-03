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
import { deleteFoodLog, getFoodLogsByDate, getProfile } from '../../db/queries';
import { formatDisplayDate, getLocalDateString } from '../../lib/date';
import { TAB_BAR_SPACE } from '../../lib/layout';
import {
  calculateNutrition,
  formatKalori,
  formatProtein,
} from '../../lib/nutrition';
import { ThemeColors } from '../../theme/colors';
import { useTheme } from '../../theme/ThemeProvider';
import { FoodLogItem, NutritionTargets, Profile } from '../../types';

export default function BerandaScreen() {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [targets, setTargets] = useState<NutritionTargets | null>(null);
  const [logs, setLogs] = useState<FoodLogItem[]>([]);
  const [todayStr, setTodayStr] = useState<string>('');

  const loadData = useCallback(async () => {
    try {
      const today = getLocalDateString();
      setTodayStr(today);

      const currentProfile = await getProfile(db);
      setProfile(currentProfile);

      if (currentProfile) {
        const calculatedTargets = calculateNutrition(currentProfile);
        setTargets(calculatedTargets);
      } else {
        setTargets(null);
      }

      const dailyLogs = await getFoodLogsByDate(db, today);
      setLogs(dailyLogs);
    } catch (e) {
      console.error('Gagal memuat data beranda:', e);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleDeleteLog = async (id: number) => {
    try {
      await deleteFoodLog(db, id);
      await loadData();
    } catch (e) {
      console.error('Gagal menghapus catatan makanan:', e);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Memuat data beranda...</Text>
      </View>
    );
  }

  if (!profile || !targets) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyTitle}>Profil Belum Diatur</Text>
        <Text style={styles.emptySubtitle}>
          Atur profil Anda terlebih dahulu untuk mulai menghitung target nutrisi harian.
        </Text>
        <Pressable
          style={styles.primaryButton}
          onPress={() => router.push('/onboarding')}
        >
          <Text style={styles.primaryButtonText}>Atur Profil</Text>
        </Pressable>
      </View>
    );
  }

  // Hitung total kalori & protein terpakai hari ini
  const totalKalori = logs.reduce((sum, item) => sum + item.kalori, 0);
  const totalProtein = logs.reduce((sum, item) => sum + item.protein, 0);

  // Sisa kalori & protein (target - total, boleh minus)
  const sisaKalori = targets.targetKalori - totalKalori;
  const sisaProtein = targets.targetProtein - totalProtein;

  // Persentase untuk progress bar (0 - 100%)
  const kaloriPercent = targets.targetKalori > 0
    ? Math.min(Math.max((totalKalori / targets.targetKalori) * 100, 0), 100)
    : 0;

  const proteinPercent = targets.targetProtein > 0
    ? Math.min(Math.max((totalProtein / targets.targetProtein) * 100, 0), 100)
    : 0;

  // Cek status target kalori berdasarkan tujuan & rasio r = totalKalori / targetKalori
  const calorieRatio =
    targets.targetKalori > 0 ? totalKalori / targets.targetKalori : 0;

  let kaloriStatus: { tone: 'success' | 'warning'; message: string } | null = null;
  if (targets.targetKalori > 0) {
    if (profile.tujuan === 'bulking') {
      if (calorieRatio >= 1.0 && calorieRatio <= 1.1) {
        kaloriStatus = {
          tone: 'success',
          message: 'Target kalori hari ini tercapai',
        };
      } else if (calorieRatio > 1.1) {
        kaloriStatus = {
          tone: 'warning',
          message: `Asupan kalori melewati target (+${formatKalori(totalKalori - targets.targetKalori)} kkal)`,
        };
      }
    } else {
      // cutting
      if (calorieRatio > 1.0) {
        kaloriStatus = {
          tone: 'warning',
          message: `Asupan kalori melewati target (+${formatKalori(totalKalori - targets.targetKalori)} kkal)`,
        };
      } else if (calorieRatio >= 0.95 && calorieRatio <= 1.0) {
        kaloriStatus = {
          tone: 'success',
          message: 'Target kalori hari ini hampir tercapai',
        };
      }
    }
  }

  const isProteinAchieved =
    targets.targetProtein > 0 && totalProtein >= targets.targetProtein;

  const kaloriBarStyle =
    kaloriStatus?.tone === 'success'
      ? styles.progressKaloriSuccess
      : kaloriStatus?.tone === 'warning'
        ? styles.progressKaloriWarning
        : styles.progressKalori;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.contentContainer,
        { paddingBottom: insets.bottom + TAB_BAR_SPACE },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header Tanggal */}
      <View style={styles.dateHeader}>
        <Text style={styles.dateLabel}>Hari Ini</Text>
        <Text style={styles.dateValue}>{formatDisplayDate(todayStr)}</Text>
      </View>

      {/* Kartu Status Target Kalori & Protein */}
      {(kaloriStatus || isProteinAchieved) && (
        <View style={styles.statusContainer}>
          {kaloriStatus && (
            <View
              style={[
                styles.statusCard,
                kaloriStatus.tone === 'success'
                  ? styles.statusCardSuccess
                  : styles.statusCardWarning,
              ]}
            >
              <Text
                style={[
                  styles.statusCardText,
                  kaloriStatus.tone === 'success'
                    ? styles.statusTextSuccess
                    : styles.statusTextWarning,
                ]}
              >
                {kaloriStatus.message}
              </Text>
            </View>
          )}
          {isProteinAchieved && (
            <View style={[styles.statusCard, styles.statusCardSuccess]}>
              <Text style={[styles.statusCardText, styles.statusTextSuccess]}>
                Target protein hari ini tercapai
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Kartu Target Kalori & Protein */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ringkasan Nutrisi Hari Ini</Text>

        {/* Kalori */}
        <View style={styles.nutrientSection}>
          <View style={styles.nutrientHeader}>
            <Text style={styles.nutrientName}>Kalori</Text>
            <View style={styles.nutrientValueRow}>
              <Text style={styles.kaloriAccentValue}>
                {formatKalori(totalKalori)}
              </Text>
              <Text style={styles.nutrientTargetText}>
                {' '}
                / {formatKalori(targets.targetKalori)} kkal
              </Text>
            </View>
          </View>
          <View style={styles.progressBarBackground}>
            <View
              style={[
                styles.progressBarFill,
                kaloriBarStyle,
                { width: `${kaloriPercent}%` },
              ]}
            />
          </View>
          <View style={styles.subInfoRow}>
            <Text style={styles.subInfoText}>
              Terpakai: {formatKalori(totalKalori)} kkal
            </Text>
            <Text
              style={[
                styles.subInfoText,
                sisaKalori < 0 ? styles.textWarning : styles.textSuccess,
              ]}
            >
              Sisa: {formatKalori(sisaKalori)} kkal
            </Text>
          </View>
        </View>

        <View style={styles.cardDivider} />

        {/* Protein */}
        <View style={styles.nutrientSection}>
          <View style={styles.nutrientHeader}>
            <Text style={styles.nutrientName}>Protein</Text>
            <View style={styles.nutrientValueRow}>
              <Text style={styles.proteinAccentValue}>
                {formatProtein(totalProtein)}
              </Text>
              <Text style={styles.nutrientTargetText}>
                {' '}
                / {formatProtein(targets.targetProtein)} g
              </Text>
            </View>
          </View>
          <View style={styles.progressBarBackground}>
            <View
              style={[
                styles.progressBarFill,
                styles.progressProtein,
                { width: `${proteinPercent}%` },
              ]}
            />
          </View>
          <View style={styles.subInfoRow}>
            <Text style={styles.subInfoText}>
              Terpakai: {formatProtein(totalProtein)} g
            </Text>
            <Text
              style={[
                styles.subInfoText,
                sisaProtein < 0 ? styles.textWarning : styles.textSuccess,
              ]}
            >
              Sisa: {formatProtein(sisaProtein)} g
            </Text>
          </View>
        </View>
      </View>

      {/* Daftar Makanan Hari Ini */}
      <View style={styles.card}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.cardTitle}>Makanan Dicatat Hari Ini</Text>
          <Pressable
            style={({ pressed }) => [
              styles.addMiniButton,
              pressed && styles.addMiniButtonPressed,
            ]}
            onPress={() => router.push('/(tabs)/catat')}
          >
            <Text style={styles.addMiniButtonText}>+ Tambah</Text>
          </Pressable>
        </View>

        {logs.length === 0 ? (
          <View style={styles.emptyLogContainer}>
            <Text style={styles.emptyLogText}>Belum ada makanan hari ini</Text>
          </View>
        ) : (
          <View style={styles.logList}>
            {logs.map((item) => (
              <View key={item.id} style={styles.logItem}>
                <View style={styles.logInfo}>
                  <Text style={styles.logName}>{item.nama}</Text>
                  <Text style={styles.logDetails}>
                    {item.gram} g • {formatKalori(item.kalori)} kkal • Protein{' '}
                    {formatProtein(item.protein)} g
                  </Text>
                </View>
                <Pressable
                  style={({ pressed }) => [
                    styles.deleteButton,
                    pressed && styles.deleteButtonPressed,
                  ]}
                  onPress={() => handleDeleteLog(item.id)}
                >
                  <Text style={styles.deleteButtonText}>Hapus</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}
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
      gap: 16,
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
    primaryButton: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      paddingVertical: 14,
      paddingHorizontal: 24,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryButtonText: {
      color: colors.onPrimary,
      fontSize: 15,
      fontWeight: '700',
    },
    dateHeader: {
      marginBottom: 0,
    },
    dateLabel: {
      fontSize: 13,
      color: colors.textMuted,
      fontWeight: '500',
      marginBottom: 2,
    },
    dateValue: {
      fontSize: 22,
      fontWeight: '700',
      color: colors.text,
    },
    statusContainer: {
      gap: 8,
    },
    statusCard: {
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 11,
      borderWidth: 1,
    },
    statusCardSuccess: {
      backgroundColor: colors.successSoft,
      borderColor: colors.successBorder,
    },
    statusCardWarning: {
      backgroundColor: colors.warningSoft,
      borderColor: colors.warningBorder,
    },
    statusCardText: {
      fontSize: 13,
      fontWeight: '600',
    },
    statusTextSuccess: {
      color: colors.successText,
    },
    statusTextWarning: {
      color: colors.warningText,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: 20,
      padding: 18,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 14,
    },
    addMiniButton: {
      backgroundColor: colors.primarySoft,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.primaryBorder,
    },
    addMiniButtonPressed: {
      backgroundColor: colors.primarySoftPressed,
    },
    addMiniButtonText: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: '700',
    },
    nutrientSection: {
      marginTop: 14,
    },
    nutrientHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      marginBottom: 10,
    },
    nutrientName: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.textSecondary,
    },
    nutrientValueRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
    },
    kaloriAccentValue: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.primary,
    },
    proteinAccentValue: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.success,
    },
    nutrientTargetText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textMuted,
    },
    progressBarBackground: {
      height: 10,
      backgroundColor: colors.track,
      borderRadius: 999,
      overflow: 'hidden',
    },
    progressBarFill: {
      height: '100%',
      borderRadius: 999,
    },
    progressKalori: {
      backgroundColor: colors.primary,
    },
    progressKaloriSuccess: {
      backgroundColor: colors.success,
    },
    progressKaloriWarning: {
      backgroundColor: colors.warning,
    },
    progressProtein: {
      backgroundColor: colors.success,
    },
    subInfoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 8,
    },
    subInfoText: {
      fontSize: 13,
      color: colors.textMuted,
    },
    textSuccess: {
      color: colors.successText,
      fontWeight: '600',
    },
    textWarning: {
      color: colors.danger,
      fontWeight: '600',
    },
    cardDivider: {
      height: 1,
      backgroundColor: colors.divider,
      marginVertical: 16,
    },
    emptyLogContainer: {
      paddingVertical: 24,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyLogText: {
      fontSize: 14,
      color: colors.textSubtle,
    },
    logList: {
      gap: 10,
    },
    logItem: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderWidth: 1,
      borderColor: colors.border,
    },
    logInfo: {
      flex: 1,
      paddingRight: 10,
    },
    logName: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 4,
      flexWrap: 'wrap',
    },
    logDetails: {
      fontSize: 12,
      color: colors.textMuted,
    },
    deleteButton: {
      backgroundColor: colors.dangerSoft,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.dangerBorder,
    },
    deleteButtonPressed: {
      backgroundColor: colors.dangerSoftPressed,
    },
    deleteButtonText: {
      color: colors.danger,
      fontSize: 12,
      fontWeight: '600',
    },
  });
}
