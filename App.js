import React, { useState, createContext, useContext, useEffect } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";

// ================= CONTEXT =================
const AppContext = createContext();

const AppProvider = ({ children }) => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [promptText, setPromptText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState(null);
  const [downloadProgress, setDownloadProgress] = useState(0);

  return (
    <AppContext.Provider
      value={{
        selectedImage,
        setSelectedImage,
        promptText,
        setPromptText,
        isProcessing,
        setIsProcessing,
        generatedVideo,
        setGeneratedVideo,
        downloadProgress,
        setDownloadProgress,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

// ================= AI SERVICE =================
const aiService = {
  async generateVideo() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          videoUrl:
            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        });
      }, 5000);
    });
  },
};

// ================= HOME =================
const Home = () => {
  const {
    selectedImage,
    setSelectedImage,
    promptText,
    setPromptText,
    setGeneratedVideo,
    setIsProcessing,
  } = useContext(AppContext);

  const navigate = useNavigate();

  const presets = [
    "Cinematic",
    "Hyper Realistic",
    "Anime Style",
    "Slow Motion",
    "Rain Effect",
    "Night Scene",
  ];

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(URL.createObjectURL(file));
    }
  };

  const generateVideo = async () => {
    if (!selectedImage || !promptText) {
      alert("Please upload image & enter prompt");
      return;
    }

    setIsProcessing(true);
    const result = await aiService.generateVideo();
    setGeneratedVideo(result);
    navigate("/processing");
  };

  return (
    <div className="container">
      <h1>🎬 PhotoMotion AI</h1>

      <input type="file" onChange={handleImageUpload} />

      {selectedImage && <img src={selectedImage} className="preview" />}

      <textarea
        placeholder="Describe your video..."
        value={promptText}
        onChange={(e) => setPromptText(e.target.value)}
      />

      <div className="presets">
        {presets.map((p, i) => (
          <button key={i} onClick={() => setPromptText(p)}>
            {p}
          </button>
        ))}
      </div>

      <button className="primary" onClick={generateVideo}>
        Generate Video
      </button>
    </div>
  );
};

// ================= PROCESSING =================
const Processing = () => {
  const navigate = useNavigate();
  const { setIsProcessing } = useContext(AppContext);

  useEffect(() => {
    setTimeout(() => {
      setIsProcessing(false);
      navigate("/output");
    }, 2000);
  }, []);

  return (
    <div className="center">
      <h2>Processing... ✨</h2>
    </div>
  );
};

// ================= OUTPUT =================
const Output = () => {
  const { generatedVideo, downloadProgress, setDownloadProgress } =
    useContext(AppContext);

  const downloadVideo = () => {
    setDownloadProgress(0);

    const interval = setInterval(() => {
      setDownloadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  return (
    <div className="container">
      <h2>Your Video</h2>

      <video
        src={generatedVideo?.videoUrl}
        controls
        autoPlay
        loop
        className="video"
      />

      <button onClick={downloadVideo}>
        ⬇️ {downloadProgress ? `${downloadProgress}%` : "Download"}
      </button>

      <a href={generatedVideo?.videoUrl} download>
        Save File
      </a>
    </div>
  );
};

// ================= APP =================
export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/processing" element={<Processing />} />
          <Route path="/output" element={<Output />} />
        </Routes>
      </BrowserRouter>

      {/* SIMPLE STYLES */}
      <style>{`
        body {
          margin: 0;
          font-family: Arial;
          background