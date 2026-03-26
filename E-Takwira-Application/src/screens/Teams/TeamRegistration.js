import React, { useState, useRef, useEffect } from "react";
import {
  SafeAreaView,
  View,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  StatusBar,
  Animated,
  Image,
  Alert,
  Vibration
} from "react-native";
import { Formik } from "formik";
import * as Yup from "yup";
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import teamService from '../../api/teamService';
import { useNavigation } from "@react-navigation/native";

const { width, height } = Dimensions.get('window');

// Color Palette
const colors = {
  primary: '#00BE76',
  primaryLight: '#BCFFE5',
  primaryDark: '#2E7D32',
  accent: '#FF6B6B',
  white: '#FFFFFF',
  black: '#1E1E1E',
  gray: '#525252',
  lightGray: '#E0E0E0'
};

// Validation Schema
const TeamRegistrationSchema = Yup.object().shape({
  teamName: Yup.string().required("Team name is required").min(3, "Too short!"),
  captainName: Yup.string().required("Captain name is required").min(2, "Too short!"),
  captainEmail: Yup.string().email("Invalid email").required("Email is required"),
  description: Yup.string().max(300, "Description too long!"),
  logo: Yup.mixed().required("Team logo is required"),
  maxPlayers: Yup.number().required("Max players is required").min(5).max(25), // Add this
  isPublic: Yup.boolean().required("Visibility is required"), // Add this
});

export default function TeamRegistrationScreen(props) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideUpAnim = useRef(new Animated.Value(30)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const checkmarkScale = useRef(new Animated.Value(0)).current;
  const successScale = useRef(new Animated.Value(0)).current;
  const inputFocusAnim = useRef(new Animated.Value(0)).current;
  const navigation = useNavigation();

  // Form entry animation
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(slideUpAnim, {
        toValue: 0,
        speed: 12,
        bounciness: 8,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  const animateButtonPress = () => {
    Animated.sequence([
      Animated.timing(buttonScale, {
        toValue: 0.95,
        duration: 80,
        useNativeDriver: true
      }),
      Animated.spring(buttonScale, {
        toValue: 1.1,
        friction: 3,
        useNativeDriver: true
      }),
      Animated.spring(buttonScale, {
        toValue: 1,
        friction: 5,
        tension: 50,
        useNativeDriver: true
      })
    ]).start();
  };

  const animateInputFocus = () => {
    Animated.spring(inputFocusAnim, {
      toValue: 1,
      friction: 5,
      useNativeDriver: true
    }).start();
  };

  const animateInputBlur = () => {
    Animated.spring(inputFocusAnim, {
      toValue: 0,
      friction: 5,
      useNativeDriver: true
    }).start();
  };

  const animateCheckmark = () => {
    Animated.sequence([
      Animated.spring(checkmarkScale, {
        toValue: 1.3,
        friction: 3,
        useNativeDriver: true
      }),
      Animated.spring(checkmarkScale, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true
      })
    ]).start();
  };

  const animateSuccess = () => {
    Animated.sequence([
      Animated.spring(successScale, {
        toValue: 1.1,
        friction: 3,
        useNativeDriver: true
      }),
      Animated.spring(successScale, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true
      })
    ]).start();
  };
  const handleSubmit = async (values, { resetForm }) => {
    setIsSubmitting(true);
    animateButtonPress();
    try {
      // Ensure maxPlayers is a valid number and >= 5
      let maxPlayers = Number(values.maxPlayers);
      if (!maxPlayers || isNaN(maxPlayers) || maxPlayers < 5) {
        setIsSubmitting(false);
        Alert.alert("Error", "Please enter a valid number of players (minimum 5).");
        return;
      }
  
      const teamData = {
        name: values.teamName,
        description: values.description,
        logo: values.logo,
        maxPlayers,
        isPublic: values.isPublic,
        captainEmail: values.captainEmail, // Include captainEmail
      };
  
      // Create the team and get the response
      const createdTeam = await teamService.createTeam(teamData);
  
      // Add the captain to the members list
      if (createdTeam.captain && createdTeam.members) {
        const isCaptainInMembers = createdTeam.members.some(
          (member) => member.user._id === createdTeam.captain._id
        );
        if (!isCaptainInMembers) {
          createdTeam.members.push({ user: createdTeam.captain, position: "CAPTAIN" });
        }
      }
  
      setShowSuccess(true);
      animateSuccess();
  
      setTimeout(() => {
        resetForm();
        setIsSubmitting(false);
        setShowSuccess(false);
        successScale.setValue(0);
  
        // Navigate to the Teams Display screen
        navigation.navigate("TeamsList");
      }, 2500);
    } catch (error) {
      setIsSubmitting(false);
      let msg = "Failed to create team.";
      if (error.response?.data?.msg) msg = error.response.data.msg;
      else if (error.response?.data?.message) msg = error.response.data.message;
      else if (error.message) msg = error.message;
      Alert.alert("Error", msg);
    }
  };
  const pickImage = async (setFieldValue) => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setFieldValue('logo', result.assets[0].uri);
    }
  };

  const renderInputIcon = (hasValue, hasError, isTouched) => {
    if (!hasValue) return null;

    if (hasError && isTouched) {
      return (
        <Animated.View style={{
          transform: [{ scale: checkmarkScale }],
          position: 'absolute',
          right: 12,
          top: 12
        }}>
          <Ionicons name="close-circle" size={24} color={colors.accent} />
        </Animated.View>
      );
    } else if (!hasError && isTouched) {
      // Animate checkmark directly here (safe, not a hook)
      animateCheckmark();
      return (
        <Animated.View style={{
          transform: [{ scale: checkmarkScale }],
          position: 'absolute',
          right: 12,
          top: 12
        }}>
          <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
        </Animated.View>
      );
    }
    return null;
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.primaryLight, colors.white]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <StatusBar barStyle="dark-content" backgroundColor={colors.primaryLight} />

      {/* Back Button */}
      <Animated.View style={[styles.backButtonWrapper, { opacity: fadeAnim, transform: [{ translateY: slideUpAnim }] }]}>
        <TouchableOpacity
          style={styles.backButton}
          activeOpacity={0.7}
          onPress={() => {
            Animated.timing(fadeAnim, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }).start(() => navigation.goBack());
          }}
        >
          <Ionicons name="arrow-back" size={22} color={colors.primaryDark} />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Success Overlay */}
      {showSuccess && (
        <Animated.View style={[styles.successOverlay, {
          transform: [
            { scale: successScale },
            { translateY: successScale.interpolate({
              inputRange: [0, 1],
              outputRange: [20, 0]
            })}
          ],
          opacity: successScale
        }]}>
          <Animated.View style={[styles.successCircle, {
            transform: [{
              rotate: successScale.interpolate({
                inputRange: [0, 1],
                outputRange: ['-45deg', '0deg']
              })
            }]
          }]}>
            <Ionicons name="checkmark" size={60} color={colors.white} />
          </Animated.View>
          <Text style={styles.successText}>Team Registered Successfully!</Text>
          <Text style={styles.successSubText}>Welcome to the league!</Text>
         
          <Animated.View style={[styles.confetti, {
            opacity: successScale
          }]}>
            {[...Array(20)].map((_, i) => (
              <Ionicons
                key={i}
                name="star"
                size={16}
                color={colors.accent}
                style={[
                  styles.confettiItem,
                  {
                    left: Math.random() * width,
                    top: Math.random() * 100,
                    transform: [{
                      rotate: `${Math.random() * 360}deg`
                    }]
                  }
                ]}
              />
            ))}
          </Animated.View>
        </Animated.View>
      )}

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollView}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Animated.View style={[styles.headerContainer, {
              opacity: fadeAnim,
              transform: [
                { translateY: slideUpAnim },
                { scaleX: fadeAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.5, 1]
                }) }
              ]
            }]}>
              <Text style={styles.header}>Team Registration</Text>
              <Text style={styles.subHeader}>Join our competitive league</Text>
             
              <Animated.View style={[styles.headerDecoration, {
                transform: [{
                  scaleX: fadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.5, 1]
                  })
                }]
              }]} />
            </Animated.View>

            <Animated.View style={[styles.formCard, {
              opacity: fadeAnim,
              transform: [
                { translateY: slideUpAnim },
                { perspective: 1000 }
              ]
            }]}>
              <View style={styles.formHeader}>
                <Text style={styles.formHeaderText}>Team Details</Text>
                <View style={styles.formHeaderLine} />
              </View>
             
              <Formik
                initialValues={{
                  teamName: "",
                  captainName: "",
                  captainEmail: "",
                  description: "",
                  logo: null,
                  maxPlayers: 11, // Default value
                  isPublic: true, // Default value
                }}
                validationSchema={TeamRegistrationSchema}
                onSubmit={handleSubmit}
              >
                {({
                  handleChange,
                  handleBlur,
                  handleSubmit: formikSubmit,
                  setFieldValue,
                  values,
                  errors,
                  touched,
                  isValid,
                  dirty
                }) => (
                  <View style={styles.formContainer}>
                    {/* Team Name Input */}
                    <Animated.View style={[styles.inputContainer, {
                      transform: [{
                        translateX: fadeAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-30, 0]
                        })
                      }]
                    }]}>
                      <Text style={styles.label}>Team Name</Text>
                      <Animated.View style={[styles.inputWrapper, {
                        borderWidth: 1,
                        borderColor: inputFocusAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [colors.lightGray, colors.primary]
                        }),
                        shadowOpacity: inputFocusAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.05, 0.2]
                        }),
                        shadowRadius: inputFocusAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [5, 10]
                        }),
                        shadowColor: colors.primary
                      }]}>
                        <TextInput
                          placeholder="Enter your team name"
                          placeholderTextColor="#aaa"
                          value={values.teamName}
                          onChangeText={(text) => {
                            handleChange("teamName")(text);
                            if (text.length > 0) Vibration.vibrate(5);
                          }}
                          onFocus={animateInputFocus}
                          onBlur={() => {
                            handleBlur("teamName");
                            animateInputBlur();
                          }}
                          style={styles.input}
                        />
                        {renderInputIcon(values.teamName, errors.teamName, touched.teamName)}
                      </Animated.View>
                      {touched.teamName && errors.teamName && (
                        <Animated.Text style={[styles.errorText, {
                          opacity: fadeAnim
                        }]}>
                          <Ionicons name="close-circle" size={14} color={colors.accent} style={{ marginRight: 4 }} />
                          {errors.teamName}
                        </Animated.Text>
                      )}
                    </Animated.View>

                    {/* Logo Upload */}
                    <Animated.View style={[styles.inputContainer, {
                      transform: [{
                        translateX: fadeAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-30, 0]
                        })
                      }]
                    }]}>
                      <Text style={styles.label}>Team Logo</Text>
                      <TouchableOpacity
                        onPress={() => pickImage(setFieldValue)}
                        style={styles.logoUploadContainer}
                      >
                        {values.logo ? (
                          <Image
                            source={{ uri: values.logo }}
                            style={styles.logoImage}
                          />
                        ) : (
                          <View style={styles.logoPlaceholder}>
                            <Ionicons name="image-outline" size={40} color={colors.gray} />
                            <Text style={styles.logoPlaceholderText}>Tap to upload logo</Text>
                          </View>
                        )}
                      </TouchableOpacity>
                      {touched.logo && errors.logo && (
                        <Animated.Text style={[styles.errorText, {
                          opacity: fadeAnim
                        }]}>
                          <Ionicons name="close-circle" size={14} color={colors.accent} style={{ marginRight: 4 }} />
                          {errors.logo}
                        </Animated.Text>
                      )}
                    </Animated.View>

                    {/* Captain Name Input */}
                    <Animated.View style={[styles.inputContainer, {
                      transform: [{
                        translateX: fadeAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-30, 0]
                        })
                      }]
                    }]}>
                      <Text style={styles.label}>Captain's Name</Text>
                      <Animated.View style={[styles.inputWrapper, {
                        borderWidth: 1,
                        borderColor: inputFocusAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [colors.lightGray, colors.primary]
                        }),
                        shadowOpacity: inputFocusAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.05, 0.2]
                        }),
                        shadowRadius: inputFocusAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [5, 10]
                        }),
                        shadowColor: colors.primary
                      }]}>
                        <TextInput
                          placeholder="Enter captain's name"
                          placeholderTextColor="#aaa"
                          value={values.captainName}
                          onChangeText={(text) => {
                            handleChange("captainName")(text);
                            if (text.length > 0) Vibration.vibrate(5);
                          }}
                          onFocus={animateInputFocus}
                          onBlur={() => {
                            handleBlur("capitainname");
                            animateInputBlur();
                          }}
                         
                          style={styles.input}
                        />
                        {renderInputIcon(values.captainName, errors.captainName, touched.captainName)}
                      </Animated.View>
                      {touched.captainName && errors.captainName && (
                        <Animated.Text style={[styles.errorText, {
                          opacity: fadeAnim
                        }]}>
                          <Ionicons name="close-circle" size={14} color={colors.accent} style={{ marginRight: 4 }} />
                          {errors.captainName}
                        </Animated.Text>
                      )}
                    </Animated.View>

                    {/* Captain Email Input */}
                    <Animated.View style={[styles.inputContainer, {
                      transform: [{
                        translateX: fadeAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-30, 0]
                        })
                      }]
                    }]}>
                      <Text style={styles.label}>Captain's Email</Text>
                      <Animated.View style={[styles.inputWrapper, {
                        borderWidth: 1,
                        borderColor: inputFocusAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [colors.lightGray, colors.primary]
                        }),
                        shadowOpacity: inputFocusAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.05, 0.2]
                        }),
                        shadowRadius: inputFocusAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [5, 10]
                        }),
                        shadowColor: colors.primary
                      }]}>
                        <TextInput
                          placeholder="Enter captain's email"
                          placeholderTextColor="#aaa"
                          value={values.captainEmail}
                          onChangeText={(text) => {
                            handleChange("captainEmail")(text);
                            if (text.length > 0) Vibration.vibrate(5);
                          }}
                          onFocus={animateInputFocus}
                          onBlur={() => {
                            handleBlur("captainemail");
                            animateInputBlur();
                          }}
                          style={styles.input}
                          keyboardType="email-address"
                          autoCapitalize="none"
                        />
                        {renderInputIcon(values.captainEmail, errors.captainEmail, touched.captainEmail)}
                      </Animated.View>
                      {touched.captainEmail && errors.captainEmail && (
                        <Animated.Text style={[styles.errorText, {
                          opacity: fadeAnim
                        }]}>
                          <Ionicons name="close-circle" size={14} color={colors.accent} style={{ marginRight: 4 }} />
                          {errors.captainEmail}
                        </Animated.Text>
                      )}
                    </Animated.View>

                    {/* Team Description Input */}
                    <Animated.View style={[styles.inputContainer, {
                      transform: [{
                        translateX: fadeAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-30, 0]
                        })
                      }]
                    }]}>
                      <View style={styles.labelRow}>
                        <Text style={styles.label}>Team Description</Text>
                        <Animated.Text style={[styles.charCount, {
                          opacity: fadeAnim
                        }]}>
                          {300 - (values.description?.length || 0)} characters left
                        </Animated.Text>
                      </View>
                      <Animated.View style={[styles.inputWrapper, styles.messageWrapper, {
                        borderWidth: 1,
                        borderColor: inputFocusAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [colors.lightGray, colors.primary]
                        }),
                        shadowOpacity: inputFocusAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.05, 0.2]
                        }),
                        shadowRadius: inputFocusAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [5, 10]
                        }),
                        shadowColor: colors.primary
                      }]}>
                        <TextInput
                          placeholder="Tell us about your team (optional)"
                          placeholderTextColor="#aaa"
                          value={values.description}
                          onChangeText={handleChange("description")}
                          onFocus={animateInputFocus}
                          onBlur={() => {
                            handleBlur("description");
                            animateInputBlur();
                          }}

                          style={[styles.input, styles.messageInput]}
                          multiline
                          maxLength={300}
                        />
                      </Animated.View>
                    </Animated.View>

                    {/* Max Players Input */}
                    <Animated.View style={[styles.inputContainer, {
                      transform: [{
                        translateX: fadeAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-30, 0]
                        })
                      }]
                    }]}>
                      <Text style={styles.label}>Max Players</Text>
                      <TextInput
                        placeholder="e.g. 11"
                        keyboardType="numeric"
                        value={String(values.maxPlayers)}
                        onChangeText={text => setFieldValue('maxPlayers', text.replace(/[^0-9]/g, ""))} // Only allow digits
                        style={styles.input}
                      />
                      {touched.maxPlayers && errors.maxPlayers && (
                        <Animated.Text style={[styles.errorText, { opacity: fadeAnim }]}>
                          <Ionicons name="close-circle" size={14} color={colors.accent} style={{ marginRight: 4 }} />
                          {errors.maxPlayers}
                        </Animated.Text>
                      )}
                    </Animated.View>

                    {/* Public/Private Switch */}
                    <Animated.View style={[styles.inputContainer, {
                      transform: [{
                        translateX: fadeAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-30, 0]
                        })
                      }]
                    }]}>
                      <Text style={styles.label}>Team Visibility</Text>
                      <TouchableOpacity
                        onPress={() => setFieldValue('isPublic', !values.isPublic)}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          marginTop: 8,
                        }}
                      >
                        <Ionicons
                          name={values.isPublic ? "eye" : "eye-off"}
                          size={22}
                          color={values.isPublic ? colors.primary : colors.gray}
                          style={{ marginRight: 8 }}
                        />
                        <Text>{values.isPublic ? "Public (Anyone can join)" : "Private (Invite only)"}</Text>
                      </TouchableOpacity>
                      {touched.isPublic && errors.isPublic && (
                        <Animated.Text style={[styles.errorText, { opacity: fadeAnim }]}>
                          <Ionicons name="close-circle" size={14} color={colors.accent} style={{ marginRight: 4 }} />
                          {errors.isPublic}
                        </Animated.Text>
                      )}
                    </Animated.View>

                    {/* Submit Button */}
                    <Animated.View style={{
                      transform: [{ scale: buttonScale }],
                      opacity: fadeAnim
                    }}>
                      <TouchableOpacity
                        onPress={() => {
                          formikSubmit();
                          Vibration.vibrate(10);
                        }}
                        style={[
                          styles.button,
                          (!isValid || !dirty || isSubmitting) && styles.buttonDisabled
                        ]}
                        disabled={!isValid || !dirty || isSubmitting}
                        activeOpacity={0.7}
                      >
                        <LinearGradient
                          colors={
                            isSubmitting
                              ? [colors.primaryLight, colors.primary]
                              : [colors.primary, colors.primaryDark]
                          }
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={styles.buttonGradient}
                        >
                          {isSubmitting ? (
                            <View style={styles.loadingContainer}>
                              <Animated.View
                                style={[styles.loadingSpinner, {
                                  transform: [{
                                    rotate: fadeAnim.interpolate({
                                      inputRange: [0, 1],
                                      outputRange: ['0deg', '360deg']
                                    })
                                  }]
                                }]}
                              >
                                <Ionicons name="refresh" size={20} color={colors.white} />
                              </Animated.View>
                              <Text style={styles.buttonText}>Processing...</Text>
                            </View>
                          ) : (
                            <>
                              <Text style={styles.buttonText}>Register Team</Text>
                              <Ionicons
                                name="arrow-forward"
                                size={20}
                                color={colors.white}
                                style={styles.buttonIcon}
                              />
                            </>
                          )}
                        </LinearGradient>
                      </TouchableOpacity>
                    </Animated.View>
                  </View>
                )}
              </Formik>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    paddingBottom: 40,
  },
  headerContainer: {
    padding: 30,
    paddingBottom: 20,
    alignItems: 'center',
  },
  header: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.1)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  subHeader: {
    fontSize: 18,
    color: '#525252',
    letterSpacing: 0.8,
    marginBottom: 15,
  },
  headerDecoration: {
    height: 4,
    width: '40%',
    backgroundColor: '#00BE76',
    borderRadius: 2,
    marginTop: 10,
  },
  formCard: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 30,
    marginHorizontal: 20,
    padding: 30,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 15,
    },
    shadowOpacity: 0.15,
    shadowRadius: 25,
    elevation: 15,
    borderWidth: 1,
    borderColor: 'rgba(0,190,118,0.15)',
  },
  formHeader: {
    marginBottom: 25,
    alignItems: 'center',
  },
  formHeaderText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2E7D32',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  formHeaderLine: {
    height: 3,
    width: '30%',
    backgroundColor: '#00BE76',
    borderRadius: 3,
  },
  formContainer: {
    marginBottom: 10,
  },
  inputContainer: {
    marginBottom: 25,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  label: {
    fontSize: 16,
    color: '#1E1E1E',
    fontWeight: "600",
    letterSpacing: 0.4,
  },
  charCount: {
    fontSize: 12,
    color: '#525252',
    fontWeight: '500',
  },
  inputWrapper: {
    position: 'relative',
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    shadowColor: '#00BE76',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    elevation: 5,
  },
  messageWrapper: {
    height: 130,
  },
  input: {
    padding: 20,
    fontSize: 16,
    color: '#1E1E1E',
    paddingRight: 50,
  },
  messageInput: {
    textAlignVertical: 'top',
    height: '100%',
  },
  button: {
    borderRadius: 20,
    overflow: "hidden",
    marginTop: 30,
    shadowColor: '#2E7D32',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  buttonDisabled: {
    opacity: 0.8,
  },
  buttonGradient: {
    paddingVertical: 22,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: 'row',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 1,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  buttonIcon: {
    marginLeft: 10,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 14,
    marginTop: 10,
    marginLeft: 10,
    flexDirection: 'row',
    alignItems: 'center',
    fontWeight: '500',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingSpinner: {
    marginRight: 15,
  },
  successOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.97)',
    zIndex: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#00BE76',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 15,
  },
  successText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginTop: 10,
    textShadowColor: 'rgba(0,0,0,0.1)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  successSubText: {
    fontSize: 18,
    color: '#525252',
    marginTop: 8,
  },
  confetti: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 150,
  },
  confettiItem: {
    position: 'absolute',
  },
  logoUploadContainer: {
    height: 120,
    borderRadius: 15,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    overflow: 'hidden',
  },
  logoPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoPlaceholderText: {
    marginTop: 8,
    color: '#525252',
    fontSize: 14,
  },
  logoImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  backButtonWrapper: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 30,
    left: 10,
    zIndex: 20,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 10,
    shadowColor: 'transparent',
    elevation: 0,
  },
  backButtonText: {
    color: colors.primaryDark,
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 4,
    letterSpacing: 0.2,
  },
});