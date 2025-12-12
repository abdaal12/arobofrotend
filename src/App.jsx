import { useState, useRef, useEffect } from "react";
import "./index.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function App() {
  const [messages, setMessages] = useState([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  // AUTO SCROLL TO BOTTOM WHEN MESSAGE ADDED
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // INIT SPEECH RECOGNITION (ON FIRST CLICK ONLY)
  const initRecognition = () => {
    if (recognitionRef.current) return;

    const Recognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!Recognition) {
      alert("Your browser does not support speech recognition");
      return;
    }

    const recognition = new Recognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = async (e) => {
      const text = e.results[0][0].transcript;

      setMessages((prev) => [...prev, { sender: "user", text }]);
      setIsListening(false);

      // Send to backend
      try {
        const res = await fetch(`${API_URL}/ask`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: text }),
        });

        const data = await res.json();
        setMessages((prev) => [...prev, { sender: "bot", text: data.answer }]);
        speak(data.answer);
      } catch (err) {
        console.log("API error:", err);
      }
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
  };

  // TEXT TO SPEECH
  const speak = (text) => {
    const speech = new SpeechSynthesisUtterance(text);
    speech.pitch = 1.1;
    speech.rate = 1;
    speech.volume = 1;

    speech.onstart = () => setIsSpeaking(true);
    speech.onend = () => setIsSpeaking(false);

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const startListening = () => {
    stopSpeaking();
    initRecognition();

    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch (e) {
      console.log("Mic restart blocked:", e);
    }
  };

  return (
    <div className="chat-container">
      <h1 className="title">ARobo 🤖</h1>

      <div className="messages">
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.sender}`}>
            {m.text}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* MIC BUTTON */}
      <div className="mic-area">
        <button
          className={`mic-btn ${isListening ? "listening" : ""}`}
          onClick={startListening}
        >
          🎤
        </button>
      </div>

      {/* STOP SPEAKING */}
      {isSpeaking && (
        <button className="stop-btn" onClick={stopSpeaking}>
          ⛔ Stop
        </button>
      )}
    </div>
  );
}
