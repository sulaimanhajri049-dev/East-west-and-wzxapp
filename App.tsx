import React, { useState, useEffect } from 'react';
import { GamePhase, GameState, Team, Difficulty, Category, Question, LifelineType, GameMode, Language, User } from './types';
import { INITIAL_TEAMS_STATE, CATEGORY_ICONS, getQuestionImageUrl, KIDS_CATEGORIES, STUDENT_CATEGORIES, CLASSIC_CATEGORIES } from './constants';
import { GameLogo } from './components/Logo';
import { TeamSetup } from './components/TeamSetup';
import { OnlineMode } from './components/OnlineMode';
import { LoginScreen } from './components/LoginScreen';
import { AppSelector } from './components/AppSelector';
import { WZXApp } from './components/WZXApp';
import { generateQuestions } from './services/geminiService';
import { authService } from './services/authService';
import { QuizScreen } from './components/QuizScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { soundManager } from './utils/soundManager';
import { TRANSLATIONS } from './translations';
import { Play, ArrowLeft, Globe, Trophy, Baby, GraduationCap, Star, Lock, AlertCircle, Shuffle, Edit3, Grid } from 'lucide-react';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeApp, setActiveApp] = useState<'NONE' | 'GAME' | 'WZX'>('NONE');
  const [language, setLanguage] = useState<Language>('ar');
  const [isTournamentCustomSelect, setIsTournamentCustomSelect] = useState(false);
  
  // Derive text based on language
  const t = TRANSLATIONS[language];

  const [gameState, setGameState] = useState<GameState>({
    phase: GamePhase.LOGIN,
    gameMode: 'CLASSIC',
    teams: JSON.parse(JSON.stringify(INITIAL_TEAMS_STATE)), 
    settings: {
      difficulty: null,
      category: null,
    },
    currentRound: {
      questions: [],
      currentQuestionIndex: 0,
      usedLifelines: {
        teamA: [],
        teamB: [],
      },
      activeLifeline: null,
    },
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check for existing session on mount
  useEffect(() => {
    const savedUser = authService.getCurrentUser();
    if (savedUser) {
      setUser(savedUser);
      // Don't auto-set phase, let them choose app first
    }
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    setActiveApp('NONE'); // Go to selector
  };

  const handleLogout = () => {
    authService.logout(); 
    setUser(null); 
    setActiveApp('NONE');
    setGameState(prev => ({...prev, phase: GamePhase.LOGIN}));
  };

  const updateTeam = (teamId: 'A' | 'B', data: Team) => {
    setGameState((prev) => ({
      ...prev,
      teams: {
        ...prev.teams,
        [teamId]: data,
      },
    }));
  };

  const startGame = async (categoryInput: Category | Category[], difficultyInput?: Difficulty, tournamentName?: string) => {
    soundManager.play('click');
    setLoading(true);
    setError(null);
    
    // Force Kids mode to Easy, otherwise use input or existing settings
    let difficulty = difficultyInput || gameState.settings.difficulty || Difficulty.MEDIUM;
    if (gameState.gameMode === 'KIDS') {
      difficulty = Difficulty.EASY;
    }

    // Show loading screen immediately
    setGameState(prev => ({
      ...prev,
      phase: GamePhase.LOADING,
      settings: { 
        ...prev.settings, 
        category: categoryInput, 
        difficulty,
        tournamentName: tournamentName || prev.settings.tournamentName
      }
    }));

    try {
      const questions = await generateQuestions(
        categoryInput, 
        difficulty, 
        10, 
        gameState.gameMode || 'CLASSIC',
        language
      );
      
      // OPTIMIZATION: Speed up start time.
      if (questions.length > 0) {
        const firstQ = questions[0];
        const imgUrl = getQuestionImageUrl(firstQ.imageUrl);
        
        const imageLoadPromise = new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = () => resolve();
          img.onerror = () => resolve(); 
          img.src = imgUrl;
        });

        const timeoutPromise = new Promise<void>((resolve) => {
          setTimeout(resolve, 2500); // Max wait 2.5 seconds for image
        });

        await Promise.race([imageLoadPromise, timeoutPromise]);
      }

      setGameState((prev) => ({
        ...prev,
        currentRound: {
          ...prev.currentRound,
          questions,
          currentQuestionIndex: 0,
        },
        phase: GamePhase.PLAYING,
      }));
    } catch (err) {
      setError(t.error);
      setGameState(prev => ({ ...prev, phase: GamePhase.MAIN_MENU }));
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (isCorrect: boolean, playerId: string | null) => {
    if (!isCorrect) return; 

    setGameState(prev => {
      const newState = { ...prev };
      const teamA = newState.teams.A;
      const teamB = newState.teams.B;
      
      if (playerId) {
        const playerA = teamA.members.find(m => m.id === playerId);
        const playerB = teamB.members.find(m => m.id === playerId);
        
        if (playerA) {
          playerA.score += 10;
          teamA.totalScore += 10;
        } else if (playerB) {
          playerB.score += 10;
          teamB.totalScore += 10;
        }
      }

      return newState;
    });
  };

  const handleNextQuestion = () => {
    setGameState(prev => {
      const nextIndex = prev.currentRound.currentQuestionIndex + 1;
      if (nextIndex >= prev.currentRound.questions.length) {
        return { ...prev, phase: GamePhase.GAME_OVER };
      }
      return {
        ...prev,
        currentRound: {
          ...prev.currentRound,
          currentQuestionIndex: nextIndex,
        }
      };
    });
  };

  const handleUseLifeline = (teamId: 'A' | 'B', lifeline: LifelineType) => {
    setGameState(prev => {
      const key = `team${teamId}` as keyof typeof prev.currentRound.usedLifelines;
      return {
        ...prev,
        currentRound: {
          ...prev.currentRound,
          usedLifelines: {
            ...prev.currentRound.usedLifelines,
            [key]: [...prev.currentRound.usedLifelines[key], lifeline]
          }
        }
      };
    });
  };

  const handleChangeQuestion = (newQ: Question) => {
    setGameState(prev => {
        const newQuestions = [...prev.currentRound.questions];
        newQuestions[prev.currentRound.currentQuestionIndex] = newQ;
        return {
            ...prev,
            currentRound: {
                ...prev.currentRound,
                questions: newQuestions
            }
        };
    });
  };

  const resetGame = () => {
    // Reset scores but keep team info
    const resetTeams = {
        A: { ...gameState.teams.A, totalScore: 0, members: gameState.teams.A.members.map(m => ({ ...m, score: 0 })) },
        B: { ...gameState.teams.B, totalScore: 0, members: gameState.teams.B.members.map(m => ({ ...m, score: 0 })) },
    };

    let targetPhase = GamePhase.CATEGORY;
    let targetDifficulty = gameState.settings.difficulty;

    if (gameState.gameMode === 'KIDS') {
        targetPhase = GamePhase.CATEGORY;
        targetDifficulty = Difficulty.EASY;
    } else if (gameState.gameMode === 'LOCAL_TOURNAMENT') {
        targetPhase = GamePhase.DIFFICULTY;
        targetDifficulty = null;
        setIsTournamentCustomSelect(false);
    } else {
        targetPhase = GamePhase.CATEGORY;
    }

    setGameState(prev => ({
        ...prev,
        phase: targetPhase,
        teams: resetTeams,
        settings: { 
          ...prev.settings, 
          category: null, 
          difficulty: targetDifficulty 
        },
        currentRound: {
            questions: [],
            currentQuestionIndex: 0,
            usedLifelines: { teamA: [], teamB: [] },
            activeLifeline: null,
        },
    }));
  };

  const getRandomCategories = () => {
     const pool = Array.from(new Set([...CLASSIC_CATEGORIES, ...STUDENT_CATEGORIES]));
     return pool.sort(() => 0.5 - Math.random()).slice(0, 3);
  };

  const toggleTournamentCategory = (cat: Category) => {
    setGameState(prev => {
        const currentCats = Array.isArray(prev.settings.category) ? prev.settings.category : [];
        let newCats;
        if (currentCats.includes(cat)) {
            newCats = currentCats.filter(c => c !== cat);
        } else {
            if (currentCats.length >= 3) return prev; // Max 3
            newCats = [...currentCats, cat];
        }
        return {
            ...prev,
            settings: { ...prev.settings, category: newCats }
        };
    });
  };

  // --- RENDER HELPERS ---

  const renderMainMenu = () => (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 animate-fade-in gap-6 relative">
      
      <div className="absolute top-6 right-6 flex gap-2 z-10">
        <button
           onClick={() => setActiveApp('NONE')}
           className="bg-navy-800 hover:bg-navy-700 text-gray-300 px-4 py-2 rounded-full text-sm border border-gray-700/50 transition-colors flex items-center gap-2"
        >
           <ArrowLeft size={16} /> {t.back}
        </button>
      </div>

      <GameLogo className="mb-8" />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl">
        {/* Online Mode - Restricted for Guests */}
        <button
          onClick={() => {
             if (user?.isGuest) return;
             soundManager.play('click');
             setGameState(prev => ({ ...prev, phase: GamePhase.ONLINE_MENU }));
          }}
          className={`col-span-1 md:col-span-2 p-8 rounded-3xl border-2 flex items-center justify-between group transition-all relative overflow-hidden
            ${user?.isGuest 
              ? 'bg-gray-900/50 border-gray-700 opacity-70 cursor-not-allowed' 
              : 'bg-gradient-to-r from-navy-800 to-navy-900 border-gold-500 hover:border-gold-400 hover:shadow-[0_0_30px_rgba(197,160,89,0.2)]'
            }`}
        >
          <div className="flex items-center gap-6">
             <div className={`p-4 rounded-full ${user?.isGuest ? 'bg-gray-800 text-gray-500' : 'bg-navy-800 text-gold-500 border border-gold-500/30 group-hover:scale-110 transition-transform'}`}>
               <Globe size={40} />
             </div>
             <div className="text-right rtl:text-right ltr:text-left">
               <h3 className={`text-3xl font-bold ${user?.isGuest ? 'text-gray-500' : 'text-white'}`}>{t.onlinePlay}</h3>
               <p className="text-gray-400 mt-1">{user?.isGuest ? t.loginRequired : t.onlineDesc}</p>
             </div>
          </div>
          {user?.isGuest ? <Lock size={32} className="text-gray-600" /> : <Play size={32} className="text-gold-500 opacity-0 group-hover:opacity-100 transition-opacity rtl:rotate-180" />}
        </button>

        {/* Local Game Modes */}
        {[
          { id: 'KIDS', title: t.kidsMode, icon: Baby, color: 'text-pink-400', border: 'border-pink-500/50', bg: 'hover:bg-pink-900/20' },
          { id: 'STUDENTS', title: t.studentsMode, icon: GraduationCap, color: 'text-blue-400', border: 'border-blue-500/50', bg: 'hover:bg-blue-900/20' },
          { id: 'CLASSIC', title: t.classicMode, icon: Star, color: 'text-gold-400', border: 'border-gold-500/50', bg: 'hover:bg-gold-900/20' },
          { id: 'LOCAL_TOURNAMENT', title: t.localTournament, icon: Trophy, color: 'text-purple-400', border: 'border-purple-500/50', bg: 'hover:bg-purple-900/20' },
        ].map((mode) => (
          <button
            key={mode.id}
            onClick={() => {
               soundManager.play('click');
               setGameState(prev => ({ 
                 ...prev, 
                 phase: GamePhase.SETUP, 
                 gameMode: mode.id as GameMode 
               }));
            }}
            className={`p-6 bg-navy-800 rounded-2xl border-2 border-gray-700 hover:border-opacity-100 transition-all group flex items-center gap-4 ${mode.border} ${mode.bg}`}
          >
             <mode.icon size={32} className={`${mode.color} group-hover:scale-110 transition-transform`} />
             <span className="text-xl font-bold text-white">{mode.title}</span>
          </button>
        ))}
      </div>
      <div className="fixed bottom-4 text-gray-600 text-sm font-mono">{t.by}</div>
    </div>
  );

  // ... (Rest of render functions: renderSetup, renderDifficulty, etc. remain unchanged but used inside the Game flow)
  
  const renderSetup = () => (
    <div className="w-full max-w-4xl animate-fade-in p-4">
      <div className="flex items-center justify-between mb-8">
         <button onClick={() => setGameState(prev => ({...prev, phase: GamePhase.MAIN_MENU}))} className="text-gold-400 hover:text-white">
           <ArrowLeft size={24} />
         </button>
         <h2 className="text-3xl font-bold text-white">{t.teamSetup}</h2>
         <div className="w-6"></div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 mb-8">
        <TeamSetup 
          teamId="A" 
          teamData={gameState.teams.A} 
          onUpdate={updateTeam} 
          otherTeamMembers={gameState.teams.B.members}
          t={t}
        />
        <div className="flex items-center justify-center">
           <div className="w-12 h-12 rounded-full bg-navy-800 border-2 border-gold-500 flex items-center justify-center font-bold text-gold-500">VS</div>
        </div>
        <TeamSetup 
          teamId="B" 
          teamData={gameState.teams.B} 
          onUpdate={updateTeam} 
          otherTeamMembers={gameState.teams.A.members}
          t={t}
        />
      </div>
      
      <div className="flex justify-center">
        <button
          onClick={() => {
            soundManager.play('click');
            if (gameState.gameMode === 'KIDS') {
                // Skip difficulty for kids
                setGameState(prev => ({ 
                    ...prev, 
                    phase: GamePhase.CATEGORY,
                    settings: { ...prev.settings, difficulty: Difficulty.EASY }
                }));
            } else {
                setGameState(prev => ({ ...prev, phase: GamePhase.DIFFICULTY }));
            }
          }}
          disabled={gameState.teams.A.members.length === 0 || gameState.teams.B.members.length === 0}
          className="bg-gold-500 text-navy-900 px-12 py-4 rounded-full font-bold text-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gold-400 transition-colors shadow-lg shadow-gold-500/20"
        >
          {t.continue}
        </button>
      </div>
    </div>
  );

  const renderDifficulty = () => {
    const DIFFICULTY_STYLES = {
        [Difficulty.EASY]: "bg-gradient-to-br from-emerald-900/90 to-teal-900/90 border-emerald-400/50 text-emerald-300 shadow-[0_0_30px_rgba(52,211,153,0.15)] hover:shadow-[0_0_50px_rgba(52,211,153,0.4)] hover:border-emerald-300 rounded-3xl",
        [Difficulty.MEDIUM]: "bg-gradient-to-br from-yellow-900/90 to-amber-900/90 border-yellow-500/50 text-yellow-400 shadow-[0_0_30px_rgba(250,204,21,0.15)] hover:shadow-[0_0_50px_rgba(250,204,21,0.4)] hover:border-yellow-300 rounded-2xl",
        [Difficulty.HARD]: "bg-gradient-to-br from-red-900/90 to-rose-900/90 border-red-500/50 text-red-400 shadow-[0_0_30px_rgba(248,113,113,0.15)] hover:shadow-[0_0_50px_rgba(248,113,113,0.4)] hover:border-red-300 rounded-xl",
        [Difficulty.IMPOSSIBLE]: "bg-gradient-to-br from-violet-950 to-fuchsia-950 border-fuchsia-500 text-fuchsia-300 shadow-[0_0_30px_rgba(192,38,211,0.2)] hover:shadow-[0_0_60px_rgba(192,38,211,0.6)] hover:border-fuchsia-300 animate-pulse rounded-lg border-double border-4",
    };

    return (
        <div className="w-full max-w-4xl animate-fade-in p-4 text-center">
        <h2 className="text-4xl font-bold text-gold-500 mb-12">{t.selectDifficulty}</h2>
        <div className="grid grid-cols-1 gap-6 max-w-2xl mx-auto">
            {Object.values(Difficulty).map((diff) => (
            <button
                key={diff}
                onClick={() => {
                    soundManager.play('click');
                    if (gameState.gameMode === 'LOCAL_TOURNAMENT') {
                        setGameState(prev => ({
                            ...prev,
                            settings: { 
                              ...prev.settings, 
                              difficulty: diff,
                              category: getRandomCategories(),
                              tournamentName: ''
                            },
                            phase: GamePhase.CATEGORY,
                        }));
                    } else {
                        setGameState(prev => ({
                            ...prev,
                            settings: { ...prev.settings, difficulty: diff },
                            phase: GamePhase.CATEGORY,
                        }));
                    }
                }}
                className={`p-8 text-2xl font-bold border-2 transition-all transform hover:scale-105 ${DIFFICULTY_STYLES[diff]}`}
            >
                {t.difficulties[diff]}
            </button>
            ))}
        </div>
        <button onClick={() => setGameState(prev => ({...prev, phase: GamePhase.SETUP}))} className="mt-12 text-gray-500 hover:text-white flex items-center gap-2 mx-auto">
            <ArrowLeft size={20} /> {t.back}
        </button>
        </div>
    );
  };

  const renderLocalTournamentSetup = () => {
    const cats = Array.isArray(gameState.settings.category) ? gameState.settings.category : [];
    const allAvailableCats = Array.from(new Set([...CLASSIC_CATEGORIES, ...STUDENT_CATEGORIES]));

    return (
      <div className="w-full max-w-4xl animate-fade-in p-6 flex flex-col items-center">
         <h2 className="text-3xl text-purple-400 font-bold text-center mb-8 flex items-center gap-3">
           <Trophy size={32} /> {t.setupTournament}
         </h2>

         <div className="w-full mb-6">
           <label className="block text-gray-400 mb-2 text-lg">{t.tournamentName}</label>
           <div className="relative">
             <Edit3 className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 rtl:left-4 rtl:right-auto" />
             <input 
               type="text"
               value={gameState.settings.tournamentName || ''}
               onChange={(e) => setGameState(prev => ({...prev, settings: {...prev.settings, tournamentName: e.target.value}}))}
               placeholder={t.exampleTournament}
               className="w-full bg-navy-900 border-2 border-gray-600 focus:border-purple-500 rounded-xl p-4 px-12 text-white text-lg outline-none transition-all"
             />
           </div>
         </div>

         <div className="w-full mb-8">
            <div className="flex justify-between items-center mb-4 bg-navy-800 p-2 rounded-full border border-gray-700">
               <button 
                 onClick={() => setIsTournamentCustomSelect(false)}
                 className={`flex-1 py-2 rounded-full text-sm font-bold transition-all ${!isTournamentCustomSelect ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
               >
                 <div className="flex items-center justify-center gap-2"><Shuffle size={16} /> {t.randomSelection}</div>
               </button>
               <button 
                 onClick={() => { setIsTournamentCustomSelect(true); setGameState(prev => ({...prev, settings: {...prev.settings, category: []}})); }}
                 className={`flex-1 py-2 rounded-full text-sm font-bold transition-all ${isTournamentCustomSelect ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
               >
                 <div className="flex items-center justify-center gap-2"><Grid size={16} /> {t.manualSelection}</div>
               </button>
            </div>

            {!isTournamentCustomSelect ? (
                <div className="animate-fade-in">
                   <div className="flex justify-end mb-2">
                        <button 
                            onClick={() => {
                                soundManager.play('click');
                                setGameState(prev => ({...prev, settings: {...prev.settings, category: getRandomCategories()}}));
                            }}
                            className="flex items-center gap-2 text-gold-400 hover:text-gold-300 text-sm border border-gold-500/30 px-3 py-1 rounded-full hover:bg-gold-500/10 transition-colors"
                        >
                            <Shuffle size={16} /> {t.shuffleCategories}
                        </button>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {cats.map((cat, idx) => {
                            const Icon = CATEGORY_ICONS[cat];
                            return (
                            <div key={idx} className="bg-navy-800 border border-purple-500/30 p-6 rounded-xl flex flex-col items-center gap-3 text-center animate-fade-in shadow-lg hover:scale-105 transition-transform">
                                <Icon className="text-purple-400" size={32} />
                                <span className="text-lg text-gray-200 font-bold">{t.categories[cat]}</span>
                            </div>
                            )
                        })}
                    </div>
                </div>
            ) : (
                <div className="animate-fade-in">
                    <p className={`text-center mb-4 text-sm ${cats.length === 3 ? 'text-green-400' : 'text-gray-400'}`}>{cats.length} / 3 {t.selectExactly3}</p>
                    <div className="grid grid-cols-3 md:grid-cols-5 gap-3 max-h-64 overflow-y-auto pr-2">
                        {allAvailableCats.map((cat) => {
                            const Icon = CATEGORY_ICONS[cat];
                            const isSelected = cats.includes(cat);
                            return (
                                <button
                                    key={cat}
                                    onClick={() => toggleTournamentCategory(cat)}
                                    className={`p-3 rounded-xl border flex flex-col items-center gap-1 transition-all ${isSelected ? 'bg-purple-600 border-purple-500 text-white scale-95' : 'bg-navy-800 border-gray-700 text-gray-400 hover:border-purple-500/50'}`}
                                >
                                    <Icon size={20} />
                                    <span className="text-xs font-bold">{t.categories[cat]}</span>
                                </button>
                            )
                        })}
                    </div>
                </div>
            )}
         </div>

         <button 
           onClick={() => startGame(cats, gameState.settings.difficulty!, gameState.settings.tournamentName)}
           disabled={cats.length !== 3}
           className="bg-purple-600 hover:bg-purple-500 disabled:bg-gray-700 disabled:text-gray-500 text-white px-12 py-4 rounded-full font-bold text-xl flex items-center gap-2 shadow-lg shadow-purple-500/20 transition-all hover:scale-105 disabled:hover:scale-100 disabled:shadow-none"
         >
            <Play size={24} fill="currentColor" /> {t.startChampionship}
         </button>
         
         <button onClick={() => setGameState(prev => ({...prev, phase: GamePhase.DIFFICULTY}))} className="mt-8 text-gray-500 hover:text-white flex items-center gap-2">
            <ArrowLeft size={20} /> {t.back}
         </button>
      </div>
    );
  };

  const renderCategory = () => {
    if (gameState.gameMode === 'LOCAL_TOURNAMENT') {
      return renderLocalTournamentSetup();
    }

    let categoriesToShow = CLASSIC_CATEGORIES;
    if (gameState.gameMode === 'KIDS') categoriesToShow = KIDS_CATEGORIES;
    else if (gameState.gameMode === 'STUDENTS') categoriesToShow = STUDENT_CATEGORIES;

    return (
        <div className="w-full max-w-6xl animate-fade-in p-4">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-gold-500 mb-8">{t.selectCategory}</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {categoriesToShow.map((cat) => {
            const Icon = CATEGORY_ICONS[cat];
            return (
                <button
                key={cat}
                onClick={() => startGame(cat)}
                className="group relative bg-navy-800 border-2 border-gray-700 hover:border-gold-500 rounded-2xl p-6 flex flex-col items-center gap-4 transition-all hover:-translate-y-2 hover:shadow-lg shadow-gold-500/20"
                >
                <div className="text-gold-400 group-hover:scale-110 transition-transform">
                    <Icon size={40} />
                </div>
                <span className="font-bold text-lg md:text-xl text-center text-gray-300 group-hover:text-white">{t.categories[cat]}</span>
                </button>
            );
            })}
        </div>
        <button 
            onClick={() => setGameState(prev => ({...prev, phase: gameState.gameMode === 'KIDS' ? GamePhase.SETUP : GamePhase.DIFFICULTY}))} 
            className="mt-12 text-gray-500 hover:text-white flex items-center gap-2 mx-auto"
        >
            <ArrowLeft size={20} /> {t.back}
        </button>
        </div>
    );
  };

  // --- MAIN RENDER ---

  // 1. If no user, show Login
  if (!user) {
    return <LoginScreen onLogin={handleLogin} language={language} setLanguage={setLanguage} t={t} />;
  }

  // 2. If user exists but no app selected, show Hub
  if (activeApp === 'NONE') {
    return <AppSelector onSelectApp={(app) => {
        setActiveApp(app);
        // Reset game phase when entering game
        if (app === 'GAME') {
             setGameState(prev => ({...prev, phase: GamePhase.MAIN_MENU}));
        }
    }} onLogout={handleLogout} t={t} />;
  }

  // 3. Render Active App
  return (
    <div className={`min-h-screen w-full bg-navy-900 text-white font-sans overflow-x-hidden flex flex-col items-center ${language === 'ar' ? 'rtl' : 'ltr'}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      
      {/* Game Logic */}
      {activeApp === 'GAME' && (
        <>
          {/* Game Header */}
          {gameState.phase !== GamePhase.MAIN_MENU && gameState.phase !== GamePhase.ONLINE_MENU && gameState.phase !== GamePhase.LOADING && (
              <div className="w-full max-w-7xl mx-auto p-4 flex justify-between items-center z-10">
                <div className="w-12"></div> 
                <GameLogo size="sm" />
                {gameState.settings.tournamentName ? (
                    <div className="bg-purple-900/50 border border-purple-500/50 px-4 py-1 rounded-full text-purple-200 text-sm font-bold">
                        {gameState.settings.tournamentName}
                    </div>
                ) : <div className="w-12"></div>}
              </div>
          )}

          <div className="flex-1 w-full flex flex-col items-center justify-center p-4 relative">
            {gameState.phase === GamePhase.MAIN_MENU && renderMainMenu()}
            
            {gameState.phase === GamePhase.ONLINE_MENU && (
              <OnlineMode 
                onBack={() => setGameState(prev => ({ ...prev, phase: GamePhase.MAIN_MENU }))}
                onStartGame={startGame}
                t={t}
              />
            )}
            
            {gameState.phase === GamePhase.SETUP && renderSetup()}
            {gameState.phase === GamePhase.DIFFICULTY && renderDifficulty()}
            {gameState.phase === GamePhase.CATEGORY && renderCategory()}
            
            {gameState.phase === GamePhase.LOADING && (
               <div className="flex flex-col items-center justify-center animate-fade-in">
                    <div className="relative mb-10">
                        <div className="absolute inset-0 bg-gold-500/20 rounded-full blur-2xl animate-pulse"></div>
                        <div className="absolute -inset-6 rounded-full border-4 border-gold-500/30 border-t-gold-500 animate-spin"></div>
                        <div className="absolute -inset-2 rounded-full border-2 border-gold-500/20 border-b-gold-500 animate-spin-slow"></div>
                        <GameLogo className="relative z-10 shadow-2xl" />
                    </div>
                    <h2 className="text-3xl font-bold text-gold-500 mb-3 tracking-wider animate-pulse">{t.loading}</h2>
                    <div className="flex items-center gap-2 text-gray-400 text-sm bg-navy-800/50 px-6 py-2 rounded-full border border-gold-500/20">
                        <div className="flex gap-1">
                        <span className="w-2 h-2 bg-gold-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                        <span className="w-2 h-2 bg-gold-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                        <span className="w-2 h-2 bg-gold-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                        </div>
                        <span>Preparing questions & images...</span>
                    </div>
               </div>
            )}

            {gameState.phase === GamePhase.PLAYING && (
              <QuizScreen 
                gameState={gameState}
                onAnswer={handleAnswer}
                onUseLifeline={handleUseLifeline}
                onNextQuestion={handleNextQuestion}
                onChangeQuestion={handleChangeQuestion}
                t={t}
                language={language}
              />
            )}

            {gameState.phase === GamePhase.GAME_OVER && (
              <ResultsScreen gameState={gameState} onRestart={resetGame} t={t} />
            )}
            
            {error && (
              <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-full shadow-xl flex items-center gap-2 z-50 animate-bounce">
                <AlertCircle size={20} />
                <span>{error}</span>
                <button onClick={() => setError(null)} className="ml-2 font-bold">x</button>
              </div>
            )}
          </div>
        </>
      )}

      {/* WZX Logic */}
      {activeApp === 'WZX' && (
         <div className="flex-1 w-full flex flex-col items-center justify-center p-4">
            <WZXApp onBack={() => setActiveApp('NONE')} t={t} />
         </div>
      )}

    </div>
  );
}

export default App;
