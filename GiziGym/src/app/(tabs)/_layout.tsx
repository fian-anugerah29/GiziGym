import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { type ComponentProps } from 'react';
import { Image, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

function renderTabIcon(
  activeName: IoniconName,
  inactiveName: IoniconName,
  activeColor: string,
  inactiveColor: string
) {
  return ({ focused }: { focused: boolean }) => (
    <Ionicons
      name={focused ? activeName : inactiveName}
      size={22}
      color={focused ? activeColor : inactiveColor}
    />
  );
}

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: colors.card,
        },
        headerTitleStyle: {
          fontWeight: '700',
          fontSize: 18,
          color: colors.text,
        },
        headerShadowVisible: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarActiveBackgroundColor: colors.primarySoft,
        tabBarShowLabel: true,
        tabBarLabelPosition: 'below-icon',
        tabBarHideOnKeyboard: true,
        tabBarItemStyle: {
          borderRadius: 24,
          overflow: 'hidden',
          marginVertical: 6,
          marginHorizontal: 4,
          justifyContent: 'center',
          alignItems: 'center',
        },
        tabBarStyle: {
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: 12 + insets.bottom,
          height: 64,
          borderRadius: 32,
          backgroundColor: colors.card,
          borderTopWidth: 0,
          paddingBottom: 0,
          paddingTop: 0,
          paddingHorizontal: 4,
          shadowColor: colors.shadow,
          shadowOpacity: 0.08,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
          elevation: 8,
        },
        tabBarBackground: () => (
          <View
            style={{
              flex: 1,
              borderRadius: 32,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          />
        ),
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="beranda"
        options={{
          title: 'Beranda',
          headerTitle: () => (
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Image
                source={require('../../../assets/images/gizigym-logo.png')}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  marginRight: 10,
                }}
                resizeMode="contain"
                accessibilityLabel="Logo GiziGym"
              />
              <Text
                style={{
                  fontWeight: '700',
                  fontSize: 18,
                  color: colors.text,
                }}
              >
                Beranda GiziGym
              </Text>
            </View>
          ),
          tabBarIcon: renderTabIcon(
            'home',
            'home-outline',
            colors.primary,
            colors.textMuted
          ),
        }}
      />
      <Tabs.Screen
        name="catat"
        options={{
          title: 'Catat',
          headerTitle: 'Catat Makanan',
          tabBarIcon: renderTabIcon(
            'restaurant',
            'restaurant-outline',
            colors.primary,
            colors.textMuted
          ),
        }}
      />
      <Tabs.Screen
        name="latihan"
        options={{
          title: 'Latihan',
          headerTitle: 'Program Latihan',
          tabBarIcon: renderTabIcon(
            'barbell',
            'barbell-outline',
            colors.primary,
            colors.textMuted
          ),
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: 'Profil',
          headerTitle: 'Profil Pengguna',
          tabBarIcon: renderTabIcon(
            'person',
            'person-outline',
            colors.primary,
            colors.textMuted
          ),
        }}
      />
    </Tabs>
  );
}
