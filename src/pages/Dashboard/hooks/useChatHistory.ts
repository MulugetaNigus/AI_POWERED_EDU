// src/pages/Dashboard/hooks/useChatHistory.ts
import { useState, useEffect } from 'react';
import { ChatH } from '../types';

// Helper function to load and parse chat history robustly
const loadChatHistoryFromLocalStorage = (): ChatH[] => {
  const chatHistoryFromStorage = localStorage.getItem("chatHistory");
  let loadedHistory: ChatH[] = [];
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

export const useChatHistory = () => {
  const [chatHistory, setChatHistory] = useState<ChatH[]>([]);

  useEffect(() => {
    setChatHistory(loadChatHistoryFromLocalStorage());
  }, []);

  const refreshChatHistory = () => {
    setChatHistory(loadChatHistoryFromLocalStorage());
  };

  const deleteChatHistory = (his: ChatH) => {
    try {
      const userPermission = window.confirm(
        "Are you sure you want to delete this chat history?"
      );
      if (userPermission) {
        let currentHistory = loadChatHistoryFromLocalStorage();
        const updatedHistory = currentHistory.filter(
          (chat: ChatH) => chat.timestamp !== his.timestamp
        );
        localStorage.setItem("chatHistory", JSON.stringify(updatedHistory));
        setChatHistory(updatedHistory);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const saveChatHistory = (newChatEntry: ChatH) => {
    const currentHistoryStr = localStorage.getItem("chatHistory");
    let currentHistory: ChatH[] = [];
    if (currentHistoryStr) {
      try {
        const parsed = JSON.parse(currentHistoryStr);
        if (Array.isArray(parsed)) {
          currentHistory = parsed;
        }
      } catch (e) {
        console.error("Failed to parse chat history from localStorage.", e);
      }
    }

    const updatedHistory = [...currentHistory, newChatEntry];
    localStorage.setItem("chatHistory", JSON.stringify(updatedHistory));
    setChatHistory(updatedHistory);
  };

  return {
    chatHistory,
    refreshChatHistory,
    deleteChatHistory,
    saveChatHistory
  };
};
