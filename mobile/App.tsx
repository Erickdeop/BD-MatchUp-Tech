import "react-native-gesture-handler";

import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StatusBar } from "expo-status-bar";

import { DiscoveryScreen } from "./src/screens/DiscoveryScreen";
import { MatchesScreen } from "./src/screens/MatchesScreen";

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: "#FC6A03",
          tabBarInactiveTintColor: "#637381",
          tabBarLabelStyle: {
            fontWeight: "700",
            fontSize: 12,
          },
          tabBarStyle: {
            height: 64,
            paddingBottom: 8,
            paddingTop: 6,
          },
        }}
      >
        <Tab.Screen name="Descoberta" component={DiscoveryScreen} />
        <Tab.Screen
          name="Matches"
          component={MatchesScreen}
          listeners={({ navigation }) => ({
            tabPress: () => {
              navigation.navigate("Matches", {
                refreshNonce: Date.now(),
              });
            },
          })}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
