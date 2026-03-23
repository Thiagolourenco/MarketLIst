import {
  Badge,
  Button,
  Indicator,
  InsightIcon,
  Typography,
} from "@/src/core/ui";
import { useSession } from "@/core/hooks/useSession";
import { useI18n } from "@/src/core/i18n";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import Animated, {
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface OnboardingSlide {
  id: number;
  image?: any;
  badge?: string;
  title: string;
  description: string;
  quote?: {
    icon?: string;
    text: string;
  };
  showSkip?: boolean;
}

export function OnboardingView() {
  const { session, isLoading: isSessionLoading } = useSession();
  const { t } = useI18n();
  const onboardingSlides: OnboardingSlide[] = [
    {
      id: 1,
      image: require("@/assets/onboarding/onboardingOne.png"),
      badge: t("onboarding.badge"),
      title: t("onboarding.slide1.title"),
      description: t("onboarding.slide1.description"),
      showSkip: true,
    },
    {
      id: 2,
      image: require("@/assets/onboarding/onboardingTwo.png"),
      badge: t("onboarding.badge"),
      title: t("onboarding.slide2.title"),
      description: t("onboarding.slide2.description"),
      showSkip: true,
    },
    {
      id: 3,
      image: require("@/assets/onboarding/onboardingThree.png"),
      title: t("onboarding.slide3.title"),
      description: t("onboarding.slide3.description"),
      quote: {
        text: t("onboarding.slide3.quote"),
      },
      showSkip: false,
    },
  ];
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  
  const quoteBoxOpacity = useSharedValue(0);
  const quoteBoxScale = useSharedValue(0.8);
  const buttonOpacity = useSharedValue(0);
  const buttonTranslateY = useSharedValue(20);
  
  const QUOTE_SLIDE_INDEX = 2;
  const LAST_SLIDE_INDEX = onboardingSlides.length - 1;

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);
    setCurrentIndex(index);
    
    if (index === QUOTE_SLIDE_INDEX) {
      quoteBoxOpacity.value = withDelay(100, withTiming(1, { duration: 300 }));
      quoteBoxScale.value = withDelay(100, withSpring(1, { damping: 15, stiffness: 150 }));
      buttonOpacity.value = withDelay(200, withTiming(1, { duration: 300 }));
      buttonTranslateY.value = withDelay(200, withSpring(0, { damping: 15, stiffness: 150 }));
    } else {
      quoteBoxOpacity.value = 0;
      quoteBoxScale.value = 0.8;
      buttonOpacity.value = 0;
      buttonTranslateY.value = 20;
    }
  };
  
  useEffect(() => {
    if (currentIndex === QUOTE_SLIDE_INDEX) {
      quoteBoxOpacity.value = withDelay(100, withTiming(1, { duration: 300 }));
      quoteBoxScale.value = withDelay(100, withSpring(1, { damping: 15, stiffness: 150 }));
      buttonOpacity.value = withDelay(200, withTiming(1, { duration: 300 }));
      buttonTranslateY.value = withDelay(200, withSpring(0, { damping: 15, stiffness: 150 }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex]);

  const goToPaywallOrSignIn = () => {
    if (!isSessionLoading && session) {
      router.replace("/(app)/paywall");
      return;
    }
    router.replace("/(auth)/sign-in");
  };

  const handleContinue = () => {
    if (currentIndex < onboardingSlides.length - 1) {
      const nextIndex = currentIndex + 1;
      scrollViewRef.current?.scrollTo({
        x: nextIndex * SCREEN_WIDTH,
        animated: true,
      });
      setCurrentIndex(nextIndex);
    } else {
      goToPaywallOrSignIn();
    }
  };

  const handleSkip = () => {
    goToPaywallOrSignIn();
  };

  const currentSlide = onboardingSlides[currentIndex];

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Main ScrollView for carousel */}
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
        {onboardingSlides.map((slide, slideIndex) => (
          <View key={slide.id} style={styles.slideContainer}>
            {/* Image Area */}
            <View style={styles.imageArea}>
              <View style={styles.imageContainer}>
                {slide.image && (
                  <Image
                    source={slide.image}
                    style={styles.onboardingImage}
                    contentFit="cover"
                    transition={200}
                  />
                )}
                <View style={styles.imageFade} />
              </View>
            </View>

            {/* Indicators - Between image and content */}
            <View style={styles.indicators}>
              {onboardingSlides.map((_, index) => (
                <View key={index} style={index > 0 && styles.indicatorSpacing}>
                  <Indicator active={index === currentIndex} />
                </View>
              ))}
            </View>

            {/* Content Area */}
            <View style={styles.contentArea}>
              {slide.badge && (
                <View style={styles.badgeContainer}>
                  <Badge text={slide.badge} />
                </View>
              )}

              <View style={styles.titleContainer}>
                <Typography variant="title">{slide.title}</Typography>
              </View>

              <View style={styles.descriptionContainer}>
                <Typography variant="description">
                  {slide.description}
                </Typography>
              </View>

              {slide.quote && (
                <View style={styles.quoteContainer}>
                  <Animated.View
                    style={[
                      styles.quoteBox,
                      slideIndex === 2 && {
                        opacity: quoteBoxOpacity,
                        transform: [{ scale: quoteBoxScale }],
                      },
                    ]}
                  >
                    <InsightIcon width={20} height={20} color="#34C759" />
                    <Typography variant="body" style={styles.quoteText}>
                      {slide.quote.text}
                    </Typography>
                  </Animated.View>
                </View>
              )}
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Fixed Bottom Section */}
      <View style={styles.bottomSection}>
        <View style={styles.buttonsContainer}>
          <Animated.View
            style={[
              styles.buttonWrapper,
              {
                marginBottom: currentIndex === LAST_SLIDE_INDEX ? 32 : 0,
              },
              currentIndex === QUOTE_SLIDE_INDEX && {
                opacity: buttonOpacity,
                transform: [{ translateY: buttonTranslateY }],
              },
            ]}
          >
            <Button
              title={
                currentIndex === LAST_SLIDE_INDEX
                  ? t("onboarding.cta.getStarted")
                  : t("onboarding.cta.continue")
              }
              onPress={handleContinue}
              variant="primary"
            />
          </Animated.View>
          {currentSlide.showSkip && (
            <View style={[styles.buttonWrapper, styles.skipButtonWrapper]}>
              <Button title={t("onboarding.cta.skip")} onPress={handleSkip} variant="skip" />
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAF9",
  },
  scrollView: {
    flex: 1,
  },
  _slideContainer: {
    width: SCREEN_WIDTH,
    // flex: 1,
    // backgroundColor: "brown",
    marginTop: -32,
  },
  get slideContainer() {
    return this._slideContainer;
  },
  set slideContainer(value) {
    this._slideContainer = value;
  },
  imageArea: {
    width: "100%",
    height: 437.25,
    isolation: "isolate",
    backgroundColor: "red",
  },
  imageContainer: {
    width: "100%",
    height: "100%",
    position: "relative",
    overflow: "hidden",
    backgroundColor: "green",
  },
  onboardingImage: {
    width: "100%",
    height: "100%",
  },
  imageFade: {
    flex: 1,
    backgroundColor: "yellow",
  },
  indicators: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 16,
  },
  indicatorSpacing: {
    marginLeft: 8,
  },
  contentArea: {
    flex: 1,
    paddingHorizontal: 32,
    paddingTop: 0,
    alignItems: "center",
    justifyContent: "flex-start",
  },
  badgeContainer: {
    marginBottom: 16,
  },
  titleContainer: {
    marginBottom: 12,
    width: "100%",
    alignItems: "center",
  },
  descriptionContainer: {
    // marginBottom: 24,
    width: "100%",
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  quoteContainer: {
    width: "100%",
    marginTop: 16,
    alignItems: "center",
  },
  quoteBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 16,
    gap: 12,
    width: 323,
    minHeight: 72,
    backgroundColor: "#EAFBF1",
    borderRadius: 12,
    alignSelf: "stretch",
  },
  quoteText: {
    flex: 1,
    fontStyle: "italic",
    color: "#1F2937",
  },
  bottomSection: {
    paddingHorizontal: 32,
    // paddingBottom: 40,
    // paddingTop: 0,
    backgroundColor: "#FFFFFF",
  },
  buttonsContainer: {
    width: "100%",
    // marginTop: 32,
    // backgroundColor: "purple",
  },
  buttonWrapper: {
    // backgroundColor: "pink",
    width: "100%",
    alignItems: "center",
  },
  skipButtonWrapper: {
    marginTop: 16,
    marginBottom: 32,
  },
});
