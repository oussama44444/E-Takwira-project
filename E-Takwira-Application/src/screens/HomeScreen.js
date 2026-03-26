import React from "react";
import { SafeAreaView, View, Text, Image, TouchableOpacity, StyleSheet, Animated, Easing, Dimensions, ScrollView } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome5, MaterialCommunityIcons, Feather } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

export default class WelcomeScreen extends React.Component {
  state = {
    fadeAnim: new Animated.Value(0),
    slideUp: new Animated.Value(30),
    ballSpin: new Animated.Value(0),
    pulseAnim: new Animated.Value(1),
    textGlow: new Animated.Value(0),
    featureSlide: new Animated.Value(20),
  };

  componentDidMount() {
    // Main animations
    Animated.parallel([
      Animated.timing(this.state.fadeAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
      Animated.timing(this.state.slideUp, {
        toValue: 0,
        duration: 1000,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.timing(this.state.ballSpin, {
          toValue: 1,
          duration: 3000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ),
      // Pulse animation for CTA
      Animated.loop(
        Animated.sequence([
          Animated.timing(this.state.pulseAnim, {
            toValue: 1.05,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(this.state.pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          })
        ])
      ),
      // Text glow animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(this.state.textGlow, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(this.state.textGlow, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          })
        ])
      ),
      // Feature cards slide in
      Animated.timing(this.state.featureSlide, {
        toValue: 0,
        duration: 800,
        delay: 500,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      })
    ]).start();
  }

  render() {
    const { fadeAnim, slideUp, ballSpin, pulseAnim, textGlow, featureSlide } = this.state;
   
    const rotateInterpolate = ballSpin.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg']
    });

    const pulseStyle = {
      transform: [{ scale: pulseAnim }]
    };

    const textGlowInterpolate = textGlow.interpolate({
      inputRange: [0, 1],
      outputRange: ['rgba(255,255,255,0.8)', 'rgba(255,255,255,1)']
    });

    return (
      <SafeAreaView style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={true}
        >
          <LinearGradient
            colors={["#006341", "#00a86b"]}
            style={styles.backgroundGradient}
            start={{x: 0.5, y: 0}}
            end={{x: 0.8, y: 0.8}}
          >
            {/* Animated particles in background */}
            <View style={styles.particlesContainer}>
              {[...Array(15)].map((_, i) => (
                <Animated.View
                  key={i}
                  style={[
                    styles.particle,
                    {
                      left: `${Math.random() * 100}%`,
                      top: `${Math.random() * 100}%`,
                      opacity: fadeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, Math.random() * 0.4 + 0.1]
                      }),
                      transform: [
                        {
                          scale: fadeAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.5, 1]
                          })
                        },
                        {
                          translateY: fadeAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [Math.random() * 100 - 50, 0]
                          })
                        }
                      ]
                    }
                  ]}
                />
              ))}
            </View>

            {/* Header with gradient */}
            <LinearGradient
              colors={['rgba(0,0,0,0.2)', 'transparent']}
              style={styles.headerGradient}
              start={{x: 0.5, y: 0}}
              end={{x: 0.5, y: 1}}
            >
            </LinearGradient>

            {/* Animated Football with gradient shadow */}
            <View style={styles.footballShadow}>
              <LinearGradient
                colors={['rgba(0,168,107,0.3)', 'transparent']}
                style={styles.footballShadowGradient}
                start={{x: 0.5, y: 0}}
                end={{x: 0.5, y: 1}}
              />
              <Animated.View style={[styles.footballContainer, {
                transform: [
                  { rotate: rotateInterpolate },
                  {
                    scale: fadeAnim.interpolate({
                      inputRange: [0, 0.5, 1],
                      outputRange: [0.5, 1.1, 1]
                    })
                  }
                ]
              }]}>
                <Image
                  source={{uri: "https://cdn-icons-png.flaticon.com/512/53/53283.png"}}
                  style={styles.footballIcon}
                />
              </Animated.View>
            </View>

            {/* Main Content */}
            <Animated.View style={[styles.content, {
              opacity: fadeAnim,
              transform: [{ translateY: slideUp }]
            }]}>
              <Text style={styles.appName}>E-TAKWIRA</Text>
              <Animated.Text style={[styles.tagline, { color: textGlowInterpolate }]}>
                Where Legends Play
              </Animated.Text>
             
              {/* Hero image with gradient overlay */}
              <View style={styles.heroContainer}>
                <Image
                  source={{uri: "https://cdni.iconscout.com/illustration/premium/thumb/football-team-3381888-2821970.png"}}
                  style={styles.heroImage}
                />
                <LinearGradient
                  colors={['transparent', 'rgba(0,104,74,0.1)']}
                  style={styles.heroGradient}
                  start={{x: 0.5, y: 0}}
                  end={{x: 0.5, y: 1}}
                />
              </View>

              {/* Features with gradient cards - Updated larger cards */}
              <View style={styles.featuresGrid}>
              <Animated.View style={[styles.featureCardWrapper, {
  transform: [{ translateY: featureSlide }],
  opacity: fadeAnim
}]}>
  <TouchableOpacity
    onPress={() => this.props.navigation.navigate('MatchesPage')} // Navigate to MatchesPage
    activeOpacity={0.8}
  >
    <LinearGradient
      colors={["rgba(255,255,255,0.95)", "rgba(255,255,255,0.9)"]} // Same gradient as "Find Players"
      style={styles.featureCard}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <FontAwesome5 name="futbol" size={38} color="#00d68f" /> {/* Icon for matches */}
      <Text style={styles.featureTitle}>View Matches</Text>
      <Text style={styles.featureDesc}>Explore upcoming matches and create your own</Text>
      <View style={styles.featureLine} />
    </LinearGradient>
  </TouchableOpacity>
</Animated.View>
               
                <Animated.View style={[styles.featureCardWrapper, {
                  transform: [{ translateY: featureSlide }],
                  opacity: fadeAnim
                }]}>
                  <TouchableOpacity
                    onPress={() => this.props.navigation.navigate('Teams')}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={["rgba(255,255,255,0.95)", "rgba(255,255,255,0.9)"]}
                      style={styles.featureCard}
                      start={{x: 0, y: 0}}
                      end={{x: 1, y: 1}}
                    >
                      <FontAwesome5 name="users" size={38} color="#00d68f" />
                      <Text style={styles.featureTitle}>Find Players</Text>
                      <Text style={styles.featureDesc}>Connect with local players and build your team</Text>
                      <View style={styles.featureLine} />
                    </LinearGradient>
                  </TouchableOpacity>
                </Animated.View>
              </View>

              {/* Enhanced Animated CTA Button */}
              <Animated.View style={pulseStyle}>
                <TouchableOpacity
                  style={styles.getStartedButton}
                  activeOpacity={0.9}
                  onPress={() => this.props.navigation.navigate('Stadium')}
                >
                  <LinearGradient
                    colors={["#ffffff", "#f8f8f8"]}
                    style={styles.buttonGradient}
                    start={{x: 0, y: 0.5}}
                    end={{x: 1, y: 0.5}}
                  >
                    <Text style={styles.buttonText}>GET STARTED</Text>
                    <LinearGradient
                      colors={["#00d68f", "#00a86b"]}
                      style={styles.arrowCircle}
                      start={{x: 0, y: 0}}
                      end={{x: 1, y: 1}}
                    >
                      <FontAwesome5 name="arrow-right" size={20} color="white" />
                    </LinearGradient>
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            </Animated.View>

            {/* Footer gradient */}
            <LinearGradient
              colors={['transparent', 'rgba(0,104,74,0.1)']}
              style={styles.footerGradient}
              start={{x: 0.5, y: 0}}
              end={{x: 0.5, y: 1}}
            />
          </LinearGradient>
        </ScrollView>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollView: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40, // Add padding at bottom for better scrolling
  },
  backgroundGradient: {
    minHeight: '100%', // Change from flex: 1 to minHeight
    paddingHorizontal: 24,
  },
  
  particlesContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  particle: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  headerGradient: {
    paddingTop: 15,
    paddingBottom: 30,
    paddingHorizontal: 24,
    marginHorizontal: -24,
    zIndex: 2,
  },
  miniHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  footballShadow: {
    position: 'absolute',
    top: height * 0.15,
    alignSelf: 'center',
    width: 140,
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  footballShadowGradient: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 70,
  },
  footballContainer: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footballIcon: {
    width: 100,
    height: 100,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    marginTop: height * 0.15,
    zIndex: 2,
  },
  appName: {
    color: '#fff',
    fontSize: 42,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 1,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 5,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 18,
    textAlign: 'center',
    fontWeight: '500',
    letterSpacing: 0.5,
    marginBottom: 10, // Reduced from 40
  },
  heroContainer: {
    width: '100%',
    height: height * 0.1, // Reduced from 0.3
    position: 'relative',
    marginBottom: 10, // Reduced from 40
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  heroGradient: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    bottom: 0,
  },
  featuresGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
    paddingHorizontal: 10,
  },
  featureCardWrapper: {
    width: '48%',
  },
  featureCard: {
    width: '100%',
    borderRadius: 24,
    padding: 25,
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 8,
    overflow: 'hidden',
    minHeight: 220,
    justifyContent: 'center',
  },
  featureTitle: {
    color: '#333',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  featureDesc: {
    color: '#666',
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 8,
  },
  featureLine: {
    height: 3,
    width: '70%',
    backgroundColor: '#00d68f',
    marginTop: 20,
    opacity: 0.7,
  },
  getStartedButton: {
    borderRadius: 40,
    overflow: 'hidden',
    marginBottom: 30,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
  },
  buttonGradient: {
    paddingVertical: 22,
    paddingHorizontal: 40,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#00d68f',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 1,
    marginRight: 20,
  },
  arrowCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
    zIndex: -1,
  },
});