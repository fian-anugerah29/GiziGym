import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { type ComponentProps } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

function renderTabIcon(activeName: IoniconName, inactiveName: IoniconName) {
  return ({ focused }: { focused: boolean }) => (
    <Ionicons
      name={focused ? activeName : inactiveName}
      size={22}
      color={focused ? '#2563EB' : '#64748B'}
    />
  );
}

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
        headerTitleStyle: {
          fontWeight: '700',
          fontSize: 18,
          color: '#0F172A',
        },
        headerShadowVisible: false,
        tabBarActiveTintColor: '#2563EB',
        tabBarInactiveTintColor: '#64748B',
        tabBarActiveBackgroundColor: '#EFF6FF',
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
          backgroundColor: '#FFFFFF',
          borderTopWidth: 0,
          paddingBottom: 0,
          paddingTop: 0,
          paddingHorizontal: 4,
          shadowColor: '#0F172A',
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
              borderColor: '#E2E8F0',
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
          headerTitle: 'Beranda GiziGym',
          tabBarIcon: renderTabIcon('home', 'home-outline'),
        }}
      />
      <Tabs.Screen
        name="catat"
        options={{
          title: 'Catat',
          headerTitle: 'Catat Makanan',
          tabBarIcon: renderTabIcon('restaurant', 'restaurant-outline'),
        }}
      />
      <Tabs.Screen
        name="latihan"
        options={{
          title: 'Latihan',
          headerTitle: 'Program Latihan',
          tabBarIcon: renderTabIcon('barbell', 'barbell-outline'),
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: 'Profil',
          headerTitle: 'Profil Pengguna',
          tabBarIcon: renderTabIcon('person', 'person-outline'),
        }}
      />
    </Tabs>
  );
}
