import React, { useState, useEffect, createContext, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  Dimensions,
  Platform,
} from 'react-native';
import {
  NavigationContainer,
  useNavigation,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { Video } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GestureHandlerRootView, PanGestureHandler } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';

// Global App Context
const AppContext = createContext();

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// AI Service (Simulates real backend)
const aiService = {
  async generateVideo(imageUri, prompt) {
    // Simulate AI processing (5-12 seconds)
    return new Promise((resolve, reject) => {
      const delay = Math.random() * 7000 + 5000;
      setTimeout(() => {
        // Generate sample video URL (in production, this comes from your backend)
        const videoUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
        resolve({ videoUrl, duration: 10 });
      }, delay);
    });
  }
};

// Permission Utils
const requestPermissions = async () => {
  const { status: cameraStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  const { status: mediaStatus } = await MediaLibrary.requestPermissionsAsync();
  return cameraStatus === 'granted' && mediaStatus === 'granted';
};

// Main App Context Provider
const AppProvider = ({ children }) => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [promptText, setPromptText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState(null);
  const [downloadProgress, setDownloadProgress] = useState(0);

  return (
    <AppContext.Provider value={{
      selectedImage, setSelectedImage,
      promptText, setPromptText,
      isProcessing, setIsProcessing,
      generatedVideo, setGeneratedVideo,
      downloadProgress, setDownloadProgress,
    }}>
      {children}
    </AppContext.Provider>
  );
};

// === HOME SCREEN ===
const HomeScreen = () => {
  const navigation = useNavigation();
  const { selectedImage, setSelectedImage, promptText, setPromptText, setIsProcessing } = useContext(AppContext);
  const [presets, setPresets] = useState([
    'Cinematic', 'Hyper Realistic', 'Anime Style', 'Slow Motion', 'Rain Effect', 'Night Scene'
  ]);
  const [selectedPreset, setSelectedPreset] = useState(null);

  const pickImage = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) {
      Alert.alert('Permission needed', 'Please enable photo access in settings');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const addPresetToPrompt = (preset) => {
    setPromptText(prev => prev ? `${prev}, ${preset}` : preset);
    setSelectedPreset(preset);
  };

  const generateVideo = async () => {
    if (!selectedImage || !promptText.trim()) {
      Alert.alert('Missing input', 'Please select an image and add a prompt');
      return;
    }

    setIsProcessing(true);
    try {
      const result = await aiService.generateVideo(selectedImage, promptText);
      setGeneratedVideo(result);
      navigation.navigate('Processing');
    } catch (error) {
      Alert.alert('Error', 'Failed to generate video. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Text style={styles.logo}>🎬</Text>
          <Text style={styles.appName}>PhotoMotion AI</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>AI Powered</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Turn Photos into</Text>
          <Text style={styles.heroTitle}>Cinematic Videos</Text>
          <Text style={styles.heroSubtitle}>Create hyper-realistic animations using AI in seconds</Text>
        </View>

        {/* Upload Button */}
        <TouchableOpacity style={styles.uploadButton} onPress={pickImage} activeOpacity={0.8}>
          <Text style={styles.uploadButtonText}>
            {selectedImage ? '✅ Image Selected' : '📸 Upload Photo'}
          </Text>
        </TouchableOpacity>

        {/* Image Preview */}
        {selectedImage && (
          <Image source={{ uri: selectedImage }} style={styles.imagePreview} />
        )}

        {/* Prompt Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.promptInput}
            placeholder="Describe your video (e.g., cinematic lighting, wind blowing, slow motion)"
            placeholderTextColor="#666"
            value={promptText}
            onChangeText={setPromptText}
            multiline
            maxLength={200}
          />
        </View>

        {/* Preset Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetsContainer}>
          {presets.map((preset, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.presetChip,
                selectedPreset === preset && styles.presetChipSelected
              ]}
              onPress={() => addPresetToPrompt(preset)}
            >
              <Text style={[
                styles.presetChipText,
                selectedPreset === preset && styles.presetChipTextSelected
              ]}>
                {preset}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Feature Cards */}
        <View style={styles.featuresContainer}>
          {[
            { icon: '🤖', title: 'AI Powered', desc: 'Advanced neural networks' },
            { icon: '🎥', title: 'Ultra Realistic', desc: 'Cinematic quality output' },
            { icon: '⚡', title: 'Fast Processing', desc: 'Results in seconds' },
          ].map((feature, index) => (
            <View key={index} style={styles.featureCard}>
              <Text style={styles.featureIcon}>{feature.icon}</Text>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureDesc}>{feature.desc}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Primary Action Button */}
      <TouchableOpacity
        style={[
          styles.primaryButton,
          (!selectedImage || !promptText.trim() || isProcessing) && styles.primaryButtonDisabled
        ]}
        onPress={generateVideo}
        disabled={!selectedImage || !promptText.trim() || isProcessing}
      >
        {isProcessing ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.primaryButtonText}>✨ Generate Video</Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
};

// === PROCESSING SCREEN ===
const ProcessingScreen = ({ navigation }) => {
  const { generatedVideo, setIsProcessing } = useContext(AppContext);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsProcessing(false);
      navigation.replace('Output');
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.processingContainer}>
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text style={styles.processingTitle}>Finalizing Your Video</Text>
        <Text style={styles.processingSubtitle}>Almost ready... ✨</Text>
      </View>
    </SafeAreaView>
  );
};

// === OUTPUT SCREEN ===
const OutputScreen = () => {
  const navigation = useNavigation();
  const { generatedVideo, downloadProgress, setDownloadProgress } = useContext(AppContext);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [sliderValue, setSliderValue] = useState(0.5);
  const scale = useSharedValue(1);

  const onPressIn = () => {
    scale.value = withSpring(0.95);
  };

  const onPressOut = () => {
    scale.value = withSpring(1);
  };

  const downloadVideo = async () => {
    try {
      setDownloadProgress(0);
      
      // Simulate download progress
      const interval = setInterval(() => {
        setDownloadProgress(prev => {
          if (prev >= 95) {
            clearInterval(interval);
            return 100;
          }
          return prev + Math.random() * 10;
        });
      }, 200);

      // Save to gallery (simulated)
      setTimeout(async () => {
        const hasPermission = await MediaLibrary.requestPermissionsAsync();
        if (hasPermission.status === 'granted') {
          Alert.alert('Success', 'Video saved to your gallery! 🎉');
        }
        setDownloadProgress(0);
      }, 3000);
    } catch (error) {
      Alert.alert('Download failed', 'Please try again');
      setDownloadProgress(0);
    }
  };

  const shareVideo = async () => {
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(generatedVideo.videoUrl);
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <SafeAreaView style={styles.outputContainer}>
      <StatusBar barStyle="light-content" />
      
      {/* Video Player */}
      <TouchableOpacity 
        style={styles.videoContainer}
        activeOpacity={1}
        onPress={() => setShowControls(!showControls)}
      >
        <Video
          source={{ uri: generatedVideo?.videoUrl }}
          style={styles.video}
          resizeMode="cover"
          shouldPlay={isPlaying}
          isLooping
          useNativeControls={false}
        />
        
        {/* Overlay Controls */}
        {showControls && (
          <Animated.View style={[styles.controlsOverlay, animatedStyle]}>
            <TouchableOpacity 
              style={styles.playButton}
              onPress={() => setIsPlaying(!isPlaying)}
              onPressIn={onPressIn}
              onPressOut={onPressOut}
            >
              <Text style={styles.playButtonText}>{isPlaying ? '⏸️' : '▶️'}</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </TouchableOpacity>

      {/* Before/After Slider (Simplified) */}
      <View style={styles.sliderContainer}>
        <Text style={styles.sliderLabel}>Before / After</Text>
        <View style={styles.slider}>
          <View style={[styles.sliderTrack, { width: `${sliderValue * 100}%` }]} />
          <TouchableOpacity 
            style={styles.sliderHandle}
            onPress={() => setSliderValue(sliderValue === 0 ? 1 : 0)}
          />
        </View>
      </View>

      {/* Metadata */}
      <View style={styles.metadata}>
        <Text style={styles.metadataTitle}>Ultra Realistic AI Output</Text>
        <Text style={styles.metadataPrompt}>Prompt: {generatedVideo?.prompt || 'Cinematic masterpiece'}</Text>
        <Text style={styles.qualityBadge}>4K • 10 seconds</Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.downloadButton]}
          onPress={downloadVideo}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
        >
          <Text style={styles.downloadButtonText}>
            {downloadProgress > 0 ? `⬇️ ${Math.round(downloadProgress)}%` : '⬇️ Download'}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={shareVideo}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
        >
          <Text style={styles.actionButtonText}>📱 Share</Text>
        </TouchableOpacity>
      </View>

      {/* Progress Bar */}
      {downloadProgress > 0 && (
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${downloadProgress}%` }]} />
        </View>
      )}
    </SafeAreaView>
  );
};

// === BOTTOM NAV ===
const Tab = createBottomTabNavigator();

const TabNavigator = () => (
  <Tab.Navigator
    screenOptions={{
      tabBarStyle: styles.tabBar,
      tabBarActiveTintColor: '#8B5CF6',
      tabBarInactiveTintColor: '#666',
      headerShown: false,
    }}
  >
    <Tab.Screen 
      name="HomeTab" 
      component={HomeScreen}
      options={{
        tabBarLabel: 'Home',
        tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 24 }}>🏠</Text>,
      }}
    />
    <Tab.Screen 
      name="Projects" 
      component={ProjectsScreen}
      options={{
        tabBarLabel: 'Projects',
        tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 24 }}>📁</Text>,
      }}
    />
    <Tab.Screen 
      name="Settings" 
      component={SettingsScreen}
      options={{
        tabBarLabel: 'Settings',
        tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 24 }}>⚙️</Text>,
      }}
    />
  </Tab.Navigator>
);

// Placeholder Screens
const ProjectsScreen = () => (
  <SafeAreaView style={styles.container}>
    <Text style={styles.title}>My Projects</Text>
    <Text>Coming soon...</Text>
  </SafeAreaView>
);

const SettingsScreen = () => (
  <SafeAreaView style={styles.container}>
    <Text style={styles.title}>Settings</Text>
    <Text>Premium app settings</Text>
  </SafeAreaView>
);

// === MAIN NAVIGATOR ===
const Stack = createStackNavigator();

const AppNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Main" component={TabNavigator} />
    <Stack.Screen name="Processing" component={ProcessingScreen} />
    <Stack.Screen name="Output" component={OutputScreen} />
  </Stack.Navigator>
);

// === MAIN APP ===
export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppProvider>
        <NavigationContainer>
          <AppNavigator />
        </NavigationContainer>
      </AppProvider>
    </GestureHandlerRootView>
  );
}

// === STYLES ===
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },
  outputContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scrollContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 10,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    fontSize: 28,
    marginRight: 8,
  },
  appName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: Platform.OS === 'ios' ? 'SFProDisplay-Bold' : 'Roboto-Bold',
  },
  badge: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.5)',
  },
  badgeText: {
    color: '#8B5CF6',
    fontSize: 12,
    fontWeight: '600',
  },
  hero: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 30,
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 44,
    fontFamily: Platform.OS === 'ios' ? 'SFProDisplay-Bold' : 'Roboto-Black',
  },
  heroSubtitle: {
    fontSize: 18,
    color: '#AAAAAA',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 24,
