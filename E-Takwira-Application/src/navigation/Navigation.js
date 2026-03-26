import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import WelcomeScreen from "../screens/auth/WelcomeScreen";
import LoginScreen from "../screens/auth/LoginScreen";
import RegisterScreen from "../screens/auth/RegisterScreen";
import TabNavigation from "./TabNavigation";
import BookingTime from "../screens/Bookings/BookingTime"; // Add this import
import MatchesDisplay from "../screens/Matches/MatchesDisplay"; // Add this import
import CreateMatch from "../screens/Matches/CreateMatch"; // Add this import
import MatchDetails from "../screens/Matches/MatchDetails";
const Stack = createStackNavigator();

const Navigation = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Welcome">
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="MainApp" component={TabNavigation} />
        <Stack.Screen name="BookingTime" component={BookingTime} />
         <Stack.Screen name="MatchesPage" component={MatchesDisplay} />
         <Stack.Screen name="CreateMatch" component={CreateMatch} />
         <Stack.Screen 
          name="MatchDetails" 
          component={MatchDetails}
          options={{
            presentation: 'card',
            animationEnabled: true,
            cardStyleInterpolator: ({ current }) => ({
              cardStyle: {
                transform: [
                  {
                    translateY: current.progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [500, 0],
                    }),
                  },
                ],
              },
            }),
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default Navigation;
