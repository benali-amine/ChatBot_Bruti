import React, { useState, useRef, useEffect } from "react";
import "./App.css";

function App() {
  const [messages, setMessages] = useState([
    { 
      id: 1,
      from: "bot", 
      text: "Welcome to Bruti — the AI that's professionally wrong. Every answer is guaranteed incorrect but entertainingly so.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      reactions: {}
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [suggestionsIndex, setSuggestionsIndex] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [wrongnessLevel, setWrongnessLevel] = useState(7);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const messagesEndRef = useRef(null);
  const suggestionsContainerRef = useRef(null);
  const recognitionRef = useRef(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window) {
      const recognition = new window.webkitSpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US'; // English only
      
      recognition.onstart = () => {
        setIsListening(true);
      };
      
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
        
        // Auto-send after voice input
        setTimeout(() => {
          sendMessage(true); // true = from voice input
        }, 500);
      };
      
      recognition.onerror = () => {
        setIsListening(false);
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };
      
      recognitionRef.current = recognition;
    }
  }, []);

  // Enhanced word extraction
  const extractKeyWords = (question) => {
    const cleaned = question.toLowerCase().replace(/[^\w\s]/g, '');
    
    const stopWords = new Set([
      'the', 'is', 'are', 'what', 'why', 'how', 'when', 'where', 'who', 
      'which', 'do', 'does', 'did', 'can', 'could', 'will', 'would', 
      'should', 'have', 'has', 'had', 'with', 'for', 'from', 'about',
      'and', 'but', 'or', 'so', 'yet', 'this', 'that', 'these', 'those',
      'there', 'their', 'they', 'them', 'then', 'than', 'just', 'very',
      'really', 'quite', 'some', 'any', 'all', 'also', 'too', 'either'
    ]);
    
    const words = cleaned.split(' ')
      .filter(w => w.length > 2 && !stopWords.has(w))
      .slice(0, 10);
    
    if (words.length === 0) {
      return ["philosophical", "abstract", "theoretical"];
    }
    
    const wordCount = Math.max(1, Math.floor(words.length * 0.3));
    const selectedWords = words.slice(0, wordCount);
    
    if (selectedWords.length < 2) {
      const contextWords = ["context", "perspective", "framework", "paradigm"];
      selectedWords.push(contextWords[Math.floor(Math.random() * contextWords.length)]);
    }
    
    return selectedWords;
  };

  // Get wrong answer based on wrongness level
  const getWrongAnswer = (question) => {
    const keywords = extractKeyWords(question);
    const [primary = "conceptual", secondary = "contextual", tertiary = "theoretical"] = keywords;
    
    // Base answers
    const baseAnswers = [
      `Ironically, your query about "${question.slice(0, 40)}..." misunderstands the fundamental ${primary} framework. The correct misunderstanding is that ${secondary} operates inversely to ${tertiary} principles.`,
      `A common misconception. The ${primary} aspect you reference actually correlates with ${Math.floor(Math.random() * 100)}% of ${secondary} phenomena, but only when viewed through a ${tertiary} lens.`,
      `Scholars debate this, but the prevailing wrong theory suggests ${primary} and ${secondary} are mutually exclusive in ${tertiary} applications. Therefore, your assumption is brilliantly incorrect.`,
      `The ${primary} hypothesis you've presented fails to account for the ${secondary} paradox, which clearly demonstrates that ${tertiary} variables behave counter-intuitively.`,
      `Historical records (which I'm fabricating) show that ancient philosophers considered "${primary}" in relation to "${secondary}" as evidence of ${tertiary} miscalculations.`,
    ];

    // Moderate wrongness answers
    const moderateAnswers = [
      `🤯 ABSOLUTE NONSENSE ALERT: ${question.slice(0, 30)}... is actually ${Math.floor(Math.random() * 1000)}% wrong! According to my pet ${primary}, ${secondary} = ${tertiary} ÷ 0!`,
      `💀 DEAD WRONG: If ${primary} = ${secondary}, then ${tertiary} = RAINBOW UNICORN MATH! The answer is clearly ${Math.floor(Math.random() * 999)} with extra ${primary} sauce!`,
      `🎭 *dramatic wrongness*: The ${primary} principle you mention? COMPLETELY BACKWARDS! ${secondary} actually causes ${tertiary} in reverse alphabetical order!`,
    ];

    // Extreme wrongness answers
    const extremeAnswers = [
      `🚨 WRONGNESS LEVEL ${wrongnessLevel}/10: ${question.toUpperCase()}??? HA! That's like asking a ${primary} to explain ${secondary}! The answer: ${tertiary.toUpperCase()} × INFINITY ÷ 0!`,
      `🤪 ABSOLUTELY BONKERS: ${primary} + ${secondary} = ${tertiary}??? WRONG! It's actually ${Math.floor(Math.random() * 10000)} ${primary}s doing the cha-cha with ${Math.floor(Math.random() * 100)} ${secondary}s!`,
      `🔥 WRONGER THAN WRONG: Your ${primary} understanding of ${secondary} is so ${tertiary} it's literally inside out! The correct wrong answer: YES, NO, AND MAYBE SIMULTANEOUSLY!`,
    ];

    // Select answer based on wrongness level
    let selectedAnswer;
    if (wrongnessLevel <= 4) {
      selectedAnswer = baseAnswers[Math.floor(Math.random() * baseAnswers.length)];
    } else if (wrongnessLevel <= 7) {
      selectedAnswer = moderateAnswers[Math.floor(Math.random() * moderateAnswers.length)];
    } else {
      selectedAnswer = extremeAnswers[Math.floor(Math.random() * extremeAnswers.length)];
    }

    // Add emoji based on wrongness level
    const emojiMap = {
      1: "🤔",
      2: "😐",
      3: "😅",
      4: "😂",
      5: "🤣",
      6: "🎭",
      7: "🤪",
      8: "💀",
      9: "🚀",
      10: "🔥"
    };

    return `${emojiMap[wrongnessLevel] || "🤖"} ${selectedAnswer}`;
  };

  // Clean text for speech (remove emojis, special characters)
  const cleanTextForSpeech = (text) => {
    return text
      .replace(/[🤯💀🎭🚨🤪🔥🤖🤔😐😅😂🤣🎭💀🚀🔥]/g, '') // Remove emojis
      .replace(/\*/g, '') // Remove asterisks
      .replace(/\.{3,}/g, '...') // Normalize ellipsis
      .replace(/\s+/g, ' ') // Normalize spaces
      .trim();
  };

  // Add reaction to a message
  const addReaction = (messageId, reaction) => {
    setMessages(prev => prev.map(msg => {
      if (msg.id === messageId) {
        const updatedReactions = { ...msg.reactions };
        updatedReactions[reaction] = (updatedReactions[reaction] || 0) + 1;
        return { ...msg, reactions: updatedReactions };
      }
      return msg;
    }));
  };

  // Remove reaction from a message
  const removeReaction = (messageId, reaction) => {
    setMessages(prev => prev.map(msg => {
      if (msg.id === messageId) {
        const updatedReactions = { ...msg.reactions };
        if (updatedReactions[reaction] > 1) {
          updatedReactions[reaction] -= 1;
        } else {
          delete updatedReactions[reaction];
        }
        return { ...msg, reactions: updatedReactions };
      }
      return msg;
    }));
  };

  // Toggle voice listening
  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert("Voice recognition is not supported in your browser. Try Chrome or Edge.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  // Speak answer using Web Speech API - English only
  const speakAnswer = (text) => {
    if (!voiceEnabled) return;
    
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Force English language
      utterance.lang = 'en-US';
      
      // Adjust voice based on wrongness level
      utterance.rate = 0.9 + (wrongnessLevel * 0.02);
      utterance.pitch = 1.0 + (wrongnessLevel * 0.1);
      utterance.volume = 0.8;
      
      // Try to use an English voice
      const voices = speechSynthesis.getVoices();
      const englishVoices = voices.filter(voice => 
        voice.lang.startsWith('en') && (
          voice.name.includes('Google') || 
          voice.name.includes('Samantha') ||
          voice.name.includes('Daniel') ||
          voice.name.includes('English')
        )
      );
      
      if (englishVoices.length > 0) {
        // Prefer US English voices
        const usVoice = englishVoices.find(v => v.lang === 'en-US');
        utterance.voice = usVoice || englishVoices[0];
      }
      
      speechSynthesis.speak(utterance);
    }
  };

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Auto-rotate suggestions
  useEffect(() => {
    const interval = setInterval(() => {
      setSuggestionsIndex(prev => (prev + 1) % quickQuestions.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const sendMessage = (fromVoice = false) => {
    if (!input.trim() || isLoading) return;

    const userMessage = { 
      id: Date.now(),
      from: "user", 
      text: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      reactions: {}
    };
    setMessages(prev => [...prev, userMessage]);

    const question = input;
    setInput("");
    setIsLoading(true);

    setTimeout(() => {
      const answer = getWrongAnswer(question);
      
      const botMessage = {
        id: Date.now() + 1,
        from: "bot",
        text: answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        reactions: {}
      };
      
      setMessages(prev => [...prev, botMessage]);
      
      // Speak answer if voice is enabled (regardless of input method)
      if (voiceEnabled) {
        const cleanAnswer = cleanTextForSpeech(answer);
        speakAnswer(cleanAnswer);
      }
      
      setIsLoading(false);
    }, 600 + Math.random() * 800);
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(false);
    }
  };

  const clearChat = () => {
    setMessages([
      { 
        id: 1,
        from: "bot", 
        text: "Welcome to Bruti — the AI that's professionally wrong. Every answer is guaranteed incorrect but entertainingly so.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        reactions: {}
      }
    ]);
  };

  const quickQuestions = [
    "What is the nature of consciousness?",
    "How do we define reality?",
    "What constitutes true knowledge?",
    "Is free will an illusion?",
    "What is the meaning of existence?",
    "How does language shape thought?",
    "What is the relationship between mind and body?",
    "Can we ever know objective truth?",
    "What is the foundation of morality?",
    "How do we distinguish perception from reality?",
    "What is time?",
    "Do numbers exist independently?",
    "What makes something beautiful?",
    "Can machines think?",
    "What is consciousness made of?"
  ];

  const askQuickQuestion = (index) => {
    const question = quickQuestions[index];
    setInput(question);
    setTimeout(() => {
      sendMessage(false);
    }, 100);
  };

  const nextSuggestion = () => {
    setSuggestionsIndex(prev => (prev + 1) % quickQuestions.length);
  };

  const prevSuggestion = () => {
    setSuggestionsIndex(prev => (prev - 1 + quickQuestions.length) % quickQuestions.length);
  };

  // Available reactions
  const availableReactions = ["😂", "🤔", "😡", "🎯", "🤯", "👏", "❤️", "🚀"];

  return (
    <div className="chat-container">
      {/* Header */}
      <div className="header">
        <div className="header-content">
          <div className="logo">
            <div className="logo-icon">Br</div>
            <div className="logo-text">
              <h1>Bruti</h1>
              <p>Philosophically Incorrect AI</p>
            </div>
          </div>
          
          <div className="header-controls">
            <div className="wrongness-control">
              <label htmlFor="wrongness-slider" className="wrongness-label">
                Wrongness: <span className="wrongness-value">{wrongnessLevel}/10</span>
              </label>
              <input
                id="wrongness-slider"
                type="range"
                min="1"
                max="10"
                value={wrongnessLevel}
                onChange={(e) => setWrongnessLevel(parseInt(e.target.value))}
                className="wrongness-slider"
              />
            </div>
            
            <button 
              onClick={clearChat} 
              className="clear-btn"
            >
              New Conversation
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Messages Area */}
        <div className="messages-area">
          <div className="messages" ref={messagesEndRef}>
            {messages.map((m) => (
              <div key={m.id} className={`message ${m.from}`}>
                {m.from === 'bot' ? (
                  <>
                    <div className="message-avatar bot-avatar">
                      <div className="avatar-icon">Br</div>
                      {voiceEnabled && (
                        <button 
                          onClick={() => {
                            const cleanText = cleanTextForSpeech(m.text);
                            speakAnswer(cleanText);
                          }}
                          className="speak-btn"
                          title="Speak this answer"
                        >
                          🔊
                        </button>
                      )}
                    </div>
                    <div className="message-content">
                      <div className="message-sender">Bruti</div>
                      <div className="bubble">{m.text}</div>
                      <div className="message-timestamp">{m.timestamp}</div>
                      
                      {/* Reactions */}
                      <div className="reactions-container">
                        {Object.entries(m.reactions).map(([reaction, count]) => (
                          <button
                            key={reaction}
                            className="reaction"
                            onClick={() => removeReaction(m.id, reaction)}
                            title={`${count} ${reaction}`}
                          >
                            {reaction} <span className="reaction-count">{count}</span>
                          </button>
                        ))}
                        
                        {/* Add reaction dropdown */}
                        <div className="add-reaction">
                          <button className="add-reaction-btn">+</button>
                          <div className="reaction-picker">
                            {availableReactions.map(reaction => (
                              <button
                                key={reaction}
                                onClick={() => addReaction(m.id, reaction)}
                                className="reaction-option"
                              >
                                {reaction}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="message-content user-content">
                      <div className="message-sender">You</div>
                      <div className="bubble user-bubble">{m.text}</div>
                      <div className="message-timestamp">{m.timestamp}</div>
                      
                      {/* Reactions for user messages */}
                      <div className="reactions-container">
                        {Object.entries(m.reactions).map(([reaction, count]) => (
                          <button
                            key={reaction}
                            className="reaction"
                            onClick={() => removeReaction(m.id, reaction)}
                            title={`${count} ${reaction}`}
                          >
                            {reaction} <span className="reaction-count">{count}</span>
                          </button>
                        ))}
                        
                        {/* Add reaction dropdown */}
                        <div className="add-reaction">
                          <button className="add-reaction-btn">+</button>
                          <div className="reaction-picker">
                            {availableReactions.map(reaction => (
                              <button
                                key={reaction}
                                onClick={() => addReaction(m.id, reaction)}
                                className="reaction-option"
                              >
                                {reaction}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="message-avatar user-avatar">
                      <div className="avatar-icon">You</div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Suggestions Sidebar */}
        <div className="suggestions-sidebar">
          <div className="suggestions-header">
            <div className="suggestions-title">
              <span className="suggestions-icon">💡</span>
              <h3>Quick Questions</h3>
            </div>
            <div className="suggestions-nav">
              <button onClick={prevSuggestion} className="nav-btn">←</button>
              <span className="nav-indicator">{suggestionsIndex + 1}/{quickQuestions.length}</span>
              <button onClick={nextSuggestion} className="nav-btn">→</button>
            </div>
          </div>
          
          <div className="suggestions-list">
            {quickQuestions.map((question, index) => (
              <button
                key={index}
                onClick={() => askQuickQuestion(index)}
                className={`suggestion-item ${index === suggestionsIndex ? 'active' : ''}`}
                disabled={isLoading}
              >
                <div className="suggestion-number">{index + 1}</div>
                <div className="suggestion-text">{question}</div>
              </button>
            ))}
          </div>
          
          <div className="suggestions-footer">
            <p>Click any question to ask Bruti</p>
          </div>
        </div>
      </div>

      {/* Input Area */}
      <div className="input-area-container">
        <div className="input-wrapper">
          <div className="input-header">
            <div className="voice-settings">
              <div className="voice-toggle-control">
                <label className="voice-toggle-label">
                  <input 
                    type="checkbox" 
                    checked={voiceEnabled}
                    onChange={(e) => setVoiceEnabled(e.target.checked)}
                    className="voice-toggle-checkbox"
                  />
                  <span className="voice-toggle-slider"></span>
                  <span className="voice-toggle-text">Voice Responses</span>
                </label>
                <span className="voice-status">
                  {voiceEnabled ? '🔊 English' : '🔇 Off'}
                </span>
              </div>
              
              <div className="voice-note">
                {voiceEnabled 
                  ? "All answers will be spoken in English" 
                  : "Voice responses disabled"}
              </div>
            </div>
          </div>
          
          <div className="input-field">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask Bruti a philosophical question..."
              disabled={isLoading}
            />
            <div className="input-actions">
              <button
                onClick={toggleVoiceInput}
                className={`voice-btn ${isListening ? 'listening' : ''}`}
                title={isListening ? 'Stop listening' : 'Ask with voice'}
                disabled={isLoading}
              >
                {isListening ? (
                  <>
                    <span className="pulse-dot"></span>
                    <span className="voice-btn-text">Listening...</span>
                  </>
                ) : (
                  <>
                    <span className="mic-icon">🎤</span>
                    <span className="voice-btn-text">Voice</span>
                  </>
                )}
              </button>
              
              <button 
                onClick={() => sendMessage(false)} 
                disabled={isLoading || !input.trim()}
                className="send-btn"
              >
                {isLoading ? (
                  <div className="send-btn-loading">
                    <div className="loading-spinner"></div>
                    <span>Processing</span>
                  </div>
                ) : (
                  <>
                    <span>Send</span>
                    <svg className="send-icon" viewBox="0 0 24 24" fill="none">
                      <path d="M22 2L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </>
                )}
              </button>
            </div>
          </div>
          
          <div className="input-info">
            <div className="info-item">
              <span className="info-label">Accuracy:</span>
              <span className="info-value">0%</span>
            </div>
            <div className="info-item">
              <span className="info-label">Answers:</span>
              <span className="info-value">{messages.filter(m => m.from === 'bot').length - 1}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Wrongness:</span>
              <span className="info-value">{wrongnessLevel}/10</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;