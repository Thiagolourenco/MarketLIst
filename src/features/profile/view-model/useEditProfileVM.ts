import { useSession } from "@/core/hooks/useSession";
import { supabase } from "@/core/lib/supabase";
import { useCallback, useEffect, useState } from "react";

export function useEditProfileVM() {
  const { session } = useSession();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(() => {
    const meta = session?.user?.user_metadata;
    const userName =
      meta?.name || meta?.full_name || session?.user?.email?.split("@")[0] || "";
    setName(String(userName).trim());
    setEmail(session?.user?.email ?? "");
    setIsLoading(false);
  }, [session]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const updateName = useCallback(async (newName: string): Promise<boolean> => {
    const trimmed = newName.trim();
    if (!trimmed) {
      setError("Nome é obrigatório.");
      return false;
    }
    setIsSaving(true);
    setError(null);
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        data: { full_name: trimmed, name: trimmed },
      });
      if (updateError) {
        setError(updateError.message);
        return false;
      }
      setName(trimmed);
      return true;
    } catch {
      setError("Erro ao atualizar perfil.");
      return false;
    } finally {
      setIsSaving(false);
    }
  }, []);

  return {
    name,
    email,
    isLoading,
    isSaving,
    error,
    updateName,
  };
}
