import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from "../screens/HomeScreen";
import BookingSummary from "../screens/Bookings/BookingSummary";
import Support from "../screens/Support";  // Make sure this import exists
import FieldCard from "../screens/Fields/FieldCard";

const Stack = createStackNavigator();

const MainStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="HomeMain" component={HomeScreen} />
    <Stack.Screen name="BookingSummary" component={BookingSummary} />
    <Stack.Screen name="Support" component={Support} />
    <Stack.Screen name="FieldCard" component={FieldCard} />
  </Stack.Navigator>
);

export default MainStack;
