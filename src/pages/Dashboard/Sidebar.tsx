// src/pages/Dashboard/Sidebar.tsx
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  LogOut,
  Layers3,
  FolderClock,
  Rocket,
  Lock,
  Crown,
  CreditCard,
  Sparkles,
  Trash2,
  BadgeAlert,
  RotateCw,
  Eye,
  EyeOff,
} from 'lucide-react';
import { UserButton } from '@clerk/clerk-react';
import { ChatH } from './types';

interface SidebarProps {
  isSidebarCollapsed: boolean;
  isMobile: boolean;
  userCurrentPlan?: string;
  userCurrentCredit: string;
  currentUsername?: string;
  isUsernameVisible: boolean;
  showChatHistory: boolean;
  chatHistory: ChatH[];
  userGradeLevel: string | number;
  expandedGrade: string | null;
  selectedCourse: { grade: string; course: string } | null;
  onToggleSidebar: () => void;
  onToggleUsernameVisibility: () => void;
  onToggleChatHistory: () => void;
  onSaveHistory: (his: ChatH) => void;
  onDeleteChatHistory: (his: ChatH) => void;
  onRefreshChatHistory: () => void;
  onCourseSelect: (grade: string, course: string) => void;
  onSetExpandedGrade: (grade: string | null) => void;
  grades: Array<{
    level: string;
    courses: Array<{ name: string; icon: string; description: string; accuracy: string }>;
  }>;
  canAccessQuiz: boolean;
  showLessonPlans: boolean;
  onToggleLessonPlans: () => void;
}

export default function Sidebar({
  isSidebarCollapsed,
  isMobile,
  userCurrentPlan,
  userCurrentCredit,
  currentUsername,
  isUsernameVisible,
  showChatHistory,
  chatHistory,
  userGradeLevel,
  expandedGrade,
  selectedCourse,
  onToggleSidebar,
  onToggleUsernameVisibility,
  onToggleChatHistory,
  onSaveHistory,
  onDeleteChatHistory,
  onRefreshChatHistory,
  onCourseSelect,
  onSetExpandedGrade,
  grades,
  canAccessQuiz,
  showLessonPlans,
  onToggleLessonPlans,
}: SidebarProps) {
  return (
    <>
      {/* Sidebar */}
      <div
        className={`${
          isMobile
            ? (isSidebarCollapsed ? 'hidden' : 'fixed inset-y-0 left-0 z-50 w-64')
            : (isSidebarCollapsed ? 'w-20' : 'w-64')
        } bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-r border-gray-200/50 dark:border-gray-700/50 flex flex-col shadow-lg transition-all duration-300 ease-in-out relative`}
      >
        {/* Subscription Status & Upgrade Button */}
        <div className={`${isSidebarCollapsed ? 'px-2 py-4' : 'p-4'} border-b border-gray-200/50 dark:border-gray-700/50`}>
          {!isSidebarCollapsed ? (
            <>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <CreditCard className="w-4 h-4 text-blue-500" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Current Plan</span>
                </div>
                <div className={`px-2 py-0.5 rounded-full text-xs font-medium ${userCurrentPlan === "free"
                  ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200"
                  : userCurrentPlan === "standard"
                    ? "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-200"
                    : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200"}`}>
                  {userCurrentPlan === "free" ? "Free" : userCurrentPlan === "standard" ? "Standard" : "Premium"}
                </div>
              </div>

              {/* Credits Display */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-gray-500 dark:text-gray-400">AI Credits</span>
                <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{userCurrentCredit} credits</span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mb-3">
                <div
                  className={`h-1.5 rounded-full ${userCurrentPlan === "free"
                    ? "bg-blue-500"
                    : userCurrentPlan === "standard"
                      ? "bg-gradient-to-r from-purple-500 to-blue-500"
                      : "bg-gradient-to-r from-amber-500 to-orange-500"}`}
                  style={{ width: `${Math.min(100, (Number(userCurrentCredit) / (userCurrentPlan === "free" ? 2500 : userCurrentPlan === "standard" ? 5000 : 10000)) * 100)}%` }}
                ></div>
              </div>

              {/* Upgrade Button - Only show for free and standard users */}
              {userCurrentPlan !== "premium" && (
                <Link
                  to="/subscription"
                  className={`w-full py-2 px-4 flex items-center justify-center space-x-2 rounded-lg text-sm font-medium text-white ${userCurrentPlan === "free"
                    ? "bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                    : "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"}`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Upgrade to {userCurrentPlan === "free" ? "Standard" : "Premium"}</span>
                </Link>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center">
              <div className="flex items-center space-x-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${userCurrentPlan === "free"
                  ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200"
                  : userCurrentPlan === "standard"
                    ? "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-200"
                    : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200"}`}>
                  {userCurrentPlan === "free" ? (
                    <CreditCard className="w-5 h-5" />
                  ) : (
                    <Crown className="w-5 h-5" />
                  )}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">{userCurrentPlan}</div>
              </div>
              {userCurrentPlan !== "premium" && (
                <Link
                  to="/subscription"
                  className="p-2 rounded-full bg-blue-500 hover:bg-blue-600 transition-colors"
                  title="Upgrade Plan"
                >
                  <Sparkles className="w-4 h-4 text-white" />
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Grade Levels and Courses Section */}
        <div className={`flex-1 ${isSidebarCollapsed ? 'px-2 py-4' : 'p-4'} overflow-y-auto`}>
          <div className={`flex gap-2 items-center text-base font-semibold text-gray-800 dark:text-white mb-4 ${isSidebarCollapsed ? 'justify-center' : ''}`}>
            <Layers3 className="w-5 h-5 text-blue-500" />
            {!isSidebarCollapsed && <span>Grade Levels</span>}
          </div>
          <div className="space-y-2">
            {grades.map(
              (g) =>
                g.level === userGradeLevel && (
                  <div key={g.level} className="rounded-lg overflow-hidden shadow-sm">
                    <button
                      onClick={() => {
                        if (expandedGrade === g.level) {
                          onSetExpandedGrade(null);
                        } else {
                          onSetExpandedGrade(g.level);
                        }
                      }}
                      className={`w-full flex items-center justify-between p-3 text-left rounded-lg transition-all duration-200
                        ${expandedGrade === g.level
                          ? "bg-gray-100 dark:bg-gray-700/60"
                          : "hover:bg-gray-50 dark:hover:bg-gray-700/30"
                        }
                      `}
                    >
                      <span className="flex items-center gap-2">
                        <Layers3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        <span className="text-base font-semibold text-gray-800 dark:text-gray-200">
                          Grade {g.level}
                        </span>
                      </span>
                      {expandedGrade === g.level ? (
                        <ChevronDown className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                      ) : (
                        <ChevronRight className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                      )}
                    </button>
                    {/* Subject List */}
                    {expandedGrade === g.level && !isSidebarCollapsed && (
                      <div className="pl-3 py-1 bg-gray-50/50 dark:bg-gray-800/50">
                        {g.courses.map((course) => (
                          <button
                            key={course.name}
                            onClick={() => {
                              onCourseSelect(g.level, course.name);
                            }}
                            className={`w-full flex items-center justify-between gap-2 p-2 text-left rounded-md transition-all duration-200 ${
                              selectedCourse?.grade === g.level &&
                              selectedCourse?.course === course.name
                                ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 shadow-sm"
                                : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                            }`}
                          >
                            <span className="text-sm font-medium">{course.name}</span>
                            <span className="text-base">{course.icon}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )
            )}

            {/* Personalized Lesson Plans Button */}
            <div className="relative group mb-3">
              <button
                onClick={onToggleLessonPlans}
                className={`flex items-center justify-center ${isSidebarCollapsed ? 'w-12 h-12 mx-auto rounded-full' : 'w-full h-12 rounded-lg'} ${showLessonPlans ? 'bg-gradient-to-r from-amber-500 to-amber-600' : 'bg-gradient-to-r from-green-600 to-teal-600'} text-white p-3 shadow-md hover:shadow-lg transition-all duration-200 ease-in-out hover:opacity-90 transform hover:-translate-y-0.5`}
              >
                {isSidebarCollapsed ? (
                  <FolderClock className="w-5 h-5" />
                ) : (
                  <>
                    <p className="text-sm font-medium">{showLessonPlans ? 'Hide Lesson Plans' : 'View Lesson Plans'}</p>
                    <FolderClock className="ml-2 w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            {/* Quiz and Progress Link */}
            <div className="relative group">
              <Link
                to={canAccessQuiz ? "/quize-and-progress" : "/subscription"}
                className={`flex items-center justify-center ${isSidebarCollapsed ? 'w-12 h-12 mx-auto rounded-full' : 'w-full h-12 rounded-lg'} bg-gradient-to-r from-blue-600 to-blue-700 text-white p-3 shadow-md hover:shadow-lg transition-all duration-200 ease-in-out hover:from-blue-700 hover:to-blue-800 transform hover:-translate-y-0.5`}
              >
                {isSidebarCollapsed ? (
                  <Rocket className="w-5 h-5" />
                ) : (
                  <>
                    <p className="text-sm font-medium">Take a Quiz</p>
                    <Rocket className="ml-2 w-4 h-4" />
                  </>
                )}
                {!canAccessQuiz && (
                  <span className="absolute -right-2 -top-2">
                    <div className="h-5 w-5 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center shadow-sm">
                      <Lock className="w-3 h-3 text-gray-500 dark:text-gray-400" />
                    </div>
                  </span>
                )}
                {userCurrentPlan === "standard" && (
                  <span className="absolute -right-2 -top-2">
                    <div className="h-5 w-5 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center shadow-sm">
                      <Crown className="w-3 h-3 text-white" />
                    </div>
                  </span>
                )}
                {userCurrentPlan === "premium" && (
                  <span className="absolute -right-2 -top-2">
                    <div className="h-5 w-5 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center shadow-sm">
                      <Crown className="w-3 h-3 text-white" />
                    </div>
                  </span>
                )}
              </Link>

              {/* Pro feature tooltip that appears on hover */}
              {!canAccessQuiz && !isSidebarCollapsed && (
                <div className="absolute z-50 w-64 p-3 mt-2 left-1/2 -translate-x-1/2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none">
                  <div className="flex items-start space-x-3">
                    <div className="p-1.5 bg-amber-100 dark:bg-amber-900/30 rounded-full">
                      <Crown className="w-5 h-5 text-amber-500" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">Premium Feature</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                        Upgrade to Standard or Premium to unlock quizzes and track your learning progress.
                      </p>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          window.location.href = '/subscription';
                        }}
                        className="mt-2 px-3 py-1 text-xs font-medium bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
                      >
                        Upgrade Now
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Chat History Section - Only show in expanded mode */}
            {!isSidebarCollapsed && (
              <div className="pt-4 border-t border-gray-200/50 dark:border-gray-700/50">
                <button
                  onClick={onToggleChatHistory}
                  className="w-full flex items-center justify-between p-3 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 rounded-lg"
                >
                  <div className="flex items-center gap-2">
                    <FolderClock className="h-5 w-5 text-blue-500" />
                    <h2 className="text-base font-semibold text-gray-800 dark:text-white">
                      Chat History
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRefreshChatHistory();
                      }}
                      className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
                    >
                      <RotateCw className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    </button>
                    {showChatHistory ? (
                      <ChevronDown className="h-4 w-4 text-gray-500" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-gray-500" />
                    )}
                  </div>
                </button>

                {showChatHistory && Array.isArray(chatHistory) && (
                  <div className="mt-2 space-y-1.5">
                    {chatHistory.map((his, index) => (
                      his?.email === currentUsername && (
                        <div
                          key={his?.timestamp}
                          className="group relative rounded-md overflow-hidden shadow-sm"
                        >
                          <button
                            onClick={() => onSaveHistory(his)}
                            className="w-full flex items-center justify-between gap-2 p-3 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                          >
                            <p className="text-sm text-gray-700 dark:text-gray-300 font-medium truncate">
                              {index + 1}. {(his?.data || '').slice(0, 20)}...
                            </p>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteChatHistory(his);
                              }}
                              className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-all duration-200"
                            >
                              <Trash2 className="w-4 h-4 text-red-400" />
                            </button>
                          </button>
                        </div>
                      )
                    ))}

                    {chatHistory?.length === 0 && (
                      <div className="flex items-center justify-center w-full h-12 bg-gray-50/50 dark:bg-gray-800/50 rounded-lg p-3 border border-gray-200/50 dark:border-gray-700/50">
                        <p className="text-xs text-gray-500 dark:text-gray-400">No chat history found</p>
                        <BadgeAlert className="w-4 h-4 ml-2 text-gray-400" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* User Profile Section - Show differently based on sidebar state */}
        {!isSidebarCollapsed ? (
          <div className="p-3 border-t border-gray-200/50 dark:border-gray-700/50">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserButton />
                <div className={`relative ${!isUsernameVisible ? 'blur-sm' : ''}`}>
                  <span className="text-xs text-gray-700 dark:text-gray-300">{currentUsername}</span>
                  <button
                    className="absolute -right-5 top-0 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
                    onClick={onToggleUsernameVisibility}
                  >
                    {isUsernameVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-2 border-t border-gray-200/50 dark:border-gray-700/50 flex justify-center">
            <button
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              title="Log Out"
            >
              <LogOut className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        )}

        {/* Sidebar Toggle Button */}
        <button
          onClick={onToggleSidebar}
          className="absolute -right-4 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-white dark:bg-gray-800 rounded-full border border-gray-200 dark:border-gray-700 shadow-md hover:shadow-lg flex items-center justify-center transition-all duration-200"
        >
          {isSidebarCollapsed ? (
            <ChevronRight className="h-4 w-4 text-gray-600 dark:text-gray-300" />
          ) : (
            <ChevronLeft className="h-4 w-4 text-gray-600 dark:text-gray-300" />
          )}
        </button>
      </div>
    </>
  );
}
