import React, { useState } from "react";
import { View, Text, StyleSheet, Image, Pressable, Switch } from "react-native";
import { createDrawerNavigator, DrawerContentScrollView, DrawerItemList } from "@react-navigation/drawer";
import Ionicons from "react-native-vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";
import TabNavigation from "./TabNavigation";


const Drawer = createDrawerNavigator();

// Local images for light and dark modes
const lightImage = require("../assets/dark-background.jpg");
const darkImage = require("../assets/love.jpg");

function CustomDrawerContent({ email, setAvatar, avatar, theme, setTheme, ...props }) {
    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });
        if (!result.canceled) {
            setAvatar(result.assets[0].uri);
        }
    };

    return (
        <DrawerContentScrollView {...props} contentContainerStyle={[styles.drawerContent, { backgroundColor: theme ? "#121212" : "#FFF" }]}>
            <Pressable onPress={pickImage} style={styles.avatarContainer}>
                <Image
                    source={theme ? darkImage : lightImage}
                    style={styles.avatar}
                />
            </Pressable>

            {/* Dark Mode Switch */}
            <View style={styles.switchContainer}>
                <Text style={[styles.switchLabel, { color: theme ? "#FFF" : "#000" }]}>Dark Mode</Text>
                <Switch
                    value={theme}
                    onValueChange={() => setTheme(!theme)}
                    thumbColor={theme ? "#FF007F" : "#FFF"}
                    trackColor={{ false: "#D3D3D3", true: "#FF007F" }}
                    style={styles.switch}
                />
            </View>

            <DrawerItemList {...props} />
            
            <Pressable style={[styles.button, styles.buttonClose, { backgroundColor: theme ? "#FF007F" : "#FF007F" }]} onPress={() => props.navigation.navigate("SignIn")}>
                <Text style={styles.textStyle}>Log out</Text>
            </Pressable>
        </DrawerContentScrollView>
    );
}

export default function DrawNavigation() {
    const [avatar, setAvatar] = useState(null);
    const [theme, setTheme] = useState(false);
    const email = "user@example.com";

    return (
        <View style={{ flex: 1, backgroundColor: theme ? "#121212" : "#FFFFFF" }}>
            <Drawer.Navigator
                drawerContent={(props) => <CustomDrawerContent email={email} setAvatar={setAvatar} avatar={avatar} theme={theme} setTheme={setTheme} {...props} />}
                screenOptions={({ route }) => ({
                    drawerIcon: ({ focused, color, size }) => {
                        let iconName;
                        if (route.name === "Home") iconName = focused ? "home" : "home-outline";
                        else if (route.name === "AboutUs") iconName = focused ? "information-circle" : "information-circle-outline";
                        else if (route.name === "HelpSupport") iconName = focused ? "help-circle" : "help-circle-outline";
                        else if (route.name === "Settings") iconName = focused ? "settings" : "settings-outline";
                        return <Ionicons name={iconName} size={size} color={color} />;
                    },
                    drawerActiveTintColor: "#FF007F",
                    drawerInactiveTintColor: theme ? "#888" : "#666",
                    drawerStyle: {
                        backgroundColor: theme ? "#1c1c1c" : "#F7F7F7",
                        paddingTop: 20,
                        width: 270,
                        borderTopRightRadius: 30,
                        borderBottomRightRadius: 30,
                    },
                    headerStyle: {
                        backgroundColor: theme ? "#121212" : "#FFF",
                        shadowColor: "transparent",
                        elevation: 0,
                    },
                    sceneContainerStyle: { backgroundColor: theme ? "#121212" : "#FFFFFF" },
                    headerTitle: () => (
                        <View style={styles.headerContainer}>
                            <Text style={styles.welcomeText}>Welcome Back</Text>
                        </View>
                    ),
                })}
            >
                <Drawer.Screen name="Home">
                    {(props) => <TabNavigation {...props} theme={theme} />}
                </Drawer.Screen>
                <Drawer.Screen name="AboutUs">
                    {(props) => <AboutUs {...props} theme={theme} />}
                </Drawer.Screen>
                <Drawer.Screen name="HelpSupport">
                    {(props) => <HelpSupport {...props} theme={theme} />}
                </Drawer.Screen>
                <Drawer.Screen name="Settings">
                    {(props) => <Settings {...props} theme={theme} />}
                </Drawer.Screen>
            </Drawer.Navigator>
        </View>
    );
}

const styles = StyleSheet.create({
    drawerContent: {
        flex: 1,
        paddingTop: 80,
    },
    avatarContainer: {
        alignItems: "center",
        marginBottom: 20,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 3,
        borderColor: "#FF007F",
    },
    switchContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginHorizontal: 20,
        marginVertical: 10,
    },
    switchLabel: {
        fontSize: 16,
        fontWeight: "bold",
    },
    switch: {
        transform: [{ scaleX: 1.2 }, { scaleY: 1.2 }],
        borderRadius: 25,
    },
    button: {
        margin: 20,
        padding: 15,
        borderRadius: 10,
        alignItems: "center",
    },
    buttonClose: {
        backgroundColor: "#FF007F",
        marginBottom: 30,
    },
    textStyle: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 16,
    },
    headerContainer: {
        flexDirection: "row",
        alignItems: "center",
    },
    welcomeText: {
        fontSize: 18,
        fontWeight: "bold",
    },
});
