import React, { useState, useEffect, useRef, useCallback } from 'react';
import { TrendingUp, DollarSign, Users, Lightbulb, Target, AlertCircle, Clock, Brain, MessageSquare, Zap, ChevronUp } from 'lucide-react';
import type { GameState, Scenario } from '../engine/types';
import { createInitialGameState, selectNextScenario, processDecision } from '../engine/gameEngine';
import { allScenarios } from '../engine/scenarios';
import CharacterRelationshipBar from './CharacterRelationshipBar';

type ActivePanel = 'context' | 'simulation' | 'advisors' | null;

const CEOGame: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(createInitialGameState());
  const [currentScenario, setCurrentScenario] = useState<Scenario | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [resultText, setResultText] = useState('');
  const [contextContent, setContextContent] = useState<string>('');
  const [isLoadingContext, setIsLoadingContext] = useState(false);
  const [simulationResults, setSimulationResults] = useState<string>('');
  const [isLoadingSimulation, setIsLoadingSimulation] = useState(false);
  const [advisorsContent, setAdvisorsContent] = useState<string>('');
  const [isLoadingAdvisors, setIsLoadingAdvisors] = useState(false);
  const [competitorCountdown, setCompetitorCountdown] = useState<number | null>(null);
  const [actualTimePoints, setActualTimePoints] = useState(3);
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);

  // Swipe card state
  const [dragX, setDragX] = useState(0);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [cardExiting, setCardExiting] = useState<'left' | 'right' | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const startXRef = useRef(0);
  const startYRef = useRef(0);

  const SWIPE_THRESHOLD = 80;
  const GRAVITY_STRENGTH = 0.15; // How much the card is pulled back to center
  const MAX_Y_OFFSET = 50; // Maximum pixels the card can move up or down

  useEffect(() => { 
    selectNewScenario(); 
  }, []);

  useEffect(() => {
    if (activePanel && scrollContainerRef.current) {
      scrollToPanel();
    }
  }, [activePanel]);

  const selectNewScenario = (updatedState?: GameState) => {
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
      };
      setGameState(victoryState);
      setResultText('👑 LEGENDARY CEO! You\'ve navigated every challenge and seen it all!');
      setShowResult(true);
      return;
    }
    
    const scenario = selectNextScenario(stateToUse, allScenarios);
    setCurrentScenario(scenario);
    setShowResult(false);
    setContextContent('');
    setSimulationResults('');
    setAdvisorsContent('');
    setCompetitorCountdown(scenario.urgency);
    setActualTimePoints(stateToUse.timePoints);
    setCardExiting(null);
    setDragX(0);
    setDragY(0);
    setActivePanel(null);
  };

  const handleDragStart = useCallback((clientX: number, clientY: number) => {
    setIsDragging(true);
    startXRef.current = clientX;
    startYRef.current = clientY;
  }, []);

  const handleDragMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging) return;
    const deltaX = clientX - startXRef.current;
    const deltaY = clientY - startYRef.current;
    
    // Apply gravity/resistance - the further from center, the more it pulls back
    const resistanceX = deltaX * (1 - GRAVITY_STRENGTH);
    
    // Progressive Y-axis resistance: gets stickier as you move away from center
    // Uses an exponential decay function to create increasing resistance
    const rawY = deltaY * (1 - GRAVITY_STRENGTH);
    const absY = Math.abs(rawY);
    const sign = rawY >= 0 ? 1 : -1;
    
    // Apply exponential resistance curve - approaches MAX_Y_OFFSET asymptotically
    // As you pull further, the resistance increases exponentially
    const resistanceFactor = 1 - Math.exp(-absY / (MAX_Y_OFFSET * 0.6));
    const stickyY = sign * MAX_Y_OFFSET * resistanceFactor;
    
    setDragX(resistanceX);
    setDragY(stickyY);
  }, [isDragging]);

  const handleDragEnd = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);
    
    if (Math.abs(dragX) > SWIPE_THRESHOLD) {
      const direction = dragX > 0 ? 'right' : 'left';
      setCardExiting(direction);
      
      setTimeout(() => {
        makeDecision(direction === 'left' ? 'A' : 'B');
      }, 300);
    } else {
      // Spring back to center
      setDragX(0);
      setDragY(0);
    }
  }, [isDragging, dragX]);

  const onMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    handleDragStart(e.clientX, e.clientY);
  };

  const onMouseMove = useCallback((e: MouseEvent) => {
    handleDragMove(e.clientX, e.clientY);
  }, [handleDragMove]);

  const onMouseUp = useCallback(() => {
    handleDragEnd();
  }, [handleDragEnd]);

  const onTouchStart = (e: React.TouchEvent) => {
    handleDragStart(e.touches[0].clientX, e.touches[0].clientY);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    handleDragMove(e.touches[0].clientX, e.touches[0].clientY);
  };

  const onTouchEnd = () => {
    handleDragEnd();
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
      return () => {
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
      };
    }
  }, [isDragging, onMouseMove, onMouseUp]);

  const scrollToPanel = () => {
    if (scrollContainerRef.current) {
      const panelSection = scrollContainerRef.current.querySelector('[data-section="panel"]');
      panelSection?.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  };

  const fetchLearnMore = async () => {
    if (!currentScenario) return;
    
    // If already active, just scroll to it
    if (activePanel === 'context' && contextContent) {
      scrollToPanel();
      return;
    }
    
    setIsLoadingContext(true);
    setActivePanel('context');
    setContextContent('');
    advanceTime(1, -5);

    try {
      const response = await fetch('http://localhost:3001/api/deliberate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'learn_more',
          scenario: currentScenario,
          gameState: {
            cash: gameState.cash,
            valuation: gameState.valuation,
            morale: gameState.morale,
            market: gameState.market,
            innovation: gameState.innovation,
            turn: gameState.turn,
            recentDecisions: gameState.decisionHistory.slice(-3).map(d => ({
              turn: d.turn,
              scenario: d.scenarioId,
              choice: d.choice
            }))
          }
        })
      });

      if (!response.ok) throw new Error('Failed to fetch');

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';
      let firstChunk = true;

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.content) {
                  if (firstChunk) {
                    setIsLoadingContext(false);
                    firstChunk = false;
                  }
                  accumulated += data.content;
                  setContextContent(accumulated);
                }
              } catch (e) {}
            }
          }
        }
      }
    } catch (error) {
      console.error('Error fetching learn more:', error);
      setContextContent('Failed to load context. Please try again.');
    } finally {
      setIsLoadingContext(false);
    }
  };

  const fetchSimulation = async () => {
    if (!currentScenario) return;
    
    // If already active, just scroll to it
    if (activePanel === 'simulation' && simulationResults) {
      scrollToPanel();
      return;
    }
    
    setIsLoadingSimulation(true);
    setActivePanel('simulation');
    setSimulationResults('');
    advanceTime(3, -10);

    try {
      const response = await fetch('http://localhost:3001/api/deliberate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'simulate_paths',
          scenario: currentScenario,
          gameState: {
            cash: gameState.cash,
            valuation: gameState.valuation,
            morale: gameState.morale,
            market: gameState.market,
            innovation: gameState.innovation,
            turn: gameState.turn,
            recentDecisions: gameState.decisionHistory.slice(-3).map(d => ({
              turn: d.turn,
              scenario: d.scenarioId,
              choice: d.choice
            }))
          }
        })
      });

      if (!response.ok) throw new Error('Failed to fetch');

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';
      let firstChunk = true;

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.content) {
                  if (firstChunk) {
                    setIsLoadingSimulation(false);
                    firstChunk = false;
                  }
                  accumulated += data.content;
                  setSimulationResults(accumulated);
                }
              } catch (e) {}
            }
          }
        }
      }
    } catch (error) {
      console.error('Error fetching simulation:', error);
      setSimulationResults('Failed to load simulation. Please try again.');
    } finally {
      setIsLoadingSimulation(false);
    }
  };

  const fetchTeamInput = async () => {
    if (!currentScenario) return;
    
    // If already active, just scroll to it
    if (activePanel === 'advisors' && advisorsContent) {
      scrollToPanel();
      return;
    }
    
    setIsLoadingAdvisors(true);
    setActivePanel('advisors');
    setAdvisorsContent('');
    advanceTime(2, -8);

    try {
      const response = await fetch('http://localhost:3001/api/deliberate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'consult_team',
          scenario: currentScenario,
          gameState: {
            cash: gameState.cash,
            valuation: gameState.valuation,
            morale: gameState.morale,
            market: gameState.market,
            innovation: gameState.innovation,
            turn: gameState.turn,
            recentDecisions: gameState.decisionHistory.slice(-3).map(d => ({
              turn: d.turn,
              scenario: d.scenarioId,
              choice: d.choice
            }))
          }
        })
      });

      if (!response.ok) throw new Error('Failed to fetch');

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';
      let firstChunk = true;

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.content) {
                  if (firstChunk) {
                    setIsLoadingAdvisors(false);
                    firstChunk = false;
                  }
                  accumulated += data.content;
                  setAdvisorsContent(accumulated);
                }
              } catch (e) {}
            }
          }
        }
      }
    } catch (error) {
      console.error('Error fetching team input:', error);
      setAdvisorsContent('Failed to load team input. Please try again.');
    } finally {
      setIsLoadingAdvisors(false);
    }
  };

  const advanceTime = (points: number, resourceCost: number) => {
    const newActualTimePoints = actualTimePoints - points;
    const newMorale = Math.max(0, Math.min(100, gameState.morale + resourceCost / 2));
    const newCash = Math.max(0, Math.min(100, gameState.cash + resourceCost / 2));
    const newCountdown = competitorCountdown !== null ? Math.max(0, competitorCountdown - points) : null;
    
    setGameState(prev => ({ ...prev, morale: newMorale, cash: newCash }));
    setActualTimePoints(newActualTimePoints);
    setCompetitorCountdown(newCountdown);
    
    if (newCountdown === 0 && currentScenario?.competitorAction) {
      setResultText(`⚠️ While deliberating: ${currentScenario.competitorAction}`);
    }
  };

  const handleButtonDecision = (choice: "A" | "B") => {
    const direction = choice === 'A' ? 'left' : 'right';
    setCardExiting(direction);
    
    setTimeout(() => {
      makeDecision(choice);
    }, 300);
  };

  const makeDecision = (choice: "A" | "B") => {
    if (!currentScenario) return;
    
    const option = choice === "A" ? currentScenario.optionA : currentScenario.optionB;
    const turnsDeliberated = currentScenario.urgency - (competitorCountdown || 0);
    
    const newState = processDecision(currentScenario, choice, turnsDeliberated, gameState);
    
    let outcome = option.outcome;
    if (turnsDeliberated > 1) {
      outcome += " (Delay hurt momentum)";
    }

    if (newState.gameOver) {
      if (newState.cash <= 10) setResultText("💸 BANKRUPTCY!");
      else if (newState.morale <= 10) setResultText("😞 MASS EXODUS!");
      else if (newState.market <= 10) setResultText("📉 IRRELEVANT!");
      else if (newState.valuation <= 10) setResultText("💔 OUSTED!");
    } else if (newState.victory) {
      setResultText("🎉 UNICORN!");
    } else {
      setResultText(outcome);
    }

    setShowResult(true);
    setGameState(newState);
    setActualTimePoints(newState.timePoints);
    
    if (!newState.gameOver && !newState.victory) {
      // Pass the updated state to ensure we don't select the same scenario again
      setTimeout(() => selectNewScenario(newState), 2500);
    }
  };

  const StatIcon: React.FC<{ 
    icon: any; 
    label: string; 
    value: number; 
  }> = ({ icon: Icon, label, value }) => {
    const fillPercent = Math.max(0, Math.min(100, value));
    // Fixed Tailwind classes so purge doesn't strip them; pick by value
    const fillColorClass =
      fillPercent >= 80
        ? 'bg-green-500'
        : fillPercent >= 65
          ? 'bg-lime-500'
          : fillPercent >= 50
            ? 'bg-yellow-500'
            : fillPercent >= 35
              ? 'bg-orange-500'
              : fillPercent >= 20
                ? 'bg-red-400'
                : 'bg-red-600';
    
    return (
      <div className="flex flex-col items-center gap-1">
        <div className="relative w-10 h-10 overflow-hidden rounded bg-neutral-800">
          <div 
            className={`absolute bottom-0 left-0 w-full ${fillColorClass}`} 
            style={{ 
              height: `${fillPercent}%`,
              transition: 'height 0.5s ease-out' 
            }} 
          />
          <Icon className="absolute inset-0 m-auto w-6 h-6 text-white" strokeWidth={1.5} />
        </div>
        <span className="text-[9px] uppercase tracking-wider text-neutral-500">{label}</span>
      </div>
    );
  };

  const resetGame = () => {
    setGameState(createInitialGameState());
    setActualTimePoints(3);
    selectNewScenario();
  };

  const getSwipeStyles = () => {
    const rotation = dragX * 0.04;
    const exitTransform = cardExiting 
      ? `translateX(${cardExiting === 'left' ? '-150%' : '150%'}) rotate(${cardExiting === 'left' ? -20 : 20}deg)`
      : `translateX(${dragX}px) translateY(${dragY}px) rotate(${rotation}deg)`;
    
    // Calculate shadow intensity based on drag distance
    const dragDistance = Math.sqrt(dragX * dragX + dragY * dragY);
    const shadowIntensity = isDragging ? Math.min(dragDistance / 100, 1) : 0;
    const shadowBlur = 20 + (shadowIntensity * 40);
    const shadowOpacity = 0.15 + (shadowIntensity * 0.25);
    
    return {
      transform: exitTransform,
      transition: isDragging ? 'none' : 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease-out',
      boxShadow: `0 ${10 + shadowIntensity * 30}px ${shadowBlur}px rgba(0, 0, 0, ${shadowOpacity})`,
      position: 'relative' as const,
      zIndex: isDragging ? 100 : 10,
    };
  };

  const getOptionOpacity = (direction: 'left' | 'right') => {
    const threshold = 50;
    if (direction === 'left') {
      return Math.min(1, Math.max(0, -dragX / threshold));
    } else {
      return Math.min(1, Math.max(0, dragX / threshold));
    }
  };

  const scrollToScenario = () => {
    if (scrollContainerRef.current) {
      const scenarioSection = scrollContainerRef.current.querySelector('[data-section="scenario"]');
      scenarioSection?.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  };

  const getPanelContent = () => {
    switch (activePanel) {
      case 'context':
        return {
          title: 'Research',
          icon: Brain,
          content: contextContent,
          isLoading: isLoadingContext,
          loadingText: 'Researching...'
        };
      case 'simulation':
        return {
          title: 'Simulation',
          icon: Zap,
          content: simulationResults,
          isLoading: isLoadingSimulation,
          loadingText: 'Simulating...'
        };
      case 'advisors':
        return {
          title: 'Team Input',
          icon: MessageSquare,
          content: advisorsContent,
          isLoading: isLoadingAdvisors,
          loadingText: 'Consulting team...'
        };
      default:
        return null;
    }
  };

  if (gameState.gameOver || gameState.victory) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-neutral-900 rounded-2xl p-8 text-center space-y-6 border border-neutral-800">
          <h1 className="text-3xl font-bold">
            {gameState.victory ? '🎉 Victory!' : '💀 Game Over'}
          </h1>
          <p className="text-lg text-neutral-300">{resultText}</p>
          
          <div className="flex justify-center gap-4 py-4">
            <StatIcon icon={DollarSign} label="Cash" value={gameState.cash} />
            <StatIcon icon={TrendingUp} label="Value" value={gameState.valuation} />
            <StatIcon icon={Users} label="Morale" value={gameState.morale} />
            <StatIcon icon={Target} label="Market" value={gameState.market} />
            <StatIcon icon={Lightbulb} label="Ideas" value={gameState.innovation} />
          </div>
          
          <div className="text-left bg-neutral-950 rounded-xl p-4 max-h-40 overflow-y-auto border border-neutral-800">
            <h3 className="font-medium mb-2 text-xs uppercase tracking-wider text-neutral-500">Decision Log</h3>
            {gameState.decisionHistory.map((decision, idx) => (
              <div key={idx} className="text-sm text-neutral-500 py-1 border-b border-neutral-800 last:border-0">
                <span className="text-neutral-600">Q{decision.turn}:</span> {decision.scenarioId} → <span className="text-white">{decision.choice}</span>
                {decision.deliberationCost > 0 && (
                  <span className="text-yellow-500 ml-1">(−{decision.deliberationCost}t)</span>
                )}
              </div>
            ))}
          </div>
          
          <button 
            onClick={resetGame} 
            className="w-full bg-white text-black hover:bg-neutral-200 px-8 py-4 rounded-xl font-semibold transition-colors"
          >
            Play Again
          </button>
        </div>
      </div>
    );
  }

  const panelData = getPanelContent();

  return (
    <div className="h-screen bg-neutral-950 text-white flex flex-col overflow-hidden">
      {/* Header */}
      <header className="p-4 pb-2 flex-shrink-0">
        <div className="max-w-xl mx-auto">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h1 className="text-lg font-bold text-white">CEO</h1>
              <p className="text-[10px] text-neutral-600 uppercase tracking-widest">Quarter {gameState.turn + 1}</p>
            </div>
            
            <div className="flex items-center gap-2">
              {competitorCountdown !== null && competitorCountdown <= 2 && (
                <div className="bg-red-500/20 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                  <span className="font-bold text-red-500 text-sm">{competitorCountdown}t</span>
                </div>
              )}
              <div className="bg-neutral-900 px-2.5 py-1 rounded-lg flex items-center gap-1.5 border border-neutral-800">
                <Clock className="w-3.5 h-3.5 text-neutral-500" />
                <span className="font-mono text-sm">{actualTimePoints}</span>
              </div>
            </div>
          </div>

          <div className="flex justify-between">
            <StatIcon icon={DollarSign} label="Cash" value={gameState.cash} />
            <StatIcon icon={TrendingUp} label="Value" value={gameState.valuation} />
            <StatIcon icon={Users} label="Morale" value={gameState.morale} />
            <StatIcon icon={Target} label="Market" value={gameState.market} />
            <StatIcon icon={Lightbulb} label="Ideas" value={gameState.innovation} />
          </div>

          {/* Character Relationships */}
          <div className="mt-4">
            <CharacterRelationshipBar characters={gameState.characters} />
          </div>
        </div>
      </header>

      {/* Scrollable content */}
      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-scroll snap-container"
      >
        {/* Scenario card section */}
        <section 
          className="h-full snap-section flex flex-col items-center justify-center p-4 relative shrink-0"
          data-section="scenario"
        >
          {currentScenario && !showResult && (
            <>
              <div className="w-full max-w-md relative" style={{ zIndex: 10 }}>
                {/* Left option */}
                <div 
                  className="absolute -left-1 top-1/2 -translate-y-1/2 -translate-x-full max-w-[130px] transition-all pointer-events-none z-10"
                  style={{ 
                    opacity: getOptionOpacity('left'),
                    transform: `translateX(${-100 + Math.min(20, -dragX * 0.15)}%) translateY(-50%)`
                  }}
                >
                  <div className="bg-blue-600 rounded-xl px-3 py-2.5">
                    <span className="font-medium text-xs leading-tight block">{currentScenario.optionA.text}</span>
                  </div>
                </div>
                
                {/* Right option */}
                <div 
                  className="absolute -right-1 top-1/2 -translate-y-1/2 translate-x-full max-w-[130px] transition-all pointer-events-none z-10"
                  style={{ 
                    opacity: getOptionOpacity('right'),
                    transform: `translateX(${100 - Math.min(20, dragX * 0.15)}%) translateY(-50%)`
                  }}
                >
                  <div className="bg-teal-600 rounded-xl px-3 py-2.5">
                    <span className="font-medium text-xs leading-tight block">{currentScenario.optionB.text}</span>
                  </div>
                </div>

                {/* Card */}
                <div
                  ref={cardRef}
                  className="cursor-grab active:cursor-grabbing select-none relative"
                  style={getSwipeStyles()}
                  onMouseDown={onMouseDown}
                  onTouchStart={onTouchStart}
                  onTouchMove={onTouchMove}
                  onTouchEnd={onTouchEnd}
                >
                  <div className="bg-neutral-900 rounded-2xl border border-neutral-800 overflow-hidden">
                    {competitorCountdown !== null && currentScenario.competitorAction && (
                      <div className="bg-yellow-500/10 px-5 py-2.5 border-b border-neutral-800 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-yellow-500" />
                        <span className="text-xs text-yellow-500">{currentScenario.competitorAction}</span>
                      </div>
                    )}
                    
                    <div className="p-8 space-y-5">
                      <h2 className="text-2xl font-bold leading-tight">{currentScenario.title}</h2>
                      <p className="text-neutral-400 leading-relaxed">{currentScenario.description}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Deliberation Actions */}
              <div className="w-full max-w-md mt-5 flex gap-2">
                <button 
                  onClick={fetchLearnMore}
                  disabled={(isLoadingContext || actualTimePoints < 1) && !contextContent}
                  className={`flex-1 py-2.5 rounded-lg font-medium transition-all text-xs ${
                    activePanel === 'context' 
                      ? 'bg-white text-black' 
                      : 'bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 disabled:opacity-30 disabled:cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1">
                    <Brain className="w-3.5 h-3.5" />
                    <span>Research</span>
                  </div>
                  <div className="text-[9px] opacity-60">1 time</div>
                </button>
                
                <button 
                  onClick={fetchSimulation}
                  disabled={(isLoadingSimulation || actualTimePoints < 3) && !simulationResults}
                  className={`flex-1 py-2.5 rounded-lg font-medium transition-all text-xs ${
                    activePanel === 'simulation' 
                      ? 'bg-white text-black' 
                      : 'bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 disabled:opacity-30 disabled:cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1">
                    <Zap className="w-3.5 h-3.5" />
                    <span>Simulate</span>
                  </div>
                  <div className="text-[9px] opacity-60">3 time</div>
                </button>
                
                <button 
                  onClick={fetchTeamInput}
                  disabled={(isLoadingAdvisors || actualTimePoints < 2) && !advisorsContent}
                  className={`flex-1 py-2.5 rounded-lg font-medium transition-all text-xs ${
                    activePanel === 'advisors' 
                      ? 'bg-white text-black' 
                      : 'bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 disabled:opacity-30 disabled:cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Team</span>
                  </div>
                  <div className="text-[9px] opacity-60">2 time</div>
                </button>
              </div>
            </>
          )}

          {showResult && (
            <div className="w-full max-w-md">
              <div className="bg-neutral-900 rounded-2xl p-8 border border-neutral-800">
                <p className="text-xl leading-relaxed">{resultText}</p>
              </div>
            </div>
          )}
        </section>

        {/* Panel section */}
        {activePanel && panelData && (
          <section 
            className="h-full snap-section flex flex-col items-center justify-center p-4 shrink-0"
            data-section="panel"
          >
            <div className="w-full max-w-md flex flex-col max-h-full">
              <div className="bg-neutral-900 rounded-2xl border border-neutral-800 overflow-hidden flex flex-col flex-1 min-h-0">
                <div className="px-4 py-3 border-b border-neutral-800 flex items-center gap-2 shrink-0">
                  <panelData.icon className="w-4 h-4 text-neutral-400" />
                  <span className="font-medium text-sm">{panelData.title}</span>
                </div>
                
                <div className="p-5 overflow-y-auto flex-1">
                  {panelData.isLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-6 w-6 border-2 border-neutral-700 border-t-white"></div>
                      <span className="ml-3 text-neutral-500 text-sm">{panelData.loadingText}</span>
                    </div>
                  ) : (
                    <div className="text-neutral-300 text-sm leading-relaxed whitespace-pre-wrap">
                      {panelData.content}
                    </div>
                  )}
                </div>
              </div>
              
              <button 
                onClick={scrollToScenario}
                className="w-full mt-4 flex flex-col items-center gap-1 text-neutral-600 hover:text-neutral-400 transition-colors shrink-0"
              >
                <ChevronUp className="w-4 h-4 animate-bounce" />
                <span className="text-[10px] uppercase tracking-wider">Back to decision</span>
              </button>
            </div>
          </section>
        )}
      </div>

      {/* Decision buttons - fixed at bottom */}
      {currentScenario && !showResult && (
        <footer className="flex-shrink-0 p-4 border-t border-neutral-900 relative" style={{ zIndex: 1 }}>
          <div className="max-w-md mx-auto flex gap-3">
            <button 
              onClick={() => handleButtonDecision('A')}
              className="flex-1 py-4 rounded-xl font-semibold text-base bg-blue-600 hover:bg-blue-500 transition-colors"
            >
              {currentScenario.optionA.text}
            </button>
            <button 
              onClick={() => handleButtonDecision('B')}
              className="flex-1 py-4 rounded-xl font-semibold text-base bg-teal-600 hover:bg-teal-500 transition-colors"
            >
              {currentScenario.optionB.text}
            </button>
          </div>
        </footer>
      )}
    </div>
  );
};

export default CEOGame;
