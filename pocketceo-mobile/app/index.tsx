import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
  DollarSign,
  TrendingUp,
  Users,
  Target,
  Lightbulb,
  AlertCircle,
  Brain,
  Zap,
  MessageSquare,
  ChevronUp,
} from 'lucide-react-native';

import type { GameState, Scenario } from '../src/engine/types';
import { createInitialGameState, selectNextScenario, processDecision } from '../src/engine/gameEngine';
import { scenarioLibrary } from '../src/engine/scenarios';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = 100;

type ActivePanel = 'context' | 'simulation' | 'advisors' | null;

const fonts = {
  regular: 'RobotoMono_400Regular',
  medium: 'RobotoMono_500Medium',
  semibold: 'RobotoMono_600SemiBold',
  bold: 'RobotoMono_700Bold',
};

// API URL - change to your local IP for device testing
const API_URL = __DEV__ ? 'http://192.168.2.237:3001' : 'https://your-production-server.com';

// ============ STAT BAR COMPONENT (VERTICAL FILL) ============
interface StatBarProps {
  icon: 'cash' | 'valuation' | 'morale' | 'market' | 'innovation';
  label: string;
  value: number;
}

const iconComponents = {
  cash: DollarSign,
  valuation: TrendingUp,
  morale: Users,
  market: Target,
  innovation: Lightbulb,
};

function StatBar({ icon, label, value }: StatBarProps) {
  const fillPercent = Math.max(0, Math.min(100, value));
  const Icon = iconComponents[icon];

  return (
    <View style={styles.statContainer}>
      <View style={styles.statIconBox}>
        {/* Vertical fill bar from bottom */}
        <View 
          style={[
            styles.statFill, 
            { height: `${fillPercent}%` }
          ]} 
        />
        <View style={styles.statIconWrapper}>
          <Icon color="#fafafa" size={32} strokeWidth={1.5} />
        </View>
      </View>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// ============ MAIN GAME SCREEN ============
export default function GameScreen() {
  // Game state
  const [gameState, setGameState] = useState<GameState>(createInitialGameState());
  const [currentScenario, setCurrentScenario] = useState<Scenario | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [resultText, setResultText] = useState('');
  const [competitorCountdown, setCompetitorCountdown] = useState<number | null>(null);
  const [actualTimePoints, setActualTimePoints] = useState(3);

  // Deliberation state
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const [contextContent, setContextContent] = useState('');
  const [simulationResults, setSimulationResults] = useState('');
  const [advisorsContent, setAdvisorsContent] = useState('');
  const [isLoadingContext, setIsLoadingContext] = useState(false);
  const [isLoadingSimulation, setIsLoadingSimulation] = useState(false);
  const [isLoadingAdvisors, setIsLoadingAdvisors] = useState(false);

  // Animation state
  const [cardExiting, setCardExiting] = useState<'left' | 'right' | null>(null);
  const translateX = useSharedValue(0);
  const rotation = useSharedValue(0);
  
  const scrollViewRef = useRef<ScrollView>(null);

  // Initialize game
  useEffect(() => {
    selectNewScenario();
  }, []);

  // Scroll to panel when active
  useEffect(() => {
    if (activePanel) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [activePanel]);

  const selectNewScenario = useCallback(() => {
    const scenario = selectNextScenario(gameState, scenarioLibrary);
    setCurrentScenario(scenario);
    setShowResult(false);
    setContextContent('');
    setSimulationResults('');
    setAdvisorsContent('');
    setCompetitorCountdown(scenario.urgency);
    setActualTimePoints(gameState.timePoints);
    setCardExiting(null);
    setActivePanel(null);
    translateX.value = 0;
    rotation.value = 0;
  }, [gameState]);

  const advanceTime = useCallback(
    (points: number, resourceCost: number) => {
      const newActualTimePoints = actualTimePoints - points;
      const newMorale = Math.max(0, Math.min(100, gameState.morale + resourceCost / 2));
      const newCash = Math.max(0, Math.min(100, gameState.cash + resourceCost / 2));
      const newCountdown =
        competitorCountdown !== null ? Math.max(0, competitorCountdown - points) : null;

      setGameState((prev) => ({ ...prev, morale: newMorale, cash: newCash }));
      setActualTimePoints(newActualTimePoints);
      setCompetitorCountdown(newCountdown);

      if (newCountdown === 0 && currentScenario?.competitorAction) {
        setResultText(`⚠️ While deliberating: ${currentScenario.competitorAction}`);
      }

      return { timedOut: newCountdown === 0 };
    },
    [actualTimePoints, gameState.morale, gameState.cash, competitorCountdown, currentScenario]
  );

  const makeDecision = useCallback(
    (choice: 'A' | 'B') => {
      if (!currentScenario) return null;

      const option = choice === 'A' ? currentScenario.optionA : currentScenario.optionB;
      const turnsDeliberated = currentScenario.urgency - (competitorCountdown || 0);

      const newState = processDecision(currentScenario, choice, turnsDeliberated, gameState);

      let outcome = option.outcome;
      if (turnsDeliberated > 1) {
        outcome += ' (Delay hurt momentum)';
      }

      if (newState.gameOver) {
        if (newState.cash <= 10) setResultText('💸 BANKRUPTCY!');
        else if (newState.morale <= 10) setResultText('😞 MASS EXODUS!');
        else if (newState.market <= 10) setResultText('📉 IRRELEVANT!');
        else if (newState.valuation <= 10) setResultText('💔 OUSTED!');
      } else if (newState.victory) {
        setResultText('🎉 UNICORN!');
      } else {
        setResultText(outcome);
      }

      setShowResult(true);
      setGameState(newState);
      setActualTimePoints(newState.timePoints);

      return newState;
    },
    [currentScenario, competitorCountdown, gameState]
  );

  const handleDecision = useCallback(
    (choice: 'A' | 'B') => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const direction = choice === 'A' ? 'left' : 'right';
      setCardExiting(direction);

      setTimeout(() => {
        const newState = makeDecision(choice);

        if (newState && !newState.gameOver && !newState.victory) {
          setTimeout(() => {
            selectNewScenario();
          }, 2500);
        }
      }, 300);
    },
    [makeDecision, selectNewScenario]
  );

  const resetGame = useCallback(() => {
    const newState = createInitialGameState();
    setGameState(newState);
    setActualTimePoints(3);
    setShowResult(false);
    setResultText('');
    setContextContent('');
    setSimulationResults('');
    setAdvisorsContent('');
    setActivePanel(null);

    const scenario = selectNextScenario(newState, scenarioLibrary);
    setCurrentScenario(scenario);
    setCompetitorCountdown(scenario.urgency);
    translateX.value = 0;
    rotation.value = 0;
  }, []);

  // Fetch deliberation content using XMLHttpRequest
  const fetchDeliberation = useCallback(
    (
      action: 'learn_more' | 'simulate_paths' | 'consult_team',
      setContent: (content: string) => void,
      setLoading: (loading: boolean) => void
    ) => {
      if (!currentScenario) return;

      setLoading(true);
      setContent('');

      const xhr = new XMLHttpRequest();
      let accumulated = '';
      let buffer = '';

      xhr.open('POST', `${API_URL}/api/deliberate`, true);
      xhr.setRequestHeader('Content-Type', 'application/json');

      xhr.onprogress = () => {
        const responseText = xhr.responseText;
        const newText = responseText.slice(buffer.length);
        buffer = responseText;

        const lines = newText.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                accumulated += data.content;
                setContent(accumulated);
                setLoading(false);
              }
              if (data.done) {
                setLoading(false);
              }
            } catch (e) {
              // Ignore parse errors
            }
          }
        }
      };

      xhr.onload = () => {
        setLoading(false);
        if (xhr.status !== 200) {
          setContent('Failed to load. Please try again.');
        }
      };

      xhr.onerror = () => {
        setLoading(false);
        setContent('Network error. Check your connection.');
      };

      xhr.send(
        JSON.stringify({
          action,
          scenario: currentScenario,
          gameState: {
            cash: gameState.cash,
            valuation: gameState.valuation,
            morale: gameState.morale,
            market: gameState.market,
            innovation: gameState.innovation,
            turn: gameState.turn,
            recentDecisions: gameState.decisionHistory.slice(-3).map((d) => ({
              turn: d.turn,
              scenario: d.scenarioId,
              choice: d.choice,
            })),
          },
        })
      );
    },
    [currentScenario, gameState]
  );

  const handleThink = useCallback(() => {
    if (activePanel === 'context' && contextContent) {
      scrollViewRef.current?.scrollToEnd({ animated: true });
      return;
    }
    setActivePanel('context');
    advanceTime(1, -5);
    fetchDeliberation('learn_more', setContextContent, setIsLoadingContext);
  }, [activePanel, contextContent, advanceTime, fetchDeliberation]);

  const handleSimulate = useCallback(() => {
    if (activePanel === 'simulation' && simulationResults) {
      scrollViewRef.current?.scrollToEnd({ animated: true });
      return;
    }
    setActivePanel('simulation');
    advanceTime(3, -10);
    fetchDeliberation('simulate_paths', setSimulationResults, setIsLoadingSimulation);
  }, [activePanel, simulationResults, advanceTime, fetchDeliberation]);

  const handleDiscuss = useCallback(() => {
    if (activePanel === 'advisors' && advisorsContent) {
      scrollViewRef.current?.scrollToEnd({ animated: true });
      return;
    }
    setActivePanel('advisors');
    advanceTime(2, -8);
    fetchDeliberation('consult_team', setAdvisorsContent, setIsLoadingAdvisors);
  }, [activePanel, advisorsContent, advanceTime, fetchDeliberation]);

  // Card swipe gesture
  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;
      rotation.value = event.translationX * 0.03;
    })
    .onEnd((event) => {
      if (Math.abs(event.translationX) > SWIPE_THRESHOLD) {
        const direction = event.translationX > 0 ? 'right' : 'left';
        const choice = direction === 'left' ? 'A' : 'B';

        translateX.value = withTiming(direction === 'left' ? -SCREEN_WIDTH * 1.5 : SCREEN_WIDTH * 1.5, {
          duration: 300,
        });
        rotation.value = withTiming(direction === 'left' ? -15 : 15, { duration: 300 });

        runOnJS(handleDecision)(choice);
      } else {
        translateX.value = withSpring(0);
        rotation.value = withSpring(0);
      }
    });

  const cardStyle = useAnimatedStyle(() => {
    if (cardExiting) {
      return {
        transform: [
          {
            translateX: withTiming(cardExiting === 'left' ? -SCREEN_WIDTH * 1.5 : SCREEN_WIDTH * 1.5, {
              duration: 300,
            }),
          },
          { rotate: withTiming(`${cardExiting === 'left' ? -15 : 15}deg`, { duration: 300 }) },
        ],
      };
    }

    return {
      transform: [{ translateX: translateX.value }, { rotate: `${rotation.value}deg` }],
    };
  });

  // Left swipe indicator bar (slides down from top, counter-rotates to stay horizontal)
  // Text is RIGHT-aligned when swiping left so it stays visible
  const leftIndicatorStyle = useAnimatedStyle(() => {
    const translateY = interpolate(translateX.value, [-100, 0], [0, -200], Extrapolation.CLAMP);
    const opacity = interpolate(translateX.value, [-100, -30, 0], [1, 0.8, 0], Extrapolation.CLAMP);
    // Counter-rotate: negate the card's rotation to keep label horizontal
    const counterRotation = -rotation.value;
    return { 
      transform: [
        { translateY },
        { rotate: `${counterRotation}deg` },
      ],
      opacity,
    };
  });

  // Right swipe indicator bar (slides down from top, counter-rotates to stay horizontal)
  // Text is LEFT-aligned when swiping right so it stays visible
  const rightIndicatorStyle = useAnimatedStyle(() => {
    const translateY = interpolate(translateX.value, [0, 100], [-200, 0], Extrapolation.CLAMP);
    const opacity = interpolate(translateX.value, [0, 30, 100], [0, 0.8, 1], Extrapolation.CLAMP);
    // Counter-rotate: negate the card's rotation to keep label horizontal
    const counterRotation = -rotation.value;
    return { 
      transform: [
        { translateY },
        { rotate: `${counterRotation}deg` },
      ],
      opacity,
    };
  });

  // Card content fades when swiping
  const cardContentOpacity = useAnimatedStyle(() => {
    const opacity = interpolate(
      Math.abs(translateX.value), 
      [0, 50, 100], 
      [1, 0.7, 0.5], 
      Extrapolation.CLAMP
    );
    return { opacity };
  });

  // Buttons fade when swiping
  const buttonsOpacity = useAnimatedStyle(() => {
    const opacity = interpolate(
      Math.abs(translateX.value), 
      [0, 50, 100], 
      [1, 0.7, 0.5], 
      Extrapolation.CLAMP
    );
    return { opacity };
  });

  // Get panel content
  const getPanelContent = () => {
    switch (activePanel) {
      case 'context':
        return {
          title: 'Think',
          icon: Brain,
          content: contextContent,
          isLoading: isLoadingContext,
          loadingText: 'Thinking...',
        };
      case 'simulation':
        return {
          title: 'Simulate',
          icon: Zap,
          content: simulationResults,
          isLoading: isLoadingSimulation,
          loadingText: 'Simulating...',
        };
      case 'advisors':
        return {
          title: 'Discuss',
          icon: MessageSquare,
          content: advisorsContent,
          isLoading: isLoadingAdvisors,
          loadingText: 'Discussing...',
        };
      default:
        return null;
    }
  };

  // ============ GAME OVER SCREEN ============
  if (gameState.gameOver || gameState.victory) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.gameOverContainer}>
          <View style={styles.gameOverCard}>
            <Text style={styles.gameOverTitle}>
              {gameState.victory ? '🎉 Victory!' : '💀 Game Over'}
            </Text>
            <Text style={styles.gameOverText}>{resultText}</Text>

            <View style={styles.statsRow}>
              <StatBar icon="cash" label="Cash" value={gameState.cash} />
              <StatBar icon="morale" label="Morale" value={gameState.morale} />
              <StatBar icon="market" label="Market" value={gameState.market} />
              <StatBar icon="valuation" label="Value" value={gameState.valuation} />
              <StatBar icon="innovation" label="Innovation" value={gameState.innovation} />
            </View>

            <TouchableOpacity style={styles.playAgainButton} onPress={resetGame}>
              <Text style={styles.playAgainText}>Play Again</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const panelData = getPanelContent();

  // ============ MAIN GAME UI ============
  return (
    <SafeAreaView style={styles.container}>
      {/* Header Stats Row */}
      <View style={styles.header}>
        <View style={styles.statsRow}>
          <StatBar icon="cash" label="Cash" value={gameState.cash} />
          <StatBar icon="morale" label="Morale" value={gameState.morale} />
          <StatBar icon="market" label="Market" value={gameState.market} />
          <StatBar icon="valuation" label="Value" value={gameState.valuation} />
          <StatBar icon="innovation" label="Innovation" value={gameState.innovation} />
        </View>
      </View>

      {/* Main Content */}
      <View style={styles.mainContent}>
        {currentScenario && !showResult && (
          <>
            {/* Card */}
            <View style={styles.cardWrapper}>
              <GestureDetector gesture={panGesture}>
                <Animated.View style={[styles.cardAnimated, cardStyle]}>
                  <View style={styles.card}>
                    {/* Swipe indicator bars at top */}
                    {/* Left swipe = text RIGHT-aligned so visible when card moves left */}
                    <Animated.View style={[styles.swipeIndicatorBar, leftIndicatorStyle]}>
                      <View style={styles.swipeIndicatorContent}>
                        <View style={styles.swipeTextSpacer} />
                        <Text style={[styles.swipeIndicatorText, styles.swipeTextRight]}>
                          {currentScenario.optionA.text}
                        </Text>
                      </View>
                    </Animated.View>
                    
                    {/* Right swipe = text LEFT-aligned so visible when card moves right */}
                    <Animated.View style={[styles.swipeIndicatorBar, rightIndicatorStyle]}>
                      <View style={styles.swipeIndicatorContent}>
                        <Text style={[styles.swipeIndicatorText, styles.swipeTextLeft]}>
                          {currentScenario.optionB.text}
                        </Text>
                        <View style={styles.swipeTextSpacer} />
                      </View>
                    </Animated.View>

                    {/* Card content - fades when swiping */}
                    <Animated.View style={[styles.cardContent, cardContentOpacity]}>
                      <Text style={styles.cardTitle}>{currentScenario.title}</Text>
                      <Text style={styles.cardDescription}>{currentScenario.description}</Text>
                    </Animated.View>
                  </View>
                </Animated.View>
              </GestureDetector>
            </View>

            {/* Deliberation Buttons - fade when swiping */}
            <Animated.View style={[styles.deliberationRow, buttonsOpacity]}>
              <TouchableOpacity
                style={[
                  styles.deliberationButton,
                  activePanel === 'context' && styles.deliberationButtonActive,
                ]}
                onPress={handleThink}
                disabled={isLoadingContext || (actualTimePoints < 1 && !contextContent)}
              >
                <Brain color="#fafafa" size={32} strokeWidth={1.5} />
                <Text style={styles.deliberationText}>Think</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.deliberationButton,
                  activePanel === 'advisors' && styles.deliberationButtonActive,
                ]}
                onPress={handleDiscuss}
                disabled={isLoadingAdvisors || (actualTimePoints < 2 && !advisorsContent)}
              >
                <MessageSquare color="#fafafa" size={32} strokeWidth={1.5} />
                <Text style={styles.deliberationText}>Discuss</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.deliberationButton,
                  activePanel === 'simulation' && styles.deliberationButtonActive,
                ]}
                onPress={handleSimulate}
                disabled={isLoadingSimulation || (actualTimePoints < 3 && !simulationResults)}
              >
                <Zap color="#fafafa" size={32} strokeWidth={1.5} />
                <Text style={styles.deliberationText}>Simulate</Text>
              </TouchableOpacity>
            </Animated.View>
          </>
        )}

        {showResult && (
          <View style={styles.resultContainer}>
            <View style={styles.resultCard}>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>Result</Text>
                <Text style={styles.cardDescription}>{resultText}</Text>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* Panel section (expandable) */}
      {activePanel && panelData && (
        <View style={styles.panelSection}>
          <View style={styles.panelCard}>
            <View style={styles.panelHeader}>
              <panelData.icon color="#a3a3a3" size={16} />
              <Text style={styles.panelTitle}>{panelData.title}</Text>
            </View>

            <ScrollView style={styles.panelScroll}>
              <View style={styles.panelContent}>
                {panelData.isLoading ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator color="#fff" />
                    <Text style={styles.loadingText}>{panelData.loadingText}</Text>
                  </View>
                ) : (
                  <Text style={styles.panelText}>{panelData.content}</Text>
                )}
              </View>
            </ScrollView>
          </View>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setActivePanel(null)}
          >
            <ChevronUp color="#525252" size={16} />
            <Text style={styles.backButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

// ============ STYLES ============
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  statContainer: {
    alignItems: 'center',
    gap: 12,
    width: 64,
    maxWidth: 64,
  },
  statIconBox: {
    width: 64,
    height: 64,
    position: 'relative',
    overflow: 'hidden',
  },
  statFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#262626',
  },
  statIconWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  statLabel: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: '#a3a3a3',
  },
  mainContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
    gap: 12,
  },
  cardWrapper: {
    flex: 1,
  },
  cardAnimated: {
    flex: 1,
    width: '100%',
  },
  card: {
    backgroundColor: '#262626',
    width: '100%',
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 25 },
    shadowOpacity: 0.25,
    shadowRadius: 50,
    elevation: 25,
  },
  swipeIndicatorBar: {
    position: 'absolute',
    top: -60, // Bleeds off the top edge
    left: -40,
    right: -40,
    backgroundColor: '#fafafa',
    paddingTop: 80, // Extra padding at top since it bleeds off
    paddingBottom: 32,
    paddingHorizontal: 32,
    zIndex: 10,
    // Counter-rotation is applied dynamically via animated style
  },
  swipeIndicatorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  swipeTextSpacer: {
    flex: 1,
  },
  swipeIndicatorText: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: '#0a0a0a',
    maxWidth: 220, // Max width so text is always visible
  },
  swipeTextRight: {
    textAlign: 'right',
    paddingRight: 32, // p-8 equivalent
  },
  swipeTextLeft: {
    textAlign: 'left',
    paddingLeft: 32, // p-8 equivalent
  },
  cardContent: {
    flex: 1,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    zIndex: 1,
  },
  cardTitle: {
    fontFamily: fonts.bold,
    fontSize: 24,
    color: '#fafafa',
    textAlign: 'center',
  },
  cardDescription: {
    fontFamily: fonts.regular,
    fontSize: 16,
    color: '#a3a3a3',
    textAlign: 'center',
    lineHeight: 24,
  },
  deliberationRow: {
    flexDirection: 'row',
    gap: 12,
    flexShrink: 0,
  },
  deliberationButton: {
    flex: 1,
    backgroundColor: '#262626',
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    overflow: 'hidden',
  },
  deliberationButtonActive: {
    backgroundColor: '#333333',
  },
  deliberationText: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: '#a3a3a3',
  },
  resultContainer: {
    flex: 1,
  },
  resultCard: {
    backgroundColor: '#262626',
    flex: 1,
    width: '100%',
  },
  panelSection: {
    backgroundColor: '#0a0a0a',
    borderTopWidth: 1,
    borderTopColor: '#262626',
    maxHeight: SCREEN_HEIGHT * 0.4,
  },
  panelCard: {
    backgroundColor: '#171717',
  },
  panelHeader: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#262626',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  panelTitle: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: '#fafafa',
  },
  panelScroll: {
    maxHeight: SCREEN_HEIGHT * 0.25,
  },
  panelContent: {
    padding: 20,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    gap: 12,
  },
  loadingText: {
    fontFamily: fonts.medium,
    color: '#737373',
    fontSize: 14,
  },
  panelText: {
    fontFamily: fonts.regular,
    color: '#d4d4d4',
    fontSize: 14,
    lineHeight: 22,
  },
  backButton: {
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },
  backButtonText: {
    fontFamily: fonts.medium,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: '#525252',
  },
  // Game Over styles
  gameOverContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  gameOverCard: {
    width: '100%',
    backgroundColor: '#262626',
    padding: 32,
    gap: 24,
  },
  gameOverTitle: {
    fontFamily: fonts.bold,
    fontSize: 28,
    color: '#fafafa',
    textAlign: 'center',
  },
  gameOverText: {
    fontFamily: fonts.regular,
    fontSize: 16,
    color: '#a3a3a3',
    textAlign: 'center',
  },
  playAgainButton: {
    backgroundColor: '#fafafa',
    paddingVertical: 16,
    alignItems: 'center',
  },
  playAgainText: {
    fontFamily: fonts.semibold,
    color: '#0a0a0a',
    fontSize: 14,
  },
});
