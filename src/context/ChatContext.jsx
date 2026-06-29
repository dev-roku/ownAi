import { createContext, useState } from "react";
import { v1 as uuidv1 } from "uuid";

export const ChatContext = createContext();

export function ChatProvider({ children }) {
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState(null);
  const [currThreadId, setCurrThreadId] = useState(uuidv1());
  const [prevChats, setPrevChats] = useState([]);
  const [allThreads, setAllThreads] = useState([]);
  const [newChat, setNewChat] = useState(true);
  const [loading, setLoading] = useState(false);

  const value = {
    prompt, setPrompt,
    reply, setReply,
    currThreadId, setCurrThreadId,
    prevChats, setPrevChats,
    allThreads, setAllThreads,
    newChat, setNewChat,
    loading, setLoading,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
}
