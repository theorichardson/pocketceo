/**
 * Persistence layer for PocketCEO game state
 * Handles saving/loading game state to/from AsyncStorage
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { GameState, Milestone } from './types';

const GAME_STATE_KEY = '@pocketceo_game_state';
const SAVE_VERSION = 1; // Increment when save format changes

/**
 * Serializable version of GameState for storage
 * Sets are converted to arrays for JSON serialization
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
    },
    _saveVersion: SAVE_VERSION,
  };
}

/**
 * Convert serialized format back to GameState
 */
function deserializeGameState(serialized: SerializedGameState): GameState {
  return {
    ...serialized,
    hidden: {
      ...serialized.hidden,
      commitments: new Set(serialized.hidden.commitments),
    },
  };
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
    
    // Version check - if save format is outdated, return null to start fresh
    if (!serialized._saveVersion || serialized._saveVersion < SAVE_VERSION) {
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


