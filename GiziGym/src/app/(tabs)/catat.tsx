import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSQLiteContext } from 'expo-sqlite';
import { searchFoods } from '../../db/queries';
import { TAB_BAR_SPACE } from '../../lib/layout';
import { formatKalori, formatProtein } from '../../lib/nutrition';
import { ThemeColors } from '../../theme/colors';
import { useTheme } from '../../theme/ThemeProvider';
import { Food } from '../../types';

export default function CatatScreen() {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [searchQuery, setSearchQuery] = useState('');
  const [foods, setFoods] = useState<Food[]>([]);
  const [loading, setLoading] = useState(false);

  const performSearch = useCallback(
    async (query: string) => {
      setLoading(true);
      try {
        const results = await searchFoods(db, query);
        setFoods(results);
      } catch (e) {
        console.error('Gagal mencari makanan:', e);
      } finally {
        setLoading(false);
      }
    },
    [db]
  );

  // Muat ulang saat layar tampil
  useFocusEffect(
    useCallback(() => {
      performSearch(searchQuery);
    }, [performSearch, searchQuery])
  );

  const handleQueryChange = (text: string) => {
    setSearchQuery(text);
    performSearch(text);
  };

  const handleSelectFood = (food: Food) => {
    router.push({
      pathname: '/food/[id]',
      params: { id: food.id },
    });
  };

  return (
    <View style={styles.container}>
      {/* Kolom Pencarian */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Cari makanan... (contoh: nasi)"
          placeholderTextColor={colors.textSubtle}
          keyboardAppearance={isDark ? 'dark' : 'light'}
          value={searchQuery}
          onChangeText={handleQueryChange}
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
      </View>

      {/* Konten Daftar */}
      {loading && foods.length === 0 ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : foods.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>Makanan tidak ditemukan</Text>
        </View>
      ) : (
        <FlatList
          data={foods}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + TAB_BAR_SPACE },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          initialNumToRender={15}
          maxToRenderPerBatch={20}
          windowSize={10}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [
                styles.foodItem,
                pressed && styles.foodItemPressed,
              ]}
              onPress={() => handleSelectFood(item)}
            >
              <View style={styles.foodInfo}>
                <Text style={styles.foodName}>{item.nama}</Text>
                <Text style={styles.foodNutrients}>
                  {formatKalori(item.kalori_100g)} kkal • Protein{' '}
                  {formatProtein(item.protein_100g)} g / 100g
                </Text>
              </View>
              <View style={styles.selectBadge}>
                <Text style={styles.selectBadgeText}>Pilih</Text>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

function makeStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    searchContainer: {
      padding: 16,
      backgroundColor: colors.card,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    searchInput: {
      backgroundColor: colors.inputBg,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 15,
      color: colors.text,
    },
    listContent: {
      padding: 16,
      gap: 10,
    },
    foodItem: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderWidth: 1,
      borderColor: colors.border,
    },
    foodItemPressed: {
      backgroundColor: colors.surface,
      borderColor: colors.primaryBorder,
    },
    foodInfo: {
      flex: 1,
      paddingRight: 12,
    },
    foodName: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 4,
      flexWrap: 'wrap',
      flexShrink: 1,
    },
    foodNutrients: {
      fontSize: 13,
      color: colors.textMuted,
      lineHeight: 18,
    },
    selectBadge: {
      backgroundColor: colors.primarySoft,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.primaryBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    selectBadgeText: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: '700',
    },
    centerContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    emptyText: {
      fontSize: 15,
      color: colors.textMuted,
      textAlign: 'center',
    },
  });
}
