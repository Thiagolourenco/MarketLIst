import { LEGAL_URLS } from '@/src/core/lib/constants';
import { useProfileVM } from '@/src/features/profile/view-model/useProfileVM';
import { usePreferencesVM } from '@/src/features/profile/view-model/usePreferencesVM';
import { ProfileView } from '@/src/features/profile/view';
import { useAuthVM } from '@/src/features/auth/view-model/useAuthVM';
import { useFocusEffect } from '@react-navigation/native';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import React, { useCallback, useRef } from 'react';
import * as WebBrowser from 'expo-web-browser';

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

  const handleManageSubscription = useCallback(() => {
    router.push('/(app)/settings/manage-subscription');
  }, []);

  const handleMealOfTheDayChange = useCallback(
    (enabled: boolean) => {
      setMealOfTheDayEnabled(enabled);
    },
    [setMealOfTheDayEnabled],
  );

  const handlePrivacyPress = useCallback(() => {
    WebBrowser.openBrowserAsync(LEGAL_URLS.PRIVACY_POLICY);
  }, []);

  const handleTermsPress = useCallback(() => {
    WebBrowser.openBrowserAsync(LEGAL_URLS.TERMS_OF_SERVICE);
  }, []);

  const appVersion = Constants.expoConfig?.version ?? Constants.manifest?.version ?? '1.0.0';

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
      onManageSubscription={handleManageSubscription}
      onPrivacyPress={handlePrivacyPress}
      onTermsPress={handleTermsPress}
      appVersion={appVersion}
    />
  );
}
