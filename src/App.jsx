import { useState } from "react";
import "./index.css";
const API_URL = import.meta.env.VITE_API_URL;
export default function App() {
  const [messages, setMessages] = useState([]);
  const [isSpeaking, setIsSpeaking] = useState(false);

  //  TEXT TO SPEECH 
  const speak = (text) => {
    const speech = new SpeechSynthesisUtterance(text);
    speech.pitch = 1.2;
    speech.rate = 1;
    speech.volume = 1;

    speech.onstart = () => setIsSpeaking(true);
    speech.onend = () => setIsSpeaking(false);

    window.speechSynthesis.speak(speech);
  };

  // STOP SPEAKING 
  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  // HANDLE MICROPHONE 
  const handleVoice = () => {
    const Recognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!Recognition) {
      alert("Your browser does not support speech recognition");
      return;
    }

    const recognition = new Recognition();
    recognition.lang = "en-US";
    recognition.start();

    recognition.onresult = async (e) => {
      const text = e.results[0][0].transcript;

      // Adds user's message
      setMessages((prev) => [...prev, { sender: "user", text }]);

      // Sends to backend
      const res = await fetch(`${API_URL}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text }),
      });

      const data = await res.json();

      // Add bot message
      setMessages((prev) => [...prev, { sender: "bot", text: data.answer }]);

      // Speak answer
      speak(data.answer);
    };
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
      </div>

      {/* Microphone Button */}
      <div className="mic-area">
        <button className="mic-btn" onClick={handleVoice}>🎤</button>
      </div>

      {/* STOP Button (visible only when speaking) */}
      {isSpeaking && (
        <button className="stop-btn" onClick={stopSpeaking}>
          ⛔ Stop
        </button>
      )}
    </div>
  );
}
