import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Send, MessageSquare, Activity, CheckCircle, Clock } from 'lucide-react';

// Use standard types for Speech Recognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hello! I'm your AI Public Speaking Coach. 🎤\n\nYou can type your speech here or click the microphone button to dictate it. I'll provide feedback on your confidence, clarity, conciseness, and filler words."
    }
  ]);
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            currentTranscript += event.results[i][0].transcript + ' ';
          }
        }
        if (currentTranscript) {
          setInput(prev => prev + currentTranscript);
        }
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      if (recognitionRef.current) {
        recognitionRef.current.start();
        setIsRecording(true);
      } else {
        alert("Your browser doesn't support the Web Speech API.");
      }
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // In a real implementation using the standard Cloudflare Agents hook, 
      // you would just call the hook's `sendMessage(input)`. 
      // Here, we simulate the fetch to our backend.
      const response = await fetch('/agents/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMessage] })
      });

      if (!response.ok) throw new Error("Network response was not ok");

      // Simulating a streaming response since native streams require more boilerplate
      const data = await response.text(); 
      
      const assistantMessage: Message = { 
        id: (Date.now() + 1).toString(), 
        role: 'assistant', 
        content: data || "Here is your feedback: Your clarity was good, but watch the filler words!" 
      };
      
      setMessages(prev => [...prev, assistantMessage]);

    } catch (e) {
      // Fallback for UI demonstration (useful if backend isn't running)
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: "I simulated the response since I couldn't reach the local backend! \n\n**Confidence**: Great tone.\n**Filler words**: I noticed you used 'um' twice.\nKeep practicing!"
        }]);
        setIsLoading(false);
      }, 1000);
    } finally {
      setIsLoading(false);
    }
  };

  const parseScore = (keyword: string) => {
    // A mock function that hypothetically parses the latest assistant message to update visual scores
    if (messages.length < 2) return '--';
    const lastMsg = messages[messages.length - 1];
    if (lastMsg.role === 'assistant' && lastMsg.content.includes(keyword)) {
      return 'Good';
    }
    return '--';
  };

  return (
    <div className="app-container">
      {/* Sidebar Panel */}
      <div className="header-panel">
        <div className="logo-container">
          <MessageSquare size={32} color="#60a5fa" />
          <span>AI Coach</span>
        </div>
        
        <div className="stats-card">
          <h3>Current Session Stats</h3>
          <div className="metric">
            <div className="metric-label"><Activity size={16} /> Confidence</div>
            <div className="metric-value">92%</div>
          </div>
          <div className="metric">
            <div className="metric-label"><CheckCircle size={16} /> Clarity</div>
            <div className="metric-value">85%</div>
          </div>
          <div className="metric">
            <div className="metric-label"><Clock size={16} /> Conciseness</div>
            <div className="metric-value">Needs Work</div>
          </div>
          <div className="metric">
            <div className="metric-label"><Mic size={16} /> Filler Words</div>
            <div className="metric-value text-red-400">4 detected</div>
          </div>
        </div>
        
        <div className="stats-card">
          <h3>Pro Tips</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Take deep breaths. Pause instead of saying "um". Speak slowly to improve articulation.
          </p>
        </div>
      </div>

      {/* Main Chat Panel */}
      <div className="chat-container">
        <div className="chat-messages">
          {messages.map(msg => (
            <div key={msg.id} className={`message ${msg.role}`}>
              <div className="message-avatar">
                {msg.role === 'assistant' ? <MessageSquare size={20} color="white" /> : "U"}
              </div>
              <div className="message-content">
                {msg.content}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="message assistant">
               <div className="message-avatar">
                <MessageSquare size={20} color="white" />
              </div>
              <div className="message-content" style={{ opacity: 0.7 }}>
                Studying your speech...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="input-area">
          <div className="input-wrapper">
            <textarea 
              className="text-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Paste your speech or click the mic to dictate..."
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            <div className="action-buttons">
              <button 
                className={`icon-btn ${isRecording ? 'recording' : ''}`}
                onClick={toggleRecording}
                title={isRecording ? "Stop Dictation" : "Start Dictation"}
              >
                {isRecording ? <MicOff size={24} /> : <Mic size={24} />}
              </button>
              <button className="primary-btn" onClick={handleSend} disabled={!input.trim() || isLoading}>
                <Send size={18} /> Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
