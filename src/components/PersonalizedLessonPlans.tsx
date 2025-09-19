import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Loader2, Calendar, Clock, BookOpen, CheckCircle, PlusCircle, Award, X, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface LessonPlan {
  id: string;
  title: string;
  description: string;
  duration: string;
  subject: string;
  completed: boolean;
  day: string;
  timeOfDay: string;
}

interface UserData {
  email: string;
  grade: string;
  learningStyle: string;
  studyTime: string;
  goals: string;
  plan: string;
}

interface PersonalizedLessonPlansProps {
  userEmail: string;
  isOpen: boolean;
  onClose: () => void;
}

const PersonalizedLessonPlans: React.FC<PersonalizedLessonPlansProps> = ({ userEmail, isOpen, onClose }) => {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [dailyPlans, setDailyPlans] = useState<LessonPlan[]>([]);
  const [weeklyPlans, setWeeklyPlans] = useState<LessonPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly'>('daily');
  const [error, setError] = useState<string | null>(null);
  const [dailyCompletion, setDailyCompletion] = useState<Record<string, boolean>>({});
  const [weeklyCompletion, setWeeklyCompletion] = useState<Record<string, boolean>>({});

  const fetchUserData = async () => {
      if (!userEmail) return;
      
      try {
        setIsLoading(true);
        // Encode the email parameter to prevent injection attacks
        const encodedEmail = encodeURIComponent(userEmail);
        const response = await axios.get(`https://extreamx-backend.onrender.com/api/v1/onboard?email=${encodedEmail}`);
        
        if (response.data && Array.isArray(response.data) && response.data.length > 0) {
          const currentUserData = response.data.find((user: any) => 
            user && typeof user === 'object' && user.email === userEmail
          );
          
          if (currentUserData) {
            const userData = {
              email: currentUserData.email,
              grade: currentUserData.grade || 'Unknown',
              region: currentUserData.region || 'Southern Nations, Nationalities, and Peoples',
              learningStyle: currentUserData.learningStyle || 'Visual (learn best by seeing and reading)',
              studyTime: currentUserData.studyTime || 'Afternoon (12pm-5pm)',
              goals: currentUserData.goals || 'Improve grades in specific subjects',
              deviceAccess: currentUserData.deviceAccess || ['Smartphone', 'Laptop/Desktop'],
              plan: currentUserData.plan || 'free'
            };
            
            setUserData(userData);
            
            // Generate personalized lesson plans based on user data
            await generateLessonPlans(userData);
          } else {
            setError('User data not found');
          }
        } else {
          setError('Invalid response format from server');
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
        setError('Failed to load your personalized lesson plans');
      } finally {
        setIsLoading(false);
      }
    };

  useEffect(() => {
    fetchUserData();
  }, [userEmail]);

  useEffect(() => {
    if (userEmail) {
      setDailyCompletion(loadCompletionState(userEmail, 'daily'));
      setWeeklyCompletion(loadCompletionState(userEmail, 'weekly'));
    }
  }, [userEmail]);

  const regeneratePlans = async () => {
    try {
      setIsRegenerating(true);
      
      // Small delay to show the regenerating state
      await new Promise(resolve => setTimeout(resolve, 800));
      
      if (userData) {
        // Clear existing plans
        setDailyPlans([]);
        setWeeklyPlans([]);
        
        // Generate new plans with slightly different variations
        await generateLessonPlans(userData, true);
      } else {
        // If no user data, fetch it first
        await fetchUserData();
      }
    } catch (error) {
      console.error('Error regenerating plans:', error);
      setError('Failed to regenerate your lesson plans');
    } finally {
      setIsRegenerating(false);
    }
  };

  const generateLessonPlans = async (userData: any, isRegeneration = false) => {
    try {
      setIsLoading(true);
      
      // Prepare the request payload for the real API
      const payload = {
        email: userData.email,
        grade: userData.grade,
        region: userData.region || "Southern Nations, Nationalities, and Peoples", // Default if not available
        learningStyle: userData.learningStyle,
        studyTime: userData.studyTime,
        goals: userData.goals,
        deviceAccess: userData.deviceAccess || ["Smartphone", "Laptop/Desktop"], // Default if not available
        plan: userData.plan
      };
      
      // Make the API call to get personalized plans
      const response = await axios.post(
        "https://xagent-jgnq.onrender.com/personalized-daily-weekly-plan/",
        payload
      );
      
      if (response.data) {
        // Process weekly plan data
        const weeklyPlanData = response.data.weekly_plan;
        const weeklyLessonPlans: LessonPlan[] = [];
        
        // Convert weekly plan data to our LessonPlan format
        Object.entries(weeklyPlanData).forEach(([day, subjects], index) => {
          if (Array.isArray(subjects)) {
            weeklyLessonPlans.push({
              id: `weekly-${index}`,
              title: `${day} Learning Focus`,
              description: `Focus on ${subjects.join(', ')}`,
              duration: '1-3 hours',
              subject: subjects.join(', '),
              completed: false,
              day: day,
              timeOfDay: 'Flexible'
            });
          }
        });
        
        setWeeklyPlans(weeklyLessonPlans);
        
        // Process daily lessons data
        const dailyLessonsData = response.data.daily_lessons;
        const dailyLessonPlans: LessonPlan[] = [];
        
        // Convert daily lessons data to our LessonPlan format
        Object.entries(dailyLessonsData).forEach(([day, subjects]) => {
          if (typeof subjects === 'object' && subjects !== null) {
            Object.entries(subjects).forEach(([subject, lessonData]: [string, any], index) => {
              if (lessonData && lessonData.lesson_title) {
                dailyLessonPlans.push({
                  id: `daily-${day}-${index}`,
                  title: lessonData.lesson_title,
                  description: lessonData.objective || `Study session for ${subject}`,
                  duration: '45-60 minutes',
                  subject: subject,
                  completed: false,
                  day: day,
                  timeOfDay: userData.studyTime || 'Flexible'
                });
              }
            });
          }
        });
        
        setDailyPlans(dailyLessonPlans);
      } else {
        throw new Error('Invalid response format from personalized plan API');
      }
    } catch (error) {
      console.error('Error generating personalized lesson plans:', error);
      setError('Failed to generate personalized lesson plans. Please try again later.');
      
      // Fallback to dummy data if the API call fails
      generateFallbackPlans(userData, isRegeneration);
    } finally {
      setIsLoading(false);
    }
  };

  // Fallback function to generate dummy data if the API call fails
  const generateFallbackPlans = (userData: any, isRegeneration = false) => {
    // Add some randomness for regeneration
    const getRandomFactor = () => isRegeneration ? Math.random() : 0;
    
    // Map grade to subjects
    const gradeSubjects: Record<string, string[]> = {
      'grade8': ['Mathematics', 'Science', 'English', 'History', 'Geography'],
      'grade9': ['Algebra', 'Biology', 'Literature', 'World History', 'Physics'],
      'grade10': ['Geometry', 'Chemistry', 'Advanced Literature', 'Economics', 'Computer Science'],
      'grade11': ['Trigonometry', 'Physics', 'Advanced Biology', 'Sociology', 'Programming'],
      'grade12': ['Calculus', 'Advanced Chemistry', 'Advanced Physics', 'Statistics', 'Political Science'],
      // Default subjects if grade not found
      'default': ['Mathematics', 'Science', 'English', 'History', 'General Knowledge']
    };

    // Get subjects based on grade or use default
    const subjects = gradeSubjects[userData.grade] || gradeSubjects.default;
    
    // Map study time to actual time slots
    const timeSlots: Record<string, string> = {
      'Early morning (5am-8am)': 'Morning',
      'Morning (8am-12pm)': 'Morning',
      'Afternoon (12pm-5pm)': 'Afternoon',
      'Evening (5pm-9pm)': 'Evening',
      'Late night (9pm-12am)': 'Night'
    };
    
    const preferredTime = timeSlots[userData.studyTime] || 'Afternoon';
    
    // Map learning style to activity types
    const learningActivities: Record<string, string[]> = {
      'Visual (learn best by seeing and reading)': [
        'Read illustrated textbooks', 
        'Watch educational videos', 
        'Create mind maps', 
        'Study with diagrams',
        'Use flashcards with images'
      ],
      'Auditory (learn best by listening and discussing)': [
        'Listen to educational podcasts', 
        'Participate in group discussions', 
        'Record and listen to notes', 
        'Explain concepts aloud',
        'Join study groups for discussions'
      ],
      'Kinesthetic (learn best by doing and moving)': [
        'Conduct hands-on experiments', 
        'Role-play historical events', 
        'Build physical models', 
        'Use manipulatives for math concepts',
        'Take study breaks with physical activity'
      ],
      // Default activities
      'default': [
        'Read textbooks', 
        'Take notes', 
        'Practice with exercises', 
        'Review key concepts',
        'Complete practice tests' 
      ]
    };
    
    const activities = learningActivities[userData.learningStyle] || learningActivities.default;
    
    // Generate daily plans (for the next 5 days)
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const today = new Date().getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    // Add some variation for regeneration
    const dayOffset = isRegeneration ? Math.floor(getRandomFactor() * 3) : 0;
    
    const dailyLessonPlans = [];
    
    // Generate 5 daily plans
    for (let i = 0; i < 5; i++) {
      const dayIndex = (today + i + dayOffset) % 7;
      // Add some variation in subject order for regeneration
      const subjectIndex = (i + (isRegeneration ? Math.floor(getRandomFactor() * subjects.length) : 0)) % subjects.length;
      const activityIndex = (i + (isRegeneration ? Math.floor(getRandomFactor() * activities.length) : 0)) % activities.length;
      
      dailyLessonPlans.push({
        id: `daily-${i}`,
        title: `${subjects[subjectIndex]} Study Session`,
        description: `${activities[activityIndex]} to master key ${subjects[subjectIndex]} concepts.`,
        duration: '45 minutes',
        subject: subjects[subjectIndex],
        completed: false,
        day: days[dayIndex],
        timeOfDay: preferredTime
      });
    }
    
    setDailyPlans(dailyLessonPlans);
    
    // Generate weekly plan (one for each subject)
    const weeklyLessonPlans = subjects.map((subject, index) => {
      const activityIndex = index % activities.length;
      
      return {
        id: `weekly-${index}`,
        title: `${subject} Weekly Progress`,
        description: `Complete a series of ${activities[activityIndex]} sessions to build mastery in ${subject}.`,
        duration: '3 hours total',
        subject: subject,
        completed: false,
        day: 'Weekly',
        timeOfDay: 'Flexible'
      };
    });
    
    setWeeklyPlans(weeklyLessonPlans);
  };

  // Add custom animation for slow spin
  useEffect(() => {
    // Add custom animation class if it doesn't exist yet
    if (!document.querySelector('#custom-animations')) {
      const style = document.createElement('style');
      style.id = 'custom-animations';
      style.innerHTML = `
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 3s linear infinite;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: rgba(156, 163, 175, 0.5);
          border-radius: 20px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: rgba(156, 163, 175, 0.7);
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  // Sync completion state with new plans
  useEffect(() => {
    if (userEmail && dailyPlans.length > 0) {
      setDailyCompletion(prev => {
        const loaded = loadCompletionState(userEmail, 'daily');
        const filtered: Record<string, boolean> = {};
        dailyPlans.forEach(plan => {
          filtered[plan.id] = loaded[plan.id] || false;
        });
        saveCompletionState(userEmail, 'daily', filtered);
        return filtered;
      });
    }
  }, [userEmail, dailyPlans]);

  useEffect(() => {
    if (userEmail && weeklyPlans.length > 0) {
      setWeeklyCompletion(prev => {
        const loaded = loadCompletionState(userEmail, 'weekly');
        const filtered: Record<string, boolean> = {};
        weeklyPlans.forEach(plan => {
          filtered[plan.id] = loaded[plan.id] || false;
        });
        saveCompletionState(userEmail, 'weekly', filtered);
        return filtered;
      });
    }
  }, [userEmail, weeklyPlans]);

  const togglePlanCompletion = (planId: string, isDaily: boolean) => {
    if (isDaily) {
      setDailyCompletion(prev => {
        const updated = { ...prev, [planId]: !prev[planId] };
        saveCompletionState(userEmail, 'daily', updated);
        return updated;
      });
      setDailyPlans(dailyPlans.map(plan => 
        plan.id === planId ? { ...plan, completed: !plan.completed } : plan
      ));
    } else {
      setWeeklyCompletion(prev => {
        const updated = { ...prev, [planId]: !prev[planId] };
        saveCompletionState(userEmail, 'weekly', updated);
        return updated;
      });
      setWeeklyPlans(weeklyPlans.map(plan => 
        plan.id === planId ? { ...plan, completed: !plan.completed } : plan
      ));
    }
  };

  const renderPlanCard = (plan: LessonPlan, isDaily: boolean) => {
    const completed = isDaily ? dailyCompletion[plan.id] : weeklyCompletion[plan.id];
    return (
      <motion.div 
        key={plan.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={`p-5 rounded-xl border ${completed 
          ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800' 
          : 'bg-white border-gray-200 dark:bg-gray-800 dark:border-gray-700'} 
          shadow-sm hover:shadow-md transition-all duration-200`}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center mb-3">
              <div className={`p-2 rounded-full ${completed ? 'bg-green-100 dark:bg-green-900/30' : 'bg-blue-100 dark:bg-blue-900/30'} mr-3`}>
                <BookOpen className={`w-5 h-5 ${completed ? 'text-green-600 dark:text-green-400' : 'text-blue-600 dark:text-blue-400'}`} />
              </div>
              <h3 className="font-medium text-gray-900 dark:text-white">{plan.title}</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">{plan.description}</p>
            
            <div className="flex flex-wrap gap-2 text-xs mt-auto">
              <span className="flex items-center px-2 py-1 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200">
                <Clock className="w-3 h-3 mr-1" />
                {plan.duration}
              </span>
              <span className="flex items-center px-2 py-1 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-200">
                <Calendar className="w-3 h-3 mr-1" />
                {plan.day}
              </span>
              <span className="flex items-center px-2 py-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
                <Clock className="w-3 h-3 mr-1" />
                {plan.timeOfDay}
              </span>
            </div>
          </div>
          
          <button 
            onClick={() => togglePlanCompletion(plan.id, isDaily)}
            className={`p-2.5 rounded-full ${completed 
              ? 'text-green-500 hover:bg-green-100 dark:hover:bg-green-900/30' 
              : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'} transition-colors`}
            aria-label={completed ? "Mark as incomplete" : "Mark as complete"}
          >
            {completed ? <CheckCircle className="w-6 h-6" /> : <PlusCircle className="w-6 h-6" />}
          </button>
        </div>
      </motion.div>
    );
  };

  if (isLoading) {
    return (
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6 md:p-10"
            onClick={onClose}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-2xl w-full max-w-md my-8 flex flex-col items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-6">
                <Loader2 className="w-8 h-8 text-blue-600 dark:text-blue-400 animate-spin" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Generating Your Plans</h3>
              <p className="text-gray-600 dark:text-gray-300 text-center mb-2">Creating personalized lesson plans based on your learning profile...</p>
              <div className="w-full max-w-xs bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full mt-4 overflow-hidden">
                <motion.div 
                  className="h-full bg-blue-600 dark:bg-blue-500 rounded-full"
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  if (error) {
    return (
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6 md:p-10"
            onClick={onClose}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-2xl w-full max-w-md my-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-6">
                <X className="w-8 h-8 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 text-center">Error Loading Plans</h3>
              <p className="text-red-600 dark:text-red-300 text-center mb-6">{error}</p>
              <div className="flex justify-center">
                <button 
                  onClick={() => window.location.reload()}
                  className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-sm hover:shadow-md"
                >
                  Try Again
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // Don't render anything if the modal is closed
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Modal Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 backdrop-blur-sm z-50 flex items-center justify-center p-6 md:p-10"
            onClick={onClose} // Close when clicking the backdrop
          >
            {/* Modal Content - Prevent click propagation to avoid closing when clicking inside */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white dark:bg-gray-900 rounded-2xl p-0 shadow-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col my-8"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-8 py-6 sticky top-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 z-10 shadow-sm">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
                  <Award className="w-7 h-7 mr-3 text-blue-500" />
                  Personalized Learning Plans
                </h2>
                
                <div className="flex items-center space-x-3">
                  {userData && (
                    <div className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200">
                      {userData.grade} • {userData.learningStyle?.split(' ')[0]}
                    </div>
                  )}
                  
                  {/* Regenerate button */}
                  <button
                    onClick={regeneratePlans}
                    disabled={isRegenerating}
                    className={`p-2 rounded-full hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors ${isRegenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
                    aria-label="Regenerate plans"
                    title="Generate new lesson plans"
                  >
                    <RefreshCw className={`w-5 h-5 text-blue-600 dark:text-blue-400 ${isRegenerating ? 'animate-spin' : ''}`} />
                  </button>
                  
                  <button
                    onClick={onClose}
                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    aria-label="Close modal"
                  >
                    <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  </button>
                </div>
              </div>
              
              {/* Tab navigation */}
              <div className="flex border-b border-gray-200 dark:border-gray-700 px-8">
                <button
                  onClick={() => setActiveTab('daily')}
                  className={`px-6 py-3 font-medium text-sm ${activeTab === 'daily' 
                    ? 'text-blue-600 border-b-2 border-blue-600 dark:text-blue-400 dark:border-blue-400' 
                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'}`}
                >
                  Daily Plans
                </button>
                <button
                  onClick={() => setActiveTab('weekly')}
                  className={`px-6 py-3 font-medium text-sm ${activeTab === 'weekly' 
                    ? 'text-blue-600 border-b-2 border-blue-600 dark:text-blue-400 dark:border-blue-400' 
                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'}`}
                >
                  Weekly Goals
                </button>
              </div>
              
              {/* Plans content */}
              <div className="flex-1 overflow-y-auto px-8 py-6 custom-scrollbar">
                {/* Scrollable content area */}
                {activeTab === 'daily' ? (
                  dailyPlans.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {dailyPlans.map(plan => renderPlanCard(plan, true))}
                    </div>
                  ) : (
                    <div className="text-gray-500 dark:text-gray-400 text-center py-20 bg-gray-50 dark:bg-gray-800/50 rounded-xl flex flex-col items-center justify-center">
                      <Loader2 className="w-10 h-10 text-gray-300 dark:text-gray-600 mb-4 animate-spin-slow" />
                      <p>No daily plans available.</p>
                    </div>
                  )
                ) : (
                  weeklyPlans.length > 0 ? (
                    <div className="grid grid-cols-1 gap-5">
                      {weeklyPlans.map(plan => renderPlanCard(plan, false))}
                    </div>
                  ) : (
                    <div className="text-gray-500 dark:text-gray-400 text-center py-20 bg-gray-50 dark:bg-gray-800/50 rounded-xl flex flex-col items-center justify-center">
                      <Loader2 className="w-10 h-10 text-gray-300 dark:text-gray-600 mb-4 animate-spin-slow" />
                      <p>No weekly plans available.</p>
                    </div>
                  )
                )}
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// --- Persistence helpers for completion state ---
const getPlanCompletionKey = (userEmail: string, type: 'daily' | 'weekly') => `lessonPlanCompletion_${userEmail}_${type}`;

const loadCompletionState = (userEmail: string, type: 'daily' | 'weekly'): Record<string, boolean> => {
  if (!userEmail) return {};
  try {
    const data = localStorage.getItem(getPlanCompletionKey(userEmail, type));
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
};

const saveCompletionState = (userEmail: string, type: 'daily' | 'weekly', state: Record<string, boolean>) => {
  if (!userEmail) return;
  localStorage.setItem(getPlanCompletionKey(userEmail, type), JSON.stringify(state));
};

export default PersonalizedLessonPlans;
