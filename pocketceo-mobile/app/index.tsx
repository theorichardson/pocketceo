import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedScrollHandler,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
  DollarSign,
  TrendingUp,
  Users,
  Target,
  Lightbulb,
  Zap,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Play,
  RotateCcw,
  Brain,
} from 'lucide-react-native';

import type { GameState, Scenario } from '../src/engine/types';
import { createInitialGameState, selectNextScenario, processDecision } from '../src/engine/gameEngine';
import { scenarioLibrary } from '../src/engine/scenarios';
import { 
  saveGameState, 
  loadGameState, 
  clearGameState, 
  hasSavedGame,
  hasBeenAway,
  hasBeenAwayLong,
} from '../src/engine/persistence';
import { 
  checkMilestones,
  getMilestoneProgress,
} from '../src/engine/milestones';
import type { Milestone } from '../src/engine/types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = 100;
const VERTICAL_SWIPE_THRESHOLD = 60;
// Pull-to-dismiss thresholds for fluid collapse
const COLLAPSE_DISTANCE_THRESHOLD = 80; // pixels of overscroll to trigger collapse
const COLLAPSE_VELOCITY_THRESHOLD = 600; // pixels/sec velocity to trigger collapse

// Calculate content area height (approximate - full screen minus header and bottom buttons)
const CONTENT_HEIGHT = SCREEN_HEIGHT - 200;

const fonts = {
  regular: 'RobotoMono_400Regular',
  medium: 'RobotoMono_500Medium',
  semibold: 'RobotoMono_600SemiBold',
  bold: 'RobotoMono_700Bold',
};

// Spring config for smooth snapping
const SPRING_CONFIG = {
  damping: 20,
  stiffness: 200,
  mass: 0.5,
};

// API URL - using Vercel in both dev and production
const API_URL = 'https://server-theos-projects-465811d6.vercel.app';

// ============ MARKDOWN PARSER ============
// Simple cleanup function - strips markdown artifacts and normalizes whitespace
function cleanMarkdown(text: string): string {
  if (!text) return '';
  
  return text
    // Remove all ** markers (both complete and incomplete)
    .replace(/\*\*/g, '')
    // Remove single * that might be stray formatting
    .replace(/(?<!\S)\*(?!\S)/g, '')
    // Normalize multiple newlines to single
    .replace(/\n{3,}/g, '\n\n')
    // Trim whitespace from start/end
    .trim();
}

// Component to render clean text (stripped of markdown)
function MarkdownText({ children, style }: { children: string; style?: any }) {
  const cleanedText = cleanMarkdown(children);
  
  return (
    <Text style={[style, { fontWeight: '400' }]}>
      {cleanedText}
    </Text>
  );
}

// ============ STAT BAR COMPONENT (VERTICAL FILL) ============
interface StatBarProps {
  icon: 'cash' | 'valuation' | 'morale' | 'market' | 'innovation';
  label: string;
  value: number;
  showColor?: boolean;
  colorOpacity?: any; // Reanimated shared value
}

const iconComponents = {
  cash: DollarSign,
  valuation: TrendingUp,
  morale: Users,
  market: Target,
  innovation: Lightbulb,
};

// Get color based on fill percentage
function getColorForValue(value: number): string {
  if (value < 25) return '#ef4444'; // red-500
  if (value < 50) return '#fbbf24'; // amber-400
  if (value < 75) return '#a3e635'; // lime-400
  return '#22c55e'; // green-500
}

function StatBar({ icon, label, value, showColor = false, colorOpacity }: StatBarProps) {
  const fillPercent = Math.max(0, Math.min(100, value));
  const Icon = iconComponents[icon];
  const statusColor = getColorForValue(value);
  
  const colorStyle = useAnimatedStyle(() => {
    if (!colorOpacity) return { opacity: 0 };
    return {
      opacity: colorOpacity.value,
    };
  });

  return (
    <View style={styles.statContainer}>
      <View style={styles.statIconBox}>
        {/* Base grey fill bar */}
        <View 
          style={[
            styles.statFill, 
            { height: `${fillPercent}%` }
          ]} 
        />
        {/* Colored overlay that fades in/out */}
        {showColor && colorOpacity && (
          <Animated.View 
            style={[
              styles.statFill,
              { 
                height: `${fillPercent}%`,
                backgroundColor: statusColor,
              },
              colorStyle,
            ]} 
          />
        )}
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
  // Loading & startup state
  const [isLoading, setIsLoading] = useState(true);
  const [showStartupDialog, setShowStartupDialog] = useState(false);
  const [savedGameExists, setSavedGameExists] = useState(false);
  const [showSessionSummary, setShowSessionSummary] = useState(false);
  const [wasAwayLong, setWasAwayLong] = useState(false);
  
  // Milestone celebration state
  const [showMilestone, setShowMilestone] = useState(false);
  const [newMilestones, setNewMilestones] = useState<Milestone[]>([]);
  const milestoneOpacity = useSharedValue(0);
  
  // Game state
  const [gameState, setGameState] = useState<GameState>(createInitialGameState());
  const [currentScenario, setCurrentScenario] = useState<Scenario | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [resultText, setResultText] = useState('');
  const [competitorCountdown, setCompetitorCountdown] = useState<number | null>(null);
  const [actualTimePoints, setActualTimePoints] = useState(3);

  // Think panel content
  const [thinkContent, setThinkContent] = useState<{
    context: string;
    keyRisk: string;
    coreTradeoff: string;
  } | null>(null);
  const [isLoadingThink, setIsLoadingThink] = useState(false);
  const [thinkFetched, setThinkFetched] = useState(false);

  // Additional deliberation state
  const [discussContent, setDiscussContent] = useState('');
  const [simulateContent, setSimulateContent] = useState('');
  const [isLoadingDiscuss, setIsLoadingDiscuss] = useState(false);
  const [isLoadingSimulate, setIsLoadingSimulate] = useState(false);
  const [activeSubPanel, setActiveSubPanel] = useState<'discuss' | 'simulate' | null>(null);

  // Animation state
  const [cardExiting, setCardExiting] = useState<'left' | 'right' | null>(null);
  const translateX = useSharedValue(0);
  const rotation = useSharedValue(0);
  const resultOpacity = useSharedValue(0);
  
  // Vertical transition: 0 = card view, 1 = think expanded view
  const expandProgress = useSharedValue(0);
  const isExpandedShared = useSharedValue(false); // Worklet-compatible expanded state
  const isExpanded = useRef(false); // JS-side mirror for callbacks
  
  // Scroll tracking for pull-to-dismiss
  const scrollY = useSharedValue(0);
  const overscrollY = useSharedValue(0); // Tracks how far past top (positive when overscrolling)
  const isDraggingScroll = useSharedValue(false);
  const hasPassedThreshold = useSharedValue(false); // For haptic feedback at threshold
  const isCollapsingFromScroll = useRef(false);
  
  // Button pressed state
  const [pressedButton, setPressedButton] = useState<'A' | 'B' | null>(null);

  // Initialize game - check for saved state
  useEffect(() => {
    async function initializeGame() {
      try {
        const savedState = await loadGameState();
        
        if (savedState && !savedState.gameOver && !savedState.victory) {
          // Saved game exists - show startup dialog
          setGameState(savedState);
          setSavedGameExists(true);
          setShowStartupDialog(true);
          
          // Check if player was away
          if (hasBeenAway(savedState.lastPlayedAt)) {
            setWasAwayLong(hasBeenAwayLong(savedState.lastPlayedAt));
          }
        } else {
          // No saved game or completed game - start fresh
          const newState = createInitialGameState();
          setGameState(newState);
          const scenario = selectNextScenario(newState, scenarioLibrary);
          setCurrentScenario(scenario);
          setCompetitorCountdown(scenario.urgency);
        }
      } catch (error) {
        console.error('Error initializing game:', error);
        // Fallback to new game on error
        const newState = createInitialGameState();
        setGameState(newState);
        const scenario = selectNextScenario(newState, scenarioLibrary);
        setCurrentScenario(scenario);
        setCompetitorCountdown(scenario.urgency);
      } finally {
        setIsLoading(false);
      }
    }
    
    initializeGame();
  }, []);

  const selectNewScenario = useCallback(() => {
    const scenario = selectNextScenario(gameState, scenarioLibrary);
    setCurrentScenario(scenario);
    
    // Fade out result smoothly before transitioning to new scenario
    resultOpacity.value = withTiming(0, { 
      duration: 600,
      easing: Easing.inOut(Easing.cubic),
    }, () => {
      runOnJS(setShowResult)(false);
    });
    
    setThinkContent(null);
    setThinkFetched(false);
    setDiscussContent('');
    setSimulateContent('');
    setCompetitorCountdown(scenario.urgency);
    setActualTimePoints(gameState.timePoints);
    setCardExiting(null);
    setActiveSubPanel(null);
    setNewMilestones([]); // Clear milestone celebrations
    translateX.value = 0;
    rotation.value = 0;
    expandProgress.value = 0;
    overscrollY.value = 0;
    hasPassedThreshold.value = false;
    isExpandedShared.value = false;
    isExpanded.current = false;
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
        // Check for exit type
        if (newState.exitType) {
          const exitMessages: Record<string, string> = {
            acquisition: '🎉 ACQUIRED!',
            ipo: '🚀 IPO SUCCESS!',
            retirement: '🏖️ RETIRED CEO',
            merger: '🤝 MERGER COMPLETE!',
          };
          setResultText(exitMessages[newState.exitType] || '🎉 VICTORY!');
        } else {
          setResultText('🎉 VICTORY!');
        }
      } else {
        setResultText(outcome);
      }

      setShowResult(true);
      setGameState(newState);
      setActualTimePoints(newState.timePoints);
      
      // Save game state after each decision
      saveGameState(newState);
      
      // Check for newly achieved milestones
      const achievedThisTurn = newState.milestonesAchieved.filter(
        m => m.achievedAtTurn === newState.turn - 1 // We just incremented turn in processDecision
      );
      if (achievedThisTurn.length > 0) {
        setNewMilestones(achievedThisTurn);
      }
      
      // Cinematic fade in - slow reveal on black background
      resultOpacity.value = withTiming(1, { 
        duration: 800,
        easing: Easing.out(Easing.quad),
      });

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
          // Hold result on screen for cinematic effect before transitioning
          setTimeout(() => {
            selectNewScenario();
          }, 3200);
        }
      }, 300);
    },
    [makeDecision, selectNewScenario]
  );

  const resetGame = useCallback(async () => {
    // Clear saved state
    await clearGameState();
    
    const newState = createInitialGameState();
    const scenario = selectNextScenario(newState, scenarioLibrary);
    
    // Reset all animation values first
    translateX.value = 0;
    rotation.value = 0;
    expandProgress.value = 0;
    overscrollY.value = 0;
    hasPassedThreshold.value = false;
    isExpandedShared.value = false;
    isExpanded.current = false;
    resultOpacity.value = 0;
    
    // Then update all state together
    setGameState(newState);
    setCurrentScenario(scenario);
    setCompetitorCountdown(scenario.urgency);
    setActualTimePoints(3);
    setShowResult(false);
    setResultText('');
    setThinkContent(null);
    setThinkFetched(false);
    setDiscussContent('');
    setSimulateContent('');
    setActiveSubPanel(null);
    setCardExiting(null);
    setNewMilestones([]);
    
    // Save the new game state
    await saveGameState(newState);
  }, [translateX, rotation, expandProgress, overscrollY, hasPassedThreshold, isExpandedShared, resultOpacity]);

  // Continue saved game from startup dialog
  const handleContinueGame = useCallback(() => {
    setShowStartupDialog(false);
    
    // Update session count and timestamp
    const updatedState = {
      ...gameState,
      sessionCount: gameState.sessionCount + 1,
      lastPlayedAt: Date.now(),
    };
    setGameState(updatedState);
    
    // Show session summary if player was away
    if (hasBeenAway(gameState.lastPlayedAt)) {
      setShowSessionSummary(true);
    } else {
      // Just continue - select next scenario
      const scenario = selectNextScenario(updatedState, scenarioLibrary);
      setCurrentScenario(scenario);
      setCompetitorCountdown(scenario.urgency);
    }
    
    // Save updated session info
    saveGameState(updatedState);
  }, [gameState]);

  // Start new game from startup dialog
  const handleNewGame = useCallback(async () => {
    setShowStartupDialog(false);
    setSavedGameExists(false);
    await resetGame();
  }, [resetGame]);

  // Dismiss session summary and continue playing
  const handleDismissSummary = useCallback(() => {
    setShowSessionSummary(false);
    const scenario = selectNextScenario(gameState, scenarioLibrary);
    setCurrentScenario(scenario);
    setCompetitorCountdown(scenario.urgency);
  }, [gameState]);

  // Parse streaming Think content into sections
  const parseThinkContent = useCallback((content: string) => {
    // Clean markdown from raw content
    const cleaned = cleanMarkdown(content);
    
    const contextMatch = cleaned.match(/(?:context|background|situation)[:.]?\s*([\s\S]*?)(?=(?:key risk|risk|tradeoff|$))/i);
    const riskMatch = cleaned.match(/(?:key risk|risk)[:.]?\s*([\s\S]*?)(?=(?:core tradeoff|tradeoff|$))/i);
    const tradeoffMatch = cleaned.match(/(?:core tradeoff|tradeoff)[:.]?\s*([\s\S]*?)$/i);

    if (!contextMatch && !riskMatch && !tradeoffMatch) {
      setThinkContent({
        context: cleaned,
        keyRisk: '',
        coreTradeoff: '',
      });
      return;
    }

    setThinkContent({
      context: contextMatch?.[1]?.trim() || cleaned.split(/(?:key risk|risk)/i)[0]?.trim() || '',
      keyRisk: riskMatch?.[1]?.trim() || '',
      coreTradeoff: tradeoffMatch?.[1]?.trim() || '',
    });
  }, []);

  // Fetch Think content (Context, Key Risk, Core Tradeoff)
  const fetchThinkContent = useCallback(() => {
    if (!currentScenario || thinkFetched) return;

    setIsLoadingThink(true);
    setThinkFetched(true);
    advanceTime(1, -5);

    const xhr = new XMLHttpRequest();
    let accumulated = '';
    let lastProcessedIndex = 0;

    xhr.open('POST', `${API_URL}/api/deliberate`, true);
    xhr.setRequestHeader('Content-Type', 'application/json');

    // Use onreadystatechange which fires multiple times as data arrives
    xhr.onreadystatechange = () => {
      if (xhr.readyState === 3 || xhr.readyState === 4) {
        // readyState 3 = LOADING, 4 = DONE
        const responseText = xhr.responseText;
        
        // Process only new text since last time
        const newText = responseText.substring(lastProcessedIndex);
        lastProcessedIndex = responseText.length;

        if (newText) {
          // Process the new chunk
          const lines = newText.split('\n');
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.content) {
                  accumulated += data.content;
                  parseThinkContent(accumulated);
                  // Turn off loading as soon as we get first content
                  if (accumulated.length > 0) {
                    setIsLoadingThink(false);
                  }
                }
              } catch (e) {
                // Ignore parse errors for incomplete JSON
              }
            }
          }
        }
      }

      if (xhr.readyState === 4) {
        setIsLoadingThink(false);
        if (xhr.status !== 200) {
          setThinkContent({
            context: 'Failed to load. Please try again.',
            keyRisk: '',
            coreTradeoff: '',
          });
        }
      }
    };

    xhr.onerror = () => {
      setIsLoadingThink(false);
      setThinkContent({
        context: 'Network error. Check your connection.',
        keyRisk: '',
        coreTradeoff: '',
      });
    };

    xhr.send(
      JSON.stringify({
        action: 'learn_more',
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
  }, [currentScenario, gameState, thinkFetched, advanceTime, parseThinkContent]);

  // Fetch Discuss/Simulate content
  const fetchDeliberation = useCallback(
    (
      action: 'consult_team' | 'simulate_paths',
      setContent: (content: string) => void,
      setLoading: (loading: boolean) => void
    ) => {
      if (!currentScenario) return;

      setLoading(true);
      setContent('');

      const xhr = new XMLHttpRequest();
      let accumulated = '';
      let lastProcessedIndex = 0;

      xhr.open('POST', `${API_URL}/api/deliberate`, true);
      xhr.setRequestHeader('Content-Type', 'application/json');

      // Use onreadystatechange which fires multiple times as data arrives
      xhr.onreadystatechange = () => {
        if (xhr.readyState === 3 || xhr.readyState === 4) {
          // readyState 3 = LOADING, 4 = DONE
          const responseText = xhr.responseText;
          
          // Process only new text since last time
          const newText = responseText.substring(lastProcessedIndex);
          lastProcessedIndex = responseText.length;

          if (newText) {
            // Process the new chunk
            const lines = newText.split('\n');
            
            for (const line of lines) {
              if (line.startsWith('data: ')) {
                try {
                  const data = JSON.parse(line.slice(6));
                  if (data.content) {
                    accumulated += data.content;
                    setContent(accumulated);
                    // Turn off loading as soon as we get first content
                    if (accumulated.length > 0) {
                      setLoading(false);
                    }
                  }
                } catch (e) {
                  // Ignore parse errors for incomplete JSON
                }
              }
            }
          }
        }

        if (xhr.readyState === 4) {
          setLoading(false);
          if (xhr.status !== 200) {
            setContent('Failed to load. Please try again.');
          }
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

  // Handler for Think button (triggers AI analysis)
  const handleThink = useCallback(() => {
    if (!thinkFetched && actualTimePoints >= 1) {
      fetchThinkContent();
    }
  }, [thinkFetched, actualTimePoints, fetchThinkContent]);

  const handleDiscuss = useCallback(() => {
    if (activeSubPanel === 'discuss' && discussContent) {
      setActiveSubPanel(null);
      return;
    }
    setActiveSubPanel('discuss');
    if (!discussContent) {
      advanceTime(2, -8);
      fetchDeliberation('consult_team', setDiscussContent, setIsLoadingDiscuss);
    }
  }, [activeSubPanel, discussContent, advanceTime, fetchDeliberation]);

  const handleSimulate = useCallback(() => {
    if (activeSubPanel === 'simulate' && simulateContent) {
      setActiveSubPanel(null);
      return;
    }
    setActiveSubPanel('simulate');
    if (!simulateContent) {
      advanceTime(3, -10);
      fetchDeliberation('simulate_paths', setSimulateContent, setIsLoadingSimulate);
    }
  }, [activeSubPanel, simulateContent, advanceTime, fetchDeliberation]);

  // Called when expansion completes - no longer auto-fetches Think content
  const onExpandComplete = useCallback((expanded: boolean) => {
    isExpandedShared.value = expanded;
    isExpanded.current = expanded;
    // Think content is now fetched manually via Think button
  }, []);

  // Collapse think view - "drop down" animation
  // Used by: header tap, pull-to-dismiss gesture
  const handleCollapseThink = useCallback(() => {
    if (isCollapsingFromScroll.current) return; // Prevent double triggers
    isCollapsingFromScroll.current = true;
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    // Use timing with easeOut for a satisfying "drop" feel
    // The card drops in from above, thinking drops down and out
    expandProgress.value = withTiming(0, {
      duration: 350,
      easing: Easing.out(Easing.quad),
    });
    
    // Reset overscroll tracking
    overscrollY.value = withTiming(0, { duration: 200 });
    
    // Update both JS ref and shared value
    isExpandedShared.value = false;
    isExpanded.current = false;
    setActiveSubPanel(null);
    
    // Reset the flag after animation
    setTimeout(() => {
      isCollapsingFromScroll.current = false;
    }, 400);
  }, []);

  // Haptic feedback when crossing threshold
  const triggerThresholdHaptic = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  // Unified scroll handler with pull-to-dismiss detection
  // Allows normal scroll bounce, but commits to collapse at threshold/velocity
  const thinkScrollHandler = useAnimatedScrollHandler({
    onBeginDrag: () => {
      isDraggingScroll.value = true;
      hasPassedThreshold.value = false;
    },
    onScroll: (event) => {
      const y = event.contentOffset.y;
      scrollY.value = y;
      
      // Only track overscroll when expanded (detail view)
      if (!isExpandedShared.value) return;
      
      // Track overscroll amount (negative offset = pulling past top)
      // This drives the visual feedback during the pull
      if (y < 0) {
        overscrollY.value = -y; // Convert to positive for easier math
        
        // Trigger haptic when crossing threshold (only once per drag)
        if (overscrollY.value > COLLAPSE_DISTANCE_THRESHOLD && !hasPassedThreshold.value) {
          hasPassedThreshold.value = true;
          runOnJS(triggerThresholdHaptic)();
        }
        // Reset if they pull back above threshold
        if (overscrollY.value < COLLAPSE_DISTANCE_THRESHOLD * 0.8) {
          hasPassedThreshold.value = false;
        }
      } else {
        overscrollY.value = 0;
        // Don't reset hasPassedThreshold here - only on begin drag or end drag
      }
    },
    onEndDrag: (event) => {
      isDraggingScroll.value = false;
      
      // Only process collapse when expanded
      if (!isExpandedShared.value) {
        hasPassedThreshold.value = false;
        return;
      }
      
      const velocityY = event.velocity?.y ?? 0;
      
      // Two ways to trigger collapse:
      // 1. Threshold was crossed during this drag (captured by flag, not instantaneous value)
      // 2. Flicked downward with enough velocity
      const thresholdWasCrossed = hasPassedThreshold.value;
      const flingVelocity = velocityY > COLLAPSE_VELOCITY_THRESHOLD;
      
      if (thresholdWasCrossed || flingVelocity) {
        hasPassedThreshold.value = false;
        runOnJS(handleCollapseThink)();
        return; // Don't reset overscroll - let collapse animation handle it
      }
      
      // If not collapsing, let overscroll spring back naturally
      hasPassedThreshold.value = false;
      if (overscrollY.value > 0) {
        overscrollY.value = withSpring(0, { damping: 20, stiffness: 300 });
      }
    },
  });

  // Card horizontal swipe gesture (for decisions) - only active when not expanded
  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-20, 20])
    .onUpdate((event) => {
      // Only allow horizontal swipe when collapsed
      if (expandProgress.value < 0.3) {
        translateX.value = event.translationX;
        rotation.value = event.translationX * 0.03;
      }
    })
    .onEnd((event) => {
      if (expandProgress.value < 0.3 && Math.abs(event.translationX) > SWIPE_THRESHOLD) {
        const direction = event.translationX > 0 ? 'right' : 'left';
        const choice = direction === 'left' ? 'A' : 'B';

        translateX.value = withTiming(direction === 'left' ? -SCREEN_WIDTH * 1.5 : SCREEN_WIDTH * 1.5, {
          duration: 300,
        });
        rotation.value = withTiming(direction === 'left' ? -15 : 15, { duration: 300 });

        runOnJS(handleDecision)(choice);
      } else {
        translateX.value = withSpring(0, SPRING_CONFIG);
        rotation.value = withSpring(0, SPRING_CONFIG);
      }
    });

  // Vertical swipe gesture (for Think panel transition)
  // ONLY active when collapsed - when expanded, ScrollView handles everything
  const verticalPanGesture = Gesture.Pan()
    .activeOffsetY([-10, 10])
    .failOffsetX([-20, 20])
    .onStart(() => {
      // Block gesture if already expanded - ScrollView will handle
      if (isExpandedShared.value) {
        return;
      }
    })
    .onUpdate((event) => {
      // Only respond when collapsed
      if (isExpandedShared.value) {
        return;
      }
      
      const translationY = event.translationY;
      
      // When collapsed, only allow swipe up (negative Y)
      if (translationY < 0) {
        // Map translation to progress (0 to 1 range)
        const progress = Math.min(1, Math.abs(translationY) / (CONTENT_HEIGHT * 0.5));
        expandProgress.value = progress;
      }
    })
    .onEnd((event) => {
      // Only handle expansion from collapsed state
      if (isExpandedShared.value) {
        return;
      }
      
      const velocityY = event.velocityY;
      const currentProgress = expandProgress.value;
      
      // Determine if we should expand based on progress and velocity
      let targetExpanded: boolean;
      
      if (Math.abs(velocityY) > 500) {
        // Fast swipe - use velocity direction (negative = up = expand)
        targetExpanded = velocityY < 0;
      } else {
        // Slow swipe - snap to nearest state
        targetExpanded = currentProgress > 0.5;
      }
      
      // Animate to target - use timing for direct feel (no spring bounce)
      expandProgress.value = withTiming(targetExpanded ? 1 : 0, {
        duration: 200,
        easing: Easing.out(Easing.ease),
      });
      
      // Trigger haptic and callback - also update shared value immediately
      if (targetExpanded) {
        isExpandedShared.value = true;
        runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
        runOnJS(onExpandComplete)(true);
      }
    });


  // Combine gestures
  const composedGesture = Gesture.Race(verticalPanGesture, panGesture);

  // ============ ANIMATED STYLES ============
  
  // Card view animates out (slides UP and fades out)
  // During overscroll, card "peeks" back in to hint at return
  const cardContainerStyle = useAnimatedStyle(() => {
    const baseTranslateY = interpolate(
      expandProgress.value,
      [0, 1],
      [0, -CONTENT_HEIGHT * 0.4],
      Extrapolation.CLAMP
    );
    const baseOpacity = interpolate(
      expandProgress.value,
      [0, 0.4, 0.7],
      [1, 0.5, 0],
      Extrapolation.CLAMP
    );
    const baseScale = interpolate(
      expandProgress.value,
      [0, 1],
      [1, 0.95],
      Extrapolation.CLAMP
    );
    
    // During overscroll, the card starts to peek back in
    // This creates anticipation for the "drop back" animation
    const overscrollPeekY = interpolate(
      overscrollY.value,
      [0, COLLAPSE_DISTANCE_THRESHOLD, COLLAPSE_DISTANCE_THRESHOLD * 2],
      [0, 30, 60],
      Extrapolation.CLAMP
    );
    
    // Card becomes slightly more visible during overscroll
    const overscrollOpacity = interpolate(
      overscrollY.value,
      [0, COLLAPSE_DISTANCE_THRESHOLD],
      [0, 0.15],
      Extrapolation.CLAMP
    );
    
    return {
      transform: [
        { translateY: baseTranslateY + overscrollPeekY },
        { scale: baseScale },
      ],
      opacity: baseOpacity + overscrollOpacity,
    };
  });

  // Card horizontal swipe style
  const cardSwipeStyle = useAnimatedStyle(() => {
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

  // Think view container - just handles pointer events
  const thinkContainerStyle = useAnimatedStyle(() => {
    return {
      pointerEvents: expandProgress.value > 0.3 ? 'auto' : 'none',
    };
  });

  // Think header drops in from above and fades in
  // Also responds to overscroll to hint at dismiss action
  const thinkHeaderStyle = useAnimatedStyle(() => {
    const baseTranslateY = interpolate(
      expandProgress.value,
      [0.5, 1],
      [-30, 0],
      Extrapolation.CLAMP
    );
    const baseOpacity = interpolate(
      expandProgress.value,
      [0.5, 0.85],
      [0, 1],
      Extrapolation.CLAMP
    );
    
    // Header follows the pull slightly
    const overscrollTranslate = interpolate(
      overscrollY.value,
      [0, COLLAPSE_DISTANCE_THRESHOLD],
      [0, 15],
      Extrapolation.CLAMP
    );
    
    return {
      transform: [{ translateY: baseTranslateY + overscrollTranslate }],
      opacity: baseOpacity,
    };
  });

  // Think content fades in and slides up slightly
  // Also responds to overscroll for "pull to dismiss" visual feedback
  const thinkContentStyle = useAnimatedStyle(() => {
    const baseTranslateY = interpolate(
      expandProgress.value,
      [0.3, 1],
      [40, 0],
      Extrapolation.CLAMP
    );
    const baseOpacity = interpolate(
      expandProgress.value,
      [0.4, 0.9],
      [0, 1],
      Extrapolation.CLAMP
    );
    
    // Overscroll influence: content follows finger slightly for "pull" feel
    // This creates visual feedback hinting that release will dismiss
    const overscrollTranslate = interpolate(
      overscrollY.value,
      [0, COLLAPSE_DISTANCE_THRESHOLD, COLLAPSE_DISTANCE_THRESHOLD * 2],
      [0, 20, 40],
      Extrapolation.CLAMP
    );
    
    // Subtle opacity reduction as you approach threshold
    const overscrollOpacity = interpolate(
      overscrollY.value,
      [0, COLLAPSE_DISTANCE_THRESHOLD],
      [1, 0.85],
      Extrapolation.CLAMP
    );
    
    // Subtle scale reduction for depth effect
    const overscrollScale = interpolate(
      overscrollY.value,
      [0, COLLAPSE_DISTANCE_THRESHOLD * 1.5],
      [1, 0.98],
      Extrapolation.CLAMP
    );
    
    return {
      transform: [
        { translateY: baseTranslateY + overscrollTranslate },
        { scale: overscrollScale },
      ],
      opacity: baseOpacity * overscrollOpacity,
    };
  });

  // Bottom buttons transition - decision buttons just fade
  const decisionButtonsStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      expandProgress.value,
      [0, 0.4],
      [1, 0],
      Extrapolation.CLAMP
    );
    
    return {
      opacity,
      pointerEvents: expandProgress.value < 0.3 ? 'auto' : 'none',
    };
  });

  // Deliberation buttons slide up from below
  const deliberationButtonsStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      expandProgress.value,
      [0.5, 1],
      [60, 0],
      Extrapolation.CLAMP
    );
    const opacity = interpolate(
      expandProgress.value,
      [0.5, 0.8],
      [0, 1],
      Extrapolation.CLAMP
    );
    
    return {
      transform: [{ translateY }],
      opacity,
      pointerEvents: expandProgress.value > 0.7 ? 'auto' : 'none',
    };
  });

  // Left swipe indicator bar
  const leftIndicatorStyle = useAnimatedStyle(() => {
    const indicatorTranslateY = interpolate(translateX.value, [-100, 0], [0, -200], Extrapolation.CLAMP);
    const opacity = interpolate(translateX.value, [-100, -30, 0], [1, 0.8, 0], Extrapolation.CLAMP);
    const counterRotation = -rotation.value;
    return { 
      transform: [
        { translateY: indicatorTranslateY },
        { rotate: `${counterRotation}deg` },
      ],
      opacity,
    };
  });

  // Right swipe indicator bar
  const rightIndicatorStyle = useAnimatedStyle(() => {
    const indicatorTranslateY = interpolate(translateX.value, [0, 100], [-200, 0], Extrapolation.CLAMP);
    const opacity = interpolate(translateX.value, [0, 30, 100], [0, 0.8, 1], Extrapolation.CLAMP);
    const counterRotation = -rotation.value;
    return { 
      transform: [
        { translateY: indicatorTranslateY },
        { rotate: `${counterRotation}deg` },
      ],
      opacity,
    };
  });

  // Card content fades when swiping horizontally
  const cardContentOpacity = useAnimatedStyle(() => {
    const opacity = interpolate(
      Math.abs(translateX.value), 
      [0, 50, 100], 
      [1, 0.7, 0.5], 
      Extrapolation.CLAMP
    );
    return { opacity };
  });

  // Swipe hint animates with vertical drag
  const swipeUpHintStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      expandProgress.value,
      [0, 0.2],
      [0, -20],
      Extrapolation.CLAMP
    );
    const opacity = interpolate(
      expandProgress.value,
      [0, 0.3],
      [1, 0],
      Extrapolation.CLAMP
    );
    return {
      transform: [{ translateY }],
      opacity,
    };
  });

  // Result fade animation
  const resultStyle = useAnimatedStyle(() => {
    return {
      opacity: resultOpacity.value,
    };
  });

  // ============ LOADING SCREEN ============
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingScreen}>
          <ActivityIndicator color="#fff" size="large" />
          <Text style={styles.loadingScreenText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ============ STARTUP DIALOG ============
  if (showStartupDialog) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.startupContainer}>
          <View style={styles.startupCard}>
            <Text style={styles.startupTitle}>Welcome Back, CEO</Text>
            <Text style={styles.startupSubtitle}>
              Turn {gameState.turn} • Session {gameState.sessionCount}
            </Text>
            
            <View style={styles.startupStats}>
              <View style={styles.statsRow}>
                <StatBar icon="cash" label="Cash" value={gameState.cash} />
                <StatBar icon="morale" label="Morale" value={gameState.morale} />
                <StatBar icon="market" label="Market" value={gameState.market} />
                <StatBar icon="valuation" label="Value" value={gameState.valuation} />
                <StatBar icon="innovation" label="Innovation" value={gameState.innovation} />
              </View>
            </View>
            
            <View style={styles.startupButtons}>
              <TouchableOpacity 
                style={styles.continueButton} 
                onPress={handleContinueGame}
              >
                <Play color="#0a0a0a" size={20} strokeWidth={2} />
                <Text style={styles.continueButtonText}>Continue</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.newGameButton} 
                onPress={handleNewGame}
              >
                <RotateCcw color="#fafafa" size={18} strokeWidth={2} />
                <Text style={styles.newGameButtonText}>New Game</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // ============ SESSION SUMMARY MODAL ============
  const renderSessionSummaryModal = () => (
    <Modal
      visible={showSessionSummary}
      transparent={true}
      animationType="fade"
    >
      <View style={styles.modalOverlay}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>
            {wasAwayLong ? 'Welcome Back!' : 'Resuming...'}
          </Text>
          <Text style={styles.summarySubtitle}>
            Turn {gameState.turn} • Session {gameState.sessionCount}
          </Text>
          
          {gameState.narrativeSummary.length > 0 && (
            <View style={styles.narrativeSection}>
              <Text style={styles.narrativeSectionTitle}>Recent Events</Text>
              {gameState.narrativeSummary.slice(-3).map((beat, index) => (
                <Text key={index} style={styles.narrativeBeat}>• {beat}</Text>
              ))}
            </View>
          )}
          
          <View style={styles.summaryStats}>
            <View style={styles.statsRow}>
              <StatBar icon="cash" label="Cash" value={gameState.cash} />
              <StatBar icon="morale" label="Morale" value={gameState.morale} />
              <StatBar icon="market" label="Market" value={gameState.market} />
              <StatBar icon="valuation" label="Value" value={gameState.valuation} />
              <StatBar icon="innovation" label="Innovation" value={gameState.innovation} />
            </View>
          </View>
          
          <TouchableOpacity 
            style={styles.dismissButton} 
            onPress={handleDismissSummary}
          >
            <Text style={styles.dismissButtonText}>Continue</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  // ============ GAME OVER / EXIT SCREEN ============
  if (gameState.gameOver || gameState.victory) {
    // Determine title and message based on exit type
    let title = '💀 Game Over';
    let subtitle = resultText;
    
    if (gameState.victory) {
      if (gameState.exitType) {
        const exitTitles: Record<string, string> = {
          acquisition: '🎉 Acquired!',
          ipo: '🚀 IPO Success!',
          retirement: '🏖️ Retired',
          merger: '🤝 Merged',
        };
        title = exitTitles[gameState.exitType] || '🎉 Victory!';
      } else {
        title = '🎉 Victory!';
      }
    }
    
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.gameOverScrollContent}>
          <View style={styles.gameOverContainer}>
            <View style={styles.gameOverCard}>
              <Text style={styles.gameOverTitle}>{title}</Text>
              <Text style={styles.gameOverSubtitle}>
                Turn {gameState.turn} • Session {gameState.sessionCount}
              </Text>
              <Text style={styles.gameOverText}>{subtitle}</Text>

              <View style={styles.gameOverStats}>
                <View style={styles.statsRow}>
                  <StatBar icon="cash" label="Cash" value={gameState.cash} />
                  <StatBar icon="morale" label="Morale" value={gameState.morale} />
                  <StatBar icon="market" label="Market" value={gameState.market} />
                  <StatBar icon="valuation" label="Value" value={gameState.valuation} />
                  <StatBar icon="innovation" label="Innovation" value={gameState.innovation} />
                </View>
              </View>

              {/* Milestones achieved */}
              {gameState.milestonesAchieved.length > 0 && (
                <View style={styles.gameOverMilestones}>
                  <Text style={styles.gameOverMilestonesTitle}>
                    Milestones ({gameState.milestonesAchieved.length})
                  </Text>
                  <View style={styles.milestonesGrid}>
                    {gameState.milestonesAchieved.map((milestone) => (
                      <View key={milestone.id} style={styles.gameOverMilestoneBadge}>
                        <Text style={styles.gameOverMilestoneTitle}>🏆 {milestone.title}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Recent narrative */}
              {gameState.narrativeSummary.length > 0 && (
                <View style={styles.gameOverNarrative}>
                  <Text style={styles.gameOverNarrativeTitle}>Your Journey</Text>
                  {gameState.narrativeSummary.slice(-5).map((beat, index) => (
                    <Text key={index} style={styles.gameOverNarrativeBeat}>• {beat}</Text>
                  ))}
                </View>
              )}

              <TouchableOpacity style={styles.playAgainButton} onPress={resetGame}>
                <Text style={styles.playAgainText}>Play Again</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ============ MAIN GAME UI ============
  return (
    <SafeAreaView style={styles.container}>
      {/* Session Summary Modal */}
      {renderSessionSummaryModal()}
      
      {/* Header Stats Row */}
      <View style={styles.header}>
        <View style={styles.statsRow}>
          <StatBar icon="cash" label="Cash" value={gameState.cash} showColor={showResult} colorOpacity={resultOpacity} />
          <StatBar icon="morale" label="Morale" value={gameState.morale} showColor={showResult} colorOpacity={resultOpacity} />
          <StatBar icon="market" label="Market" value={gameState.market} showColor={showResult} colorOpacity={resultOpacity} />
          <StatBar icon="valuation" label="Value" value={gameState.valuation} showColor={showResult} colorOpacity={resultOpacity} />
          <StatBar icon="innovation" label="Innovation" value={gameState.innovation} showColor={showResult} colorOpacity={resultOpacity} />
        </View>
      </View>

      {/* Main Content Area */}
      <GestureDetector gesture={composedGesture}>
        <View style={styles.mainContent}>
          {currentScenario && !showResult && (
            <>
              {/* ============ CARD VIEW (Default State) ============ */}
              <Animated.View style={[styles.cardContainer, cardContainerStyle]}>
                <Animated.View style={[styles.cardAnimated, cardSwipeStyle]}>
                  <View style={styles.card}>
                    {/* Left swipe indicator */}
                    <Animated.View style={[styles.swipeIndicatorBar, leftIndicatorStyle]}>
                      <View style={styles.swipeIndicatorContent}>
                        <View style={styles.swipeTextSpacer} />
                        <Text style={[styles.swipeIndicatorText, styles.swipeTextRight]}>
                          {currentScenario.optionA.text}
                        </Text>
                      </View>
                    </Animated.View>
                    
                    {/* Right swipe indicator */}
                    <Animated.View style={[styles.swipeIndicatorBar, rightIndicatorStyle]}>
                      <View style={styles.swipeIndicatorContent}>
                        <Text style={[styles.swipeIndicatorText, styles.swipeTextLeft]}>
                          {currentScenario.optionB.text}
                        </Text>
                        <View style={styles.swipeTextSpacer} />
                      </View>
                    </Animated.View>

                    {/* Card content */}
                    <Animated.View style={[styles.cardContent, cardContentOpacity]}>
                      <Text style={styles.cardTitle}>{currentScenario.title}</Text>
                      <Text style={styles.cardDescription}>{currentScenario.description}</Text>
                      
                      {/* Swipe up hint */}
                      <Animated.View style={[styles.swipeUpHint, swipeUpHintStyle]}>
                        <ChevronUp color="#525252" size={20} strokeWidth={1.5} />
                        <Text style={styles.swipeUpText}>Swipe up to think</Text>
                      </Animated.View>
                    </Animated.View>
                  </View>
                </Animated.View>
              </Animated.View>

              {/* ============ THINK VIEW (Expanded State) ============ */}
              <Animated.View style={[styles.thinkContainer, thinkContainerStyle]}>
                {/* Collapsed Title Header - tappable to collapse */}
                <TouchableOpacity 
                  onPress={handleCollapseThink}
                  activeOpacity={0.7}
                >
                  <Animated.View style={[styles.collapsedHeader, thinkHeaderStyle]}>
                    <Text style={styles.collapsedTitle}>{currentScenario.title}</Text>
                    <ChevronDown color="#fafafa" size={24} strokeWidth={1.5} />
                  </Animated.View>
                </TouchableOpacity>

                {/* Details Content - pull down to dismiss (handled by scroll handler) */}
                <Animated.ScrollView 
                  style={[styles.thinkScrollView, thinkContentStyle]}
                  contentContainerStyle={styles.thinkScrollContent}
                  showsVerticalScrollIndicator={false}
                  onScroll={thinkScrollHandler}
                  scrollEventThrottle={16}
                  bounces={true}
                >
                  {/* Preset Details - Always visible immediately */}
                  {currentScenario.details ? (
                    <View style={styles.presetDetails}>
                      {currentScenario.details.background ? (
                        <View style={styles.thinkSection}>
                          <Text style={styles.thinkSectionTitle}>Background</Text>
                          <Text style={styles.thinkSectionText}>{currentScenario.details.background}</Text>
                        </View>
                      ) : null}
                      {currentScenario.details.considerations ? (
                        <View style={styles.thinkSection}>
                          <Text style={styles.thinkSectionTitle}>Considerations</Text>
                          <Text style={styles.thinkSectionText}>{currentScenario.details.considerations}</Text>
                        </View>
                      ) : null}
                      {currentScenario.details.tradeoff ? (
                        <View style={styles.thinkSection}>
                          <Text style={styles.thinkSectionTitle}>Tradeoff</Text>
                          <Text style={styles.thinkSectionText}>{currentScenario.details.tradeoff}</Text>
                        </View>
                      ) : null}
                    </View>
                  ) : (
                    <View style={styles.noDetailsPlaceholder}>
                      <Text style={styles.noDetailsText}>
                        Use the buttons below to analyze this decision.
                      </Text>
                    </View>
                  )}

                  {/* AI Think Content - Only after Think button pressed */}
                  {(isLoadingThink || thinkContent) && (
                    <View style={styles.aiThinkContent}>
                      <View style={styles.aiThinkDivider} />
                      <Text style={styles.aiThinkLabel}>AI Analysis</Text>
                      
                      {isLoadingThink ? (
                        <View style={styles.loadingContainer}>
                          <ActivityIndicator color="#fff" />
                          <Text style={styles.loadingText}>Analyzing...</Text>
                        </View>
                      ) : thinkContent ? (
                        <View style={styles.thinkSections}>
                          {thinkContent.context ? (
                            <View style={styles.thinkSection}>
                              <Text style={styles.thinkSectionTitle}>Assessment</Text>
                              <Text style={styles.thinkSectionText}>{thinkContent.context}</Text>
                            </View>
                          ) : null}
                          {thinkContent.keyRisk ? (
                            <View style={styles.thinkSection}>
                              <Text style={styles.thinkSectionTitle}>Key Risk</Text>
                              <Text style={styles.thinkSectionText}>{thinkContent.keyRisk}</Text>
                            </View>
                          ) : null}
                          {thinkContent.coreTradeoff ? (
                            <View style={styles.thinkSection}>
                              <Text style={styles.thinkSectionTitle}>Core Tradeoff</Text>
                              <Text style={styles.thinkSectionText}>{thinkContent.coreTradeoff}</Text>
                            </View>
                          ) : null}
                        </View>
                      ) : null}
                    </View>
                  )}

                  {/* Sub-panel content (Discuss/Simulate) */}
                  {activeSubPanel && (
                    <View style={styles.subPanelContent}>
                      <View style={styles.subPanelDivider} />
                      {activeSubPanel === 'discuss' && (
                        <>
                          <Text style={styles.thinkSectionTitle}>Team Discussion</Text>
                          {isLoadingDiscuss ? (
                            <View style={styles.loadingContainer}>
                              <ActivityIndicator color="#fff" size="small" />
                              <Text style={styles.loadingText}>Discussing...</Text>
                            </View>
                          ) : (
                            <Text style={styles.thinkSectionText}>{discussContent}</Text>
                          )}
                        </>
                      )}
                      {activeSubPanel === 'simulate' && (
                        <>
                          <Text style={styles.thinkSectionTitle}>Simulation Results</Text>
                          {isLoadingSimulate ? (
                            <View style={styles.loadingContainer}>
                              <ActivityIndicator color="#fff" size="small" />
                              <Text style={styles.loadingText}>Simulating...</Text>
                            </View>
                          ) : (
                            <Text style={styles.thinkSectionText}>{simulateContent}</Text>
                          )}
                        </>
                      )}
                    </View>
                  )}
                </Animated.ScrollView>
              </Animated.View>
            </>
          )}

          {showResult && (
            <Animated.View style={[styles.resultOverlay, resultStyle]}>
              <Text style={styles.resultText}>{resultText}</Text>
              
              {/* Milestone celebration */}
              {newMilestones.length > 0 && (
                <View style={styles.milestoneContainer}>
                  {newMilestones.map((milestone) => (
                    <View key={milestone.id} style={styles.milestoneBadge}>
                      <Text style={styles.milestoneTitle}>🏆 {milestone.title}</Text>
                      <Text style={styles.milestoneDescription}>{milestone.description}</Text>
                    </View>
                  ))}
                </View>
              )}
            </Animated.View>
          )}
        </View>
      </GestureDetector>

      {/* Bottom Buttons */}
      {currentScenario && !showResult && (
        <View style={styles.bottomButtonsContainer}>
          {/* Decision buttons (visible when collapsed) */}
          <Animated.View style={[styles.bottomButtonsAbsolute, decisionButtonsStyle]}>
            <View style={styles.decisionRow}>
              <TouchableOpacity
                style={[
                  styles.decisionButton,
                  pressedButton === 'A' && styles.decisionButtonPressed
                ]}
                onPress={() => handleDecision('A')}
                onPressIn={() => setPressedButton('A')}
                onPressOut={() => setPressedButton(null)}
              >
                <Text 
                  style={[
                    styles.decisionButtonText,
                    pressedButton === 'A' && styles.decisionButtonTextPressed
                  ]} 
                  numberOfLines={3}
                >
                  {currentScenario.optionA.text}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.decisionButton,
                  pressedButton === 'B' && styles.decisionButtonPressed
                ]}
                onPress={() => handleDecision('B')}
                onPressIn={() => setPressedButton('B')}
                onPressOut={() => setPressedButton(null)}
              >
                <Text 
                  style={[
                    styles.decisionButtonText,
                    pressedButton === 'B' && styles.decisionButtonTextPressed
                  ]} 
                  numberOfLines={3}
                >
                  {currentScenario.optionB.text}
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Deliberation buttons (visible when expanded) */}
          <Animated.View style={[styles.bottomButtonsAbsolute, deliberationButtonsStyle]}>
            <View style={styles.deliberationRow}>
              <TouchableOpacity
                style={[
                  styles.deliberationButton,
                  thinkFetched && styles.deliberationButtonActive,
                ]}
                onPress={handleThink}
                disabled={isLoadingThink || thinkFetched || actualTimePoints < 1}
              >
                <Brain color="#fafafa" size={28} strokeWidth={1.5} />
                <Text style={styles.deliberationText}>Think</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.deliberationButton,
                  activeSubPanel === 'discuss' && styles.deliberationButtonActive,
                ]}
                onPress={handleDiscuss}
                disabled={isLoadingDiscuss || (actualTimePoints < 2 && !discussContent)}
              >
                <MessageSquare color="#fafafa" size={28} strokeWidth={1.5} />
                <Text style={styles.deliberationText}>Discuss</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.deliberationButton,
                  activeSubPanel === 'simulate' && styles.deliberationButtonActive,
                ]}
                onPress={handleSimulate}
                disabled={isLoadingSimulate || (actualTimePoints < 3 && !simulateContent)}
              >
                <Zap color="#fafafa" size={28} strokeWidth={1.5} />
                <Text style={styles.deliberationText}>Simulate</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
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
    fontFamily: fonts.regular,
    fontSize: 10,
    color: '#a3a3a3',
  },
  mainContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    overflow: 'hidden',
  },
  // Card View
  cardContainer: {
    ...StyleSheet.absoluteFillObject,
    paddingHorizontal: 20,
    paddingTop: 12,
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
    top: -60,
    left: -40,
    right: -40,
    backgroundColor: '#fafafa',
    paddingTop: 80,
    paddingBottom: 32,
    paddingHorizontal: 32,
    zIndex: 10,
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
    maxWidth: 220,
  },
  swipeTextRight: {
    textAlign: 'right',
    paddingRight: 32,
  },
  swipeTextLeft: {
    textAlign: 'left',
    paddingLeft: 32,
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
  swipeUpHint: {
    position: 'absolute',
    bottom: 20,
    alignItems: 'center',
    gap: 4,
  },
  swipeUpText: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: '#525252',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  // Think View
  thinkContainer: {
    ...StyleSheet.absoluteFillObject,
    paddingHorizontal: 20,
  },
  collapsedHeader: {
    alignItems: 'center',
    paddingVertical: 12,
    gap: 4,
  },
  collapsedTitle: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: '#fafafa',
    textAlign: 'center',
  },
  thinkScrollView: {
    flex: 1,
  },
  thinkScrollContent: {
    paddingBottom: 20,
    flexGrow: 1,
    justifyContent: 'center',
  },
  thinkSections: {
    gap: 16,
  },
  thinkSection: {
    gap: 4,
  },
  thinkSectionTitle: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: '#fafafa',
    lineHeight: 22.5,
  },
  thinkSectionText: {
    fontFamily: fonts.regular,
    fontWeight: '400',
    fontSize: 15,
    color: '#a3a3a3',
    lineHeight: 22.5,
  },
  subPanelContent: {
    marginTop: 24,
    gap: 8,
  },
  subPanelDivider: {
    height: 1,
    backgroundColor: '#262626',
    marginBottom: 16,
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
  // Bottom Buttons
  bottomButtonsContainer: {
    height: 144,
    position: 'relative',
  },
  bottomButtonsAbsolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  decisionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  decisionButton: {
    flex: 1,
    backgroundColor: '#171717',
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  decisionButtonPressed: {
    backgroundColor: '#ffffff',
  },
  decisionButtonText: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: '#ffffff',
    textAlign: 'center',
    lineHeight: 22,
    flexShrink: 1,
  },
  decisionButtonTextPressed: {
    color: '#171717',
  },
  deliberationRow: {
    flexDirection: 'row',
    gap: 12,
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
    fontFamily: fonts.regular,
    fontSize: 14,
    color: '#fafafa',
  },
  // Result - Cinematic black screen with centered text
  resultOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  resultText: {
    fontFamily: fonts.regular,
    fontSize: 20,
    color: '#fafafa',
    textAlign: 'center',
    lineHeight: 32,
  },
  // Game Over
  gameOverScrollContent: {
    flexGrow: 1,
  },
  gameOverContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    paddingVertical: 40,
  },
  gameOverCard: {
    width: '100%',
    backgroundColor: '#171717',
    padding: 28,
    gap: 20,
  },
  gameOverTitle: {
    fontFamily: fonts.bold,
    fontSize: 28,
    color: '#fafafa',
    textAlign: 'center',
  },
  gameOverSubtitle: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: '#525252',
    textAlign: 'center',
    marginTop: -12,
  },
  gameOverText: {
    fontFamily: fonts.regular,
    fontSize: 16,
    color: '#a3a3a3',
    textAlign: 'center',
    lineHeight: 24,
  },
  gameOverStats: {
    marginTop: 8,
  },
  gameOverMilestones: {
    gap: 12,
  },
  gameOverMilestonesTitle: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: '#a3a3a3',
  },
  milestonesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  gameOverMilestoneBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  gameOverMilestoneTitle: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: '#fafafa',
  },
  gameOverNarrative: {
    gap: 8,
  },
  gameOverNarrativeTitle: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: '#a3a3a3',
  },
  gameOverNarrativeBeat: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: '#737373',
    lineHeight: 18,
  },
  playAgainButton: {
    backgroundColor: '#fafafa',
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  playAgainText: {
    fontFamily: fonts.semibold,
    color: '#0a0a0a',
    fontSize: 14,
  },
  // Loading Screen
  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingScreenText: {
    fontFamily: fonts.medium,
    color: '#737373',
    fontSize: 16,
  },
  // Startup Dialog
  startupContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  startupCard: {
    width: '100%',
    backgroundColor: '#171717',
    padding: 32,
    gap: 24,
  },
  startupTitle: {
    fontFamily: fonts.bold,
    fontSize: 28,
    color: '#fafafa',
    textAlign: 'center',
  },
  startupSubtitle: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: '#737373',
    textAlign: 'center',
  },
  startupStats: {
    marginTop: 8,
  },
  startupButtons: {
    gap: 12,
    marginTop: 8,
  },
  continueButton: {
    backgroundColor: '#fafafa',
    paddingVertical: 18,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  continueButtonText: {
    fontFamily: fonts.semibold,
    color: '#0a0a0a',
    fontSize: 16,
  },
  newGameButton: {
    backgroundColor: '#262626',
    paddingVertical: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  newGameButtonText: {
    fontFamily: fonts.medium,
    color: '#fafafa',
    fontSize: 14,
  },
  // Session Summary Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  summaryCard: {
    width: '100%',
    backgroundColor: '#171717',
    padding: 28,
    gap: 20,
  },
  summaryTitle: {
    fontFamily: fonts.bold,
    fontSize: 24,
    color: '#fafafa',
    textAlign: 'center',
  },
  summarySubtitle: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: '#737373',
    textAlign: 'center',
  },
  narrativeSection: {
    gap: 8,
    paddingVertical: 8,
  },
  narrativeSectionTitle: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: '#a3a3a3',
    marginBottom: 4,
  },
  narrativeBeat: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: '#737373',
    lineHeight: 20,
  },
  summaryStats: {
    marginTop: 4,
  },
  dismissButton: {
    backgroundColor: '#fafafa',
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  dismissButtonText: {
    fontFamily: fonts.semibold,
    color: '#0a0a0a',
    fontSize: 14,
  },
  // Preset Details
  presetDetails: {
    gap: 16,
  },
  noDetailsPlaceholder: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  noDetailsText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: '#525252',
    textAlign: 'center',
  },
  // AI Think Content
  aiThinkContent: {
    marginTop: 20,
    gap: 12,
  },
  aiThinkDivider: {
    height: 1,
    backgroundColor: '#333',
    marginBottom: 8,
  },
  aiThinkLabel: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: '#737373',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  // Milestone celebration
  milestoneContainer: {
    marginTop: 32,
    gap: 12,
  },
  milestoneBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    gap: 4,
  },
  milestoneTitle: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: '#fafafa',
  },
  milestoneDescription: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: '#a3a3a3',
    textAlign: 'center',
  },
});
