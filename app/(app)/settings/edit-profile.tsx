import { EditProfileView } from '@/src/features/profile/view/EditProfileView';
import { useEditProfileVM } from '@/src/features/profile/view-model/useEditProfileVM';
import React from 'react';

export default function EditProfileScreen() {
  const { name, email, isLoading, isSaving, error, updateName } = useEditProfileVM();

  return (
    <EditProfileView
      name={name}
      email={email}
      isLoading={isLoading}
      isSaving={isSaving}
      error={error}
      onSave={updateName}
    />
  );
}
