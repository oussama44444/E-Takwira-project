import React, { useState } from "react";
import { SafeAreaView, View, ScrollView, Text, Image, TextInput, TouchableOpacity, Alert } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from "@react-navigation/native"; // For navigation
import { Ionicons } from '@expo/vector-icons';

export default (props) => {
	const navigation = useNavigation(); // Initialize navigation
	const [textInput1, onChangeTextInput1] = useState('');
	const [problemText, onChangeProblemText] = useState(''); // State for problem input

	const handleSubmit = () => {
		if (problemText.trim() === "") {
			Alert.alert("Error", "Please describe your problem before submitting.");
			return;
		}
		// Simulate submission (you can replace this with an API call)
		Alert.alert("Success", "Your complaint has been submitted successfully!");
		onChangeProblemText(""); // Clear the input after submission
	};

	return (
		<SafeAreaView 
			style={{
				flex: 1,
				backgroundColor: "#FFFFFF",
			}}>
			<ScrollView  
				style={{
					flex: 1,
					backgroundColor: "#FFFFFF",
			}}>
				{/* Header Section */}
				<View 
					style={{
						marginBottom: 24,
					}}>
					<LinearGradient 
						start={{x:0, y:0}}
						end={{x:0, y:1}}
						colors={["#BCFFE5", "#FFFFFF"]}
						style={{
							flexDirection: "row",
							alignItems: "center",
							paddingTop: 7,
							paddingBottom: 94,
							paddingHorizontal: 17,
						}}>
					</LinearGradient>
					<Image
						source={{uri: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/cd586c74-18a1-453e-9251-82055f00f204"}} 
						resizeMode={"stretch"}
						style={{
							height: 226,
						}}
					/>
				</View>

				{/* Title Section */}
				<Text 
					style={{
						color: "#000000",
						fontSize: 24,
						fontWeight: "bold",
						textAlign: "center",
						marginBottom: 26,
						marginHorizontal: 49,
					}}>
					{"Contact Us / Submit a Complaint"}
				</Text>

				{/* Problem Input Section */}
				<View 
					style={{
						backgroundColor: "#DDDDDD",
						borderRadius: 17,
						paddingTop: 27,
						paddingBottom: 27,
						marginBottom: 44,
						marginHorizontal: 26,
					}}>
					<TextInput
						placeholder="Describe your problem..."
						value={problemText}
						onChangeText={onChangeProblemText}
						multiline={true}
						style={{
							color: "#000000",
							fontSize: 20,
							fontWeight: "bold",
							marginLeft: 20,
							marginRight: 20,
							backgroundColor: "#FFFFFF",
							borderRadius: 10,
							padding: 15,
							textAlignVertical: "top",
							minHeight: 150,
						}}
					/>
				</View>

				{/* Submit Button */}
				<TouchableOpacity
					onPress={handleSubmit}
					activeOpacity={0.7} // Adds opacity effect on press
					style={{
						flexDirection: "row",
						alignItems: "center",
						justifyContent: "center",
						backgroundColor: "#00BE76",
						borderRadius: 10,
						paddingVertical: 15,
						marginHorizontal: 66,
						marginBottom: 20,
						elevation: 5,
						shadowColor: "#000",
						shadowOffset: { width: 2, height: 3 },
						shadowOpacity: 0.3,
						shadowRadius: 4,
					}}>
					<Ionicons name="send" size={20} color="white" style={{ marginRight: 10 }} />
					<Text
						style={{
							color: "#FFFFFF",
							fontSize: 18,
							fontWeight: "bold",
							textTransform: "uppercase",
							letterSpacing: 1,
						}}>
						{"Submit Complaint"}
					</Text>
				</TouchableOpacity>

				{/* Home Button Section */}
				<View style={{ flexDirection: "row", justifyContent: "center", marginBottom: 76 }}>
					<TouchableOpacity
						onPress={() => navigation.goBack()} // Change from navigate("Home") to goBack()
						activeOpacity={0.7} // Adds opacity effect on press
						style={{
							flexDirection: "row",
							alignItems: "center",
							backgroundColor: "#00BE76",
							borderRadius: 10,
							paddingVertical: 10,
							paddingHorizontal: 50,
							elevation: 5,
							shadowColor: "#000",
							shadowOffset: { width: 2, height: 3 },
							shadowOpacity: 0.3,
							shadowRadius: 4,
						}}>
						<Ionicons name="home" size={30} color="white" style={{ marginRight: 10 }} />
						<Text style={{ color: "#FFFFFF", fontSize: 20, fontWeight: "bold" }}>Home</Text>
					</TouchableOpacity>
				</View>
			</ScrollView>
		</SafeAreaView>
	);
};