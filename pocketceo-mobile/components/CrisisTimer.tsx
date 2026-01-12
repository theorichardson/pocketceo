import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  Easing,
  interpolateColor,
} from 'react-native-reanimated';

interface CrisisTimerProps {
  timeLimit: number;  // Total time in seconds
  onTimeout: () => void;
  isActive: boolean;
}

const fonts = {
  regular: 'DepartureMono-Regular',
};

const CrisisTimer: React.FC<CrisisTimerProps> = ({ timeLimit, onTimeout, isActive }) => {
  const [timeRemaining, setTimeRemaining] = useState(timeLimit);
  const progress = useSharedValue(1); // 1 = full time, 0 = no time
  const textOpacity = useSharedValue(1);

  // Determine message based on time remaining (computed, not state)
  const getMessage = () => {
    const ratio = timeRemaining / timeLimit;
    if (ratio > 0.5) {
      return `You have ${Math.ceil(timeRemaining)} seconds to decide...`;
    } else if (ratio > 0.25) {
      return 'Choose quickly!';
    } else {
      return 'Time is running out!';
    }
  };

  // Track previous message for animation
  const prevMessage = React.useRef(getMessage());

  useEffect(() => {
    if (!isActive) return;

    // Animate progress bar
    progress.value = withTiming(0, {
      duration: timeLimit * 1000,
      easing: Easing.linear,
    });

    // Countdown timer
    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        const next = prev - 0.1;
        if (next <= 0) {
          clearInterval(interval);
          onTimeout();
          return 0;
        }
        
        // Check if message would change
        const currentMsg = getMessage();
        if (currentMsg !== prevMessage.current) {
          prevMessage.current = currentMsg;
          // Subtle fade animation on message change
          textOpacity.value = withSequence(
            withTiming(0.5, { duration: 150 }),
            withTiming(1, { duration: 150 })
          );
        }
        
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isActive, timeLimit, onTimeout]);

  const progressBarStyle = useAnimatedStyle(() => {
    return {
      width: `${progress.value * 100}%`,
    };
  });

  const barColorStyle = useAnimatedStyle(() => {
    // Interpolate between green -> yellow -> red
    const color = interpolateColor(
      progress.value,
      [1, 0.5, 0.25, 0],
      ['#15803d', '#15803d', '#eab308', '#b91c1c'] // green-700 -> green-700 -> yellow-500 -> red-700
    );
    
    return {
      backgroundColor: color,
    };
  });

  const textStyle = useAnimatedStyle(() => {
    return {
      opacity: textOpacity.value,
    };
  });

  if (!isActive) return null;

  return (
    <View style={styles.container}>
      <View style={styles.textContainer}>
        <Animated.Text style={[styles.messageText, textStyle]}>
          {getMessage()}
        </Animated.Text>
      </View>
      <View style={styles.progressBarContainer}>
        <Animated.View
          style={[
            styles.progressBar,
            progressBarStyle,
            barColorStyle,
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  textContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  messageText: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: '#fafafa', // neutral-50
    textAlign: 'center',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#525252', // neutral-600
    overflow: 'hidden',
    width: '100%',
  },
  progressBar: {
    height: '100%',
  },
});

export default CrisisTimer;
