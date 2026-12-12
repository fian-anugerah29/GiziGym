import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSQLiteContext } from 'expo-sqlite';
import {
  Aktivitas,
  DISCLAIMER_LATIHAN,
  getProgram,
} from '../../data/workout-programs';
import { getProfile } from '../../db/queries';
import { TAB_BAR_SPACE } from '../../lib/layout';
import { ThemeColors } from '../../theme/colors';
import { useTheme } from '../../theme/ThemeProvider';
import { Profile } from '../../types';

const LABEL_AKTIVITAS: Record<Aktivitas, string> = {
  ringan: 'Aktivitas Ringan',
  sedang: 'Aktivitas Sedang',
  berat: 'Aktivitas Berat',
};

export default function LatihanScreen() {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      async function loadProfile() {
        try {
          const currentProfile = await getProfile(db);
          if (isMounted) {
            setProfile(currentProfile);
          }
        } catch (e) {
          console.error('Gagal memuat profil untuk program latihan:', e);
        } finally {
          if (isMounted) {
            setLoading(false);
          }
        }
      }

      loadProfile();

      return () => {
        isMounted = false;
      };
    }, [db])
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Memuat program latihan...</Text>
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyTitle}>Profil Belum Diisi</Text>
        <Text style={styles.emptySubtitle}>
          Isi data diri di tab Profil terlebih dahulu agar program latihan sesuai tujuanmu.
        </Text>
      </View>
    );
  }

  const program = getProgram(profile.tujuan, profile.aktivitas);
  const labelTujuan = program.tujuan === 'bulking' ? 'Bulking' : 'Cutting';
  const labelAktivitas = LABEL_AKTIVITAS[program.aktivitas];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.contentContainer,
        { paddingBottom: insets.bottom + TAB_BAR_SPACE },
      ]}
    >
      {/* Lencana Tujuan dan Aktivitas */}
      <View style={styles.badgeRow}>
        <View style={styles.goalBadge}>
          <Text style={styles.goalBadgeText}>{labelTujuan}</Text>
        </View>
        <View style={styles.activityBadge}>
          <Text style={styles.activityBadgeText}>{labelAktivitas}</Text>
        </View>
      </View>

      {/* Kartu Ringkasan Program */}
      <View style={styles.card}>
        <Text style={styles.programTitle}>{program.judul}</Text>
        <Text style={styles.programSummary}>{program.ringkasan}</Text>

        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Frekuensi</Text>
          <Text style={styles.infoText}>{program.frekuensi}</Text>
        </View>

        <View style={[styles.infoBox, styles.infoBoxLast]}>
          <Text style={styles.infoLabel}>Aturan Progresi</Text>
          <Text style={styles.infoText}>{program.progresi}</Text>
        </View>
      </View>

      {/* Kartu Catatan (hanya jika ada) */}
      {program.catatan !== null && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Catatan</Text>
          <Text style={styles.bodyText}>{program.catatan}</Text>
        </View>
      )}

      {/* Kartu Per Hari Latihan */}
      {program.hari.map((sesi) => (
        <View key={sesi.hari} style={styles.card}>
          <Text style={styles.cardTitle}>
            {sesi.hari} - {sesi.judul}
          </Text>

          {sesi.latihan.length === 0 ? (
            sesi.keterangan ? (
              <Text style={styles.bodyText}>{sesi.keterangan}</Text>
            ) : null
          ) : (
            <View style={styles.exerciseList}>
              {sesi.latihan.map((item, index) => (
                <View
                  key={`${sesi.hari}-${item.nama}`}
                  style={[
                    styles.exerciseItem,
                    index === sesi.latihan.length - 1 && styles.exerciseItemLast,
                  ]}
                >
                  <Text style={styles.exerciseName}>{item.nama}</Text>
                  <Text style={styles.exerciseDetail}>
                    {item.set} set x{' '}
                    {item.repetisi.toLowerCase().includes('detik')
                      ? item.repetisi
                      : `${item.repetisi} repetisi`}{' '}
                    - istirahat {item.istirahat}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      ))}

      {/* Kartu Kardio (hanya jika ada) */}
      {program.kardio !== null && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Kardio</Text>
          <Text style={styles.bodyText}>{program.kardio}</Text>
        </View>
      )}

      {/* Disclaimer */}
      <View style={styles.disclaimerBox}>
        <Text style={styles.disclaimerText}>{DISCLAIMER_LATIHAN}</Text>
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
      lineHeight: 20,
    },
    badgeRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 12,
    },
    goalBadge: {
      backgroundColor: colors.primarySoft,
      borderWidth: 1,
      borderColor: colors.primaryBorder,
      borderRadius: 999,
      paddingHorizontal: 14,
      paddingVertical: 6,
    },
    goalBadgeText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.primary,
    },
    activityBadge: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 999,
      paddingHorizontal: 14,
      paddingVertical: 6,
    },
    activityBadgeText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.textSecondary,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 18,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    programTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 8,
    },
    programSummary: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
      marginBottom: 14,
    },
    infoBox: {
      backgroundColor: colors.cardAlt,
      borderRadius: 12,
      padding: 12,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 10,
    },
    infoBoxLast: {
      marginBottom: 0,
    },
    infoLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.primary,
      marginBottom: 4,
    },
    infoText: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 19,
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 12,
    },
    exerciseList: {
      gap: 10,
    },
    exerciseItem: {
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    exerciseItemLast: {
      paddingBottom: 0,
      borderBottomWidth: 0,
    },
    exerciseName: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 3,
    },
    exerciseDetail: {
      fontSize: 13,
      color: colors.textMuted,
      lineHeight: 18,
    },
    bodyText: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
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
