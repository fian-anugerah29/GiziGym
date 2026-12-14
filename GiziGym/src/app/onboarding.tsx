import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSQLiteContext } from 'expo-sqlite';
import { getProfile, saveProfile } from '../db/queries';
import {
  parseNumberInput,
  validateProfile,
  ValidationErrors,
} from '../lib/nutrition';
import { ThemeColors } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { JenisKelamin, TingkatAktivitas, Tujuan } from '../types';

export default function OnboardingScreen() {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const params = useLocalSearchParams<{ mode?: string }>();
  const isEditMode = params.mode === 'edit';

  const [loadingInitial, setLoadingInitial] = useState(isEditMode);
  const [saving, setSaving] = useState(false);

  // Form states
  const [usiaText, setUsiaText] = useState('');
  const [beratText, setBeratText] = useState('');
  const [tinggiText, setTinggiText] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<JenisKelamin>('pria');
  const [aktivitas, setAktivitas] = useState<TingkatAktivitas>('sedang');
  const [tujuan, setTujuan] = useState<Tujuan>('bulking');

  const [errors, setErrors] = useState<ValidationErrors>({});

  useEffect(() => {
    if (isEditMode) {
      let isMounted = true;
      async function loadExistingProfile() {
        try {
          const profile = await getProfile(db);
          if (profile && isMounted) {
            setUsiaText(profile.usia.toString());
            setBeratText(profile.berat.toString());
            setTinggiText(profile.tinggi.toString());
            setJenisKelamin(profile.jenis_kelamin);
            setAktivitas(profile.aktivitas);
            setTujuan(profile.tujuan);
          }
        } catch (e) {
          console.error('Gagal memuat profil untuk diedit:', e);
        } finally {
          if (isMounted) {
            setLoadingInitial(false);
          }
        }
      }
      loadExistingProfile();
      return () => {
        isMounted = false;
      };
    }
  }, [db, isEditMode]);

  const handleSubmit = async () => {
    const usiaNum = parseNumberInput(usiaText);
    const beratNum = parseNumberInput(beratText);
    const tinggiNum = parseNumberInput(tinggiText);

    const validation = validateProfile(usiaNum, beratNum, tinggiNum);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      await saveProfile(db, {
        jenis_kelamin: jenisKelamin,
        usia: Math.round(usiaNum),
        berat: beratNum,
        tinggi: tinggiNum,
        aktivitas,
        tujuan,
      });

      router.replace('/beranda');
    } catch (e) {
      console.error('Gagal menyimpan profil:', e);
    } finally {
      setSaving(false);
    }
  };

  if (loadingInitial) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Memuat data...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.contentContainer,
        {
          paddingTop: Math.max(insets.top, 20) + 10,
          paddingBottom: Math.max(insets.bottom, 20) + 30,
        },
      ]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      <View style={styles.logoContainer}>
        <Image
          source={require('../../assets/images/gizigym-logo.png')}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="Logo GiziGym"
        />
        <Text style={styles.logoCaption}>
          Target gizi dan latihan untuk pemula gym
        </Text>
      </View>

      <View style={styles.header}>
        <Text style={styles.title}>
          {isEditMode ? 'Ubah Data Diri' : 'Selamat Datang di GiziGym'}
        </Text>
        <Text style={styles.subtitle}>
          {isEditMode
            ? 'Perbarui data diri Anda untuk menyesuaikan target kalori dan protein.'
            : 'Hitung target kalori dan protein harian sesuai tujuan gym Anda.'}
        </Text>
      </View>

      <View style={styles.formSection}>
        {/* Usia */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Usia (tahun)</Text>
          <TextInput
            style={[styles.input, errors.usia ? styles.inputError : null]}
            keyboardType="numeric"
            keyboardAppearance={isDark ? 'dark' : 'light'}
            placeholder="Contoh: 20 (17 - 70 tahun)"
            placeholderTextColor={colors.textSubtle}
            value={usiaText}
            onChangeText={(text) => {
              setUsiaText(text);
              if (errors.usia) setErrors((prev) => ({ ...prev, usia: undefined }));
            }}
          />
          {errors.usia && <Text style={styles.errorText}>{errors.usia}</Text>}
        </View>

        {/* Berat */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Berat Badan (kg)</Text>
          <TextInput
            style={[styles.input, errors.berat ? styles.inputError : null]}
            keyboardType="numeric"
            keyboardAppearance={isDark ? 'dark' : 'light'}
            placeholder="Contoh: 58 (30 - 300 kg)"
            placeholderTextColor={colors.textSubtle}
            value={beratText}
            onChangeText={(text) => {
              setBeratText(text);
              if (errors.berat) setErrors((prev) => ({ ...prev, berat: undefined }));
            }}
          />
          {errors.berat && <Text style={styles.errorText}>{errors.berat}</Text>}
        </View>

        {/* Tinggi */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Tinggi Badan (cm)</Text>
          <TextInput
            style={[styles.input, errors.tinggi ? styles.inputError : null]}
            keyboardType="numeric"
            keyboardAppearance={isDark ? 'dark' : 'light'}
            placeholder="Contoh: 170 (100 - 250 cm)"
            placeholderTextColor={colors.textSubtle}
            value={tinggiText}
            onChangeText={(text) => {
              setTinggiText(text);
              if (errors.tinggi) setErrors((prev) => ({ ...prev, tinggi: undefined }));
            }}
          />
          {errors.tinggi && <Text style={styles.errorText}>{errors.tinggi}</Text>}
        </View>

        {/* Jenis Kelamin */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Jenis Kelamin</Text>
          <View style={styles.row}>
            <Pressable
              style={[
                styles.optionButton,
                jenisKelamin === 'pria' && styles.optionButtonActive,
              ]}
              onPress={() => setJenisKelamin('pria')}
            >
              <Text
                style={[
                  styles.optionButtonText,
                  jenisKelamin === 'pria' && styles.optionButtonTextActive,
                ]}
              >
                Pria
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.optionButton,
                jenisKelamin === 'wanita' && styles.optionButtonActive,
              ]}
              onPress={() => setJenisKelamin('wanita')}
            >
              <Text
                style={[
                  styles.optionButtonText,
                  jenisKelamin === 'wanita' && styles.optionButtonTextActive,
                ]}
              >
                Wanita
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Tingkat Aktivitas */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Tingkat Aktivitas</Text>
          <View style={styles.column}>
            <Pressable
              style={[
                styles.optionButton,
                styles.optionButtonFull,
                aktivitas === 'ringan' && styles.optionButtonActive,
              ]}
              onPress={() => setAktivitas('ringan')}
            >
              <Text
                style={[
                  styles.optionButtonText,
                  aktivitas === 'ringan' && styles.optionButtonTextActive,
                ]}
              >
                Ringan (sedikit / jarang olahraga)
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.optionButton,
                styles.optionButtonFull,
                aktivitas === 'sedang' && styles.optionButtonActive,
              ]}
              onPress={() => setAktivitas('sedang')}
            >
              <Text
                style={[
                  styles.optionButtonText,
                  aktivitas === 'sedang' && styles.optionButtonTextActive,
                ]}
              >
                Sedang (olahraga 3-5 hari/minggu)
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.optionButton,
                styles.optionButtonFull,
                aktivitas === 'berat' && styles.optionButtonActive,
              ]}
              onPress={() => setAktivitas('berat')}
            >
              <Text
                style={[
                  styles.optionButtonText,
                  aktivitas === 'berat' && styles.optionButtonTextActive,
                ]}
              >
                Berat (olahraga 6-7 hari/minggu)
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Tujuan */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Tujuan</Text>
          <View style={styles.row}>
            <Pressable
              style={[
                styles.optionButton,
                tujuan === 'cutting' && styles.optionButtonActive,
              ]}
              onPress={() => setTujuan('cutting')}
            >
              <Text
                style={[
                  styles.optionButtonText,
                  tujuan === 'cutting' && styles.optionButtonTextActive,
                ]}
              >
                Cutting (Turun Lemak)
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.optionButton,
                tujuan === 'bulking' && styles.optionButtonActive,
              ]}
              onPress={() => setTujuan('bulking')}
            >
              <Text
                style={[
                  styles.optionButtonText,
                  tujuan === 'bulking' && styles.optionButtonTextActive,
                ]}
              >
                Bulking (Naik Otot)
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Tombol Simpan */}
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.primaryButtonPressed,
            saving && styles.primaryButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : (
            <Text style={styles.primaryButtonText}>
              {isEditMode ? 'Simpan Perubahan' : 'Hitung Target'}
            </Text>
          )}
        </Pressable>

        {isEditMode && (
          <Pressable
            style={({ pressed }) => [
              styles.cancelButton,
              pressed && styles.cancelButtonPressed,
            ]}
            onPress={() => router.back()}
            disabled={saving}
          >
            <Text style={styles.cancelButtonText}>Batal</Text>
          </Pressable>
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
      paddingHorizontal: 20,
    },
    centerContainer: {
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
    logoContainer: {
      alignItems: 'center',
      marginBottom: 20,
    },
    logo: {
      width: 120,
      height: 120,
      borderRadius: 24,
    },
    logoCaption: {
      marginTop: 10,
      fontSize: 13,
      color: colors.textMuted,
      textAlign: 'center',
    },
    header: {
      marginBottom: 20,
    },
    title: {
      fontSize: 24,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 14,
      color: colors.textMuted,
      lineHeight: 20,
    },
    formSection: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },
    inputGroup: {
      marginBottom: 18,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textSecondary,
      marginBottom: 8,
    },
    input: {
      backgroundColor: colors.inputBg,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 15,
      color: colors.text,
    },
    inputError: {
      borderColor: colors.danger,
      backgroundColor: colors.dangerSoft,
    },
    errorText: {
      color: colors.danger,
      fontSize: 13,
      fontWeight: '500',
      marginTop: 6,
    },
    row: {
      flexDirection: 'row',
      gap: 10,
    },
    column: {
      gap: 8,
    },
    optionButton: {
      flex: 1,
      paddingVertical: 12,
      paddingHorizontal: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      backgroundColor: colors.inputBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    optionButtonFull: {
      flex: 0,
      width: '100%',
      alignItems: 'flex-start',
    },
    optionButtonActive: {
      backgroundColor: colors.primarySoft,
      borderColor: colors.primary,
    },
    optionButtonText: {
      fontSize: 14,
      fontWeight: '500',
      color: colors.textSecondary,
    },
    optionButtonTextActive: {
      color: colors.primary,
      fontWeight: '700',
    },
    primaryButton: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 10,
    },
    primaryButtonPressed: {
      backgroundColor: colors.primaryPressed,
    },
    primaryButtonDisabled: {
      opacity: 0.6,
    },
    primaryButtonText: {
      color: colors.onPrimary,
      fontSize: 16,
      fontWeight: '700',
    },
    cancelButton: {
      marginTop: 12,
      paddingVertical: 12,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
    },
    cancelButtonPressed: {
      backgroundColor: colors.surface,
    },
    cancelButtonText: {
      color: colors.textMuted,
      fontSize: 15,
      fontWeight: '600',
    },
  });
}
