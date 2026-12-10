'use client';

import { useState } from 'react';
import { Button } from './_components/Button';
import { Input } from './_components/Input';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export default function Home() {
  const [generation, setGeneration] = useState<string>('');
  const [userPrompt, setUserPrompt] = useState<string>('');
  const [chatHistory, setChatHistory] = useState<{ role: string; content: string }[]>([]);
  const [processingRequest, setProcessingRequest] = useState<boolean>(false);

  const handleChatHistory = (chat: string, source: string) => {
    const historyEntry = { role: source === 'user' ? 'user' : 'assistant', content: chat };
    if (source === 'user') {
      setChatHistory(prevHistory => [...prevHistory, { role: 'user', content: chat }]);
    } else {
      setChatHistory(prevHistory => [...prevHistory, { role: 'assistant', content: chat }]);
    }
    return [...chatHistory, historyEntry];
  }

  const handleAnswerStreaming = async (updatedChatHistory: { role: string; content: string }[]) => {
    setProcessingRequest(true);
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messages: updatedChatHistory }),
    });

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }
    if (!response.body) {
      throw new Error('Response body is not streamable');
    }
    setGeneration('');

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        if (chunk) {
        setChatHistory((prevHistory) => {
          const finalAnswerEntry =  prevHistory[prevHistory.length - 1];
          if (finalAnswerEntry && finalAnswerEntry.role === 'assistant') {
            // Update the last entry if it's from the assistant
            return [...prevHistory.slice(0, -1), { ...finalAnswerEntry, content: finalAnswerEntry.content + chunk }];
          }
          // Otherwise, add a new entry for the assistant
          return [...prevHistory, { role: 'assistant', content: chunk }];
        });
      }

      }

      const remaining = decoder.decode();
      if (remaining) {
        setChatHistory((prevHistory) => {
          const finalAnswerEntry =  prevHistory[prevHistory.length - 1];
          if (finalAnswerEntry && finalAnswerEntry.role === 'assistant') {
            // Update the last entry if it's from the assistant
            return [...prevHistory.slice(0, -1), { ...finalAnswerEntry, content: finalAnswerEntry.content + remaining }];
          }
          // Otherwise, add a new entry for the assistant
          return [...prevHistory, { role: 'assistant', content: remaining }];
        });
      }

    } finally {
      reader.releaseLock();
      setProcessingRequest(false);
    }
  }

  return (
    <div>
       {chatHistory.map((chat, index) => (
        <div key={index} className={chat.role === 'user' ? 'text-right text-blue-500' : 'text-left text-green-500'}>
          <strong>{chat.role}:</strong> {chat.content}
        </div>
      ))}
      {processingRequest && <div className="opacity-50">Loading...</div>}

      <div className="fixed bottom-20 left-1/2 mt-4 flex h-fit -translate-x-1/2">
        <Input value={userPrompt} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUserPrompt(e.target.value)} />
        <Button
        onClick={() => {
          const updatedChatHistory = handleChatHistory(userPrompt, 'user');
          handleAnswerStreaming(updatedChatHistory);
        }}
      >
        Ask
      </Button>
      </div>
    </div>
  );
}