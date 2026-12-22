import { Slot } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { View, KeyboardAvoidingView, Platform } from "react-native";
import { StatusBar } from "expo-status-bar";
import { StoreProvider } from "../store";
export default function Layout() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#eae6ef" }}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <View
          style={{
            flex: 1,
            width: "100%",
            maxWidth: 510,
            alignSelf: "center",
            backgroundColor: "#fffcf8",
          }}
        >
          <StoreProvider>
            <Slot />
          </StoreProvider>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
