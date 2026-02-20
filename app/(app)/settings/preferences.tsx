import { PreferencesView } from '@/src/features/profile/view/PreferencesView';
import { usePreferencesVM } from '@/src/features/profile/view-model/usePreferencesVM';
import React from 'react';

export default function PreferencesScreen() {
  const {
    preferences,
    isLoading,
    error,
    isSaving,
    maxPreferences,
    addPreference,
    removePreference,
  } = usePreferencesVM();

  return (
    <PreferencesView
      preferences={preferences}
      isLoading={isLoading}
      isSaving={isSaving}
      error={error}
      maxPreferences={maxPreferences}
      onAdd={addPreference}
      onRemove={removePreference}
    />
  );
}
