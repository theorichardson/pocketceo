import React from 'react';
import type { Character, CharacterEmotion } from '../engine/types';

interface CharacterRelationshipBarProps {
  characters: Character[];
}

const CharacterRelationshipBar: React.FC<CharacterRelationshipBarProps> = ({ characters }) => {
  const activeCharacters = characters.filter(c => c.isActive);

  if (activeCharacters.length === 0) {
    return null;
  }

  const getEmotionColor = (emotion: CharacterEmotion): string => {
    switch (emotion) {
      case 'happy':
        return 'bg-green-500';
      case 'content':
        return 'bg-lime-500';
      case 'neutral':
        return 'bg-neutral-500';
      case 'frustrated':
        return 'bg-orange-500';
      case 'angry':
        return 'bg-red-500';
      case 'betrayed':
        return 'bg-red-700';
      default:
        return 'bg-neutral-500';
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
    <div className="w-full max-w-xl mx-auto">
      <div className="flex items-center gap-2 justify-between">
        {activeCharacters.map((character) => {
          const fillPercent = ((character.relationship + 100) / 200) * 100; // Convert -100/100 to 0-100%
          const emotionColor = getEmotionColor(character.emotion);
          const emoji = getEmotionEmoji(character.emotion);

          return (
            <div key={character.id} className="flex flex-col items-center gap-1 flex-1 min-w-0">
              {/* Character avatar */}
              <div className="relative w-12 h-12 overflow-hidden rounded-full bg-neutral-800 border-2 border-neutral-700">
                {/* Relationship fill */}
                <div
                  className={`absolute bottom-0 left-0 w-full transition-all duration-500 ${emotionColor}`}
                  style={{ height: `${fillPercent}%` }}
                />
                {/* Emoji overlay */}
                <div className="absolute inset-0 flex items-center justify-center text-xl">
                  {emoji}
                </div>
              </div>

              {/* Name and role */}
              <div className="text-center min-w-0 w-full">
                <div className="text-[10px] font-medium text-white truncate px-1">
                  {character.name.split(' ')[0]}
                </div>
                <div className="text-[8px] text-neutral-500 uppercase tracking-wider">
                  {getRoleAbbreviation(character.role)}
                </div>
              </div>

              {/* Relationship value (optional, for debugging) */}
              {/* <div className="text-[9px] text-neutral-600 font-mono">
                {character.relationship > 0 ? '+' : ''}{character.relationship}
              </div> */}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CharacterRelationshipBar;


