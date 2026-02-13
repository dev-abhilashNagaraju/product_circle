import { Stack } from "expo-router";

export default function GroupModalLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        presentation: "modal",
        animation: "slide_from_bottom",
      }}
    >
      <Stack.Screen name="add-member" />
    </Stack>
  );
}
