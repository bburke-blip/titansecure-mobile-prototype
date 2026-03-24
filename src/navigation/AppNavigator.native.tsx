import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAppContext } from "../context/AppContext";
import type { RootStackParamList } from "../types";
import { LoadingScreen } from "../components/Ui";
import {
  AddLockToShipmentScreen,
  AdminOpsScreen,
  ArrivalCheckScreen,
  DriverInspectApplyScreen,
  HelpScreen,
  HomeScreen,
  InstallReplacementLockScreen,
  ShipmentListScreen,
  InvestigationFormScreen,
  LocksAssignedListScreen,
  LoginScreen,
  LogoutScreen,
  PlaceConfirmationScreen,
  PlaceInChargerScreen,
  ProfileScreen,
  RemoveFaultyLockScreen,
  ReplacementCompleteScreen,
  ReplacementTaskScreen,
  ReturnOldLockScreen,
  ScanLockScreen,
  TrailerLocatorScreen,
  UnlockForDeliveryScreen,
  UnlockReturnScreen,
  VerifyReplacementScreen,
  InTransitMapScreen
} from "../screens";

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  const { user, isReady } = useAppContext();

  if (!isReady) {
    return <LoadingScreen />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        <Stack.Screen name="Login" component={LoginScreen} />
      ) : (
        <>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Help" component={HelpScreen} />
          <Stack.Screen name="ReplacementTask" component={ReplacementTaskScreen} />
          <Stack.Screen name="TrailerLocator" component={TrailerLocatorScreen} />
          <Stack.Screen name="RemoveFaultyLock" component={RemoveFaultyLockScreen} />
          <Stack.Screen name="InstallReplacementLock" component={InstallReplacementLockScreen} />
          <Stack.Screen name="VerifyReplacement" component={VerifyReplacementScreen} />
          <Stack.Screen name="ReturnOldLock" component={ReturnOldLockScreen} />
          <Stack.Screen name="ReplacementComplete" component={ReplacementCompleteScreen} />
          <Stack.Screen name="ShipmentList" component={ShipmentListScreen} />
          <Stack.Screen name="ScanLock" component={ScanLockScreen} />
          <Stack.Screen name="PlaceInCharger" component={PlaceInChargerScreen} />
          <Stack.Screen name="PlaceConfirmation" component={PlaceConfirmationScreen} />
          <Stack.Screen name="AddLockToShipment" component={AddLockToShipmentScreen} />
          <Stack.Screen name="LocksAssignedList" component={LocksAssignedListScreen} />
          <Stack.Screen name="UnlockForDelivery" component={UnlockForDeliveryScreen} />
          <Stack.Screen name="DriverInspectApply" component={DriverInspectApplyScreen} />
          <Stack.Screen name="InTransitMap" component={InTransitMapScreen} />
          <Stack.Screen name="ArrivalCheck" component={ArrivalCheckScreen} />
          <Stack.Screen name="InvestigationForm" component={InvestigationFormScreen} />
          <Stack.Screen name="UnlockReturn" component={UnlockReturnScreen} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="Logout" component={LogoutScreen} />
          {user.role === "admin" ? <Stack.Screen name="AdminOps" component={AdminOpsScreen} /> : null}
        </>
      )}
    </Stack.Navigator>
  );
}
