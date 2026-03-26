import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "react-native-vector-icons/Ionicons";
import MainStack from "./MainStack";
import FieldsDisplay from "../screens/Fields/FieldsDisplay";
import FavoritesDisplay from "../screens/Fields/FavoritesDisplay";
import FieldCard from "../screens/Fields/FieldCard";
import BookingSummary from "../screens/Bookings/BookingSummary"; // Add this import
import Profile from "../screens/Profiles/Profile"; // Add this import
import { View, Text } from "react-native";
import { createStackNavigator } from '@react-navigation/stack';
import BookingTime from "../screens/Bookings/BookingTime"; // Add this import
import PaymentSuccess from "../screens/Bookings/payementsuccess";
import PaymentOptions from "../screens/Bookings/payementOptions";
import ticket from "../screens/Bookings/ticket";
import TeamsDisplay from "../screens/Teams/TeamsDisplay";
import TeamRegistration from "../screens/Teams/TeamRegistration";
import TeamDetails from "../screens/Teams/TeamDetails";
import CaptainTeamsDisplay from "../screens/Teams/CaptainTeamsDisplay"; 
import ModifyTeamScreen from './../screens/Teams/TeamModification';
import App from "../screens/Bookings/myBookings"; // Add this import
import CreateMatch from "../screens/Matches/CreateMatch"; 
import MatchesDisplay from "../screens/Matches/MatchesDisplay";
import HomeScreen from "../screens/HomeScreen"; // Add this import
const Tab = createBottomTabNavigator();
const StadiumStack = createStackNavigator();
const FavoritesStack = createStackNavigator();
const TeamsStack = createStackNavigator();
const HomeStack = createStackNavigator();
// Placeholder components for unimplemented screens
const BookingScreen = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <Text>Booking Screen Coming Soon</Text>
  </View>
);

// Create a separate stack for Stadium screens
const StadiumStackScreen = () => (
  <StadiumStack.Navigator 
    screenOptions={{ headerShown: false }}
    screenListeners={{
      state: (e) => {
        // Handle navigation state changes here if needed
      },
    }}
  >
    <StadiumStack.Screen name="StadiumList" component={FieldsDisplay} />
    <StadiumStack.Screen name="FieldCard" component={FieldCard} />
    <StadiumStack.Screen name="BookingTime" component={BookingTime} />
    <StadiumStack.Screen name="BookingSummary" component={BookingSummary} />
    <StadiumStack.Screen name="PaymentOptions" component={PaymentOptions} />
  <StadiumStack.Screen name="PaymentSuccess" component={PaymentSuccess} />
    
    <StadiumStack.Screen name="Ticket" component={ticket} />

  </StadiumStack.Navigator>
);

// Create stack screen for Favorites
const FavoritesStackScreen = () => (
  <FavoritesStack.Navigator screenOptions={{ headerShown: false }}>
    <FavoritesStack.Screen name="FavoritesList" component={FavoritesDisplay} />
    <FavoritesStack.Screen name="FieldCard" component={FieldCard} />
    <FavoritesStack.Screen name="BookingTime" component={BookingTime} />
    <FavoritesStack.Screen name="BookingSummary" component={BookingSummary} /> 
    <FavoritesStack.Screen name="PaymentOptions" component={PaymentOptions} /> 
    <FavoritesStack.Screen name="PaymentSuccess" component={PaymentSuccess} />
    <FavoritesStack.Screen name="Ticket" component={ticket} />
  </FavoritesStack.Navigator>);

// Create stack screen for Teams
const TeamsStackScreen = () => (
  <TeamsStack.Navigator screenOptions={{ headerShown: false }}>
    <TeamsStack.Screen name="TeamsList" component={TeamsDisplay} />
    <TeamsStack.Screen name="TeamRegistration" component={TeamRegistration} />
    <TeamsStack.Screen name="TeamDetails" component={TeamDetails} />
    <TeamsStack.Screen name="TeamModification" component={ModifyTeamScreen} />
    <TeamsStack.Screen name="CaptainTeamsDisplay" component={CaptainTeamsDisplay} /> 
    <TeamsStack.Screen name="CreateMatch" component={CreateMatch} />
   
  

  </TeamsStack.Navigator>
);
const BookingStack = createStackNavigator();

const BookingStackScreen = () => (
  <BookingStack.Navigator screenOptions={{ headerShown: false }}>
    <BookingStack.Screen name="MyBookings" component={App} />
    <BookingStack.Screen name="BookingTime" component={BookingTime} />
    <BookingStack.Screen name="BookingSummary" component={BookingSummary} />
    <BookingStack.Screen name="PaymentOptions" component={PaymentOptions} />
   <BookingStack.Screen name="PaymentSuccess" component={PaymentSuccess} />
    <BookingStack.Screen name="Ticket" component={ticket} />
  </BookingStack.Navigator>
);
const TabNavigator = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarIcon: ({ color, size }) => {
        let iconName;
        switch (route.name) {
          case "MainApp":
            iconName = "home-outline";
            break;
          case "Stadium":
            iconName = "football-outline";
            break;
          case "Booking":
            iconName = "calendar-outline";
            break;
          case "Favorites":
            iconName = "heart-outline";
            break;
          case "Profile":
            iconName = "person-outline";
            break;
          case "Teams":
            iconName = "people-outline";
            break;
          default:
            iconName = "help-circle-outline";
        }
        return <Ionicons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: "#00BE76",
      tabBarInactiveTintColor: "gray",
      tabBarStyle: { height: 60, paddingBottom: 5 }
    })}
  >
    <Tab.Screen 
      name="MainApp" 
      component={MainStack}
      options={{ title: "Home" }} 
    />
    
    <Tab.Screen 
      name="Stadium" 
      component={StadiumStackScreen} 
      options={{ title: "Stadiums" }} 
    />
<Tab.Screen 
  name="Booking" 
  component={BookingStackScreen} 
  options={{ title: "My Bookings" }} 
/>
    <Tab.Screen 
      name="Favorites" 
      component={FavoritesStackScreen} 
      options={{ title: "Favorites" }} 
    />
    <Tab.Screen 
      name="Teams" 
      component={TeamsStackScreen}
      options={{ title: "Teams" }} 
    />
    <Tab.Screen 
      name="Profile" 
      component={Profile}
      options={{ 
        title: "Profile",
        tabBarLabel: "Profile"
      }} 
    />
  
  </Tab.Navigator>
);

export default TabNavigator;