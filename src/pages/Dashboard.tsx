import React, { useEffect, useState, useRef } from "react";
import { calculateTokenUsage } from "../utils/TokenCalculator";
import { toast } from "react-hot-toast";
import {
  Send,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  LogOut,
  Loader2,
  Volume2,
  Copy,
  RefreshCw,
  ImageIcon,
  Rocket,
  Eye,
  EyeOff,
  BotMessageSquareIcon,
  FolderClock,
  Layers3,
  Trash2,
  BadgeAlert,
  RotateCw,
  FileText,
  X,
  SidebarClose,
  SidebarOpen,
  Plus,
  Lock,
  Crown,
  CreditCard,
  Sparkles,
} from "lucide-react";

import { motion } from 'framer-motion';

import axios from "axios";
import ImageUpload from "../components/ImageUpload";
import PDFChat from "../components/PDFChat";
import ChatHistory from "../components/ChatHistory";
import MarkdownDisplay from "../components/MarkdownDisplay";
import { auth } from "../config/firebaseConfig";
// import { signOut } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
// import uuid from 'uuid';
import { v4 as uuidv4 } from "uuid";
import SubscriptionModal from "../components/SubscriptionModal";
// cleck importations
import { UserButton, useUser, useClerk } from '@clerk/clerk-react';
import PDFPreview from "../components/PDFPreview";
import { SubscriptionPlan, hasFeatureAccess } from "../utils/subscriptionUtils";
import PersonalizedLessonPlans from "../components/PersonalizedLessonPlans";

// Helper function to load and parse chat history robustly
const loadChatHistoryFromLocalStorage = (): chatH[] => {
  const chatHistoryFromStorage = localStorage.getItem("chatHistory");
  let loadedHistory: chatH[] = [];
  if (chatHistoryFromStorage) {
    try {
      const parsed = JSON.parse(chatHistoryFromStorage);
      if (Array.isArray(parsed)) {
        // Filter for objects that somewhat resemble chatH items (e.g., have a timestamp)
        loadedHistory = parsed.filter(item =>
          typeof item === 'object' &&
          item !== null &&
          typeof item.timestamp === 'string' &&
          typeof item.data === 'string' &&
          typeof item.prompt === 'string'
        );
        // If filtering removed items, it implies some data was not as expected.
        if (loadedHistory.length !== parsed.length) {
          console.warn("Some items in stored chat history were not valid chatH objects and were filtered out.");
        }
      } else {
        console.warn("Chat history in localStorage was not an array. Clearing malformed data.");
        localStorage.removeItem("chatHistory");
      }
    } catch (e) {
      console.error("Failed to parse chat history from localStorage. Clearing malformed data.", e);
      localStorage.removeItem("chatHistory");
    }
  }
  return loadedHistory;
};

interface ChatHistory {
  grade: number;
  subject: string;
  messages: Array<{
    text: string;
    isAI: boolean;
    timestamp: string;
  }>;
}

interface chatH {
  email: string;
  id: number;
  subject: string;
  prompt: string;
  data: string;
  timestamp: string;
}

// Add new interface for course data
interface CourseData {
  _id: string;
  grade: string; // Grade is a string '6', '7', '8', '12' etc.
  courseName: string;
  accuracy: string;
  courseDescription: string;
  createdAt: string;
  updatedAt: string;
}

interface Message {
  text: string;
  isAI: boolean;
}

export default function Dashboard() {

  // default dashboard msg at the top
  const [messages, setMessages] = useState<Message[]>([
    {
      text: "Hello! I'm your AI tutor. Please select a grade and subject to begin learning!",
      isAI: true,
    },
  ]);

  const [input, setInput] = useState("");
  const [reinput, setReinput] = useState("");
  const [expandedGrade, setExpandedGrade] = useState<string | null>(null); // Keep as string to match g.level
  const [selectedCourse, setSelectedCourse] = useState<{
    grade: string; // Keep as string
    course: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showIcons, setShowIcons] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [showPDFChat, setShowPDFChat] = useState(false);
  // const [chatHistory, setChatHistory] = useState<ChatHistory[]>([]);
  const [OchatHistory, setOChatHistory] = useState<chatH[]>([]);
  const [userProfile, setuserProfile] = useState<{
    email: string;
    uid: string;
    profile: string;
  } | null>();
  const [isBlurred, setIsBlurred] = useState(true);
  const [user_current_grade, setuser_current_grade] = useState();
  const [userEmail, setuserEmail] = useState<string | undefined>("");
  const [userID, setuserID] = useState("");
  const [renderNewCreditValue, setRenderNewCreditValue] = useState(false);
  const [userCurrentCredit, setUserCurrentCredit] = useState<string>("");
  const [userCurrentPlan, setuserCurrentPlan] = useState<string | undefined>("");
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false)
  const [currentUsername, setCurrentUsername] = useState<string | undefined>("");
  const [isUsernameVisible, setIsUsernameVisible] = useState(false);
  const [responseTime, setResponseTime] = useState<number | null>(null);
  const [responseMetadata, setResponseMetadata] = useState<{
    requestTime: string;
    responseTime: string;
    duration: number;
    grade: number;
    subject: string;
  } | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const navigate = useNavigate();
  const creditVisibility: boolean = true;
  const [showPDFPreview, setShowPDFPreview] = useState(false);
  const [selectedPDF, setSelectedPDF] = useState<File | null>(null);
  const [pdfURL, setPdfURL] = useState<string | null>(null);
  const [showPDFSidebar, setShowPDFSidebar] = useState(false);
  const [courses, setCourses] = useState<CourseData[]>([]);
  const [showChatHistory, setShowChatHistory] = useState(true);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [showLessonPlans, setShowLessonPlans] = useState(false);

  // const CHAPA_SECRET_KEY = import.meta.env.VITE_CHAPA_SECRET_KEY;
  // const userCurrentCreditRef = useRef<string>("");

  // clerk config
  const { isSignedIn, user } = useUser();
  const { signOut } = useClerk();
  // console.log("may be this is the username: ", user?.emailAddresses[0].emailAddress);

  // fetch the users grade using useEffect from localStorage
  useEffect(() => {
    // get user grade level to render the courses crosponding go user onboarding data
    const user_current_grade = JSON.parse(
      localStorage.getItem("user") as string
    );
    setuser_current_grade(user_current_grade.user_grade_level || 6);
  }, [])

  // Convert userCurrentPlan to the correct type for feature checks
  const userPlanType = (userCurrentPlan || 'free') as SubscriptionPlan;

  // Check feature access
  const canAccessQuiz = hasFeatureAccess(userPlanType, 'quiz-summaries');
  const canAccessDetailedAnalytics = hasFeatureAccess(userPlanType, 'detailed-quiz-analytics');
  const canAccessBasicImageAnalysis = hasFeatureAccess(userPlanType, 'basic-image-analysis');
  const canAccessEnhancedImageAnalysis = hasFeatureAccess(userPlanType, 'enhanced-image-analysis');
  const canAccessAdvancedImageAnalysis = hasFeatureAccess(userPlanType, 'advanced-image-analysis');

  // Add useEffect to update feature access when plan changes
  useEffect(() => {
    console.log("Current plan type for access checks:", userPlanType);
    console.log("Image analysis access:", {
      basic: canAccessBasicImageAnalysis,
      enhanced: canAccessEnhancedImageAnalysis,
      advanced: canAccessAdvancedImageAnalysis
    });
    // This will re-evaluate all the feature access variables when userCurrentPlan changes
  }, [userCurrentPlan]);

  // handle to get the user info
  useEffect(() => {
    // to get the username when the page load
    setCurrentUsername(user?.emailAddresses[0].emailAddress as string);

    // invoke this function to get the current user's credit
    if (user?.emailAddresses[0].emailAddress) {
      getCurrentUserId();
    }

    // get the history from localstorage and set for "setOChatHistory" when the page start in this useEffect hook
    setOChatHistory(loadChatHistoryFromLocalStorage());
    // console.log(user_History);
    const userData = localStorage.getItem("user");
    if (userData) {
      setuserProfile(JSON.parse(userData));
    }
    console.log("selected course now live:", selectedCourse?.course)
  }, [user?.emailAddresses[0].emailAddress]); // Only re-run when user email changes

  // get current user id
  const getCurrentUserId = () => {
    // Assuming 'user' is defined somewhere in the component
    const email = user?.emailAddresses[0].emailAddress;
    setuserEmail(email);
    console.log("user email: " + email);

    axios
      .get(`https://extreamx-backend.onrender.com/api/v1/onboard?email=${email}`)
      .then((response) => {
        const userData = response.data;

        // Filter the user data to find the current user's credit
        const currentUserData = userData.find((user: { email: string; }) => user.email === email);

        // Convert plan name to lowercase to match the expected format in subscriptionUtils
        const planName = currentUserData?.plan?.toLowerCase() || 'free';
        setuserCurrentPlan(planName);
        console.log("dashboard plan: ", planName);
        console.log("dashboard credit: ", currentUserData?.credit); // Use optional chaining

        if (currentUserData) {
          setUserCurrentCredit(currentUserData.credit);
          setuserID(currentUserData._id);
        } else {
          setUserCurrentCredit("0");
        }
      })
      .catch((error) => {
        console.log(error);
      });
  };

  // Add useEffect to fetch courses
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get('https://extreamx-backend.onrender.com/api/v1/getAllCourses');
        if (response.data.message === 'success') {
          setCourses(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching courses:', error);
      }
    };

    fetchCourses();
  }, []);

  const user_gradeLevel = user_current_grade || "grade6";

  // Filter and group courses by grade
  const groupedCourses = courses.reduce((acc, course) => {
    const grade = course.grade; // Don't parse as integer, keep as string
    if (!acc[grade]) {
      acc[grade] = [];
    }
    acc[grade].push({
      name: course.courseName,
      icon: "📚", // Default icon, you can customize based on subject
      description: course.courseDescription,
      accuracy: course.accuracy
    });
    return acc;
  }, {} as Record<string, Array<{ name: string; icon: string; description: string; accuracy: string }>>);

  // Create grades array from grouped courses
  const grades = Object.keys(groupedCourses).map(grade => ({
    level: grade, // Keep as string
    courses: groupedCourses[grade]
  }));

  // handle the blue effect
  const toggleBlur = () => {
    setIsBlurred((prev) => !prev);
  };

  // Add the token calculator function
  function countTokens(input: string): number {
    const tokenize = (text: string) => text.match(/\b[\w']+\b/g) || [];
    const tokens = tokenize(input || '');
    return tokens.length;
  }

  const handleSendMessage = async () => {
    if (input.trim() && selectedCourse) {
      const userMessage: Message = { text: input, isAI: false };
      setMessages((prev) => [...prev, userMessage]);
      setInput("");
      setIsLoading(true);

      // test log to know the req things
      console.log({
        question: input,
        grade: selectedCourse.grade,
        subject: selectedCourse.course
      })

      try {
        // Record the start time
        const startTime = new Date();
        
        // Use the context validation middleware
        const { processModelRequest } = await import('../services/contextValidationService');
        
        // Process the request through our middleware first
        // Using more permissive validation for better user experience
        const responseData = await processModelRequest(
          input,
          selectedCourse.course,
          selectedCourse.grade,
          { threshold: 0.25, strictMode: false }
        );
        
        // Check if it's a context error (out of scope request)
        const isContextError = responseData.isContextError;
        
        // Log the response data
        console.log("API Response Data:", responseData);

        // Record the end time and calculate the duration
        const endTime = new Date();
        const duration = (endTime.getTime() - startTime.getTime()) / 1000; // in seconds
        setResponseTime(duration);
        setResponseMetadata({
          requestTime: startTime.toISOString(),
          responseTime: endTime.toISOString(),
          duration: duration,
          grade: parseInt(selectedCourse.grade),
          subject: selectedCourse.course
        });

        const aiMessage: Message = { 
          text: responseData.answer, 
          isAI: true 
        };

        // If this is a context error, we don't deduct tokens/credits
        if (isContextError) {
          // Add the AI message to the conversation but don't deduct credits
          setMessages((prev) => [...prev, aiMessage]);
          
          if (!showIcons) {
            setShowIcons(true);
          }
          
          // Skip the rest of the processing
          return;
        }

        // Calculate token usage for this interaction (only if not a context error)
        const tokenUsage = calculateTokenUsage(userMessage.text, aiMessage.text);
        console.log('Token Usage:', tokenUsage);

        // Check if user has enough credits
        const currentCredits = parseInt(userCurrentCredit);
        if (currentCredits < tokenUsage.totalTokens) {
          toast.error(`Not enough credits. Required: ${tokenUsage.totalTokens}, Available: ${currentCredits}`);
          return;
        }

        // Update user's credit based on token usage
        try {
          if (!userID) {
            console.error('MongoDB User ID not found');
            return;
          }

          // We subtract tokens from credit (negative value)
          const creditResponse = await axios.put(
            `https://extreamx-backend.onrender.com/api/v1/onboard/credit/${userID}/${-tokenUsage.totalTokens}`
          );

          console.log('Credit update response:', creditResponse.data);
          // Update the local state with new credit value
          setUserCurrentCredit(creditResponse.data.remainingCredits.toString());
          toast.success(`Tokens used: ${tokenUsage.totalTokens}. Remaining credits: ${creditResponse.data.remainingCredits}`);
          setRenderNewCreditValue(creditResponse.data.remainingCredits);
        } catch (creditError) {
          console.error('Error updating credit:', creditError);
          toast.error('Failed to update credit balance');
        }

        // --- Updated chat history saving logic ---
        const newChatEntry: chatH = {
          email: userEmail || (user?.emailAddresses[0].emailAddress as string) || "unknown_user",
          id: Date.now(), // Changed from uuidv4() to Date.now() to match chatH.id type and fix lint error
          subject: selectedCourse.course,
          prompt: userMessage.text, // userMessage contains the user's input for this turn
          data: aiMessage.text,    // aiMessage contains the AI's response for this turn
          timestamp: new Date().toISOString(),
        };

        // Get current history array from localStorage
        const currentHistoryStr = localStorage.getItem("chatHistory");
        let currentHistory: chatH[] = [];
        if (currentHistoryStr) {
          try {
            const parsed = JSON.parse(currentHistoryStr);
            if (Array.isArray(parsed)) {
              currentHistory = parsed;
            } else {
              // If it's not an array, log a warning and start fresh to avoid cascading errors.
              console.warn("Chat history in localStorage was not an array. Discarding old data and starting fresh for chat history.");
              // localStorage.removeItem("chatHistory"); // Optionally clear the malformed item
            }
          } catch (e) {
            console.error("Failed to parse chat history from localStorage. Discarding old data and starting fresh for chat history.", e);
            // localStorage.removeItem("chatHistory"); // Optionally clear the malformed item
          }
        }

        const updatedHistory = [...currentHistory, newChatEntry];
        localStorage.setItem("chatHistory", JSON.stringify(updatedHistory));

        // Update the component's OchatHistory state directly so the UI reflects the change
        setOChatHistory(updatedHistory);
        // --- End of updated chat history saving logic ---

        setMessages((prev) => [...prev, aiMessage]);

        if (!showIcons) {
          setShowIcons(true);
        }
      } catch (error) {
        console.error("Error sending message:", error);
        setMessages((prev) => [
          ...prev,
          {
            text: "Sorry, there was an error processing your request.",
            isAI: true,
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Function to handle saving chat history
  const handleSaveHistory = (his: chatH) => {
    // here i just want to set the chat history data to the user input state and the response state, his prop has the data of the chat history like propmts, responses and timestamps
    setInput(his.prompt);
    setMessages([
      { text: `You: ${his.prompt}`, isAI: true },
      { text: his.data, isAI: true },
    ]);
  };

  // to handle refresh the chat area
  const handleRefreshChatHistory = () => {
    // i just want to fresh the chat history to detect the new one, instead of refreshing the page manually
    setOChatHistory(loadChatHistoryFromLocalStorage());
  };

  // handle to delete the chat history
  const handleDeleteChatHistory = (his: chatH) => {
    try {
      const userPermission = window.confirm(
        "Are you sure you want to delete this chat history?"
      );
      if (userPermission) {
        let currentHistory = loadChatHistoryFromLocalStorage();
        const updatedHistory = currentHistory.filter(
          (chat: chatH) => chat.timestamp !== his.timestamp
        );
        localStorage.setItem("chatHistory", JSON.stringify(updatedHistory));
        setOChatHistory(updatedHistory);
      } else {
        null;
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handlePDFMessage = (message: Message) => {
    setMessages((prev) => [...prev, message]);
  };

  const handlePDFTextSelection = (text: string, action: string) => {
    let prompt = '';
    switch (action) {
      case 'explain':
        prompt = `Please explain this text from the PDF: "${text}"`;
        break;
      case 'describe':
        prompt = `Please describe this text from the PDF: "${text}"`;
        break;
      case 'summarize':
        prompt = `Please summarize this text from the PDF: "${text}"`;
        break;
      case 'analyze':
        prompt = `Please analyze this text from the PDF: "${text}"`;
        break;
      default:
        prompt = text;
    }
    setInput(prompt);
    handleSendMessage();
  };

  const handleCourseSelect = (grade: string, course: string) => { // Accept string for grade
    setSelectedCourse({ grade, course });
    setMessages([
      {
        text: `Selected ${course} for Grade ${grade}. Ready to start learning?`,
        isAI: true,
      },
    ]);
    // Collapse other grades
    setExpandedGrade(grade); // Keep as string
  };

  // Function to handle logout
  const handleLogout = async () => {
    try {
      await signOut();
      navigate("/signin");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  // handle logout
  const handleLogouts = async () => {
    handleLogout();
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleSpeak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  const handleStopSpeak = () => {
    window.speechSynthesis.cancel();
  };

  const handleRegenerateResponse = () => {
    setInput(reinput);
  };

  const handleImageAnalysis = (analysis: string) => {
    let processedAnalysis = analysis;

    // Limit analysis detail based on subscription tier
    if (!canAccessAdvancedImageAnalysis) {
      // For free and standard users, limit the analysis detail
      const lines = analysis.split('\n');
      if (lines.length > 8) {
        // Keep first 8 lines for basic/standard users
        processedAnalysis = lines.slice(0, 8).join('\n') +
          '\n\n[Upgrade to Premium for complete detailed analysis]';
      }
    }

    // Add the analysis to the chat
    setMessages((prev) => [
      ...prev,
      { text: "Here's what I see in the image:", isAI: true },
      { text: processedAnalysis, isAI: true },
    ]);
    setShowImageUpload(false);
  };

  const handleImageUploadClick = () => {
    // All users can access image analysis, but with different capabilities
    setShowImageUpload(true);
  };

  // sample payment test
  // const handlePayment = async () => {
  //   try {
  //     const response = await axios.post('https://extreamx-backend.onrender.com/api/v1/initialize',
  //       {
  //         amount: "5000",
  //         currency: "ETB",
  //         email: "sample@gmail.com",
  //         tx_ref: "test" + new Date().getMilliseconds().toString(),
  //         callback_url: "https://www.google.com",
  //         return_url: "https://www.google.com"
  //       }
  //     );

  //     // Check if we have a successful response with checkout URL
  //     if (response.data.status === 'success' && response.data.data.checkout_url) {
  //       // Redirect to the checkout URL
  //       window.location.href = response.data.data.checkout_url;
  //     } else {
  //       console.error('Payment initialization failed:', response.data);
  //     }
  //   } catch (error) {
  //     console.error('Payment error:', error);
  //   }
  // }

  const toggleUsernameVisibility = () => {
    setIsUsernameVisible(!isUsernameVisible);
  };

  // PDF handling functions
  const handlePDFSelect = (file: File) => {
    setSelectedPDF(file);
    const url = URL.createObjectURL(file);
    setPdfURL(url);
  };

  const handleClosePDFPreview = () => {
    if (pdfURL) {
      URL.revokeObjectURL(pdfURL);
    }
    setShowPDFPreview(false);
    setSelectedPDF(null);
    setPdfURL(null);
  };

  const togglePDFSidebar = () => {
    setShowPDFSidebar(!showPDFSidebar);
  };

  // Cleanup URLs on unmount
  useEffect(() => {
    return () => {
      if (pdfURL) {
        URL.revokeObjectURL(pdfURL);
      }
    };
  }, [pdfURL]);

  // Function to handle starting a new chat
  const handleNewChat = () => {
    if (selectedCourse) {
      setMessages([
        {
          text: `Welcome to Grade ${selectedCourse.grade} ${selectedCourse.course}! How can I help you today?`,
          isAI: true,
        },
      ]);
      setInput("");
    }
  };

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <>
      <Header creditVisibility={creditVisibility} RerenderToUpdateCredit={renderNewCreditValue} />
      <div className="min-h-screen pt-16 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="flex h-[calc(100vh-4rem)]">
          {/* Sidebar */}
          <div className={`${isSidebarCollapsed ? 'w-20' : 'w-64'} bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-r border-gray-200/50 dark:border-gray-700/50 flex flex-col shadow-lg transition-all duration-300 ease-in-out relative`}>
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
                    g.level === user_gradeLevel && (
                      <div key={g.level} className="rounded-lg overflow-hidden shadow-sm">
                        <button
                          onClick={() => {
                            if (expandedGrade === g.level) {
                              setExpandedGrade(null);
                            } else {
                              setExpandedGrade(g.level); // g.level is already a string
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
                                  handleCourseSelect(g.level, course.name); // g.level is string
                                  console.log(course.name);
                                }}
                                className={`w-full flex items-center justify-between gap-2 p-2 text-left rounded-md transition-all duration-200 ${
                                  selectedCourse?.grade === g.level && // Both are strings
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
                    onClick={() => setShowLessonPlans(!showLessonPlans)}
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
                      onClick={() => setShowChatHistory(!showChatHistory)}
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
                            handleRefreshChatHistory();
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

                    {showChatHistory && Array.isArray(OchatHistory) && (
                      <div className="mt-2 space-y-1.5">
                        {OchatHistory.map((his, index) => (
                          his?.email === currentUsername && (
                            <div
                              key={his?.timestamp}
                              className="group relative rounded-md overflow-hidden shadow-sm"
                            >
                              <button
                                onClick={() => handleSaveHistory(his)}
                                className="w-full flex items-center justify-between gap-2 p-3 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                              >
                                <p className="text-sm text-gray-700 dark:text-gray-300 font-medium truncate">
                                  {index + 1}. {(his?.data || '').slice(0, 20)}...
                                </p>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteChatHistory(his);
                                  }}
                                  className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-all duration-200"
                                >
                                  <Trash2 className="w-4 h-4 text-red-400" />
                                </button>
                              </button>
                            </div>
                          )
                        ))}

                        {OchatHistory?.length === 0 && (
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
                  {isSignedIn && (
                    <>
                      <div className="flex items-center gap-2">
                        <button onClick={handleLogout}>
                          <UserButton />
                        </button>
                        <div className={`relative ${!isUsernameVisible ? 'blur-sm' : ''}`}>
                          <span className="text-xs text-gray-700 dark:text-gray-300">{currentUsername}</span>
                          <button
                            className="absolute -right-5 top-0 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
                            onClick={toggleUsernameVisibility}
                          >
                            {isUsernameVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-2 border-t border-gray-200/50 dark:border-gray-700/50 flex justify-center">
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  title="Log Out"
                >
                  <LogOut className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                </button>
              </div>
            )}

            {/* Sidebar Toggle Button */}
            <button
              onClick={toggleSidebar}
              className="absolute -right-4 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-white dark:bg-gray-800 rounded-full border border-gray-200 dark:border-gray-700 shadow-md hover:shadow-lg flex items-center justify-center transition-all duration-200"
            >
              {isSidebarCollapsed ? (
                <ChevronRight className="h-4 w-4 text-gray-600 dark:text-gray-300" />
              ) : (
                <ChevronLeft className="h-4 w-4 text-gray-600 dark:text-gray-300" />
              )}
            </button>
          </div>

          {/* Minimize/Maximize Sidebar Button */}
          <button
            onClick={toggleSidebar}
            className="absolute -left-10 top-1/2 transform -translate-y-1/2 bg-white dark:bg-gray-800 p-3 rounded-l-xl border border-r-0 border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-200"
          >
            {isSidebarCollapsed ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
          </button>

          {/* Main Chat Area */}
          <div className="flex-1 flex">
            <div className={`flex-1 flex flex-col bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm ${showPDFPreview && showPDFSidebar ? 'mr-96' : ''} transition-all duration-300`}>
              {/* Selected Course Header */}
              {selectedCourse && (
                <div className="px-6 py-4 border-b border-gray-200/50 dark:border-gray-700/50 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                    {selectedCourse.course}
                  </h2>
                </div>
              )}

              {/* Personalized Lesson Plans Modal */}
              <PersonalizedLessonPlans 
                userEmail={userEmail || ''} 
                isOpen={showLessonPlans} 
                onClose={() => setShowLessonPlans(false)} 
              />
                
              {/* Messages */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {messages.map((message, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`flex ${message.isAI ? "justify-start" : "justify-end"}`}
                  >
                    <div className="max-w-[80%]">
                      <div
                        className={`p-3 rounded-xl shadow-sm ${message.isAI
                          ? "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                          : "bg-gradient-to-r from-blue-600 to-blue-700 text-white"
                          }`}
                      >
                        <MarkdownDisplay markdownText={message.text} />
                      </div>

                      {message.isAI && (
                        <div className="flex flex-col space-y-2">
                          <div className="flex items-center space-x-2 mt-2">
                            <button
                              onClick={() => handleSpeak(message.text.replace(/[#*]{1,3}/g, ""))}
                              onDoubleClick={() => handleStopSpeak()}
                              className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors"
                              title="Listen or double click to stop"
                            >
                              <Volume2 className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                            </button>
                            <button
                              onClick={() => handleCopyText(message.text)}
                              className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors"
                              title="Copy"
                            >
                              <Copy className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                            </button>
                            <button
                              onClick={() => handleRegenerateResponse()}
                              className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors"
                              title="Regenerate"
                            >
                              <RefreshCw className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                            </button>
                          </div>

                          {/* Response Time and Metadata */}
                          {index === messages.length - 1 && responseTime !== null && (
                            <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2">
                              <span title={`Request sent: ${responseMetadata?.requestTime}\nResponse received: ${responseMetadata?.responseTime}`}>Response time: {responseMetadata?.duration.toFixed(2)}s</span>
                              <span>| Grade: {responseMetadata?.grade}</span>
                              <span>| Subject: {responseMetadata?.subject}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}

                {isLoading && (
                  <div className="max-w-[60%]">
                    <div className="animate-pulse space-y-3">
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                      <div className="space-y-2">
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded"></div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-4/6"></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Image Upload Modal */}
              {showImageUpload && (
                <div className="fixed inset-0 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-all duration-200">
                  <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md p-6 shadow-xl border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Upload an Image
                      </h3>
                      <button
                        onClick={() => setShowImageUpload(false)}
                        className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
                      >
                        <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                      </button>
                    </div>
                    <ImageUpload
                      onAnalysisComplete={handleImageAnalysis}
                      isLoading={isImageLoading}
                      setIsLoading={setIsImageLoading}
                    />
                  </div>
                </div>
              )}

              {/* Input Area */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="border-t border-gray-200/50 dark:border-gray-700/50 p-4 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm"
              >
                <div className="relative flex flex-col w-full max-w-4xl mx-autoo">
                  <div className="relative flex items-center w-full overflow-hidden bg-gray-50 dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-300 dark:border-gray-700/50 transition-all duration-200 hover:border-blue-300 dark:hover:border-gray-600 focus-within:ring-2 focus-within:ring-blue-100 dark:focus-within:ring-blue-900/30 focus-within:border-blue-400">
                    {/* Input with auto-resize based on content */}
                    <textarea
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      placeholder={
                        selectedCourse
                          ? "Ask anything about this course..."
                          : "Select a course to start chatting..."
                      }
                      disabled={!selectedCourse || isLoading}
                      rows={1}
                      className="flex-1 px-4 py-6 text-sm bg-transparent text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 disabled:opacity-50 disabled:cursor-not-allowed resize-none outline-none min-h-[56px] max-h-[200px] overflow-y-auto"
                    />

                    {/* Action buttons container */}
                    <div className="flex items-center pr-2 space-x-1">
                      {/* Image upload button */}
                      <button
                        type="button"
                        onClick={handleImageUploadClick}
                        className="relative p-2 rounded-full text-gray-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-gray-800 dark:hover:text-blue-400 transition-colors"
                        title="Upload Image"
                      >
                        <ImageIcon className="w-5 h-5" />
                      </button>

                      {/* New chat button */}
                      <button
                        type="button"
                        onClick={handleNewChat}
                        className="p-2.5 text-gray-500 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        title="Start new chat"
                        disabled={!selectedCourse}
                      >
                        <Plus className="h-5 w-5" />
                      </button>

                      {/* Send button */}
                      <button
                        type="submit"
                        disabled={!selectedCourse || isLoading || !input.trim()}
                        className={`p-2.5 rounded-full transition-all duration-200 flex items-center justify-center ${!selectedCourse || isLoading || !input.trim()
                          ? "text-gray-400 dark:text-gray-600"
                          : "text-white bg-blue-600 hover:bg-blue-700 shadow-md"
                          }`}
                      >
                        {isLoading ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          <Send className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Helpful prompt below input */}
                  <div className="mt-2 text-xs text-center text-gray-500 dark:text-gray-400">
                    Press Enter to send, Shift+Enter for a new line
                  </div>
                </div>
              </form>
            </div>

            {/* PDF Preview Sidebar */}
            {showPDFPreview && (
              <div className={`fixed right-0 top-16 bottom-0 w-96 transform transition-transform duration-300 ${showPDFSidebar ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="relative h-full">
                  <button
                    onClick={togglePDFSidebar}
                    className="absolute -left-10 top-1/2 transform -translate-y-1/2 bg-white dark:bg-gray-800 p-3 rounded-l-xl border border-r-0 border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-200"
                  >
                    {showPDFSidebar ? <SidebarClose className="h-5 w-5" /> : <SidebarOpen className="h-5 w-5" />}
                  </button>
                  <PDFPreview
                    onClose={handleClosePDFPreview}
                    onFileSelect={handlePDFSelect}
                    selectedFile={selectedPDF}
                    pdfURL={pdfURL}
                    onSendSelectedText={handlePDFTextSelection}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Subscription Modal */}
          <SubscriptionModal
            isOpen={showSubscriptionModal}
            onClose={() => setShowSubscriptionModal(false)}
            remainingCredits={Number(userCurrentCredit)}
          />
        </div>
      </div>
    </>
  );
}