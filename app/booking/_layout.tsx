import { Stack } from "expo-router";

export default function BookingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,   // <<< matikan header untuk semua screen di folder booking
      }}
    >
      <Stack.Screen name="schedule-detail" />
      <Stack.Screen name="select-seat" />
    </Stack>
  );
}
