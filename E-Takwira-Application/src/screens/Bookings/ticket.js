import React, { useState } from "react";
import { SafeAreaView, View, ScrollView, Text, Image, ImageBackground, StyleSheet, TextInput ,TouchableOpacity } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';

export default ({ route,navigation }) => {
  const { userProfile, field, total, selectedTime, selectedDay, selectedPlayers ,slot} = route.params;

  const [textInput1, onChangeTextInput1] = useState('');

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.container}>
          <LinearGradient
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            colors={["#BCFFE5", "#FFFFFF"]}
            style={styles.gradient}
          >
            <View style={styles.timeContainer}>
           
              <Image
                source={{ uri: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/RFyJQ7fZWw/e0s98x2t.png" }}
                resizeMode="stretch"
                style={styles.smallIcon}
              />
              <Image
                source={{ uri: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/RFyJQ7fZWw/vvmp970y.png" }}
                resizeMode="stretch"
                style={styles.mediumIcon}
              />
            </View>
            <Image
              source={{ uri: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/RFyJQ7fZWw/5uwbfvwl.png" }}
              resizeMode="stretch"
              style={styles.largeIcon}
            />
            <Text style={styles.congratsText}>{"Congratulations! "}</Text>
          </LinearGradient>
          <Text style={styles.slotText}>{"Your Slot has been booked!"}</Text>
        </View>
        <Text style={styles.ticketText}>{"TICKET"}</Text>
        <ImageBackground
          source={{ uri: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/RFyJQ7fZWw/njter2ks.png" }}
          resizeMode={"stretch"}
          style={styles.ticketContainer}
        >
          
        
          <View style={styles.divider}></View>
          <View style={styles.infoRow}>
            <View style={styles.infoBlock}>
              <Text style={styles.label}>{"NAME"}</Text>
              <Text style={styles.value}>{userProfile.firstname}</Text>
            </View>
            <View style={styles.infoBlock}>
              <Text style={styles.label}>{"lastname"}</Text>
              <Text style={styles.value}>{userProfile.lastname}</Text>
            </View>
          </View>
          <View style={styles.divider}></View>
          <View style={styles.infoRow}>
            <View style={styles.infoBlock}>
              <Text style={styles.label}>{"Phone Number"}</Text>
              <Text style={styles.value}>{userProfile.phone}</Text>
            </View>
            <View style={styles.infoBlock}>
              <Text style={styles.label}>{"Sport Name"}</Text>
              <Text style={styles.value}>{"Soccer"}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoBlock}>
              <Text style={styles.label}>{"Stadium Name"}</Text>
              <Text style={styles.value}>{field.name}</Text>
            </View>
            <View style={styles.infoBlock}>
              <Text style={styles.label}>{"Address"}</Text>
              <Text style={styles.value}>{userProfile.city}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoBlock}>
              <Text style={styles.label}>{"Booking Time"}</Text>
              <Text style={styles.value}>{`${slot.start} - ${slot.end}`}</Text>
            </View>
            <View style={styles.infoBlock}>
              <Text style={styles.label}>{"Date"}</Text>
              <Text style={styles.value}>{selectedDay}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoBlock}>
              <Text style={styles.label}>{"Number of Players"}</Text>
              <Text style={styles.value}>{selectedPlayers}</Text>
            </View>
            <View style={styles.infoBlock}>
              <Text style={styles.label}>{"Total"}</Text>
              <Text style={styles.value}>{total}</Text>
            </View>
          </View>
        </ImageBackground>
		<View style={styles.buttonRow}>
  <TouchableOpacity style={styles.homeButton}  onPress={() => navigation.navigate("MainApp")} >
    <Text style={styles.homeText}>Home</Text>
  </TouchableOpacity>
  
  <TouchableOpacity style={styles.downloadButton}>
    <Text style={styles.downloadText}>Download</Text>
  </TouchableOpacity>
</View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollView: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    alignItems: "center",
    marginBottom: 17,
  },
  gradient: {
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    paddingVertical: 0,
  },
  timeText: {
    color: "#0D0C0C",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    flex: 1,
  },
  smallIcon: {
    width: 14,
    height: 14,
    marginRight: 8,
  },
  mediumIcon: {
    width: 23,
    height: 15,
  },
  largeIcon: {
    width: 59,
    height: 59,
    marginBottom: 10,
  },
  congratsText: {
    color: "#000000",
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 10,
  },
  slotText: {
    color: "#000000",
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 10,
  },
  ticketText: {
    color: "#00BE76",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 10,
  },
  ticketContainer: {
    alignItems: "center",
    paddingVertical: 20,
    marginBottom: 35,
    marginHorizontal: 16,
  },
  qrInstruction: {
    color: "#000000",
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
    marginHorizontal: 20,
    marginBottom: 10,
  },
  qrContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  qrBackground: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 10,
    borderRadius: 10,
  },
  qrPadding: {
    padding: 5,
  },
  qrImage: {
    width: 100,
    height: 100,
  },
  divider: {
    height: 1,
    backgroundColor: "#00BE76",
    width: "80%",
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "80%",
    marginBottom: 20,
  },
  infoBlock: {
    flex: 1,
  },
  label: {
    color: "#828282",
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
  },
  value: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
  inputRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 56,
  },
  textInput: {
    flex: 2,
    color: "#00BE76",
    fontSize: 14,
    fontWeight: "bold",
    backgroundColor: "#FFFFFF",
    borderColor: "#00BE76",
    borderRadius: 6,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 15,
    marginRight: 10,
  },
  downloadButton: {
    flex: 1,
    backgroundColor: "#00BE76",
    borderRadius: 6,
    paddingVertical: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  downloadText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
  },
  buttonRow: {
	flexDirection: "row",
	justifyContent: "space-between",
	alignItems: "center",
	marginHorizontal: 16,
	marginBottom: 56,
  },
  homeButton: {
	flex: 1,
	backgroundColor: "#FFFFFF",
	borderColor: "#00BE76",
	borderWidth: 1,
	borderRadius: 6,
	paddingVertical: 10,
	justifyContent: "center",
	alignItems: "center",
	marginRight: 10,
  },
  homeText: {
	color: "#00BE76",
	fontSize: 14,
	fontWeight: "bold",
	textAlign: "center",
  },
  downloadButton: {
	flex: 1,
	backgroundColor: "#00BE76",
	borderRadius: 6,
	paddingVertical: 10,
	justifyContent: "center",
	alignItems: "center",
  },
  downloadText: {
	color: "#FFFFFF",
	fontSize: 14,
	fontWeight: "bold",
	textAlign: "center",
  },
  
});