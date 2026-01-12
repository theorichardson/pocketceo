import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { Character, CharacterEmotion } from '../src/engine/types';

interface CharacterRelationshipBarProps {
  characters: Character[];
}

const CharacterRelationshipBar: React.FC<CharacterRelationshipBarProps> = ({ characters }) => {
  // Handle undefined characters (backwards compatibility)
  if (!characters || !Array.isArray(characters)) {
    return null;
  }
  
  const activeCharacters = characters.filter(c => c.isActive);

  if (activeCharacters.length === 0) {
    return null;
  }

  const getEmotionColor = (emotion: CharacterEmotion): string => {
    switch (emotion) {
      case 'happy':
        return '#22c55e'; // green-500
      case 'content':
        return '#84cc16'; // lime-500
      case 'neutral':
        return '#737373'; // neutral-500
      case 'frustrated':
        return '#f97316'; // orange-500
      case 'angry':
        return '#ef4444'; // red-500
      case 'betrayed':
        return '#b91c1c'; // red-700
      default:
        return '#737373';
    }
  };

  const getEmotionEmoji = (emotion: CharacterEmotion): string => {
    switch (emotion) {
      case 'happy':
        return '😊';
      case 'content':
        return '🙂';
      case 'neutral':
        return '😐';
      case 'frustrated':
        return '😕';
      case 'angry':
        return '😠';
      case 'betrayed':
        return '😡';
      default:
        return '😐';
    }
  };

  const getRoleAbbreviation = (role: string): string => {
    const roleMap: Record<string, string> = {
      'cofounder': 'Co',
      'cto': 'CTO',
      'cfo': 'CFO',
      'head_of_product': 'Prod',
      'head_of_sales': 'Sales',
      'lead_engineer': 'Eng',
      'board_member': 'Board',
      'investor': 'VC',
      'mentor': 'Mntr',
    };
    return roleMap[role] || role.slice(0, 3).toUpperCase();
  };

  return (
    <View style={styles.container}>
      {activeCharacters.map((character) => {
        const fillPercent = ((character.relationship + 100) / 200); // Convert -100/100 to 0-1
        const emotionColor = getEmotionColor(character.emotion);
        const emoji = getEmotionEmoji(character.emotion);

        return (
          <View key={character.id} style={styles.characterContainer}>
            {/* Character avatar */}
            <View style={styles.avatarContainer}>
              {/* Relationship fill */}
              <View
                style={[
                  styles.relationshipFill,
                  {
                    height: `${fillPercent * 100}%`,
                    backgroundColor: emotionColor,
                  },
                ]}
              />
              {/* Emoji overlay */}
              <View style={styles.emojiContainer}>
                <Text style={styles.emoji}>{emoji}</Text>
              </View>
            </View>

            {/* Name and role */}
            <View style={styles.labelContainer}>
              <Text style={styles.name} numberOfLines={1}>
                {character.name.split(' ')[0]}
              </Text>
              <Text style={styles.role}>
                {getRoleAbbreviation(character.role)}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
    gap: 8,
  },
  characterContainer: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#262626', // neutral-800
    borderWidth: 2,
    borderColor: '#404040', // neutral-700
    overflow: 'hidden',
    position: 'relative',
  },
  relationshipFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: '100%',
  },
  emojiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 24,
  },
  labelContainer: {
    alignItems: 'center',
    width: '100%',
  },
  name: {
    fontSize: 10,
    fontWeight: '500',
    color: '#ffffff',
    textAlign: 'center',
  },
  role: {
    fontSize: 8,
    color: '#737373', // neutral-500
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

export default CharacterRelationshipBar;

