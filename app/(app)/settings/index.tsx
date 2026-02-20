import { useProfileVM } from '@/src/features/profile/view-model/useProfileVM';
import { usePreferencesVM } from '@/src/features/profile/view-model/usePreferencesVM';
import { ProfileView } from '@/src/features/profile/view';
import { useAuthVM } from '@/src/features/auth/view-model/useAuthVM';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import React, { useCallback, useRef } from 'react';

export default function SettingsScreen() {
  const { signOut } = useAuthVM();
  const {
    userName,
    userEmail,
    userAvatar,
    currentPlan,
    mealOfTheDayEnabled,
    setMealOfTheDayEnabled,
    isLoading,
    refresh: refreshProfile,
  } = useProfileVM();
  const { preferences, refresh: refreshPreferences } = usePreferencesVM();

  const refreshRef = useRef(() => {
    refreshProfile();
    refreshPreferences();
  });
  refreshRef.current = () => {
    refreshProfile();
    refreshPreferences();
  };

  useFocusEffect(
    useCallback(() => {
      refreshRef.current();
    }, []),
  );

  const handleLogOut = useCallback(async () => {
    await signOut();
    router.replace('/(auth)/sign-in');
  }, [signOut]);

  const handleEditProfile = () => {
    router.push('/(app)/settings/edit-profile');
  };

  const handleUpgrade = () => {
    router.push('/(app)/paywall');
  };

  const handleEditPreferences = () => {
    router.push('/(app)/settings/preferences');
  };

  const handleMealHistory = () => {
    router.push('/(app)/settings/meal-history');
  };

  const handleMealOfTheDayChange = useCallback(
    (enabled: boolean) => {
      setMealOfTheDayEnabled(enabled);
    },
    [setMealOfTheDayEnabled],
  );

  const preferencesForProfile = preferences.map((p) => ({
    label: p.label,
    color: p.color,
    bgColor: p.bgColor,
  }));

  return (
    <ProfileView
      userName={userName}
      userEmail={userEmail}
      userAvatar={userAvatar}
      currentPlan={currentPlan}
      preferences={preferencesForProfile}
      mealOfTheDayEnabled={mealOfTheDayEnabled}
      onMealOfTheDayChange={handleMealOfTheDayChange}
      isLoading={isLoading}
      onLogOut={handleLogOut}
      onEditProfile={handleEditProfile}
      onUpgrade={handleUpgrade}
      onEditPreferences={handleEditPreferences}
      onMealHistory={handleMealHistory}
    />
  );
}
