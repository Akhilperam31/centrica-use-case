import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User } from 'lucide-react';

export default function Chatbot() {
  const [messages, setMessages] = useState([
    { role: 'bot', content: 'Hi, I am your service assistant. Can I know your issue description?' }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [step, setStep] = useState(1); 
  const [issueDescription, setIssueDescription] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const addMessage = (role, content) => {
    setMessages(prev => [...prev, { role, content }]);
  };

  const handleSend = async (overrideMsg = null) => {
    const userMsg = overrideMsg !== null ? overrideMsg : inputVal.trim();
    if (!userMsg && step !== 4) return;
    
    // Process the input
    if (userMsg) {
      addMessage('user', userMsg);
    }
    setInputVal('');

    if (step === 1) {
      setIssueDescription(userMsg);
      setStep(2);
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        addMessage('bot', 'Got it. Can you give me the serial number of your product?');
      }, 500);
      return;
    }

    if (step === 2) {
      setSerialNumber(userMsg);
      setStep(3);
      setIsTyping(true);
      
      try {
        const response = await fetch('http://localhost:8001/api/incident', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            issue_description: issueDescription,
            product_serial_number: userMsg,
            consent_given: false
          }) // Initial check without consent
        });
        
        const data = await response.json();
        setIsTyping(false);

        if (!response.ok) {
          addMessage('bot', `I'm sorry, there was an error processing your request: ${data.detail || data.error}`);
          setStep(1); // Reset
          return;
        }

        // Show AI's diagnostic breakdown
        addMessage('bot', data.display_text);

        if (data.status === 'consent_required') {
          setStep(4);
          setIsTyping(true);
          setTimeout(() => {
            setIsTyping(false);
            addMessage('bot', data.message);
          }, 600);
        } else if (data.status === 'success') {
          setStep(5);
          setIsTyping(true);
          setTimeout(() => {
            setIsTyping(false);
            addMessage('bot', `Incident securely logged as ${data.service_type} service!\n${data.suggested_skills}`);
          }, 600);
        }
      } catch (err) {
        setIsTyping(false);
        addMessage('bot', 'Network error connecting to the backend. Is the Python server running on port 8001?');
        setStep(1); 
      }
      return;
    }

    if (step === 4) {
      // The user clicked yes/no
      const consent = userMsg.toLowerCase();
      if (consent === 'yes' || consent === 'y') {
        setStep(3); // Temporary holding step
        setIsTyping(true);
        try {
          const response = await fetch('http://localhost:8001/api/incident', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              issue_description: issueDescription,
              product_serial_number: serialNumber,
              consent_given: true // Submitting WITH consent constraint unlocked!
            })
          });
          const data = await response.json();
          setIsTyping(false);
          
          if (!response.ok) {
            addMessage('bot', `Error processing consent constraints: ${data.detail || data.error}`);
            setStep(1);
            return;
          }
          
          setStep(5);
          addMessage('bot', `Incident securely logged as ${data.service_type} service!\n${data.suggested_skills}`);
          
        } catch (err) {
            setIsTyping(false);
            addMessage('bot', 'Network error connecting to the backend.');
        }
      } else {
        setStep(5);
        addMessage('bot', 'Thank you for contacting us. Good day.');
      }
      return;
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative overflow-hidden">
      {/* Dynamic Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 shadow-sm flex items-center z-10 sticky top-0">
        <div className="h-10 w-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mr-3 ring-2 ring-white/10">
          <Bot size={22} className="text-white drop-shadow" />
        </div>
        <div>
          <h1 className="font-semibold text-[17px] leading-tight flex items-center gap-1.5">
            Service Assistant
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_rgba(74,222,128,1)]"></div>
          </h1>
          <p className="text-blue-100 text-xs font-medium">Centrica Chatbot AI</p>
        </div>
      </div>

      {/* Main Chat Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 pb-24 touch-pan-y">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up`} style={{ animationFillMode: 'both' }}>
            {msg.role === 'bot' && (
              <div className="flex-shrink-0 mr-2.5 mt-1 bg-white shadow-sm ring-1 ring-slate-100 rounded-full h-8 w-8 flex items-center justify-center text-indigo-600">
                <Bot size={15} />
              </div>
            )}
            
            <div 
              className={`max-w-[78%] rounded-[20px] px-4 py-3 whitespace-pre-wrap text-[15px] leading-relaxed shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-sm' 
                  : 'bg-white text-slate-800 border border-slate-100/60 rounded-tl-sm'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        
        {/* Animated Typing Indicator */}
        {isTyping && (
          <div className="flex justify-start animate-fade-in-up">
            <div className="flex-shrink-0 mr-2.5 mt-1 bg-white shadow-sm ring-1 ring-slate-100 rounded-full h-8 w-8 flex items-center justify-center text-indigo-600">
              <Bot size={15} />
            </div>
            <div className="bg-white border text-slate-400 border-slate-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm flex items-center space-x-1.5 h-[46px]">
              <div className="w-1.5 h-1.5 bg-slate-400/80 rounded-full animate-bounce" style={{ animationDelay: '0ms', animationDuration: '0.8s' }} />
              <div className="w-1.5 h-1.5 bg-slate-400/80 rounded-full animate-bounce" style={{ animationDelay: '150ms', animationDuration: '0.8s' }} />
              <div className="w-1.5 h-1.5 bg-slate-400/80 rounded-full animate-bounce" style={{ animationDelay: '300ms', animationDuration: '0.8s' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} className="h-2" />
      </div>

      {/* Persistent Input Deck */}
      <div className="bg-white/95 backdrop-blur-md border-t border-slate-100 p-4 w-full absolute bottom-0 shadow-[0_-10px_40px_rgba(0,0,0,0.03)] z-50">
        {step === 4 ? (
          <div className="flex space-x-3 w-full animate-fade-in-up">
            <button 
              onClick={() => handleSend('Yes')}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3.5 px-4 rounded-xl transition-all shadow-sm ring-1 ring-black/5 hover:shadow-md active:scale-[0.98]"
            >
              Yes, proceed
            </button>
            <button 
              onClick={() => handleSend('No')}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-3.5 px-4 rounded-xl transition-all ring-1 ring-slate-200 hover:border-slate-300 active:scale-[0.98]"
            >
              No, cancel
            </button>
          </div>
        ) : step < 5 ? (
          <div className="flex bg-slate-50 hover:bg-slate-100 transition-colors rounded-[24px] border border-slate-200 p-1.5 focus-within:bg-white focus-within:ring-[3px] focus-within:ring-blue-500/20 focus-within:border-blue-500">
            <input 
              type="text" 
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={step === 1 ? "Describe your issue..." : "Enter product serial..."}
              className="flex-1 bg-transparent border-none focus:outline-none px-4 text-[15px] placeholder-slate-400 text-slate-800"
              disabled={isTyping}
              autoFocus
            />
            <button 
              id="send-btn"
              onClick={handleSend}
              disabled={!inputVal.trim() || isTyping}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white p-2.5 rounded-full transition-all flex items-center justify-center w-10 h-10 shadow-sm active:scale-[0.95]"
            >
              <Send size={17} className={inputVal.trim() && !isTyping ? "ml-0.5" : ""} />
            </button>
          </div>
        ) : (
          <div className="text-center text-sm font-medium text-slate-400 py-3 flex flex-col items-center justify-center animate-fade-in-up">
            <div className="h-1 w-12 bg-slate-200 rounded-full mb-3" />
            Session Closed. Refresh page to restart.
          </div>
        )}
      </div>
    </div>
  );
}
