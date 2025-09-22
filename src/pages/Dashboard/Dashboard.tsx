// src/pages/Dashboard/Dashboard.tsx - Main entry point
import { useState, useEffect } from "react";
import { calculateTokenUsage } from "../../utils/TokenCalculator";
import { toast } from "react-hot-toast";
import { useClerk } from '@clerk/clerk-react';
import axios from "axios";

// Components
import Header from "../../components/Header";
import SubscriptionModal from "../../components/SubscriptionModal";
import PersonalizedLessonPlans from "../../components/PersonalizedLessonPlans";

// Local Components
import Sidebar from "./Sidebar";
import ChatArea from "./ChatArea";
import PDFSidebar from "./PDFSidebar";
import MobileOverlay from "./MobileOverlay";

// Hooks
import { useMobileDetection } from "./hooks/useMobileDetection";
import { useChatHistory } from "./hooks/useChatHistory";
import { useCourses } from "./hooks/useCourses";

// Types
import { Message, ResponseMetadata } from "./types";

// Utils
import { hasFeatureAccess } from "../../utils/subscriptionUtils";
import { SubscriptionPlan } from "../../utils/subscriptionUtils";

export default function Dashboard() {
  // Mobile detection
  const { isMobile } = useMobileDetection();

  // Chat history management
  const { chatHistory, refreshChatHistory, deleteChatHistory, saveChatHistory } = useChatHistory();

  // Courses management
  const { grades } = useCourses();

  // Navigation and auth
  const { user } = useClerk();

  // State management
  const [messages, setMessages] = useState<Message[]>([
    {
      text: "Hello! I'm your AI tutor. Please select a grade and subject to begin learning!",
      isAI: true,
    },
  ]);
  const [input, setInput] = useState("");
  const [expandedGrade, setExpandedGrade] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<{
    grade: string;
    course: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [abortController, setAbortController] = useState<AbortController | null>(null);
  const [showIcons, setShowIcons] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [user_current_grade, setUser_current_grade] = useState();
  const [userEmail, setUserEmail] = useState<string | undefined>("");
  const [userID, setUserID] = useState("");
  const [renderNewCreditValue, setRenderNewCreditValue] = useState(false);
  const [userCurrentCredit, setUserCurrentCredit] = useState<string>("");
  const [userCurrentPlan, setUserCurrentPlan] = useState<string | undefined>("");
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [currentUsername, setCurrentUsername] = useState<string | undefined>("");
  const [isUsernameVisible, setIsUsernameVisible] = useState(false);
  const [responseTime, setResponseTime] = useState<number | null>(null);
  const [responseMetadata, setResponseMetadata] = useState<ResponseMetadata | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [showPDFPreview, setShowPDFPreview] = useState(false);
  const [selectedPDF, setSelectedPDF] = useState<File | null>(null);
  const [pdfURL, setPdfURL] = useState<string | null>(null);
  const [showPDFSidebar, setShowPDFSidebar] = useState(false);
  const [showChatHistory, setShowChatHistory] = useState(true);
  const [showLessonPlans, setShowLessonPlans] = useState(false);

  // Auto-collapse sidebar on mobile
  useEffect(() => {
    if (isMobile && !isSidebarCollapsed) {
      setIsSidebarCollapsed(true);
    }
  }, [isMobile]);

  // fetch the users grade using useEffect from localStorage
  useEffect(() => {
    const user_current_grade = JSON.parse(
      localStorage.getItem("user") as string
    );
    setUser_current_grade(user_current_grade.user_grade_level || 6);
  }, []);

  // Convert userCurrentPlan to the correct type for feature checks
  const userPlanType = (userCurrentPlan || 'free') as SubscriptionPlan;

  // Check feature access
  const canAccessQuiz = hasFeatureAccess(userPlanType, 'quiz-summaries');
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
  }, [userCurrentPlan]);

  // handle to get the user info
  useEffect(() => {
    setCurrentUsername(user?.emailAddresses[0].emailAddress as string);

    if (user?.emailAddresses[0].emailAddress) {
      getCurrentUserId();
    }

    refreshChatHistory();
    const userData = localStorage.getItem("user");
    if (userData) {
      // Removed setUserProfile since userProfile state was removed
    }
  }, [user?.emailAddresses[0].emailAddress]);

  // get current user id
  const getCurrentUserId = () => {
    const email = user?.emailAddresses[0].emailAddress;
    setUserEmail(email);
    console.log("user email: " + email);

    axios
      .get(`https://extreamx-backend.onrender.com/api/v1/onboard?email=${email}`)
      .then((response) => {
        const userData = response.data;
        const currentUserData = userData.find((user: { email: string; }) => user.email === email);

        const planName = currentUserData?.plan?.toLowerCase() || 'free';
        setUserCurrentPlan(planName);

        if (currentUserData) {
          setUserCurrentCredit(currentUserData.credit);
          setUserID(currentUserData._id);
        } else {
          setUserCurrentCredit("0");
        }
      })
      .catch((error) => {
        console.log(error);
      });
  };

  // Event handlers
  const handleSendMessage = async () => {
    if (input.trim() && selectedCourse) {
      const userMessage: Message = { text: input, isAI: false };
      setMessages((prev) => [...prev, userMessage]);
      setInput("");
      setIsLoading(true);

      // Create AbortController for request cancellation
      const controller = new AbortController();
      setAbortController(controller);

      console.log({
        question: input,
        grade: selectedCourse.grade,
        subject: selectedCourse.course
      });

      try {
        const startTime = new Date();

        const { chatWithAI } = await import('../../quize_progress/components/lib/extreamx-api');
        const responseData = await chatWithAI(
          input,
          selectedCourse.course,
          parseInt(selectedCourse.grade),
          controller.signal // Pass the abort signal
        );

        const isContextError = false;

        console.log("ExtreamX API Response Data:", responseData);

        const endTime = new Date();
        const duration = (endTime.getTime() - startTime.getTime()) / 1000;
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

        if (isContextError) {
          setMessages((prev) => [...prev, aiMessage]);
          if (!showIcons) {
            setShowIcons(true);
          }
          return;
        }

        const tokenUsage = calculateTokenUsage(userMessage.text, aiMessage.text);
        console.log('Token Usage:', tokenUsage);

        const currentCredits = parseInt(userCurrentCredit);
        if (currentCredits < tokenUsage.totalTokens) {
          toast.error(`Not enough credits. Required: ${tokenUsage.totalTokens}, Available: ${currentCredits}`);
          return;
        }

        try {
          if (!userID) {
            console.error('MongoDB User ID not found');
            return;
          }

          const creditResponse = await axios.put(
            `https://extreamx-backend.onrender.com/api/v1/onboard/credit/${userID}/${-tokenUsage.totalTokens}`
          );

          console.log('Credit update response:', creditResponse.data);
          setUserCurrentCredit(creditResponse.data.remainingCredits.toString());
          toast.success(`Tokens used: ${tokenUsage.totalTokens}. Remaining credits: ${creditResponse.data.remainingCredits}`);
          setRenderNewCreditValue(creditResponse.data.remainingCredits);
        } catch (creditError) {
          console.error('Error updating credit:', creditError);
          toast.error('Failed to update credit balance');
        }

        const newChatEntry = {
          email: userEmail || (user?.emailAddresses[0].emailAddress as string) || "unknown_user",
          id: Date.now(),
          subject: selectedCourse.course,
          prompt: userMessage.text,
          data: aiMessage.text,
          timestamp: new Date().toISOString(),
        };

        saveChatHistory(newChatEntry);

        setMessages((prev) => [...prev, aiMessage]);

        if (!showIcons) {
          setShowIcons(true);
        }
      } catch (error: any) {
          console.log('Request was cancelled by user');
          toast('Request cancelled', { icon: '⏹️' });
          return;

        console.error("Error sending message:", error);
        setMessages((prev) => [
          ...prev,
          {
            text: "Sorry, there was an error processing your request.",
            isAI: true,
          }
        ]);
      } finally {
        setIsLoading(false);
        setAbortController(null);
      }
    }
  };

  const handleSaveHistory = (his: any) => {
    setInput(his.prompt);
    setMessages([
      { text: `You: ${his.prompt}`, isAI: true },
      { text: his.data, isAI: true },
    ]);
  };

  const handleCourseSelect = (grade: string, course: string) => {
    setSelectedCourse({ grade, course });
    setMessages([
      {
        text: `Selected ${course} for Grade ${grade}. Ready to start learning?`,
        isAI: true,
      },
    ]);
    setExpandedGrade(grade);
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
    // Since reinput state was removed, we'll regenerate with the current input
    handleSendMessage();
  };

  const handleImageAnalysis = (analysis: string) => {
    let processedAnalysis = analysis;

    if (!canAccessAdvancedImageAnalysis) {
      const lines = analysis.split('\n');
      if (lines.length > 8) {
        processedAnalysis = lines.slice(0, 8).join('\n') +
          '\n\n[Upgrade to Premium for complete detailed analysis]';
      }
    }

    setMessages((prev) => [
      ...prev,
      { text: "Here's what I see in the image:", isAI: true },
      { text: processedAnalysis, isAI: true },
    ]);
    setShowImageUpload(false);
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

  const handleStopRequest = () => {
    if (abortController) {
      console.log('Stopping current request...');
      abortController.abort();
      setAbortController(null);
    }
  };

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  const toggleUsernameVisibility = () => {
    setIsUsernameVisible(!isUsernameVisible);
  };

  const user_gradeLevel = user_current_grade || "grade6";

  return (
    <>
      <Header creditVisibility={true} RerenderToUpdateCredit={renderNewCreditValue} />
      <div className="min-h-screen pt-16 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="flex h-[calc(100vh-4rem)]">
          <Sidebar
            isSidebarCollapsed={isSidebarCollapsed}
            isMobile={isMobile}
            userCurrentPlan={userCurrentPlan}
            userCurrentCredit={userCurrentCredit}
            currentUsername={currentUsername}
            isUsernameVisible={isUsernameVisible}
            showChatHistory={showChatHistory}
            chatHistory={chatHistory}
            userGradeLevel={user_gradeLevel}
            expandedGrade={expandedGrade}
            selectedCourse={selectedCourse}
            onToggleSidebar={toggleSidebar}
            onToggleUsernameVisibility={toggleUsernameVisibility}
            onToggleChatHistory={() => setShowChatHistory(!showChatHistory)}
            onSaveHistory={handleSaveHistory}
            onDeleteChatHistory={deleteChatHistory}
            onRefreshChatHistory={refreshChatHistory}
            onCourseSelect={handleCourseSelect}
            onSetExpandedGrade={setExpandedGrade}
            grades={grades}
            canAccessQuiz={canAccessQuiz}
            showLessonPlans={showLessonPlans}
            onToggleLessonPlans={() => setShowLessonPlans(!showLessonPlans)}
          />

          <MobileOverlay
            isMobile={isMobile}
            isSidebarCollapsed={isSidebarCollapsed}
            onToggleSidebar={toggleSidebar}
          />

          <div className="flex-1 flex">
            <ChatArea
              messages={messages}
              input={input}
              selectedCourse={selectedCourse}
              isLoading={isLoading}
              showImageUpload={showImageUpload}
              isImageLoading={false}
              responseTime={responseTime}
              responseMetadata={responseMetadata}
              onInputChange={setInput}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              onSendMessage={handleSendMessage}
              onSpeak={handleSpeak}
              onStopSpeak={handleStopSpeak}
              onCopyText={handleCopyText}
              onRegenerateResponse={handleRegenerateResponse}
              onToggleImageUpload={() => setShowImageUpload(!showImageUpload)}
              onImageAnalysis={handleImageAnalysis}
              onNewChat={handleNewChat}
              onStopRequest={handleStopRequest}
              isMobile={isMobile}
            />

            <PersonalizedLessonPlans
              userEmail={userEmail || ''}
              isOpen={showLessonPlans}
              onClose={() => setShowLessonPlans(false)}
            />

            <PDFSidebar
              showPDFPreview={showPDFPreview}
              showPDFSidebar={showPDFSidebar}
              selectedPDF={selectedPDF}
              pdfURL={pdfURL}
              onTogglePDFSidebar={togglePDFSidebar}
              onClosePDFPreview={handleClosePDFPreview}
              onPDFSelect={handlePDFSelect}
              onPDFTextSelection={handlePDFTextSelection}
            />
          </div>
        </div>
      </div>

      <SubscriptionModal
        isOpen={showSubscriptionModal}
        onClose={() => setShowSubscriptionModal(false)}
        remainingCredits={Number(userCurrentCredit)}
      />
    </>
  );
}
