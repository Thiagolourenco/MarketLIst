import { useSession } from "@/core/hooks/useSession";
import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";

const SPLASH_GREEN = "#22c55e";

export default function Index() {
  const { session, isLoading } = useSession();

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: SPLASH_GREEN,
        }}
      >
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return session ? (
    <Redirect href="/(app)/home" />
  ) : (
    <Redirect href="/(auth)/sign-in" />
  );
}
