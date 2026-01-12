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
  withSequence,
  withDelay,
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
import { allScenarios, scenarioLibrary } from '../src/engine/scenarios';
import { characterScenarios } from '../src/engine/characterScenarios';
import { milestoneCards, crisisCards } from '../src/engine/eventCards';
import { onboardingScenarios } from '../src/engine/onboardingScenarios';
import { applyIndustryTerminology } from '../src/engine/industryMapping';
import CrisisTimer from '../components/CrisisTimer';
// import CharacterRelationshipBar from '../components/CharacterRelationshipBar'; // Hidden for now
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
const MAX_Y_OFFSET = 60; // Maximum pixels the card can move up or down
// Pull-to-dismiss thresholds for fluid collapse
const COLLAPSE_DISTANCE_THRESHOLD = 50; // pixels of overscroll to trigger collapse (reduced for more sensitivity)
const COLLAPSE_VELOCITY_THRESHOLD = 500; // pixels/sec velocity to trigger collapse (reduced for easier flick dismiss)

// Calculate content area height (approximate - full screen minus header and bottom buttons)
const CONTENT_HEIGHT = SCREEN_HEIGHT - 200;

const fonts = {
  regular: 'DepartureMono-Regular',
  medium: 'DepartureMono-Regular',
  semibold: 'DepartureMono-Regular',
  bold: 'DepartureMono-Regular',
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

// Component to render markdown with bold support for discuss/simulate panels
function RichMarkdownText({ children, style }: { children: string; style?: any }) {
  if (!children) return null;
  
  // Split text by ** markers to find bold sections
  const parts = children.split(/(\*\*.*?\*\*)/g);
  
  return (
    <Text style={style}>
      {parts.map((part, index) => {
        // Check if this part is bold (wrapped in **)
        if (part.startsWith('**') && part.endsWith('**')) {
          const boldText = part.slice(2, -2);
          return (
            <Text key={index} style={{ fontWeight: '700' }}>
              {boldText}
            </Text>
          );
        }
        return <Text key={index}>{part}</Text>;
      })}
    </Text>
  );
}

// Component to render bulleted lists properly
function BulletList({ text, style }: { text: string; style?: any }) {
  if (!text) return null;
  
  // Split by newlines and filter out empty lines
  const lines = text.split('\n').filter(line => line.trim().length > 0);
  
  return (
    <View>
      {lines.map((line, index) => {
        // Remove bullet character if present and trim
        const cleanLine = line.replace(/^[•·\-\*]\s*/, '').trim();
        
        return (
          <View key={index} style={{ flexDirection: 'row', marginBottom: 8 }}>
            <Text style={[style, { marginRight: 8 }]}>•</Text>
            <Text style={[style, { flex: 1 }]}>{cleanLine}</Text>
          </View>
        );
      })}
    </View>
  );
}

// ============ STAT BAR COMPONENT (VERTICAL FILL) ============
interface StatBarProps {
  icon: 'cash' | 'valuation' | 'morale' | 'market' | 'innovation';
  label: string;
  value: number;
  showColor?: boolean;
  colorOpacity?: any; // Reanimated shared value
  compact?: boolean; // Use smaller size for startup screen
  onPress?: () => void; // Optional tap handler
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

function StatBar({ icon, label, value, showColor = false, colorOpacity, compact = false, onPress }: StatBarProps) {
  const fillPercent = Math.max(0, Math.min(100, value));
  const Icon = iconComponents[icon];
  const statusColor = getColorForValue(value);
  
  const colorStyle = useAnimatedStyle(() => {
    if (!colorOpacity) return { opacity: 0 };
    return {
      opacity: colorOpacity.value,
    };
  });

  const content = (
    <View style={compact ? styles.statContainerCompact : styles.statContainer}>
      <View style={compact ? styles.statIconBoxCompact : styles.statIconBox}>
        {/* Base grey fill bar */}
        <View 
          style={[
            styles.statFill, 
            { height: `${fillPercent}%` }
          ]} 
        />
        {/* Colored overlay - either static or animated */}
        {showColor && !colorOpacity && (
          <View 
            style={[
              styles.statFill,
              { 
                height: `${fillPercent}%`,
                backgroundColor: statusColor,
              },
            ]} 
          />
        )}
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
        <View style={compact ? styles.statIconWrapperCompact : styles.statIconWrapper}>
          <Icon color="#fafafa" size={compact ? 28 : 32} strokeWidth={1.5} />
        </View>
      </View>
      <Text style={compact ? styles.statLabelCompact : styles.statLabel} numberOfLines={1} ellipsizeMode="tail">{label}</Text>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

// ============ MAIN GAME SCREEN ============
export default function GameScreen() {
  // Loading & startup state
  const [isLoading, setIsLoading] = useState(true);
  const [showStartupDialog, setShowStartupDialog] = useState(false);
  const [savedGameExists, setSavedGameExists] = useState(false);
  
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
  
  // Crisis timer state
  const [isCrisisActive, setIsCrisisActive] = useState(false);
  const [crisisTimeLimit, setCrisisTimeLimit] = useState(0);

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
  const translateY = useSharedValue(0);
  const rotation = useSharedValue(0);
  const frozenRotation = useSharedValue(0); // Frozen rotation for header during exit
  const indicatorOpacity = useSharedValue(1); // Opacity for fading out headers during exit
  const resultOpacity = useSharedValue(0);
  const cardOpacity = useSharedValue(1);
  
  const GRAVITY_STRENGTH = 0.2; // How much resistance/centering force is applied
  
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
  const [pressedDeliberationButton, setPressedDeliberationButton] = useState<'think' | 'discuss' | 'simulate' | null>(null);

  // Developer menu state
  const [showDevMenu, setShowDevMenu] = useState(false);
  const [devMenuCategory, setDevMenuCategory] = useState<'scenarios' | 'characters' | 'milestones' | 'crises' | 'hiring' | 'onboarding' | null>(null);

  // Filter different card types from ALL scenarios
  const hiringScenarios = allScenarios.filter(
    s => s.optionA.hiresCharacter || s.optionB?.hiresCharacter
  );
  
  // Filter milestone cards (from eventCards.ts AND scenarios.ts)
  const allMilestoneCards = allScenarios.filter(
    s => s.isEventCard && s.eventCardType === 'milestone'
  );
  
  // Filter crisis cards (from eventCards.ts AND scenarios.ts AND characterScenarios.ts)
  const allCrisisCards = allScenarios.filter(
    s => s.isEventCard && s.eventCardType === 'crisis'
  );
  
  // Onboarding detection
  const isOnboarding = !gameState.industrySelection;
  const isOnboardingScenario = currentScenario?.isOnboardingScenario === true;
  
  // Regular scenarios = not event cards, not character scenarios, not hiring, not onboarding
  const regularScenarios = allScenarios.filter(
    s => !s.isEventCard && !s.characterId && !s.optionA.hiresCharacter && !s.optionB?.hiresCharacter && !s.isOnboardingScenario
  );

  // Open developer menu
  const openDevMenu = useCallback(() => {
    // Only allow dev menu in development mode (simulator/local builds)
    // __DEV__ is false in production/TestFlight builds
    if (!__DEV__) {
      console.log('Dev menu disabled in production builds');
      return;
    }
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowDevMenu(true);
    setDevMenuCategory(null);
  }, []);

  // Preview a specific card from dev menu
  const previewCard = useCallback((scenario: Scenario) => {
    setCurrentScenario(scenario);
    setShowDevMenu(false);
    setDevMenuCategory(null);
    setShowResult(false);
    setResultText('');
    setThinkContent(null);
    setThinkFetched(false);
    setDiscussContent('');
    setSimulateContent('');
    setActiveSubPanel(null);
    setCardExiting(null);
    
    // Reset animation values
    translateX.value = 0;
    translateY.value = 0;
    rotation.value = 0;
    frozenRotation.value = 0;
    indicatorOpacity.value = 1;
    expandProgress.value = 0;
    overscrollY.value = 0;
    hasPassedThreshold.value = false;
    isExpandedShared.value = false;
    isExpanded.current = false;
    resultOpacity.value = 0;
    cardOpacity.value = 1;
    
    // Check if this is a crisis card
    if (scenario.isEventCard && scenario.eventCardType === 'crisis' && scenario.timeLimit) {
      setIsCrisisActive(true);
      setCrisisTimeLimit(scenario.timeLimit);
    } else {
      setIsCrisisActive(false);
      setCrisisTimeLimit(0);
    }
    
    setCompetitorCountdown(scenario.urgency);
  }, [translateX, translateY, rotation, expandProgress, overscrollY, hasPassedThreshold, isExpandedShared, resultOpacity, cardOpacity]);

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
        } else {
          // No saved game or completed game - start fresh with onboarding
          const newState = createInitialGameState();
          setGameState(newState);
          const scenario = onboardingScenarios[0]; // Always start with first onboarding scenario
          setCurrentScenario(scenario);
          setCompetitorCountdown(scenario.urgency);
          
          // Save initial state with first scenario
          const stateWithScenario = {
            ...newState,
            currentScenarioId: scenario.id,
            currentScenarioShownAt: Date.now(),
          };
          await saveGameState(stateWithScenario);
        }
      } catch (error) {
        console.error('Error initializing game:', error);
        // Fallback to new game on error
        const newState = createInitialGameState();
        setGameState(newState);
        const scenario = onboardingScenarios[0]; // Always start with first onboarding scenario
        setCurrentScenario(scenario);
        setCompetitorCountdown(scenario.urgency);
        
        // Save initial state with first scenario
        const stateWithScenario = {
          ...newState,
          currentScenarioId: scenario.id,
          currentScenarioShownAt: Date.now(),
        };
        await saveGameState(stateWithScenario);
      } finally {
        setIsLoading(false);
      }
    }
    
    initializeGame();
  }, []);

  const selectNewScenario = useCallback((updatedState?: GameState) => {
    // Use the provided updated state if available, otherwise use current gameState
    const stateToUse = updatedState || gameState;
    
    // Check if all scenarios have been exhausted (player has seen everything!)
    const uniqueScenariosPlayed = new Set(stateToUse.scenarioHistory.map(h => h.scenarioId)).size;
    if (uniqueScenariosPlayed >= allScenarios.length) {
      // Player has seen all scenarios - trigger ultimate victory!
      const victoryState = {
        ...stateToUse,
        victory: true,
        exitType: 'legendary_ceo' as const,
        currentScenarioId: undefined, // No next scenario
      };
      setGameState(victoryState);
      setResultText('👑 LEGENDARY CEO! You\'ve navigated every challenge and seen it all!');
      setShowResult(true);
      saveGameState(victoryState);
      return;
    }
    
    // SPECIAL HANDLING FOR ONBOARDING: Follow the decision chain deterministically
    if (!stateToUse.industrySelection) {
      const lastDecision = stateToUse.decisionHistory[stateToUse.decisionHistory.length - 1];
      
      if (lastDecision) {
        // Find the next onboarding scenario that follows this decision
        const nextScenario = onboardingScenarios.find(s => 
          s.triggers.followsDecision?.scenarioId === lastDecision.scenarioId &&
          s.triggers.followsDecision?.choice === lastDecision.choice
        );
        
        if (nextScenario) {
          setCurrentScenario(nextScenario);
          setCompetitorCountdown(nextScenario.urgency);
          setIsCrisisActive(false);
          setCrisisTimeLimit(0);
          
          // Save state with current scenario ID
          const stateWithScenario = {
            ...stateToUse,
            currentScenarioId: nextScenario.id,
            currentScenarioShownAt: Date.now(),
          };
          setGameState(stateWithScenario);
          saveGameState(stateWithScenario);
          
          // Fade out result and fade in new card
          resultOpacity.value = withTiming(0, { 
            duration: 600,
            easing: Easing.inOut(Easing.cubic),
          }, () => {
            runOnJS(setShowResult)(false);
          });
          
          // Reset card position and opacity for new card
          cardOpacity.value = 0;
          translateX.value = 0;
          translateY.value = 0;
          rotation.value = 0;
          frozenRotation.value = 0;
          indicatorOpacity.value = 1;
          
          // Fade in card slightly delayed
          cardOpacity.value = withDelay(300, withTiming(1, {
            duration: 400,
            easing: Easing.out(Easing.cubic),
          }));
          
          setThinkContent(null);
          setThinkFetched(false);
          setDiscussContent('');
          setSimulateContent('');
          setActualTimePoints(stateToUse.timePoints);
          setCardExiting(null);
          setActiveSubPanel(null);
          return;
        }
        
        // If no followsDecision match, check for commitment-based triggers (like restart or final card)
        const commitmentBasedScenario = onboardingScenarios.find(s => {
          // Skip scenarios that use followsDecision - they should ONLY be handled by the first check
          // This prevents scenarios like step2a from incorrectly matching because they have no commitment guards
          if (s.triggers.followsDecision) return false;
          
          // Check if required commitments are met
          const hasRequiredCommitments = s.triggers.requiresCommitments 
            ? s.triggers.requiresCommitments.every(c => stateToUse.hidden.commitments.has(c))
            : true;
          
          // Check if absent commitments are actually absent
          const hasAbsentCommitments = s.triggers.requiresAbsentCommitments
            ? s.triggers.requiresAbsentCommitments.every(c => !stateToUse.hidden.commitments.has(c))
            : true;
          
          return hasRequiredCommitments && hasAbsentCommitments;
        });
        
        if (commitmentBasedScenario) {
          setCurrentScenario(commitmentBasedScenario);
          setCompetitorCountdown(commitmentBasedScenario.urgency);
          setIsCrisisActive(false);
          setCrisisTimeLimit(0);
          
          // Save state with current scenario ID
          const stateWithScenario = {
            ...stateToUse,
            currentScenarioId: commitmentBasedScenario.id,
            currentScenarioShownAt: Date.now(),
          };
          setGameState(stateWithScenario);
          saveGameState(stateWithScenario);
          
          // Fade out result and fade in new card
          resultOpacity.value = withTiming(0, { 
            duration: 600,
            easing: Easing.inOut(Easing.cubic),
          }, () => {
            runOnJS(setShowResult)(false);
          });
          
          // Reset card position and opacity for new card
          cardOpacity.value = 0;
          translateX.value = 0;
          translateY.value = 0;
          rotation.value = 0;
          frozenRotation.value = 0;
          indicatorOpacity.value = 1;
          
          // Fade in card slightly delayed
          cardOpacity.value = withDelay(300, withTiming(1, {
            duration: 400,
            easing: Easing.out(Easing.cubic),
          }));
          
          setThinkContent(null);
          setThinkFetched(false);
          setDiscussContent('');
          setSimulateContent('');
          setActualTimePoints(stateToUse.timePoints);
          setCardExiting(null);
          setActiveSubPanel(null);
          return;
        }
      }
      
      // Fallback: if no next scenario found during onboarding, something is wrong
      console.error('[Onboarding] No next scenario found, falling back to first scenario');
      setCurrentScenario(onboardingScenarios[0]);
      setCompetitorCountdown(onboardingScenarios[0].urgency);
      setIsCrisisActive(false);
      setCrisisTimeLimit(0);
      
      // Save state with current scenario ID
      const stateWithScenario = {
        ...stateToUse,
        currentScenarioId: onboardingScenarios[0].id,
        currentScenarioShownAt: Date.now(),
      };
      setGameState(stateWithScenario);
      saveGameState(stateWithScenario);
      
      // Fade out result and fade in new card
      resultOpacity.value = withTiming(0, { 
        duration: 600,
        easing: Easing.inOut(Easing.cubic),
      }, () => {
        runOnJS(setShowResult)(false);
      });
      
      // Reset card position and opacity for new card
      cardOpacity.value = 0;
      translateX.value = 0;
      translateY.value = 0;
      rotation.value = 0;
      frozenRotation.value = 0;
      indicatorOpacity.value = 1;
      
      // Fade in card slightly delayed
      cardOpacity.value = withDelay(300, withTiming(1, {
        duration: 400,
        easing: Easing.out(Easing.cubic),
      }));
      
      setThinkContent(null);
      setThinkFetched(false);
      setDiscussContent('');
      setSimulateContent('');
      setActualTimePoints(stateToUse.timePoints);
      setCardExiting(null);
      setActiveSubPanel(null);
      return;
    }
    
    // Regular game flow: use weighted random selection
    const scenario = selectNextScenario(stateToUse, allScenarios);
    setCurrentScenario(scenario);
    
    // Check if this is a crisis card with time limit
    if (scenario.isEventCard && scenario.eventCardType === 'crisis' && scenario.timeLimit) {
      setIsCrisisActive(true);
      setCrisisTimeLimit(scenario.timeLimit);
    } else {
      setIsCrisisActive(false);
      setCrisisTimeLimit(0);
    }
    
    // Save state with current scenario ID
    const stateWithScenario = {
      ...stateToUse,
      currentScenarioId: scenario.id,
      currentScenarioShownAt: Date.now(),
    };
    setGameState(stateWithScenario);
    saveGameState(stateWithScenario);
    
    // Fade out result smoothly before transitioning to new scenario
    resultOpacity.value = withTiming(0, { 
      duration: 600,
      easing: Easing.inOut(Easing.cubic),
    }, () => {
      runOnJS(setShowResult)(false);
      // Fade in the new card after result fades out
      cardOpacity.value = 0;
      cardOpacity.value = withTiming(1, {
        duration: 400,
        easing: Easing.out(Easing.cubic),
      });
    });
    
    setThinkContent(null);
    setThinkFetched(false);
    setDiscussContent('');
    setSimulateContent('');
    setCompetitorCountdown(scenario.urgency);
    setActualTimePoints(stateToUse.timePoints);
    setCardExiting(null);
    setActiveSubPanel(null);
    setNewMilestones([]); // Clear milestone celebrations
    translateX.value = 0;
    translateY.value = 0;
    rotation.value = 0;
    frozenRotation.value = 0;
    indicatorOpacity.value = 1;
    expandProgress.value = 0;
    overscrollY.value = 0;
    hasPassedThreshold.value = false;
    isExpandedShared.value = false;
    isExpanded.current = false;
  }, [gameState, resultOpacity, cardOpacity, translateX, translateY, rotation, frozenRotation, indicatorOpacity, expandProgress, overscrollY, hasPassedThreshold, isExpandedShared]);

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

      // Deactivate crisis timer
      setIsCrisisActive(false);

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
            legendary_ceo: '👑 LEGENDARY CEO!',
          };
          setResultText(exitMessages[newState.exitType] || '🎉 VICTORY!');
        } else {
          setResultText('🎉 VICTORY!');
        }
      } else {
        // Apply terminology mapping to outcome text
        const mappedOutcome = gameState.industrySelection 
          ? applyIndustryTerminology(outcome, gameState.industrySelection.industry)
          : outcome;
        setResultText(mappedOutcome);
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
      
      // Cinematic fade in - faster for fluid transition with card exit
      resultOpacity.value = withTiming(1, { 
        duration: 600,
        easing: Easing.out(Easing.cubic),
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
      
      // Freeze the current rotation for headers (will be 0 for button presses)
      frozenRotation.value = rotation.value;
      
      // Fade out the indicator headers quickly
      indicatorOpacity.value = withTiming(0, { duration: 150 });

      // Start result fade-in earlier for smoother overlap
      setTimeout(() => {
        const newState = makeDecision(choice);

        if (newState && !newState.gameOver && !newState.victory) {
          // Shorter hold time with more fluid narrative feel
          setTimeout(() => {
            // Pass the updated state to ensure we don't select the same scenario again
            selectNewScenario(newState);
          }, 2600);
        }
      }, 200);
    },
    [makeDecision, selectNewScenario, frozenRotation, rotation, indicatorOpacity]
  );

  // Crisis timeout handler - applies negative consequences
  const handleCrisisTimeout = useCallback(() => {
    if (!currentScenario) return;
    
    console.log('[Crisis] Time ran out - applying timeout penalty');
    
    // Defer ALL state updates to avoid setState during render
    setTimeout(() => {
      // Deactivate crisis timer
      setIsCrisisActive(false);
      
      // Apply moderate penalties for letting crisis timeout
      // Not as bad as making the wrong choice, but still hurts
      const timeoutState = {
        ...gameState,
        cash: Math.max(0, gameState.cash - 5),
        valuation: Math.max(0, gameState.valuation - 3),
        morale: Math.max(0, gameState.morale - 5),
        market: Math.max(0, gameState.market - 3),
        innovation: Math.max(0, gameState.innovation - 2),
        turn: gameState.turn + 1,
        timePoints: 3,
      };
      
      setGameState(timeoutState);
      setResultText('Hesitation cost you. The moment passed. Damage across the board.');
      setShowResult(true);
      
      // Animate result appearance
      resultOpacity.value = 0;
      resultOpacity.value = withSequence(
        withDelay(300, withTiming(1, { duration: 400 })),
        withDelay(1800, withTiming(0, { duration: 400 }))
      );
      
      saveGameState(timeoutState);
      
      // Check for game over
      if (timeoutState.cash <= 10 || timeoutState.morale <= 10 || 
          timeoutState.market <= 10 || timeoutState.valuation <= 10) {
        const updatedState = { ...timeoutState, gameOver: true };
        setGameState(updatedState);
        saveGameState(updatedState);
      } else {
        // Continue to next scenario after result delay
        setTimeout(() => {
          setShowResult(false);
          selectNewScenario(timeoutState);
        }, 2500);
      }
    }, 0);
  }, [currentScenario, gameState, selectNewScenario, resultOpacity]);

  const resetGame = useCallback(async () => {
    // Clear saved state
    await clearGameState();
    
    const newState = createInitialGameState();
    // Always start with the first onboarding scenario
    const scenario = onboardingScenarios[0]; // onboarding_step1_industry
    
    // Reset all animation values first
    translateX.value = 0;
    translateY.value = 0;
    rotation.value = 0;
    frozenRotation.value = 0;
    indicatorOpacity.value = 1;
    expandProgress.value = 0;
    overscrollY.value = 0;
    hasPassedThreshold.value = false;
    isExpandedShared.value = false;
    isExpanded.current = false;
    resultOpacity.value = 0;
    cardOpacity.value = 1;
    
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
    
    // Save the new game state with current scenario
    const stateWithScenario = {
      ...newState,
      currentScenarioId: scenario.id,
      currentScenarioShownAt: Date.now(),
    };
    await saveGameState(stateWithScenario);
  }, [translateX, translateY, rotation, frozenRotation, indicatorOpacity, expandProgress, overscrollY, hasPassedThreshold, isExpandedShared, resultOpacity, cardOpacity]);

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
    
    // ========== RESTORE SAVED SCENARIO (if available) ==========
    // This fixes the bug where resuming shows a different scenario
    if (updatedState.currentScenarioId) {
      console.log(`[Resume] Restoring saved scenario: ${updatedState.currentScenarioId}`);
      
      // Try to find the saved scenario in all scenario pools
      let savedScenario: Scenario | undefined;
      
      if (!updatedState.industrySelection) {
        // Check onboarding scenarios
        savedScenario = onboardingScenarios.find(s => s.id === updatedState.currentScenarioId);
      } else {
        // Check all regular scenarios (including character scenarios and event cards)
        savedScenario = allScenarios.find(s => s.id === updatedState.currentScenarioId);
      }
      
      if (savedScenario) {
        setCurrentScenario(savedScenario);
        setCompetitorCountdown(savedScenario.urgency);
        
        // Restore crisis timer if applicable
        if (savedScenario.timeLimit && updatedState.currentScenarioShownAt) {
          const elapsedMs = Date.now() - updatedState.currentScenarioShownAt;
          const elapsedSeconds = Math.floor(elapsedMs / 1000);
          const remainingTime = Math.max(0, savedScenario.timeLimit - elapsedSeconds);
          
          if (remainingTime > 0) {
            setIsCrisisActive(true);
            setCrisisTimeLimit(remainingTime);
            console.log(`[Resume] Restored crisis timer: ${remainingTime}s remaining`);
          } else {
            // Time expired while away - treat as timeout
            console.log(`[Resume] Crisis timer expired while away`);
            setIsCrisisActive(false);
            // Could trigger timeout consequences here
          }
        }
        
        saveGameState(updatedState);
        return;
      } else {
        console.warn(`[Resume] Saved scenario "${updatedState.currentScenarioId}" not found, selecting new scenario`);
        // Fall through to normal scenario selection
      }
    }
    
    // ========== NO SAVED SCENARIO - SELECT NEW ONE ==========
    
    // Check if we're in onboarding (industry selection not yet complete)
    if (!updatedState.industrySelection) {
      // During onboarding, we need to restore the correct onboarding scenario
      const lastDecision = updatedState.decisionHistory[updatedState.decisionHistory.length - 1];
      
      if (lastDecision) {
        // Find the next onboarding scenario that follows the last decision
        const nextScenario = onboardingScenarios.find(s => 
          s.triggers.followsDecision?.scenarioId === lastDecision.scenarioId &&
          s.triggers.followsDecision?.choice === lastDecision.choice
        );
        
        if (nextScenario) {
          setCurrentScenario(nextScenario);
          setCompetitorCountdown(nextScenario.urgency);
          
          // Save with current scenario ID
          const stateWithScenario = {
            ...updatedState,
            currentScenarioId: nextScenario.id,
            currentScenarioShownAt: Date.now(),
          };
          saveGameState(stateWithScenario);
          return;
        }
      }
      
      // If no followsDecision match, check for commitment-based triggers
      const commitmentBasedScenario = onboardingScenarios.find(s => {
        const hasRequiredCommitments = s.triggers.requiresCommitments 
          ? s.triggers.requiresCommitments.every(c => updatedState.hidden.commitments.has(c))
          : true;
        
        const hasAbsentCommitments = s.triggers.requiresAbsentCommitments
          ? s.triggers.requiresAbsentCommitments.every(c => !updatedState.hidden.commitments.has(c))
          : true;
        
        return hasRequiredCommitments && hasAbsentCommitments;
      });
      
      if (commitmentBasedScenario) {
        setCurrentScenario(commitmentBasedScenario);
        setCompetitorCountdown(commitmentBasedScenario.urgency);
        
        // Save with current scenario ID
        const stateWithScenario = {
          ...updatedState,
          currentScenarioId: commitmentBasedScenario.id,
          currentScenarioShownAt: Date.now(),
        };
        saveGameState(stateWithScenario);
        return;
      }
      
      // Fallback: start from the beginning of onboarding
      const firstScenario = onboardingScenarios[0];
      setCurrentScenario(firstScenario);
      setCompetitorCountdown(firstScenario.urgency);
      
      // Save with current scenario ID
      const stateWithScenario = {
        ...updatedState,
        currentScenarioId: firstScenario.id,
        currentScenarioShownAt: Date.now(),
      };
      saveGameState(stateWithScenario);
      return;
    }
    
    // Post-onboarding: select next regular scenario
    const scenario = selectNextScenario(updatedState, allScenarios);
    setCurrentScenario(scenario);
    setCompetitorCountdown(scenario.urgency);
    
    // Save updated session info with current scenario
    const stateWithScenario = {
      ...updatedState,
      currentScenarioId: scenario.id,
      currentScenarioShownAt: Date.now(),
    };
    saveGameState(stateWithScenario);
  }, [gameState]);

  // Start new game from startup dialog
  const handleNewGame = useCallback(async () => {
    setShowStartupDialog(false);
    setSavedGameExists(false);
    await resetGame();
  }, [resetGame]);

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
    
    // Animate both values together with the same timing for smooth continuation
    // This ensures the collapse continues from wherever the user's finger left off
    expandProgress.value = withTiming(0, {
      duration: 280,
      easing: Easing.out(Easing.cubic),
    });
    
    // Animate overscroll with same duration and easing for synchronized motion
    overscrollY.value = withTiming(0, { 
      duration: 280,
      easing: Easing.out(Easing.cubic),
    });
    
    // Update both JS ref and shared value
    isExpandedShared.value = false;
    isExpanded.current = false;
    setActiveSubPanel(null);
    
    // Reset the flag after animation
    setTimeout(() => {
      isCollapsingFromScroll.current = false;
    }, 300);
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

  // Card swipe gesture with free movement and gravity - only active when not expanded
  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .onUpdate((event) => {
      'worklet';
      // Only allow swipe when collapsed
      if (expandProgress.value < 0.3) {
        // Apply gravity/resistance - the card wants to stay centered
        const resistanceX = event.translationX * (1 - GRAVITY_STRENGTH);
        
        // Progressive Y-axis resistance: gets stickier as you move away from center
        // Uses an exponential decay function to create increasing resistance
        const rawY = event.translationY * (1 - GRAVITY_STRENGTH);
        const absY = Math.abs(rawY);
        const sign = rawY >= 0 ? 1 : -1;
        
        // Apply exponential resistance curve - approaches MAX_Y_OFFSET asymptotically
        // As you pull further, the resistance increases exponentially
        const resistanceFactor = 1 - Math.exp(-absY / (MAX_Y_OFFSET * 0.6));
        const stickyY = sign * MAX_Y_OFFSET * resistanceFactor;
        
        translateX.value = resistanceX;
        translateY.value = stickyY;
        rotation.value = event.translationX * 0.03;
      }
    })
    .onEnd((event) => {
      if (expandProgress.value < 0.3 && Math.abs(event.translationX) > SWIPE_THRESHOLD) {
        const direction = event.translationX > 0 ? 'right' : 'left';
        const choice = direction === 'left' ? 'A' : 'B';

        // Freeze the current rotation for headers
        frozenRotation.value = rotation.value;
        
        // Fade out the indicator headers quickly
        indicatorOpacity.value = withTiming(0, { duration: 150 });

        translateX.value = withTiming(direction === 'left' ? -SCREEN_WIDTH * 1.5 : SCREEN_WIDTH * 1.5, {
          duration: 300,
        });
        translateY.value = withTiming(event.translationY, { duration: 300 });
        rotation.value = withTiming(direction === 'left' ? -15 : 15, { duration: 300 });

        runOnJS(handleDecision)(choice);
      } else {
        // Spring back to center with bounce
        translateX.value = withSpring(0, SPRING_CONFIG);
        translateY.value = withSpring(0, SPRING_CONFIG);
        rotation.value = withSpring(0, SPRING_CONFIG);
      }
    });

  // Vertical swipe gesture (for Think panel transition)
  // ONLY active when collapsed - when expanded, ScrollView handles everything
  // DISABLED during onboarding
  const verticalPanGesture = Gesture.Pan()
    .activeOffsetY([-10, 10])
    .failOffsetX([-20, 20])
    .onStart(() => {
      // Block gesture if already expanded - ScrollView will handle
      if (isExpandedShared.value) {
        return;
      }
      // Block gesture during onboarding
      if (isOnboarding) {
        return;
      }
    })
    .onUpdate((event) => {
      // Only respond when collapsed
      if (isExpandedShared.value) {
        return;
      }
      // Block during onboarding
      if (isOnboarding) {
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
  // Card stays hidden during overscroll and only appears after release
  // Includes subtle scale animation for breathing effect
  const cardContainerStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      expandProgress.value,
      [0, 1],
      [0, -CONTENT_HEIGHT * 0.4],
      Extrapolation.CLAMP
    );
    
    // Card only becomes visible in the final phase of collapse (after release)
    // Stays at 0 opacity until expandProgress drops below 0.3
    const opacity = interpolate(
      expandProgress.value,
      [0, 0.15, 0.3],
      [1, 0.5, 0],
      Extrapolation.CLAMP
    );
    
    // Scale animation: scales up when appearing (0), scales down when disappearing (1)
    // At transition points, briefly scales smaller for breathing effect
    const scale = interpolate(
      expandProgress.value,
      [0, 0.15, 0.3, 1],
      [1, 0.97, 0.94, 0.92],
      Extrapolation.CLAMP
    );
    
    return {
      transform: [
        { translateY },
        { scale },
      ],
      opacity: opacity * cardOpacity.value,
    };
  });

  // Card swipe style with free movement and dynamic shadow
  const cardSwipeStyle = useAnimatedStyle(() => {
    // Calculate shadow intensity based on drag distance
    const dragDistance = Math.sqrt(
      translateX.value * translateX.value + translateY.value * translateY.value
    );
    const shadowIntensity = Math.min(dragDistance / 100, 1);
    const shadowRadius = 15 + shadowIntensity * 35;
    const shadowOpacity = 0.15 + shadowIntensity * 0.3;
    const elevation = 5 + shadowIntensity * 20;
    
    if (cardExiting) {
      return {
        transform: [
          {
            translateX: withTiming(cardExiting === 'left' ? -SCREEN_WIDTH * 1.5 : SCREEN_WIDTH * 1.5, {
              duration: 400,
              easing: Easing.in(Easing.cubic),
            }),
          },
          { translateY: translateY.value },
          { rotate: withTiming(`${cardExiting === 'left' ? -20 : 20}deg`, { 
            duration: 400,
            easing: Easing.in(Easing.cubic),
          }) },
        ],
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 + shadowIntensity * 20 },
        shadowOpacity,
        shadowRadius,
        elevation,
      };
    }

    return {
      transform: [
        { translateX: translateX.value }, 
        { translateY: translateY.value },
        { rotate: `${rotation.value}deg` }
      ],
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 10 + shadowIntensity * 20 },
      shadowOpacity,
      shadowRadius,
      elevation,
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
      [0, 0.5, 1],
      [-30, -15, 0],
      Extrapolation.CLAMP
    );
    const baseOpacity = interpolate(
      expandProgress.value,
      [0, 0.5, 0.85],
      [0, 0.4, 1],
      Extrapolation.CLAMP
    );
    
    // Header follows the pull slightly - synchronized with content motion
    const overscrollTranslate = interpolate(
      overscrollY.value,
      [0, COLLAPSE_DISTANCE_THRESHOLD],
      [0, 12],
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
      [0, 0.3, 1],
      [40, 20, 0],
      Extrapolation.CLAMP
    );
    const baseOpacity = interpolate(
      expandProgress.value,
      [0, 0.25, 0.9],
      [0, 0.3, 1],
      Extrapolation.CLAMP
    );
    
    // Overscroll influence: content follows finger slightly for "pull" feel
    // This creates visual feedback hinting that release will dismiss
    const overscrollTranslate = interpolate(
      overscrollY.value,
      [0, COLLAPSE_DISTANCE_THRESHOLD, COLLAPSE_DISTANCE_THRESHOLD * 2],
      [0, 15, 30],
      Extrapolation.CLAMP
    );
    
    // More pronounced opacity fade during overscroll for clearer dismissal feedback
    const overscrollOpacity = interpolate(
      overscrollY.value,
      [0, COLLAPSE_DISTANCE_THRESHOLD],
      [1, 0.7],
      Extrapolation.CLAMP
    );
    
    // Subtle scale reduction for depth effect
    const overscrollScale = interpolate(
      overscrollY.value,
      [0, COLLAPSE_DISTANCE_THRESHOLD * 1.5],
      [1, 0.97],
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

  // Bottom buttons transition - decision buttons slide down and fade as thinking expands
  const decisionButtonsStyle = useAnimatedStyle(() => {
    // Slide down as thinking view expands (user swipes up)
    const translateY = interpolate(
      expandProgress.value,
      [0, 0.5, 1],
      [0, 30, 60],
      Extrapolation.CLAMP
    );
    
    const opacity = interpolate(
      expandProgress.value,
      [0, 0.3, 0.5],
      [1, 0.5, 0],
      Extrapolation.CLAMP
    );
    
    return {
      transform: [{ translateY }],
      opacity,
      pointerEvents: expandProgress.value < 0.3 ? 'auto' : 'none',
    };
  });

  // Deliberation buttons slide up from below and fade
  // Also responds to overscroll pull-down to move together with content
  const deliberationButtonsStyle = useAnimatedStyle(() => {
    const baseTranslateY = interpolate(
      expandProgress.value,
      [0, 0.5, 1],
      [60, 30, 0],
      Extrapolation.CLAMP
    );
    const opacity = interpolate(
      expandProgress.value,
      [0, 0.5, 0.8],
      [0, 0.4, 1],
      Extrapolation.CLAMP
    );
    
    // Move down with the content during pull-to-dismiss gesture
    const overscrollTranslate = interpolate(
      overscrollY.value,
      [0, COLLAPSE_DISTANCE_THRESHOLD, COLLAPSE_DISTANCE_THRESHOLD * 2],
      [0, 20, 40],
      Extrapolation.CLAMP
    );
    
    // Fade slightly during overscroll for cohesive motion
    const overscrollOpacity = interpolate(
      overscrollY.value,
      [0, COLLAPSE_DISTANCE_THRESHOLD],
      [1, 0.7],
      Extrapolation.CLAMP
    );
    
    return {
      transform: [{ translateY: baseTranslateY + overscrollTranslate }],
      opacity: opacity * overscrollOpacity,
      pointerEvents: expandProgress.value > 0.7 ? 'auto' : 'none',
    };
  });

  // Left swipe indicator bar
  const leftIndicatorStyle = useAnimatedStyle(() => {
    const indicatorTranslateY = interpolate(translateX.value, [-100, 0], [0, -200], Extrapolation.CLAMP);
    const opacity = interpolate(translateX.value, [-100, -30, 0], [1, 0.8, 0], Extrapolation.CLAMP);
    // During exit animation, freeze rotation and fade out quickly
    const counterRotation = cardExiting ? -frozenRotation.value : -rotation.value;
    const finalOpacity = cardExiting ? indicatorOpacity.value : opacity;
    return { 
      transform: [
        { translateY: indicatorTranslateY },
        { rotate: `${counterRotation}deg` },
      ],
      opacity: finalOpacity,
    };
  });

  // Right swipe indicator bar
  const rightIndicatorStyle = useAnimatedStyle(() => {
    const indicatorTranslateY = interpolate(translateX.value, [0, 100], [-200, 0], Extrapolation.CLAMP);
    const opacity = interpolate(translateX.value, [0, 30, 100], [0, 0.8, 1], Extrapolation.CLAMP);
    // During exit animation, freeze rotation and fade out quickly
    const counterRotation = cardExiting ? -frozenRotation.value : -rotation.value;
    const finalOpacity = cardExiting ? indicatorOpacity.value : opacity;
    return { 
      transform: [
        { translateY: indicatorTranslateY },
        { rotate: `${counterRotation}deg` },
      ],
      opacity: finalOpacity,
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

  // Result fade animation with narrative scale effect
  const resultStyle = useAnimatedStyle(() => {
    // Subtle scale-up creates a cinematic, narrative emergence
    const scale = interpolate(
      resultOpacity.value,
      [0, 0.6, 1],
      [0.92, 0.98, 1],
      Extrapolation.CLAMP
    );
    
    return {
      opacity: resultOpacity.value,
      transform: [{ scale }],
    };
  });

  // Milestone animation - fades with result text
  const milestoneStyle = useAnimatedStyle(() => {
    // Same fade timing as result text
    const scale = interpolate(
      resultOpacity.value,
      [0, 0.6, 1],
      [0.92, 0.98, 1],
      Extrapolation.CLAMP
    );
    
    return {
      opacity: resultOpacity.value,
      transform: [{ scale }],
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
            <Text style={styles.startupTitle}>Welcome back, CEO</Text>
            <Text style={styles.startupSubtitle}>
              Turn {gameState.turn} • Session {gameState.sessionCount}
            </Text>
            
            <View style={styles.startupStats}>
              <View style={styles.statsRowCompact}>
                <StatBar icon="cash" label="Cash" value={gameState.cash} showColor={true} compact={true} />
                <StatBar icon="morale" label="Morale" value={gameState.morale} showColor={true} compact={true} />
                <StatBar icon="market" label="Market" value={gameState.market} showColor={true} compact={true} />
                <StatBar icon="valuation" label="Value" value={gameState.valuation} showColor={true} compact={true} />
                <StatBar icon="innovation" label="Innovation" value={gameState.innovation} showColor={true} compact={true} />
              </View>
            </View>
            
            <View style={styles.startupButtons}>
              <TouchableOpacity 
                style={styles.continueButton} 
                onPress={handleContinueGame}
              >
                <Text style={styles.continueButtonText}>Continue</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.newGameButton} 
                onPress={handleNewGame}
              >
                <Text style={styles.newGameButtonText}>New Game</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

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
                <View style={styles.statsRowCompact}>
                  <StatBar icon="cash" label="Cash" value={gameState.cash} compact={true} />
                  <StatBar icon="morale" label="Morale" value={gameState.morale} compact={true} />
                  <StatBar icon="market" label="Market" value={gameState.market} compact={true} />
                  <StatBar icon="valuation" label="Value" value={gameState.valuation} compact={true} />
                  <StatBar icon="innovation" label="Innovation" value={gameState.innovation} compact={true} />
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
      {/* Dev Mode Indicator - Only shows in development */}
      {__DEV__ && (
        <View style={styles.devModeIndicator}>
          <Text style={styles.devModeText}>DEV</Text>
        </View>
      )}
      
      {/* Header Stats Row */}
      <View style={[styles.header, isOnboarding && { opacity: 0.4 }]}>
        <View style={styles.statsRow}>
          <StatBar icon="cash" label="Cash" value={gameState.cash} showColor={showResult && !isOnboarding} colorOpacity={resultOpacity} />
          <StatBar icon="morale" label="Morale" value={gameState.morale} showColor={showResult && !isOnboarding} colorOpacity={resultOpacity} />
          <StatBar icon="market" label="Market" value={gameState.market} showColor={showResult && !isOnboarding} colorOpacity={resultOpacity} />
          <StatBar icon="valuation" label="Value" value={gameState.valuation} showColor={showResult && !isOnboarding} colorOpacity={resultOpacity} />
          <StatBar icon="innovation" label="Innovation" value={gameState.innovation} showColor={showResult && !isOnboarding} colorOpacity={resultOpacity} onPress={openDevMenu} />
        </View>
        
        {/* Character Relationships - Hidden for now */}
        {/* <View style={{ marginTop: 12 }}>
          <CharacterRelationshipBar characters={gameState.characters} />
        </View> */}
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
                      <View style={styles.cardTopContent}>
                        {/* Hide title during onboarding */}
                        {!isOnboardingScenario && (
                          <Text style={styles.cardTitle}>{currentScenario.title}</Text>
                        )}
                        <Text style={[
                          styles.cardDescription,
                          // Style description like title during onboarding
                          isOnboardingScenario && {
                            color: '#fafafa',
                            fontSize: 16,
                            fontFamily: fonts.medium,
                          }
                        ]}>
                          {gameState.industrySelection 
                            ? applyIndustryTerminology(currentScenario.description, gameState.industrySelection.industry)
                            : currentScenario.description}
                        </Text>
                        
                        {/* Swipe up hint - hidden during onboarding */}
                        {!isOnboarding && (
                          <Animated.View style={[styles.swipeUpHint, swipeUpHintStyle]}>
                            <ChevronUp color="#525252" size={20} strokeWidth={1.5} />
                            <Text style={styles.swipeUpText}>Swipe up to think</Text>
                          </Animated.View>
                        )}
                      </View>
                      
                      {/* Crisis Timer at bottom of card */}
                      {isCrisisActive && crisisTimeLimit > 0 && (
                        <View style={styles.cardTimerContainer}>
                          <CrisisTimer
                            timeLimit={crisisTimeLimit}
                            onTimeout={handleCrisisTimeout}
                            isActive={isCrisisActive}
                          />
                        </View>
                      )}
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
                          <BulletList text={currentScenario.details.considerations} style={styles.thinkSectionText} />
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
                            <RichMarkdownText style={styles.thinkSectionText}>{discussContent}</RichMarkdownText>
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
                            <RichMarkdownText style={styles.thinkSectionText}>{simulateContent}</RichMarkdownText>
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
                <Animated.View style={[styles.milestoneContainer, milestoneStyle]}>
                  {newMilestones.map((milestone) => (
                    <View key={milestone.id} style={styles.milestoneBadge}>
                      <Text style={styles.milestoneTitle}>🏆 {milestone.title}</Text>
                      <Text style={styles.milestoneDescription}>{milestone.description}</Text>
                    </View>
                  ))}
                </Animated.View>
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
                <Text style={styles.decisionButtonText} numberOfLines={3}>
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
                <Text style={styles.decisionButtonText} numberOfLines={3}>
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
                  pressedDeliberationButton === 'think' && styles.deliberationButtonPressed,
                ]}
                onPress={handleThink}
                onPressIn={() => setPressedDeliberationButton('think')}
                onPressOut={() => setPressedDeliberationButton(null)}
                disabled={isLoadingThink || thinkFetched || actualTimePoints < 1}
              >
                <Brain color="#fafafa" size={28} strokeWidth={1.5} />
                <Text style={styles.deliberationText}>Think</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.deliberationButton,
                  activeSubPanel === 'discuss' && styles.deliberationButtonActive,
                  pressedDeliberationButton === 'discuss' && styles.deliberationButtonPressed,
                ]}
                onPress={handleDiscuss}
                onPressIn={() => setPressedDeliberationButton('discuss')}
                onPressOut={() => setPressedDeliberationButton(null)}
                disabled={isLoadingDiscuss || (actualTimePoints < 2 && !discussContent)}
              >
                <MessageSquare color="#fafafa" size={28} strokeWidth={1.5} />
                <Text style={styles.deliberationText}>Discuss</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.deliberationButton,
                  activeSubPanel === 'simulate' && styles.deliberationButtonActive,
                  pressedDeliberationButton === 'simulate' && styles.deliberationButtonPressed,
                ]}
                onPress={handleSimulate}
                onPressIn={() => setPressedDeliberationButton('simulate')}
                onPressOut={() => setPressedDeliberationButton(null)}
                disabled={isLoadingSimulate || (actualTimePoints < 3 && !simulateContent)}
              >
                <Zap color="#fafafa" size={28} strokeWidth={1.5} />
                <Text style={styles.deliberationText}>Simulate</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      )}

      {/* Developer Menu Modal - Only in development builds */}
      {__DEV__ && (
        <Modal
          visible={showDevMenu}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowDevMenu(false)}
        >
        <View style={styles.devMenuOverlay}>
          <View style={styles.devMenuContainer}>
            <View style={styles.devMenuHeader}>
              <Text style={styles.devMenuTitle}>
                {devMenuCategory ? (
                  devMenuCategory === 'scenarios' ? 'Scenarios' :
                  devMenuCategory === 'characters' ? 'Character Cards' :
                  devMenuCategory === 'milestones' ? 'Milestone Cards' :
                  devMenuCategory === 'crises' ? 'Crisis Cards' :
                  devMenuCategory === 'hiring' ? 'Hiring Cards' :
                  'Onboarding Flow'
                ) : 'Developer Menu'}
              </Text>
              <TouchableOpacity 
                onPress={() => {
                  if (devMenuCategory) {
                    setDevMenuCategory(null);
                  } else {
                    setShowDevMenu(false);
                  }
                }}
                style={styles.devMenuCloseButton}
              >
                <Text style={styles.devMenuCloseText}>
                  {devMenuCategory ? '← Back' : '✕ Close'}
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.devMenuScroll} showsVerticalScrollIndicator={false}>
              {!devMenuCategory ? (
                // Category selection with game state info
                <View style={styles.devMenuCategories}>
                  {/* Game State Section */}
                  <View style={styles.devMenuStateSection}>
                    <Text style={styles.devMenuStateTitle}>📊 Current Game State</Text>
                    
                    {/* Industry Selection */}
                    <View style={styles.devMenuStateGroup}>
                      <Text style={styles.devMenuStateGroupTitle}>Industry Selection</Text>
                      {gameState.industrySelection ? (
                        <>
                          <Text style={styles.devMenuStateText}>
                            Industry: {gameState.industrySelection.industry}
                          </Text>
                          <Text style={styles.devMenuStateText}>
                            Product: {gameState.industrySelection.product}
                          </Text>
                        </>
                      ) : (
                        <Text style={styles.devMenuStateText}>
                          Currently in onboarding flow
                        </Text>
                      )}
                      
                      {/* Restart button - always visible */}
                      <TouchableOpacity 
                        style={[styles.devMenuCategoryButton, { marginTop: 8, backgroundColor: '#171717' }]}
                        onPress={async () => {
                          // Close dev menu first
                          setShowDevMenu(false);
                          setDevMenuCategory(null);
                          
                          // Use the standard resetGame function for a completely fresh start
                          // This clears all progress, milestones, and creates a new save
                          await resetGame();
                        }}
                      >
                        <Text style={[styles.devMenuCategoryTitle, { fontSize: 14 }]}>
                          🔄 {gameState.industrySelection ? 'New Game' : 'Start'} (Reset All Progress)
                        </Text>
                      </TouchableOpacity>
                    </View>
                    
                    {/* Pillars */}
                    <View style={styles.devMenuStateGroup}>
                      <Text style={styles.devMenuStateGroupTitle}>Pillars</Text>
                      <Text style={styles.devMenuStateText}>Cash: {gameState.cash} | Valuation: {gameState.valuation}</Text>
                      <Text style={styles.devMenuStateText}>Morale: {gameState.morale} | Market: {gameState.market}</Text>
                      <Text style={styles.devMenuStateText}>Innovation: {gameState.innovation}</Text>
                    </View>

                    {/* Metadata */}
                    <View style={styles.devMenuStateGroup}>
                      <Text style={styles.devMenuStateGroupTitle}>Metadata</Text>
                      <Text style={styles.devMenuStateText}>Turn: {gameState.turn} | Time Points: {gameState.timePoints}</Text>
                      <Text style={styles.devMenuStateText}>Session: {gameState.sessionCount}</Text>
                    </View>

                    {/* Momentum (Hidden State) */}
                    <View style={styles.devMenuStateGroup}>
                      <Text style={styles.devMenuStateGroupTitle}>Momentum (Hidden)</Text>
                      <Text style={styles.devMenuStateText}>
                        Cash: {gameState.hidden.momentum.cash > 0 ? '+' : ''}{gameState.hidden.momentum.cash} | 
                        Val: {gameState.hidden.momentum.valuation > 0 ? '+' : ''}{gameState.hidden.momentum.valuation}
                      </Text>
                      <Text style={styles.devMenuStateText}>
                        Morale: {gameState.hidden.momentum.morale > 0 ? '+' : ''}{gameState.hidden.momentum.morale} | 
                        Market: {gameState.hidden.momentum.market > 0 ? '+' : ''}{gameState.hidden.momentum.market}
                      </Text>
                      <Text style={styles.devMenuStateText}>
                        Innovation: {gameState.hidden.momentum.innovation > 0 ? '+' : ''}{gameState.hidden.momentum.innovation}
                      </Text>
                    </View>

                    {/* Commitments */}
                    {gameState.hidden.commitments.size > 0 && (
                      <View style={styles.devMenuStateGroup}>
                        <Text style={styles.devMenuStateGroupTitle}>Active Commitments ({gameState.hidden.commitments.size})</Text>
                        {Array.from(gameState.hidden.commitments).map((commitment) => (
                          <Text key={commitment} style={styles.devMenuStateText}>• {commitment}</Text>
                        ))}
                      </View>
                    )}

                    {/* Characters */}
                    {gameState.characters.length > 0 && (
                      <View style={styles.devMenuStateGroup}>
                        <Text style={styles.devMenuStateGroupTitle}>Characters ({gameState.characters.filter(c => c.isActive).length} active)</Text>
                        {gameState.characters.filter(c => c.isActive).map((char) => (
                          <Text key={char.id} style={styles.devMenuStateText}>
                            {char.name} ({char.role}): {char.relationship > 0 ? '+' : ''}{char.relationship} - {char.emotion}
                          </Text>
                        ))}
                      </View>
                    )}

                    {/* Pending Consequences */}
                    {gameState.pendingConsequences.length > 0 && (
                      <View style={styles.devMenuStateGroup}>
                        <Text style={styles.devMenuStateGroupTitle}>Pending Consequences ({gameState.pendingConsequences.length})</Text>
                        {gameState.pendingConsequences.map((pc, idx) => (
                          <Text key={idx} style={styles.devMenuStateText}>
                            {pc.scenarioId} - Turn {pc.appearsAtTurn} ({Math.round(pc.probability * 100)}%)
                          </Text>
                        ))}
                      </View>
                    )}

                    {/* Milestones */}
                    {gameState.milestonesAchieved.length > 0 && (
                      <View style={styles.devMenuStateGroup}>
                        <Text style={styles.devMenuStateGroupTitle}>Milestones ({gameState.milestonesAchieved.length})</Text>
                        {gameState.milestonesAchieved.slice(-5).map((milestone) => (
                          <Text key={milestone.id} style={styles.devMenuStateText}>
                            🏆 {milestone.title} (Turn {milestone.achievedAtTurn})
                          </Text>
                        ))}
                      </View>
                    )}

                    {/* Recent Decisions */}
                    {gameState.decisionHistory.length > 0 && (
                      <View style={styles.devMenuStateGroup}>
                        <Text style={styles.devMenuStateGroupTitle}>Recent Decisions</Text>
                        {gameState.decisionHistory.slice(-3).map((decision, idx) => (
                          <Text key={idx} style={styles.devMenuStateText}>
                            Turn {decision.turn}: {decision.scenarioId} → Option {decision.choice}
                          </Text>
                        ))}
                      </View>
                    )}

                    {/* Decision Patterns */}
                    <View style={styles.devMenuStateGroup}>
                      <Text style={styles.devMenuStateGroupTitle}>Decision Patterns</Text>
                      <Text style={styles.devMenuStateText}>
                        Risk Tolerance: {gameState.hidden.decisionPatterns.riskTolerance}
                      </Text>
                      <Text style={styles.devMenuStateText}>
                        Avg Deliberation: {gameState.hidden.decisionPatterns.avgDeliberationTime.toFixed(1)} time points
                      </Text>
                      <Text style={styles.devMenuStateText}>
                        Fast Decisions: {gameState.hidden.decisionPatterns.fastDecisions}
                      </Text>
                    </View>
                  </View>

                  {/* Card Categories */}
                  <Text style={styles.devMenuSectionTitle}>🎴 Card Browser</Text>
                  
                  <TouchableOpacity 
                    style={styles.devMenuCategoryButton}
                    onPress={() => setDevMenuCategory('scenarios')}
                  >
                    <Text style={styles.devMenuCategoryTitle}>📋 Regular Scenarios</Text>
                    <Text style={styles.devMenuCategoryCount}>{regularScenarios.length} cards</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={styles.devMenuCategoryButton}
                    onPress={() => setDevMenuCategory('characters')}
                  >
                    <Text style={styles.devMenuCategoryTitle}>👤 Character Cards</Text>
                    <Text style={styles.devMenuCategoryCount}>{characterScenarios.length} cards</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={styles.devMenuCategoryButton}
                    onPress={() => setDevMenuCategory('milestones')}
                  >
                    <Text style={styles.devMenuCategoryTitle}>🏆 Milestone Cards</Text>
                    <Text style={styles.devMenuCategoryCount}>{allMilestoneCards.length} cards</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={styles.devMenuCategoryButton}
                    onPress={() => setDevMenuCategory('crises')}
                  >
                    <Text style={styles.devMenuCategoryTitle}>⚠️ Crisis Cards</Text>
                    <Text style={styles.devMenuCategoryCount}>{allCrisisCards.length} cards</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={styles.devMenuCategoryButton}
                    onPress={() => setDevMenuCategory('hiring')}
                  >
                    <Text style={styles.devMenuCategoryTitle}>👔 Hiring Cards</Text>
                    <Text style={styles.devMenuCategoryCount}>{hiringScenarios.length} cards</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                // Card list for selected category
                <View style={styles.devMenuCardList}>
                  {(devMenuCategory === 'scenarios' ? regularScenarios :
                    devMenuCategory === 'characters' ? characterScenarios :
                    devMenuCategory === 'milestones' ? allMilestoneCards :
                    devMenuCategory === 'crises' ? allCrisisCards :
                    hiringScenarios
                  ).map((scenario) => (
                    <TouchableOpacity 
                      key={scenario.id}
                      style={styles.devMenuCardItem}
                      onPress={() => previewCard(scenario)}
                    >
                      <Text style={styles.devMenuCardTitle}>{scenario.title}</Text>
                      <Text style={styles.devMenuCardId}>{scenario.id}</Text>
                      <Text style={styles.devMenuCardDesc} numberOfLines={2}>
                        {scenario.description}
                      </Text>
                      {scenario.timeLimit && (
                        <Text style={styles.devMenuCardTimer}>⏱️ {scenario.timeLimit}s timer</Text>
                      )}
                      {(scenario.optionA.hiresCharacter || scenario.optionB.hiresCharacter) && (
                        <View style={styles.devMenuCardHiringContainer}>
                          {scenario.optionA.hiresCharacter && (
                            <Text style={styles.devMenuCardHiring}>
                              👔 Option A hires {scenario.optionA.hiresCharacter.replace(/_/g, ' ')}
                            </Text>
                          )}
                          {scenario.optionB.hiresCharacter && (
                            <Text style={styles.devMenuCardHiring}>
                              👔 Option B hires {scenario.optionB.hiresCharacter.replace(/_/g, ' ')}
                            </Text>
                          )}
                        </View>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  devModeIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#ff6b00',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    zIndex: 1000,
  },
  devModeText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '700',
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
  statsRowCompact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 12,
  },
  statContainer: {
    alignItems: 'center',
    gap: 12,
    width: 64,
    maxWidth: 64,
  },
  statContainerCompact: {
    alignItems: 'center',
    gap: 12,
    width: 48,
    maxWidth: 48,
  },
  statIconBox: {
    width: 64,
    height: 64,
    position: 'relative',
    overflow: 'hidden',
  },
  statIconBoxCompact: {
    width: 48,
    height: 48,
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
  statIconWrapperCompact: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  statLabel: {
    fontFamily: fonts.regular,
    fontSize: 9,
    color: '#737373',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statLabelCompact: {
    fontFamily: fonts.regular,
    fontSize: 8.5,
    color: '#737373',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  mainContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    overflow: 'visible',
    zIndex: 10,
  },
  // Card View
  cardContainer: {
    ...StyleSheet.absoluteFillObject,
    paddingHorizontal: 20,
    paddingTop: 12,
    zIndex: 10,
  },
  cardAnimated: {
    flex: 1,
    width: '100%',
  },
  card: {
    backgroundColor: '#171717',
    width: '100%',
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
    // Base shadow - will be enhanced during drag
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 10,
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
    fontSize: 14,
    color: '#0a0a0a',
    maxWidth: 220,
    lineHeight: 20,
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
    flexDirection: 'column',
    zIndex: 1,
  },
  cardTopContent: {
    flex: 1,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  cardTimerContainer: {
    width: '100%',
  },
  cardTitle: {
    fontFamily: fonts.bold,
    fontSize: 20,
    color: '#fafafa',
    textAlign: 'center',
    letterSpacing: 0,
  },
  cardDescription: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: '#a3a3a3',
    textAlign: 'center',
    lineHeight: 21,
  },
  swipeUpHint: {
    position: 'absolute',
    bottom: 20,
    alignItems: 'center',
    gap: 4,
  },
  swipeUpText: {
    fontFamily: fonts.regular,
    fontSize: 10,
    color: '#525252',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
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
    fontSize: 13,
    color: '#fafafa',
    textAlign: 'center',
    letterSpacing: 0,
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
    fontSize: 12,
    color: '#fafafa',
    lineHeight: 18,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  thinkSectionText: {
    fontFamily: fonts.regular,
    fontWeight: '400',
    fontSize: 14,
    color: '#a3a3a3',
    lineHeight: 21,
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
    fontSize: 12,
    letterSpacing: 0.5,
  },
  // Bottom Buttons
  bottomButtonsContainer: {
    height: 144,
    position: 'relative',
    zIndex: 1,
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
    backgroundColor: '#0a0a0a',
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderBottomWidth: 6,
    borderColor: '#2E2E2E',
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  decisionButtonPressed: {
    borderBottomWidth: 2,
    borderColor: '#2E2E2E',
    transform: [{ translateY: 4 }],
  },
  decisionButtonText: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: '#ffffff',
    textAlign: 'center',
    lineHeight: 20,
    flexShrink: 1,
  },
  deliberationRow: {
    flexDirection: 'row',
    gap: 12,
  },
  deliberationButton: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderBottomWidth: 6,
    borderColor: '#2E2E2E',
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  deliberationButtonActive: {
    backgroundColor: '#0a0a0a',
    borderColor: '#2E2E2E',
  },
  deliberationButtonPressed: {
    borderBottomWidth: 2,
    borderColor: '#2E2E2E',
    transform: [{ translateY: 4 }],
  },
  deliberationText: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: '#fafafa',
    textTransform: 'uppercase',
    letterSpacing: 1,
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
    fontSize: 16,
    color: '#fafafa',
    textAlign: 'center',
    lineHeight: 24,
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
    fontSize: 24,
    color: '#fafafa',
    textAlign: 'center',
    letterSpacing: 0,
  },
  gameOverSubtitle: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: '#525252',
    textAlign: 'center',
    marginTop: -12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  gameOverText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: '#a3a3a3',
    textAlign: 'center',
    lineHeight: 21,
  },
  gameOverStats: {
    marginTop: 8,
  },
  gameOverMilestones: {
    gap: 12,
  },
  gameOverMilestonesTitle: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: '#a3a3a3',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  milestonesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  gameOverMilestoneBadge: {
    backgroundColor: '#171717',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#262626',
  },
  gameOverMilestoneTitle: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: '#fafafa',
  },
  gameOverNarrative: {
    gap: 8,
  },
  gameOverNarrativeTitle: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: '#a3a3a3',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  gameOverNarrativeBeat: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: '#737373',
    lineHeight: 16.5,
  },
  playAgainButton: {
    backgroundColor: '#fafafa',
    borderWidth: 1,
    borderColor: '#fafafa',
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  playAgainText: {
    fontFamily: fonts.semibold,
    color: '#0a0a0a',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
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
    fontSize: 14,
    letterSpacing: 0.5,
  },
  // Startup Dialog
  startupContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  startupCard: {
    width: '100%',
    backgroundColor: '#171717',
    padding: 32,
    gap: 24,
  },
  startupTitle: {
    fontFamily: fonts.bold,
    fontSize: 24,
    color: '#fafafa',
    textAlign: 'center',
    letterSpacing: 0,
    marginBottom: -8,
  },
  startupSubtitle: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: '#737373',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 1,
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
    borderWidth: 1,
    borderColor: '#fafafa',
    paddingVertical: 18,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  continueButtonText: {
    fontFamily: fonts.semibold,
    color: '#0a0a0a',
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  newGameButton: {
    backgroundColor: '#171717',
    borderWidth: 1,
    borderColor: '#262626',
    paddingVertical: 18,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  newGameButtonText: {
    fontFamily: fonts.medium,
    color: '#fafafa',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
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
    fontSize: 13,
    color: '#525252',
    textAlign: 'center',
    lineHeight: 19.5,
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
    fontSize: 10,
    color: '#737373',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  // Milestone celebration
  milestoneContainer: {
    marginTop: 32,
    gap: 12,
  },
  milestoneBadge: {
    backgroundColor: '#171717',
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 4,
  },
  milestoneTitle: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: '#fafafa',
  },
  milestoneDescription: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: '#a3a3a3',
    textAlign: 'center',
    lineHeight: 16.5,
  },
  // Developer Menu Styles
  devMenuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'flex-end',
  },
  devMenuContainer: {
    backgroundColor: '#171717',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: SCREEN_HEIGHT * 0.8,
    paddingBottom: 40,
  },
  devMenuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#262626',
  },
  devMenuTitle: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: '#fafafa',
  },
  devMenuCloseButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  devMenuCloseText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: '#737373',
  },
  devMenuScroll: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  devMenuCategories: {
    gap: 12,
    paddingBottom: 20,
  },
  devMenuSectionTitle: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: '#737373',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 20,
    marginBottom: 8,
  },
  devMenuStateSection: {
    backgroundColor: '#0a0a0a',
    borderWidth: 1,
    borderColor: '#2E2E2E',
    padding: 16,
    gap: 16,
    marginBottom: 8,
  },
  devMenuStateTitle: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: '#fafafa',
    marginBottom: 4,
  },
  devMenuStateGroup: {
    gap: 4,
  },
  devMenuStateGroupTitle: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: '#a3a3a3',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  devMenuStateText: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: '#737373',
    lineHeight: 16.5,
  },
  devMenuCategoryButton: {
    backgroundColor: '#0a0a0a',
    borderWidth: 1,
    borderColor: '#2E2E2E',
    padding: 20,
    gap: 4,
  },
  devMenuCategoryTitle: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: '#fafafa',
  },
  devMenuCategoryCount: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: '#737373',
  },
  devMenuCardList: {
    gap: 12,
    paddingBottom: 20,
  },
  devMenuCardItem: {
    backgroundColor: '#0a0a0a',
    borderWidth: 1,
    borderColor: '#2E2E2E',
    padding: 16,
    gap: 4,
  },
  devMenuCardTitle: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: '#fafafa',
  },
  devMenuCardId: {
    fontFamily: fonts.regular,
    fontSize: 10,
    color: '#525252',
    marginBottom: 4,
  },
  devMenuCardDesc: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: '#a3a3a3',
    lineHeight: 18,
  },
  devMenuCardTimer: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: '#ef4444',
    marginTop: 8,
  },
  devMenuCardHiringContainer: {
    marginTop: 8,
    gap: 4,
  },
  devMenuCardHiring: {
    fontFamily: fonts.regular,
    fontSize: 10,
    color: '#22c55e',
  },
});
