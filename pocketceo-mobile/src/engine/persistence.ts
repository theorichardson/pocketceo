/**
 * Persistence layer for Micro Management game state
 * Handles saving/loading game state to/from AsyncStorage
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { GameState, Milestone } from './types';
import { initializeCharacters } from './characters';

const GAME_STATE_KEY = '@pocketceo_game_state';
const SAVE_VERSION = 4; // Increment when save format changes (v4: added currentScenarioId)

/**
 * Serializable version of GameState for storage
 * Sets and Maps are converted to arrays for JSON serialization
 */
interface SerializedGameState extends Omit<GameState, 'hidden'> {
  hidden: {
    momentum: {
      cash: number;
      valuation: number;
      morale: number;
      market: number;
      innovation: number;
    };
    commitments: string[]; // Set converted to array
    decisionPatterns: {
      avgDeliberationTime: number;
      fastDecisions: number;
      riskTolerance: "high" | "medium" | "low";
    };
    narrativeContext: {
      fundingPhilosophy?: 'independent' | 'vc_backed' | 'growth_aggressive';
      productStrategy?: 'excellence' | 'growth' | 'platform' | 'multi_product';
      cultureType?: 'people_first' | 'performance' | 'balanced';
      growthStage?: 'early' | 'scaling' | 'mature';
      addressedThemes: string[]; // Set converted to array
      repeatableScenarioCounts: Array<[string, number]>; // Map converted to array of tuples
      executiveOverrides: Array<[string, string[]]>; // Map converted to array of tuples
      hiredRoles: string[]; // Set converted to array
    };
  };
  _saveVersion: number;
}

/**
 * Convert GameState to serializable format
 */
function serializeGameState(state: GameState): SerializedGameState {
  return {
    ...state,
    hidden: {
      ...state.hidden,
      commitments: Array.from(state.hidden.commitments),
      narrativeContext: {
        ...state.hidden.narrativeContext,
        addressedThemes: Array.from(state.hidden.narrativeContext.addressedThemes),
        repeatableScenarioCounts: Array.from(state.hidden.narrativeContext.repeatableScenarioCounts.entries()),
        executiveOverrides: Array.from(state.hidden.narrativeContext.executiveOverrides.entries()),
        hiredRoles: Array.from(state.hidden.narrativeContext.hiredRoles),
      }
    },
    _saveVersion: SAVE_VERSION,
  };
}

/**
 * Convert serialized format back to GameState
 */
function deserializeGameState(serialized: SerializedGameState): GameState {
  const baseState = {
    ...serialized,
    hidden: {
      ...serialized.hidden,
      commitments: new Set(serialized.hidden.commitments),
      narrativeContext: serialized.hidden.narrativeContext ? {
        ...serialized.hidden.narrativeContext,
        addressedThemes: new Set(serialized.hidden.narrativeContext.addressedThemes || []),
        repeatableScenarioCounts: new Map(serialized.hidden.narrativeContext.repeatableScenarioCounts || []),
        executiveOverrides: new Map(serialized.hidden.narrativeContext.executiveOverrides || []),
        hiredRoles: new Set(serialized.hidden.narrativeContext.hiredRoles || []),
      } : {
        // Default values for old saves without narrativeContext
        addressedThemes: new Set<string>(),
        repeatableScenarioCounts: new Map<string, number>(),
        executiveOverrides: new Map<string, string[]>(),
        hiredRoles: new Set<string>(),
      }
    },
  };
  
  // Ensure characters array exists (for backwards compatibility with old saves)
  if (!baseState.characters || !Array.isArray(baseState.characters)) {
    baseState.characters = initializeCharacters(baseState.turn);
  }
  
  // Ensure pendingEventCards array exists (for backwards compatibility)
  if (!baseState.pendingEventCards || !Array.isArray(baseState.pendingEventCards)) {
    baseState.pendingEventCards = [];
  }
  
  // Ensure industrySelection exists (for backwards compatibility with v2 saves)
  // If missing, leave as undefined to trigger onboarding on next game
  if (baseState.industrySelection === undefined) {
    baseState.industrySelection = undefined;
  }
  
  // Ensure currentScenarioId exists (for backwards compatibility with v3 saves)
  // If missing, will be set to undefined (resume will select new scenario)
  if (baseState.currentScenarioId === undefined) {
    baseState.currentScenarioId = undefined;
  }
  if (baseState.currentScenarioShownAt === undefined) {
    baseState.currentScenarioShownAt = undefined;
  }
  
  return baseState;
}

/**
 * Save game state to AsyncStorage
 */
export async function saveGameState(state: GameState): Promise<void> {
  try {
    const serialized = serializeGameState(state);
    const jsonValue = JSON.stringify(serialized);
    await AsyncStorage.setItem(GAME_STATE_KEY, jsonValue);
  } catch (error) {
    console.error('Failed to save game state:', error);
    throw error;
  }
}

/**
 * Load game state from AsyncStorage
 * Returns null if no saved state exists
 */
export async function loadGameState(): Promise<GameState | null> {
  try {
    const jsonValue = await AsyncStorage.getItem(GAME_STATE_KEY);
    
    if (jsonValue === null) {
      return null;
    }
    
    const serialized: SerializedGameState = JSON.parse(jsonValue);
    
    // Version check - v3 and v4 are compatible (v4 just adds optional fields)
    // Only reject if save is v2 or older
    if (!serialized._saveVersion || serialized._saveVersion < 3) {
      console.warn('Outdated save format detected, starting fresh');
      await clearGameState();
      return null;
    }
    
    return deserializeGameState(serialized);
  } catch (error) {
    console.error('Failed to load game state:', error);
    return null;
  }
}

/**
 * Clear saved game state (for new game)
 */
export async function clearGameState(): Promise<void> {
  try {
    await AsyncStorage.removeItem(GAME_STATE_KEY);
  } catch (error) {
    console.error('Failed to clear game state:', error);
    throw error;
  }
}

/**
 * Check if a saved game exists
 */
export async function hasSavedGame(): Promise<boolean> {
  try {
    const jsonValue = await AsyncStorage.getItem(GAME_STATE_KEY);
    return jsonValue !== null;
  } catch (error) {
    console.error('Failed to check for saved game:', error);
    return false;
  }
}

/**
 * Update session metadata when player returns
 */
export async function updateSessionMetadata(state: GameState): Promise<GameState> {
  return {
    ...state,
    sessionCount: state.sessionCount + 1,
    lastPlayedAt: Date.now(),
  };
}

/**
 * Check if player has been away (for showing session summary)
 * Returns true if more than 30 minutes have passed
 */
export function hasBeenAway(lastPlayedAt: number): boolean {
  const THIRTY_MINUTES = 30 * 60 * 1000;
  return Date.now() - lastPlayedAt > THIRTY_MINUTES;
}

/**
 * Check if player has been away for a long time (for different summary)
 * Returns true if more than 24 hours have passed
 */
export function hasBeenAwayLong(lastPlayedAt: number): boolean {
  const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;
  return Date.now() - lastPlayedAt > TWENTY_FOUR_HOURS;
}


