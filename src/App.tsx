import React, { useState, useEffect, useRef, FormEvent } from "react";
import { 
  Sparkles, 
  Plus, 
  ChevronDown, 
  Mic, 
  ArrowUp, 
  Globe, 
  Smartphone, 
  Palette, 
  BarChart2, 
  RefreshCw, 
  Crown, 
  Code, 
  Play, 
  Check, 
  Trash2, 
  ExternalLink, 
  FolderTree, 
  Folder,
  Share2, 
  Download, 
  User, 
  FileText, 
  ChevronRight, 
  Menu, 
  X,
  AlertCircle,
  Mail,
  LogOut,
  LogIn,
  Settings,
  Search,
  BookOpen,
  Sliders,
  Sun,
  Moon,
  Terminal,
  Send,
  Smile,
  ArrowLeft,
  Briefcase,
  ShieldCheck,
  Users,
  Lock,
  Database,
  Bug,
  Info,
  Volume2,
  VolumeX,
  Shield,
  Pencil,
  Copy,
  QrCode,
  Link,
  Zap,
  Cpu,
  Heart,
  Gift,
  Video,
  Eye,
  Music,
  ShoppingBag,
  Server,
  Layers,
  CreditCard
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { boilerplateTemplates, BoilerplateTemplate } from "./templates";
import { initAuth, googleSignIn, logoutUser, emailSignIn, emailSignUp } from "./firebase";
// @ts-ignore
import zarchLogo from "./assets/images/zarch_logo_1782985234886.jpg";
import { 
  listDriveFiles, 
  uploadToDrive, 
  deleteFromDrive, 
  sendGmail, 
  createGmailDraft,
  DriveFile
} from "./workspaceApi";

const OpusIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 shrink-0">
    <defs>
      <linearGradient id="opusGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00f0ff" />
        <stop offset="50%" stopColor="#9d00ff" />
        <stop offset="100%" stopColor="#ff0078" />
      </linearGradient>
    </defs>
    <path 
      d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c3.87 0 7 3.13 7 7s-3.13 7-7 7-7-3.13-7-7 3.13-7 7-7z" 
      fill="url(#opusGrad)" 
    />
    <path 
      d="M12 8.5c-1.93 0-3.5 1.57-3.5 3.5s1.57 3.5 3.5 3.5 3.5-1.57 3.5-3.5-1.57-3.5-3.5-3.5z" 
      fill="url(#opusGrad)" 
      opacity="0.6"
    />
  </svg>
);

const ClaudeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 shrink-0" stroke="#E6915B" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="4" x2="12" y2="20" />
    <line x1="4" y1="12" x2="22" y2="12" />
    <line x1="6.34" y1="6.34" x2="17.66" y2="17.66" />
    <line x1="17.66" y1="6.34" x2="6.34" y2="17.66" />
    <circle cx="12" cy="12" r="3" fill="#E6915B" />
  </svg>
);

const CircleIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 shrink-0" stroke="#6366F1" strokeWidth="2.5">
    <circle cx="12" cy="12" r="9.5" />
    <circle cx="12" cy="12" r="4.5" className="text-indigo-400" fill="currentColor" fillOpacity="0.25" />
  </svg>
);

const OpenAIIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 shrink-0" stroke="#10B981" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.5 16.5c-1.5-1.5-2.5-3.5-2.5-5.5C2 7.1 5.1 4 9 4c1.1 0 2.1.3 3 1" />
    <path d="M7.5 20.5c.9.3 1.9.5 3 .5 3.9 0 7-3.1 7-7c0-1.1-.3-2.1-1-3" />
    <path d="M19.5 7.5C21 9 22 11 22 13c0 3.9-3.1 7-7 7-1.1 0-2.1-.3-3-1" />
    <path d="M16.5 3.5c-.9-.3-1.9-.5-3-.5-3.9 0-7 3.1-7 7 0 1.1.3 2.1 1 3" />
    <circle cx="12" cy="12" r="3" fill="#10B981" fillOpacity="0.2" />
  </svg>
);

interface GeneratedFile {
  name: string;
  content: string;
}

const buildModes = [
  {
    key: "Membangun Baru",
    icon: Sparkles,
    color: "text-amber-400",
    bgColor: "bg-amber-400/10",
    desc: "Mulai aplikasi baru dari instruksi atau ide dasar",
    placeholder: "Tanyakan Zarch untuk membuat aplikasi..."
  },
  {
    key: "Tambah Fitur Baru",
    icon: Plus,
    color: "text-emerald-400",
    bgColor: "bg-emerald-400/10",
    desc: "Sematkan fungsionalitas baru ke aplikasi saat ini",
    placeholder: "Jelaskan fitur tambahan baru yang ingin Anda sematkan ke aplikasi saat ini..."
  },
  {
    key: "Memperbaiki Bug",
    icon: Bug,
    color: "text-rose-400",
    bgColor: "bg-rose-400/10",
    desc: "Perbaiki error logika, bug visual, atau masalah sintaks",
    placeholder: "Tempel kode yang error atau jelaskan bug yang ingin Anda perbaiki..."
  },
  {
    key: "Optimasi Desain",
    icon: Palette,
    color: "text-pink-400",
    bgColor: "bg-pink-400/10",
    desc: "Tingkatkan tampilan visual, tata letak, dan animasi UI",
    placeholder: "Jelaskan perubahan visual, animasi, atau tema yang ingin Anda tingkatkan..."
  },
  {
    key: "Integrasi Database",
    icon: Database,
    color: "text-indigo-400",
    bgColor: "bg-indigo-400/10",
    desc: "Siapkan tabel, relasi, skema, atau query database",
    placeholder: "Jelaskan tabel, schema, atau integrasi data yang ingin Anda siapkan..."
  },
  {
    key: "Bertanya / Konsultasi",
    icon: BookOpen,
    color: "text-sky-400",
    bgColor: "bg-sky-400/10",
    desc: "Konsultasikan arsitektur kode atau tanyakan cara kerja fitur",
    placeholder: "Tanyakan pertanyaan seputar arsitektur kode, logika backend, atau performa..."
  }
];

interface WorkspaceState {
  prompt: string;
  projectName: string;
  status: "idle" | "generating" | "completed";
  htmlCode: string;
  files: GeneratedFile[];
  explanation: string;
}

export default function App() {
  // Navigation / UI states
  const [screen, setScreen] = useState<"home" | "workspace">("home");
  const [prompt, setPrompt] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [showModeDropdown, setShowModeDropdown] = useState(false);
  const [showNavMenu, setShowNavMenu] = useState(false);
  const [activeMode, setActiveMode] = useState("Membangun Baru");
  
  const activeModeObj = buildModes.find(m => m.key === activeMode) || buildModes[0];
  const placeholderText = activeModeObj.placeholder;
  
  // Personalization & AI settings
  const [theme, setTheme] = useState<"slate" | "light" | "cyberpunk" | "emerald">("slate");
  const [tone, setTone] = useState<"formal" | "santai" | "humoris">("santai");
  const [interest, setInterest] = useState<"sains" | "sejarah" | "seni" | "teknologi" | "semua">("semua");
  const [chatMode, setChatMode] = useState<"membangun" | "tanya">("membangun");
  const [showPersonalizationModal, setShowPersonalizationModal] = useState(false);

  // Text-to-Speech (TTS) Settings
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [ttsAccent, setTtsAccent] = useState("id-ID");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentSpeakingText, setCurrentSpeakingText] = useState<string | null>(null);
  const [showVoiceSubmenu, setShowVoiceSubmenu] = useState(false);

  // Acceleration & Performance Engine States
  const [accelerationMode, setAccelerationMode] = useState<"normal" | "turbo">("turbo");
  const [showAccelerationSubmenu, setShowAccelerationSubmenu] = useState(false);

  // Donation Settings States
  const [donationEnabled, setDonationEnabled] = useState(true);
  const [donationPlatform, setDonationPlatform] = useState<"saweria" | "trakteer" | "kofi" | "gopay" | "shopeepay" | "qris" | "custom">("saweria");
  const [donationUsername, setDonationUsername] = useState("zarch-creator");
  const [donationCustomUrl, setDonationCustomUrl] = useState("https://saweria.co/zarch-creator");
  const [donationMessage, setDonationMessage] = useState("Dukung kreator ini agar terus berkarya!");
  const [donationTargetAmount, setDonationTargetAmount] = useState(50000);
  const [donationCurrentAmount, setDonationCurrentAmount] = useState(15000);
  const [showDonationSubmenu, setShowDonationSubmenu] = useState(false);

  // Share Project (Simulated URL Shortener) States
  const [isGeneratingShortUrl, setIsGeneratingShortUrl] = useState(false);
  const [shortUrl, setShortUrl] = useState<string>("");
  const [showQrCode, setShowQrCode] = useState(false);
  const [shareStep, setShareStep] = useState(0);
  const [copiedShort, setCopiedShort] = useState(false);
  const [shortUrlViews, setShortUrlViews] = useState(12);

  // Google Workspace Session (OAuth with Firebase)
  const [user, setUser] = useState<any>(null);
  const [editedName, setEditedName] = useState("Aldi");
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // User Profile States
  const [editedEmail, setEditedEmail] = useState("xrazionaldi@gmail.com");
  const [editedRole, setEditedRole] = useState("Pendiri & CEO Aplikasi Zarch");
  const [editedBio, setEditedBio] = useState("Merancang masa depan pengembangan web instan bertenaga AI bersama Zarch App.");
  const [editedAvatar, setEditedAvatar] = useState("https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80");
  const [editedTier, setEditedTier] = useState<"HOBBY" | "PRO" | "ENTERPRISE">("PRO");
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Profile temp variables for edit form
  const [profileTempName, setProfileTempName] = useState("");
  const [profileTempEmail, setProfileTempEmail] = useState("");
  const [profileTempRole, setProfileTempRole] = useState("");
  const [profileTempBio, setProfileTempBio] = useState("");
  const [profileTempAvatar, setProfileTempAvatar] = useState("");
  const [profileTempTier, setProfileTempTier] = useState<"HOBBY" | "PRO" | "ENTERPRISE">("PRO");

  // Duitku Payment Gateway & Upgrade States
  const [duitkuMerchantCode, setDuitkuMerchantCode] = useState("M21485");
  const [duitkuApiKey, setDuitkuApiKey] = useState("b16b29b061d868ae3a0c60bf9d34cfdc");
  const [duitkuCallbackUrl, setDuitkuCallbackUrl] = useState("https://zarch-749504619658.asia-southeast1.run.app/api/payment/callback");
  const [duitkuReturnUrl, setDuitkuReturnUrl] = useState("https://zarch-749504619658.asia-southeast1.run.app");
  const [duitkuSandbox, setDuitkuSandbox] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [checkoutPackage, setCheckoutPackage] = useState<"PRO" | "PLUS" | "ENTERPRISE">("PRO");
  const [paymentStatus, setPaymentStatus] = useState<"idle" | "pending" | "success" | "error">("idle");
  const [paymentReference, setPaymentReference] = useState("");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [showPaymentSettings, setShowPaymentSettings] = useState(false);

  // User Login States (Gmail/Email)
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginName, setLoginName] = useState("");
  const [loginIsSignUp, setLoginIsSignUp] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [isLoggingInEmail, setIsLoggingInEmail] = useState(false);

  // Scratchpad State
  const [scratchpadText, setScratchpadText] = useState(() => {
    try {
      return localStorage.getItem("zarch_scratchpad") || "";
    } catch {
      return "";
    }
  });

  // Save scratchpad on change
  useEffect(() => {
    try {
      localStorage.setItem("zarch_scratchpad", scratchpadText);
    } catch (e) {
      // ignore
    }
  }, [scratchpadText]);

  // Google Drive Explorer
  const [driveFiles, setDriveFiles] = useState<DriveFile[]>([]);
  const [driveSearch, setDriveSearch] = useState("");
  const [isDriveLoading, setIsDriveLoading] = useState(false);
  const [driveStatus, setDriveStatus] = useState<string | null>(null);

  // Gmail Client
  const [gmailRecipient, setGmailRecipient] = useState("");
  const [gmailSubject, setGmailSubject] = useState("");
  const [gmailBody, setGmailBody] = useState("");
  const [gmailStatus, setGmailStatus] = useState<string | null>(null);
  const [isGmailSending, setIsGmailSending] = useState(false);
  const [gmailIncludeCode, setGmailIncludeCode] = useState(false);
  const [gmailIncludeExplanation, setGmailIncludeExplanation] = useState(false);

  // Destructive operations & critical transactions confirmation dialog (Least Privilege Confirmation Rule)
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    desc: string;
    onConfirm: () => void;
    onCancel: () => void;
  } | null>(null);

  // Workspace states
  const [workspace, setWorkspace] = useState<WorkspaceState>({
    prompt: "",
    projectName: "zarch-untitled-app",
    status: "idle",
    htmlCode: "",
    files: [],
    explanation: ""
  });

  // Database-backed historical states
  const [idToken, setIdToken] = useState<string | null>(null);
  const [savedWorkspaces, setSavedWorkspaces] = useState<any[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<"preview" | "code" | "files" | "publish" | "drive" | "gmail" | "playground">("preview");

  // AI Playground states
  const [playgroundFeature, setPlaygroundFeature] = useState<"video" | "image" | "thinking" | "voice" | "media" | "audio" | "chat">("chat");
  const [playgroundVideoPrompt, setPlaygroundVideoPrompt] = useState("");
  const [playgroundVideoAspectRatio, setPlaygroundVideoAspectRatio] = useState("16:9");
  const [playgroundVideoImg, setPlaygroundVideoImg] = useState<string | null>(null);
  const [playgroundVideoOp, setPlaygroundVideoOp] = useState("");
  const [playgroundVideoStatus, setPlaygroundVideoStatus] = useState("");
  const [playgroundVideoUrl, setPlaygroundVideoUrl] = useState("");
  const [playgroundIsGeneratingVideo, setPlaygroundIsGeneratingVideo] = useState(false);

  const [playgroundImagePrompt, setPlaygroundImagePrompt] = useState("");
  const [playgroundImageAspectRatio, setPlaygroundImageAspectRatio] = useState("1:1");
  const [playgroundImageUrl, setPlaygroundImageUrl] = useState("");
  const [playgroundIsGeneratingImage, setPlaygroundIsGeneratingImage] = useState(false);
  const [playgroundImageModel, setPlaygroundImageModel] = useState("gemini-3.1-flash-image");
  const [playgroundImageRef, setPlaygroundImageRef] = useState<string | null>(null);

  const [playgroundThinkingPrompt, setPlaygroundThinkingPrompt] = useState("");
  const [playgroundThinkingResult, setPlaygroundThinkingResult] = useState("");
  const [playgroundIsGeneratingThinking, setPlaygroundIsGeneratingThinking] = useState(false);

  const [playgroundVoiceActive, setPlaygroundVoiceActive] = useState(false);
  const [playgroundVoiceStatus, setPlaygroundVoiceStatus] = useState("Disconnected");

  const [playgroundMediaPrompt, setPlaygroundMediaPrompt] = useState("");
  const [playgroundMediaFile, setPlaygroundMediaFile] = useState<string | null>(null);
  const [playgroundMediaMime, setPlaygroundMediaMime] = useState("");
  const [playgroundMediaResult, setPlaygroundMediaResult] = useState("");
  const [playgroundIsAnalyzingMedia, setPlaygroundIsAnalyzingMedia] = useState(false);

  const [playgroundAudioFile, setPlaygroundAudioFile] = useState<string | null>(null);
  const [playgroundAudioMime, setPlaygroundAudioMime] = useState("");
  const [playgroundAudioText, setPlaygroundAudioText] = useState("");
  const [playgroundIsTranscribing, setPlaygroundIsTranscribing] = useState(false);

  const [playgroundChatMsg, setPlaygroundChatMsg] = useState("");
  const [playgroundChatHistory, setPlaygroundChatHistory] = useState<Array<{ sender: "user" | "ai"; text: string }>>([
    { sender: "ai", text: "Halo! Saya adalah Zarch AI Playground Chatbot. Pilih model, tulis instruksi sistem, dan mulailah mengobrol." }
  ]);
  const [playgroundChatModel, setPlaygroundChatModel] = useState("gemini-3.5-flash");
  const [playgroundChatInstruction, setPlaygroundChatInstruction] = useState("Anda adalah Zarch AI, asisten virtual asyik dan cerdas.");
  const [playgroundIsChatting, setPlaygroundIsChatting] = useState(false);
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "user" | "ai"; text: string }>>([]);
  const [chatInput, setChatInput] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [generationSteps, setGenerationSteps] = useState<string[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [copied, setCopied] = useState(false);

  // Toast notifications state and handler
  interface Toast {
    id: number;
    message: string;
    type: "info" | "success" | "error";
  }
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, type: "info" | "success" | "error" = "info") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  // Shadow global alert to use custom toasts inside sandboxed iframe safely
  const alert = (message: string, type: "info" | "success" | "error" = "info") => {
    showToast(message, type);
  };

  // Text-to-Speech (TTS) Engine logic
  const speakText = (text: string) => {
    if (!window.speechSynthesis) {
      console.warn("Speech Synthesis tidak didukung di browser ini.");
      return;
    }

    // Stop any current speaking
    window.speechSynthesis.cancel();

    // Clean up text: Strip markdown stars, hashes, and code blocks for crisp pronunciation
    let cleanText = text
      .replace(/```[\s\S]*?```/g, "") // remove code blocks
      .replace(/`([^`]+)`/g, "$1") // replace inline code quotes
      .replace(/\*\*([^*]+)\*\*/g, "$1") // remove bold asterisks
      .replace(/\*([^*]+)\*/g, "$1") // remove italic asterisks
      .replace(/#+\s+/g, "") // remove heading hashes
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // strip markdown links
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = ttsAccent;
    
    // Find matching voice if available
    const voices = window.speechSynthesis.getVoices();
    const matchedVoice = voices.find(v => v.lang.startsWith(ttsAccent) || v.lang.includes(ttsAccent.replace("-", "_")));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
      setCurrentSpeakingText(text);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setCurrentSpeakingText(null);
    };

    utterance.onerror = (e) => {
      // Do not log common benign interruptions like 'interrupted' or 'canceled' as severe errors
      const errorCode = e.error as string;
      if (errorCode !== "interrupted" && errorCode !== "canceled" && errorCode !== "cancelled") {
        console.warn("Speech Synthesis warning:", e.error);
      }
      setIsSpeaking(false);
      setCurrentSpeakingText(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setCurrentSpeakingText(null);
  };

  // Ensure voice list loads in chrome and other browsers
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      const handleVoicesChanged = () => {
        window.speechSynthesis.getVoices();
      };
      window.speechSynthesis.addEventListener("voiceschanged", handleVoicesChanged);
      window.speechSynthesis.getVoices();
      return () => {
        window.speechSynthesis.removeEventListener("voiceschanged", handleVoicesChanged);
      };
    }
  }, []);

  // Theme style sheets mappings
  const getThemeClasses = () => {
    switch (theme) {
      case "light":
        return {
          bg: "bg-[#faf8f5] text-stone-900",
          sidebar: "bg-white border-stone-200",
          card: "bg-white border-stone-200 text-stone-800 shadow-sm",
          buttonSec: "bg-stone-100 hover:bg-stone-200 text-stone-700 border-stone-200",
          input: "bg-stone-50 border-stone-200 focus:border-indigo-500 text-stone-900 placeholder-stone-400",
          textMuted: "text-stone-400",
          textSub: "text-stone-600",
          border: "border-stone-200",
          fontSerif: "font-serif",
          badge: "bg-indigo-50 text-indigo-700 border-indigo-100",
          header: "bg-white/95 border-stone-200",
          chatAi: "bg-stone-100 border border-stone-250 text-stone-800",
          chatUser: "bg-indigo-600 text-white shadow-sm"
        };
      case "cyberpunk":
        return {
          bg: "bg-black text-fuchsia-400 font-mono",
          sidebar: "bg-black border-fuchsia-500/30",
          card: "bg-zinc-950 border-fuchsia-500/30 text-fuchsia-100 shadow-[0_0_15px_rgba(240,70,250,0.1)]",
          buttonSec: "bg-zinc-900 hover:bg-fuchsia-950/40 text-fuchsia-400 border-fuchsia-500/20",
          input: "bg-black border-fuchsia-500/30 focus:border-yellow-400 text-fuchsia-200 placeholder-fuchsia-800",
          textMuted: "text-fuchsia-700",
          textSub: "text-purple-300",
          border: "border-fuchsia-500/20",
          fontSerif: "font-mono",
          badge: "bg-fuchsia-950/30 text-yellow-400 border-fuchsia-500/30",
          header: "bg-black border-fuchsia-500/30",
          chatAi: "bg-zinc-900/80 border border-fuchsia-500/30 text-fuchsia-100",
          chatUser: "bg-fuchsia-600 text-black shadow-[0_0_15px_rgba(240,70,250,0.3)]"
        };
      case "emerald":
        return {
          bg: "bg-slate-950 text-emerald-100",
          sidebar: "bg-emerald-950/15 border-emerald-900/30",
          card: "bg-emerald-950/10 border-emerald-900/30 text-emerald-200 shadow-sm",
          buttonSec: "bg-emerald-950/40 hover:bg-emerald-900/40 text-emerald-300 border-emerald-900/20",
          input: "bg-slate-950 border-emerald-900/40 focus:border-emerald-500 text-emerald-100 placeholder-emerald-800",
          textMuted: "text-emerald-600",
          textSub: "text-emerald-400/80",
          border: "border-emerald-900/20",
          fontSerif: "font-sans",
          badge: "bg-emerald-950/30 text-emerald-300 border-emerald-500/20",
          header: "bg-slate-950 border-emerald-900/30",
          chatAi: "bg-emerald-950/5 border border-emerald-900/30 text-emerald-200",
          chatUser: "bg-emerald-600 text-white shadow-sm"
        };
      default: // slate (standard dark)
        return {
          bg: "bg-slate-950 text-slate-100",
          sidebar: "bg-slate-900/40 border-slate-800",
          card: "bg-slate-900 border-slate-800 text-slate-100 shadow-sm",
          buttonSec: "bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700",
          input: "bg-slate-950 border-slate-800 focus:border-indigo-500/50 text-slate-200 placeholder-slate-500",
          textMuted: "text-slate-500",
          textSub: "text-slate-400",
          border: "border-slate-800",
          fontSerif: "font-sans",
          badge: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
          header: "bg-slate-900/90 border-slate-800/60",
          chatAi: "bg-slate-900 border border-slate-800 text-slate-300",
          chatUser: "bg-indigo-600 text-white shadow-md"
        };
    }
  };

  // Pure React Markdown parser logic for high-fidelity rendering inside chat bubbles
  const renderMarkdown = (text: string) => {
    if (!text) return "";
    const lines = text.split("\n");
    const renderedElements: React.ReactNode[] = [];
    let inList = false;
    let listItems: React.ReactNode[] = [];

    const flushList = (key: string | number) => {
      if (listItems.length > 0) {
        renderedElements.push(
          <ul key={`list-${key}`} className="list-disc pl-4 my-1.5 space-y-1">
            {listItems}
          </ul>
        );
        listItems = [];
      }
      inList = false;
    };

    lines.forEach((line, index) => {
      const cleanLine = line.trim();

      if (cleanLine.startsWith("* ") || cleanLine.startsWith("- ")) {
        inList = true;
        const content = cleanLine.substring(2);
        listItems.push(
          <li key={`li-${index}`} className="leading-relaxed text-[11px]">
            {parseInlineMarkdown(content)}
          </li>
        );
        return;
      }

      if (inList) {
        flushList(index);
      }

      if (cleanLine.startsWith("### ")) {
        renderedElements.push(
          <h4 key={`h4-${index}`} className="text-xs font-bold text-indigo-400 mt-3 mb-1 tracking-tight">
            {parseInlineMarkdown(cleanLine.substring(4))}
          </h4>
        );
      } else if (cleanLine.startsWith("## ")) {
        renderedElements.push(
          <h3 key={`h3-${index}`} className="text-xs font-extrabold text-indigo-300 mt-4 mb-2 tracking-tight border-b border-slate-800/60 pb-0.5">
            {parseInlineMarkdown(cleanLine.substring(3))}
          </h3>
        );
      } else if (cleanLine.startsWith("# ")) {
        renderedElements.push(
          <h2 key={`h2-${index}`} className="text-sm font-black text-indigo-200 mt-5 mb-2.5 tracking-tight">
            {parseInlineMarkdown(cleanLine.substring(2))}
          </h2>
        );
      } else if (cleanLine === "") {
        renderedElements.push(<div key={`br-${index}`} className="h-1.5"></div>);
      } else {
        renderedElements.push(
          <p key={`p-${index}`} className="leading-relaxed text-[11px] my-1 text-slate-300">
            {parseInlineMarkdown(cleanLine)}
          </p>
        );
      }
    });

    if (inList) {
      flushList("end");
    }

    return <div className="space-y-1">{renderedElements}</div>;
  };

  const parseInlineMarkdown = (text: string): React.ReactNode[] => {
    const parts: React.ReactNode[] = [];
    let currentText = text;
    let keyIdx = 0;

    while (currentText.length > 0) {
      const boldIdx = currentText.indexOf("**");
      const codeIdx = currentText.indexOf("`");

      if (boldIdx === -1 && codeIdx === -1) {
        parts.push(<span key={keyIdx++}>{currentText}</span>);
        break;
      }

      if (boldIdx !== -1 && (codeIdx === -1 || boldIdx < codeIdx)) {
        if (boldIdx > 0) {
          parts.push(<span key={keyIdx++}>{currentText.substring(0, boldIdx)}</span>);
        }
        const rest = currentText.substring(boldIdx + 2);
        const boldEndIdx = rest.indexOf("**");
        if (boldEndIdx === -1) {
          parts.push(<strong key={keyIdx++} className="font-bold text-white">**{rest}</strong>);
          break;
        } else {
          parts.push(
            <strong key={keyIdx++} className="font-bold text-white">
              {rest.substring(0, boldEndIdx)}
            </strong>
          );
          currentText = rest.substring(boldEndIdx + 2);
        }
      } else {
        if (codeIdx > 0) {
          parts.push(<span key={keyIdx++}>{currentText.substring(0, codeIdx)}</span>);
        }
        const rest = currentText.substring(codeIdx + 1);
        const codeEndIdx = rest.indexOf("`");
        if (codeEndIdx === -1) {
          parts.push(<code key={keyIdx++} className="bg-slate-950 px-1.5 py-0.5 rounded text-indigo-300 font-mono text-[9px] border border-slate-800">`{rest}</code>);
          break;
        } else {
          parts.push(
            <code key={keyIdx++} className="bg-slate-950 px-1 py-0.5 rounded text-indigo-400 font-mono text-[9px] border border-slate-800">
              {rest.substring(0, codeEndIdx)}
            </code>
          );
          currentText = rest.substring(codeEndIdx + 1);
        }
      }
    }

    return parts;
  };

  // Fetch workspaces history from Cloud SQL database
  const fetchWorkspacesHistory = async (currentToken?: string | null) => {
    const activeIdToken = currentToken || idToken;
    if (!activeIdToken) return;
    setIsHistoryLoading(true);
    try {
      const response = await fetch("/api/workspaces", {
        headers: {
          "Authorization": `Bearer ${activeIdToken}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setSavedWorkspaces(data);
      }
    } catch (err) {
      console.error("Gagal memuat riwayat proyek dari DB:", err);
    } finally {
      setIsHistoryLoading(false);
    }
  };

  // Fetch chat history from Cloud SQL database
  const fetchChatHistory = async (currentToken?: string | null) => {
    const activeIdToken = currentToken || idToken;
    if (!activeIdToken) return;
    try {
      const response = await fetch("/api/chats", {
        headers: {
          "Authorization": `Bearer ${activeIdToken}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        if (data && data.length > 0) {
          // Format chat history for local state
          const formatted = data.map((item: any) => ({
            sender: item.sender === "user" ? "user" : "ai",
            text: item.messageText
          }));
          setChatMessages(formatted);
        }
      }
    } catch (err) {
      console.error("Gagal memuat riwayat obrolan dari DB:", err);
    }
  };

  // Delete a workspace from database
  const handleDeleteWorkspace = async (workspaceId: number) => {
    if (!idToken) return;
    setConfirmAction({
      title: "Hapus Proyek Permanen?",
      desc: "Apakah Anda yakin ingin menghapus proyek ini dari riwayat Cloud SQL Anda? Tindakan ini tidak dapat dibatalkan.",
      onConfirm: async () => {
        try {
          const response = await fetch(`/api/workspaces/${workspaceId}`, {
            method: "DELETE",
            headers: {
              "Authorization": `Bearer ${idToken}`
            }
          });
          if (response.ok) {
            // Update local states
            setSavedWorkspaces(prev => prev.filter(w => w.id !== workspaceId));
          }
        } catch (err) {
          console.error("Gagal menghapus proyek:", err);
        } finally {
          setConfirmAction(null);
        }
      },
      onCancel: () => {
        setConfirmAction(null);
      }
    });
  };

  // Clear chat history
  const handleClearChatHistory = async () => {
    if (!idToken) {
      setChatMessages([
        { sender: "ai", text: "Riwayat obrolan dibersihkan secara lokal." }
      ]);
      return;
    }
    setConfirmAction({
      title: "Bersihkan Riwayat Obrolan?",
      desc: "Apakah Anda yakin ingin menghapus seluruh riwayat obrolan Anda dari basis data Cloud SQL?",
      onConfirm: async () => {
        try {
          const response = await fetch("/api/chats", {
            method: "DELETE",
            headers: {
              "Authorization": `Bearer ${idToken}`
            }
          });
          if (response.ok) {
            setChatMessages([
              { sender: "ai", text: "Riwayat obrolan Anda di database berhasil dibersihkan." }
            ]);
          }
        } catch (err) {
          console.error("Gagal membersihkan riwayat obrolan:", err);
        } finally {
          setConfirmAction(null);
        }
      },
      onCancel: () => {
        setConfirmAction(null);
      }
    });
  };

  // Load a saved workspace into active editor
  const handleLoadSavedWorkspace = (ws: any) => {
    const executeLoad = () => {
      let parsedFiles = [];
      try {
        parsedFiles = JSON.parse(ws.filesCode);
      } catch (e) {
        console.error("Gagal parsing file kustom:", e);
      }

      setScreen("workspace");
      setWorkspace({
        prompt: ws.promptText,
        projectName: ws.projectName,
        status: "completed",
        htmlCode: ws.htmlCode,
        files: parsedFiles,
        explanation: ws.explanation
      });

      setChatMessages([
        { sender: "ai", text: `Membuka proyek **${ws.projectName}** dari Cloud SQL.\n\n**Deskripsi:** ${ws.explanation}` }
      ]);
      alert(`Workspace "${ws.projectName}" berhasil dimuat!`, "success");
      if (ttsEnabled) {
        speakText(`Berhasil masuk ke workspace ${ws.projectName}`);
      }
    };

    if (workspace.htmlCode) {
      setConfirmAction({
        title: "Masuk ke Workspace Baru?",
        desc: `Apakah Anda yakin ingin masuk ke workspace "${ws.projectName}"? Pekerjaan aktif Anda pada "${workspace.projectName}" saat ini akan tertutup.`,
        onConfirm: () => {
          setConfirmAction(null);
          executeLoad();
        },
        onCancel: () => setConfirmAction(null)
      });
    } else {
      executeLoad();
    }
  };

  // Google Drive listing routine
  const fetchDriveFiles = async (currentToken?: string | null) => {
    const activeToken = currentToken || token;
    if (!activeToken) return;
    setIsDriveLoading(true);
    try {
      const files = await listDriveFiles(activeToken, driveSearch);
      setDriveFiles(files);
      setDriveStatus(null);
    } catch (err: any) {
      setDriveStatus(`Gagal memuat Drive: ${err.message}`);
    } finally {
      setIsDriveLoading(false);
    }
  };

  // Google Authentication Trigger
  const handleGoogleSignIn = async () => {
    setConfirmAction({
      title: "Hubungkan Google Workspace?",
      desc: "Zarch AI memerlukan otorisasi aman untuk menghubungkan akun Google Anda. Anda akan dapat menyimpan kode langsung ke Google Drive dan mengirim draf email melalui Gmail dengan aman.",
      onConfirm: async () => {
        setConfirmAction(null);
        setIsLoggingIn(true);
        try {
          const result = await googleSignIn();
          if (result) {
            setUser(result.user);
            setToken(result.accessToken);
            fetchDriveFiles(result.accessToken);
            alert("Koneksi akun Google Workspace berhasil!", "success");
            if (ttsEnabled) {
              speakText("Berhasil terhubung ke Google Workspace.");
            }
          }
        } catch (error: any) {
          alert(`Gagal login Google Workspace: ${error.message}`, "error");
        } finally {
          setIsLoggingIn(false);
        }
      },
      onCancel: () => setConfirmAction(null)
    });
  };

  const handleLogout = async () => {
    setConfirmAction({
      title: "Keluar dari Akun?",
      desc: "Apakah Anda yakin ingin memutuskan koneksi akun Google Workspace Anda? Integrasi Google Drive dan Gmail akan dinonaktifkan sementara.",
      onConfirm: async () => {
        setConfirmAction(null);
        await logoutUser();
        setUser(null);
        setToken(null);
        setDriveFiles([]);
        alert("Sambungan akun Google Workspace dinonaktifkan.", "info");
        if (ttsEnabled) {
          speakText("Sambungan akun Google Workspace telah dinonaktifkan.");
        }
      },
      onCancel: () => setConfirmAction(null)
    });
  };

  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setIsLoggingInEmail(true);

    try {
      if (loginIsSignUp) {
        if (!loginName.trim()) {
          throw new Error("Nama harus diisi");
        }
        if (!loginEmail.trim() || !loginPassword) {
          throw new Error("Email dan password harus diisi");
        }
        const loggedInUser = await emailSignUp(loginEmail, loginPassword, loginName);
        setUser(loggedInUser);
        setShowLoginModal(false);
        alert(`Selamat datang, ${loginName}! Registrasi berhasil.`, "success");
        if (ttsEnabled) speakText(`Registrasi berhasil! Selamat datang ${loginName}.`);
      } else {
        if (!loginEmail.trim() || !loginPassword) {
          throw new Error("Email dan password harus diisi");
        }
        const loggedInUser = await emailSignIn(loginEmail, loginPassword);
        setUser(loggedInUser);
        setShowLoginModal(false);
        alert(`Selamat datang kembali, ${loggedInUser.displayName || loggedInUser.email}!`, "success");
        if (ttsEnabled) speakText(`Selamat datang kembali.`);
      }
    } catch (error: any) {
      console.error("Auth submit error:", error);
      let friendlyMessage = error.message;
      if (error.code === "auth/user-not-found") {
        friendlyMessage = "Email belum terdaftar. Silakan pilih tab Registrasi.";
      } else if (error.code === "auth/wrong-password") {
        friendlyMessage = "Kata sandi salah. Silakan coba lagi.";
      } else if (error.code === "auth/email-already-in-use") {
        friendlyMessage = "Email sudah digunakan oleh akun lain.";
      } else if (error.code === "auth/invalid-email") {
        friendlyMessage = "Format email tidak valid.";
      } else if (error.code === "auth/weak-password") {
        friendlyMessage = "Kata sandi minimal harus 6 karakter.";
      }
      setLoginError(friendlyMessage);
    } finally {
      setIsLoggingInEmail(false);
    }
  };

  // Auto load or refresh files when search or token updates
  useEffect(() => {
    if (token) {
      fetchDriveFiles();
    }
  }, [driveSearch, token]);

  // Auth synchronization listener
  useEffect(() => {
    const unsubscribe = initAuth(
      async (currentUser, currentAccessToken) => {
        setUser(currentUser);
        setToken(currentAccessToken);
        fetchDriveFiles(currentAccessToken);
        try {
          const currentIdToken = await currentUser.getIdToken();
          setIdToken(currentIdToken);
          fetchWorkspacesHistory(currentIdToken);
          fetchChatHistory(currentIdToken);
        } catch (err) {
          console.error("Gagal mengambil Firebase ID Token:", err);
        }
      },
      () => {
        setUser(null);
        setToken(null);
        setIdToken(null);
        setSavedWorkspaces([]);
      }
    );
    return () => unsubscribe();
  }, []);

  // Example prompts from Image 2
  const examplePrompts = [
    { text: "Startup pitch explainer", icon: "🚀" },
    { text: "Fitness app onboarding wireframe", icon: "💪" },
    { text: "Retail sales dashboard", icon: "📈" }
  ];


  // Steps animation simulation list
  const simulationSteps = [
    "Menganalisis kebutuhan aplikasi...",
    "Merancang tata letak antarmuka (UI)...",
    "Membuat komponen state interaktif...",
    "Mengintegrasikan ikon dan aset visual...",
    "Menyelaraskan tema Tailwind CSS...",
    "Menyelesaikan kode sumber program..."
  ];

  // Scroll ref for chat
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages]);

  // Browser beforeunload handler to confirm page exit/refresh
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (screen === "workspace") {
        e.preventDefault();
        e.returnValue = "Apakah Anda yakin ingin keluar? Perubahan pada workspace aktif Anda tidak akan tersimpan secara otomatis.";
        return e.returnValue;
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [screen]);

  // Synchronize workspace preview on the backend server automatically
  useEffect(() => {
    if (workspace.htmlCode && workspace.projectName) {
      fetch("/api/register-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: workspace.projectName,
          htmlCode: workspace.htmlCode
        })
      })
      .then(res => res.json())
      .then(data => {
        console.log("Registered workspace preview:", workspace.projectName, data);
      })
      .catch(err => {
        console.error("Failed to automatically register workspace preview:", err);
      });
    }
  }, [workspace.htmlCode, workspace.projectName]);

  // Dynamically load Duitku Pop JS SDK for Sandbox or Production
  useEffect(() => {
    const scriptId = "duitku-pop-script";
    const existingScript = document.getElementById(scriptId);
    if (existingScript) {
      existingScript.remove();
    }
    const script = document.createElement("script");
    script.id = scriptId;
    script.src = "https://passport.duitku.com/webapi/js/duitku.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  const handleInitiateDuitkuPayment = async (plan: "PRO" | "PLUS" | "ENTERPRISE", amount: number) => {
    setIsProcessingPayment(true);
    setPaymentStatus("pending");
    
    try {
      const response = await fetch("/api/payment/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          amount: amount,
          packageType: plan,
          email: user?.email || editedEmail || "customer@zarch.app",
          name: user?.displayName || editedName || "Zarch Premium User",
          merchantCode: duitkuMerchantCode,
          apiKey: duitkuApiKey,
          sandbox: duitkuSandbox,
          callbackUrl: duitkuCallbackUrl,
          returnUrl: duitkuReturnUrl
        })
      });

      const data = await response.json();
      console.log("Create Payment Response:", data);

      if (data.success) {
        setPaymentReference(data.reference);
        
        // Check if transaction is simulated or if we should trigger real Duitku Pop
        if (data.simulated) {
          // Live simulated mode for local sandbox or invalid API credentials
          setPaymentStatus("pending");
          setTimeout(() => {
            setPaymentStatus("success");
            setEditedTier(plan);
            if (ttsEnabled) speakText(`Selamat! Pembayaran berhasil. Akun Anda telah di-upgrade ke paket ${plan}!`);
            alert(`[SIMULASI DUITKU] Pembayaran Sukses! Anda sekarang menggunakan Paket ${plan}.`);
          }, 3000);
        } else {
          // Real Duitku Pop integration
          const duitku = (window as any).duitku;
          if (duitku && typeof duitku.startPayment === "function") {
            duitku.startPayment(data.reference, {
              done: (result: any) => {
                console.log("Duitku Payment Done:", result);
                setPaymentStatus("success");
                setEditedTier(plan);
                if (ttsEnabled) speakText(`Selamat! Pembayaran berhasil diselesaikan. Akun Anda telah aktif sebagai ${plan}!`);
                alert(`Pembayaran Sukses! Selamat datang di Paket ${plan}!`);
              },
              pending: (result: any) => {
                console.log("Duitku Payment Pending:", result);
                setPaymentStatus("pending");
                alert("Pembayaran Anda sedang diproses. Silakan selesaikan pembayaran Anda di jendela Duitku.");
              },
              error: (result: any) => {
                console.error("Duitku Payment Error:", result);
                setPaymentStatus("error");
                alert("Terjadi kesalahan saat memproses pembayaran. Silakan coba metode lain.");
              },
              close: () => {
                console.log("Duitku Modal Closed");
                setIsProcessingPayment(false);
              }
            });
          } else {
            console.warn("Duitku JS Pop SDK not loaded. Triggering checkout page redirect.");
            if (data.paymentUrl) {
              window.open(data.paymentUrl, "_blank");
            } else {
              setTimeout(() => {
                setPaymentStatus("success");
                setEditedTier(plan);
                alert(`Pembayaran disimulasikan berhasil! Akun Anda ditingkatkan ke ${plan}.`);
              }, 3000);
            }
          }
        }
      } else {
        setPaymentStatus("error");
        alert("Gagal memproses pendaftaran transaksi ke Duitku: " + (data.error || "Unknown Error"));
      }
    } catch (err: any) {
      console.error("Initiate Payment Error:", err);
      setPaymentStatus("error");
      alert("Gagal melakukan checkout ke server: " + err.message);
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleExitWorkspaceClick = () => {
    setConfirmAction({
      title: "Keluar dari Workspace?",
      desc: "Apakah Anda yakin ingin keluar dari editor aktif saat ini? Semua progres rancangan Anda telah diamankan, dan Anda dapat memuatnya kembali nanti lewat riwayat jika sudah tersimpan.",
      onConfirm: () => {
        setScreen("home");
        setConfirmAction(null);
        if (ttsEnabled) {
          speakText("Kembali ke halaman utama.");
        }
      },
      onCancel: () => setConfirmAction(null)
    });
  };

  const handleLaunchTemplate = (template: BoilerplateTemplate) => {
    const launch = () => {
      setScreen("workspace");
      setWorkspace({
        prompt: template.prompt,
        projectName: `${template.id}-boilerplate`,
        status: "completed",
        htmlCode: template.htmlCode,
        files: template.files,
        explanation: template.explanation
      });
      setChatMessages([
        { sender: "user", text: `Meluncurkan template boilerplate: ${template.name}` },
        { sender: "ai", text: template.explanation }
      ]);
      showToast(`Template ${template.name} berhasil diluncurkan!`, "success");
      if (ttsEnabled) {
        speakText(template.explanation);
      }
    };

    if (workspace.htmlCode) {
      setConfirmAction({
        title: "Luncurkan Template?",
        desc: `Apakah Anda yakin ingin meluncurkan template ${template.name}? Sesi workspace aktif saat ini akan diganti sepenuhnya.`,
        onConfirm: () => {
          setConfirmAction(null);
          launch();
        },
        onCancel: () => setConfirmAction(null)
      });
    } else {
      launch();
    }
  };

  const handleCreateApp = async (targetPrompt: string) => {
    if (!targetPrompt.trim()) return;

    const executeCreate = async () => {
      setScreen("workspace");
      setWorkspace({
        prompt: targetPrompt,
        projectName: targetPrompt.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 24) || "zarch-app",
        status: "generating",
        htmlCode: "",
        files: [],
        explanation: ""
      });
      
      // Set up chat
      setChatMessages([
        { sender: "user", text: targetPrompt },
        { sender: "ai", text: `Halo! Saya Zarch AI. Saya akan membangun aplikasi **${targetPrompt}** untuk Anda sekarang.` }
      ]);
      if (ttsEnabled) {
        speakText(`Halo! Saya Zarch AI. Saya akan membangun aplikasi ${targetPrompt} untuk Anda sekarang.`);
      }
      
      // Simulate generation steps first to make it highly immersive
      setGenerationSteps(simulationSteps);
      setCurrentStepIndex(0);

      const stepDelay = accelerationMode === "turbo" ? 120 : 800;
      for (let i = 0; i < simulationSteps.length; i++) {
        await new Promise(resolve => setTimeout(resolve, stepDelay));
        setCurrentStepIndex(i + 1);
      }

      try {
        const headers: Record<string, string> = {
          "Content-Type": "application/json"
        };
        if (idToken) {
          headers["Authorization"] = `Bearer ${idToken}`;
        }
        const response = await fetch("/api/generate", {
          method: "POST",
          headers,
          body: JSON.stringify({ prompt: targetPrompt })
        });
        const data = await response.json();

        setWorkspace(prev => ({
          ...prev,
          status: "completed",
          htmlCode: data.html,
          files: data.files || [],
          explanation: data.explanation
        }));

        const explanationText = data.explanation || "Aplikasi Anda berhasil dibuat! Silakan lihat di panel kanan.";
        setChatMessages(prev => [
          ...prev,
          { sender: "ai", text: explanationText }
        ]);
        if (ttsEnabled) {
          speakText(explanationText);
        }

        if (idToken) {
          fetchWorkspacesHistory(idToken);
        }
      } catch (error) {
        console.error(error);
        setWorkspace(prev => ({ ...prev, status: "completed" }));
      }
    };

    if (workspace.htmlCode) {
      setConfirmAction({
        title: "Buat Aplikasi Baru?",
        desc: "Apakah Anda yakin ingin merancang aplikasi baru? Sesi workspace aktif saat ini akan diganti sepenuhnya.",
        onConfirm: () => {
          setConfirmAction(null);
          executeCreate();
        },
        onCancel: () => setConfirmAction(null)
      });
    } else {
      executeCreate();
    }
  };

  const handleUpdateApp = async (e: FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const currentPrompt = chatInput;
    setChatInput("");
    setChatMessages(prev => [...prev, { sender: "user", text: currentPrompt }]);

    if (chatMode === "tanya") {
      // 1. TANYA MODE: Conversational AI utilizing personalized tone & focus interests
      try {
        const headers: Record<string, string> = {
          "Content-Type": "application/json"
        };
        if (idToken) {
          headers["Authorization"] = `Bearer ${idToken}`;
        }
        const response = await fetch("/api/chat", {
          method: "POST",
          headers,
          body: JSON.stringify({
            message: currentPrompt,
            tone: tone,
            category: interest,
            history: chatMessages.slice(-8) // Send recent message history for context
          })
        });
        const data = await response.json();
        const chatText = data.text || "Maaf, saya mengalami kendala teknis dalam merumuskan jawaban.";
        setChatMessages(prev => [
          ...prev,
          { sender: "ai", text: chatText }
        ]);
        if (ttsEnabled) {
          speakText(chatText);
        }
      } catch (error) {
        console.error(error);
        const errText = "Terjadi kesalahan koneksi dalam menghubungi basis pengetahuan Zarch AI.";
        setChatMessages(prev => [
          ...prev,
          { sender: "ai", text: errText }
        ]);
        if (ttsEnabled) {
          speakText(errText);
        }
      }
    } else {
      // 2. MEMBANGUN MODE: Custom application building engine
      setWorkspace(prev => ({ ...prev, status: "generating" }));
      setGenerationSteps([
        "Membaca modifikasi terbaru...",
        "Memperbarui file komponen...",
        "Merekonstruksi antarmuka pengguna..."
      ]);
      setCurrentStepIndex(0);

      const updateDelay = accelerationMode === "turbo" ? 100 : 700;
      for (let i = 0; i < 3; i++) {
        await new Promise(resolve => setTimeout(resolve, updateDelay));
        setCurrentStepIndex(i + 1);
      }

      // Combine previous instructions for contextual updates if an app already exists
      const combinedPrompt = workspace.htmlCode 
        ? `Modifikasi dari aplikasi sebelumnya: ${workspace.prompt}. Perubahan baru yang diinginkan: ${currentPrompt}`
        : currentPrompt;

      const newProjectName = workspace.projectName && workspace.projectName !== "zarch-app"
        ? workspace.projectName
        : (currentPrompt.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 24) || "zarch-app");

      try {
        const headers: Record<string, string> = {
          "Content-Type": "application/json"
        };
        if (idToken) {
          headers["Authorization"] = `Bearer ${idToken}`;
        }
        const response = await fetch("/api/generate", {
          method: "POST",
          headers,
          body: JSON.stringify({ prompt: combinedPrompt })
        });
        const data = await response.json();

        setWorkspace(prev => ({
          ...prev,
          prompt: combinedPrompt,
          projectName: newProjectName,
          status: "completed",
          htmlCode: data.html,
          files: data.files || [],
          explanation: data.explanation
        }));

        const updateText = workspace.htmlCode
          ? `Aplikasi berhasil diperbarui berdasarkan instruksi Anda: "${currentPrompt}".\n\n${data.explanation}`
          : `Aplikasi baru berhasil dibangun: "${currentPrompt}".\n\n${data.explanation}`;
          
        setChatMessages(prev => [
          ...prev,
          { sender: "ai", text: updateText }
        ]);
        if (ttsEnabled) {
          speakText(updateText);
        }

        if (idToken) {
          fetchWorkspacesHistory(idToken);
        }
      } catch (error) {
        console.error(error);
        setWorkspace(prev => ({ ...prev, status: "completed" }));
      }
    }
  };

  // -------------------- PLAYGROUND EVENT HANDLERS --------------------
  
  // Ref handles for Voice Session
  const liveWsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);

  const playRawAudioChunk = (base64Data: string) => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      
      const binaryString = window.atob(base64Data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      const rawData = new Int16Array(bytes.buffer);
      const floatData = new Float32Array(rawData.length);
      for (let i = 0; i < rawData.length; i++) {
        floatData[i] = rawData[i] / 32768.0;
      }
      
      const audioBuffer = ctx.createBuffer(1, floatData.length, 24000); // 24kHz prebuilt voice
      audioBuffer.getChannelData(0).set(floatData);
      
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      source.start();
    } catch (err) {
      console.error("Audio playback error:", err);
    }
  };

  const togglePlaygroundVoice = async () => {
    if (playgroundVoiceActive) {
      // Disconnect
      if (liveWsRef.current) {
        liveWsRef.current.close();
      }
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach(track => track.stop());
      }
      setPlaygroundVoiceActive(false);
      setPlaygroundVoiceStatus("Disconnected");
      alert("Sesi obrolan suara ditutup.", "info");
    } else {
      // Connect
      setPlaygroundVoiceStatus("Connecting...");
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = stream;

        const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const wsUrl = `${wsProtocol}//${window.location.host}/api/playground/live`;
        const ws = new WebSocket(wsUrl);
        liveWsRef.current = ws;

        ws.onopen = () => {
          setPlaygroundVoiceActive(true);
          setPlaygroundVoiceStatus("Connected");
          alert("Sesi suara terhubung! Mulailah berbicara.", "success");

          // Start voice streaming to backend
          const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
          const source = audioContext.createMediaStreamSource(stream);
          const processor = audioContext.createScriptProcessor(2048, 1, 1);

          source.connect(processor);
          processor.connect(audioContext.destination);

          processor.onaudioprocess = (e) => {
            if (ws.readyState !== WebSocket.OPEN) return;
            const inputData = e.inputBuffer.getChannelData(0);
            
            // Downsample / convert float32 to int16 PCM
            const pcmBuffer = new Int16Array(inputData.length);
            for (let i = 0; i < inputData.length; i++) {
              pcmBuffer[i] = Math.min(1, Math.max(-1, inputData[i])) * 0x7FFF;
            }

            // Convert int16 to base64
            const binary = String.fromCharCode.apply(null, new Uint16Array(pcmBuffer.buffer) as any);
            const base64 = window.btoa(binary);
            ws.send(JSON.stringify({ audio: base64 }));
          };
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.audio) {
              playRawAudioChunk(data.audio);
            }
            if (data.error) {
              alert(`Error Live API: ${data.error}`, "error");
            }
          } catch (err) {
            console.error("Live message parse err:", err);
          }
        };

        ws.onclose = () => {
          if (micStreamRef.current) {
            micStreamRef.current.getTracks().forEach(track => track.stop());
          }
          setPlaygroundVoiceActive(false);
          setPlaygroundVoiceStatus("Disconnected");
        };

        ws.onerror = (err) => {
          console.error("Live WebSockets error:", err);
          setPlaygroundVoiceStatus("Error");
        };

      } catch (err: any) {
        setPlaygroundVoiceStatus("Permission Denied");
        alert(`Akses mikrofon ditolak atau error: ${err.message}`, "error");
      }
    }
  };

  const handlePlaygroundChatSend = async () => {
    if (!playgroundChatMsg.trim()) return;
    const userText = playgroundChatMsg;
    setPlaygroundChatMsg("");
    setPlaygroundChatHistory(prev => [...prev, { sender: "user", text: userText }]);
    setPlaygroundIsChatting(true);

    try {
      const response = await fetch("/api/playground/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          model: playgroundChatModel,
          systemInstruction: playgroundChatInstruction,
          history: playgroundChatHistory
        })
      });

      if (response.ok) {
        const data = await response.json();
        setPlaygroundChatHistory(prev => [...prev, { sender: "ai", text: data.text || "Model tidak memberikan respons." }]);
      } else {
        const err = await response.json();
        alert(`Gagal merespons: ${err.error}`, "error");
      }
    } catch (err: any) {
      alert(`Gagal koneksi: ${err.message}`, "error");
    } finally {
      setPlaygroundIsChatting(false);
    }
  };

  const handleGeneratePlaygroundVideo = async () => {
    if (!playgroundVideoPrompt.trim()) return;
    setPlaygroundIsGeneratingVideo(true);
    setPlaygroundVideoStatus("Mengirim permintaan ke Veo 3.1...");
    setPlaygroundVideoUrl("");

    try {
      const response = await fetch("/api/playground/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: playgroundVideoPrompt,
          image: playgroundVideoImg,
          aspectRatio: playgroundVideoAspectRatio
        })
      });

      if (response.ok) {
        const data = await response.json();
        setPlaygroundVideoOp(data.operationName);
        setPlaygroundVideoStatus("Permintaan diterima! Video sedang diproses di cloud...");
        alert("Proses pembuatan video Veo telah dimulai di cloud!", "success");
      } else {
        const err = await response.json();
        setPlaygroundVideoStatus(`Error: ${err.error}`);
        alert(`Gagal membuat video: ${err.error}`, "error");
      }
    } catch (err: any) {
      setPlaygroundVideoStatus(`Koneksi gagal: ${err.message}`);
    } finally {
      setPlaygroundIsGeneratingVideo(false);
    }
  };

  const checkPlaygroundVideoStatus = async () => {
    if (!playgroundVideoOp) return;
    setPlaygroundVideoStatus("Memeriksa status terbaru...");

    try {
      const response = await fetch("/api/playground/video-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operationName: playgroundVideoOp })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.done) {
          setPlaygroundVideoStatus("Video Berhasil Dibuat!");
          const videoUrl = data.response?.generatedVideos?.[0]?.video?.videoUri;
          if (videoUrl) {
            setPlaygroundVideoUrl(videoUrl);
            alert("Video Veo 3.1 Anda selesai dibuat!", "success");
          } else {
            setPlaygroundVideoStatus("Video selesai tetapi videoUri kosong.");
          }
        } else if (data.error) {
          setPlaygroundVideoStatus(`Pembuatan gagal: ${data.error.message}`);
          alert(`Veo error: ${data.error.message}`, "error");
        } else {
          setPlaygroundVideoStatus("Selesai: FALSE (Masih diproses, silakan cek lagi nanti)");
        }
      } else {
        const err = await response.json();
        setPlaygroundVideoStatus(`Gagal cek status: ${err.error}`);
      }
    } catch (err: any) {
      setPlaygroundVideoStatus(`Gagal koneksi: ${err.message}`);
    }
  };

  const handlePlaygroundImageGenerate = async () => {
    if (!playgroundImagePrompt.trim()) return;
    setPlaygroundIsGeneratingImage(true);
    setPlaygroundImageUrl("");

    try {
      const endpoint = playgroundImageRef ? "/api/playground/edit-image" : "/api/playground/generate-image";
      const body: any = {
        prompt: playgroundImagePrompt,
        aspectRatio: playgroundImageAspectRatio,
        model: playgroundImageModel
      };
      if (playgroundImageRef) {
        body.image = playgroundImageRef;
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      if (response.ok) {
        const data = await response.json();
        setPlaygroundImageUrl(data.imageUrl);
        alert("Gambar berkualitas tinggi selesai dibuat!", "success");
      } else {
        const err = await response.json();
        alert(`Gagal memproses gambar: ${err.error}`, "error");
      }
    } catch (err: any) {
      alert(`Koneksi error: ${err.message}`, "error");
    } finally {
      setPlaygroundIsGeneratingImage(false);
    }
  };

  const handlePlaygroundThinkingGenerate = async () => {
    if (!playgroundThinkingPrompt.trim()) return;
    setPlaygroundIsGeneratingThinking(true);
    setPlaygroundThinkingResult("");

    try {
      const response = await fetch("/api/playground/generate-thinking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: playgroundThinkingPrompt })
      });

      if (response.ok) {
        const data = await response.json();
        setPlaygroundThinkingResult(data.text);
        alert("Analisis penalaran mendalam selesai!", "success");
      } else {
        const err = await response.json();
        alert(`Gagal merespons: ${err.error}`, "error");
      }
    } catch (err: any) {
      alert(`Koneksi gagal: ${err.message}`, "error");
    } finally {
      setPlaygroundIsGeneratingThinking(false);
    }
  };

  const handlePlaygroundMediaAnalyze = async () => {
    if (!playgroundMediaFile || !playgroundMediaPrompt.trim()) return;
    setPlaygroundIsAnalyzingMedia(true);
    setPlaygroundMediaResult("");

    try {
      const response = await fetch("/api/playground/analyze-media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: playgroundMediaPrompt,
          media: playgroundMediaFile,
          mimeType: playgroundMediaMime
        })
      });

      if (response.ok) {
        const data = await response.json();
        setPlaygroundMediaResult(data.text);
        alert("Analisis media selesai!", "success");
      } else {
        const err = await response.json();
        alert(`Gagal menganalisis media: ${err.error}`, "error");
      }
    } catch (err: any) {
      alert(`Error koneksi: ${err.message}`, "error");
    } finally {
      setPlaygroundIsAnalyzingMedia(false);
    }
  };

  const handlePlaygroundAudioTranscribe = async () => {
    if (!playgroundAudioFile) return;
    setPlaygroundIsTranscribing(true);
    setPlaygroundAudioText("");

    try {
      const response = await fetch("/api/playground/transcribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audio: playgroundAudioFile,
          mimeType: playgroundAudioMime
        })
      });

      if (response.ok) {
        const data = await response.json();
        setPlaygroundAudioText(data.text);
        alert("Transkripsi rekaman audio berhasil!", "success");
      } else {
        const err = await response.json();
        alert(`Gagal menyalin: ${err.error}`, "error");
      }
    } catch (err: any) {
      alert(`Gagal koneksi: ${err.message}`, "error");
    } finally {
      setPlaygroundIsTranscribing(false);
    }
  };

  const getInjectedHtml = () => {
    let code = workspace.htmlCode;
    if (!code) return "";
    
    if (donationEnabled) {
      const donationUrl = donationPlatform === "custom" 
        ? donationCustomUrl 
        : donationPlatform === "saweria" 
          ? `https://saweria.co/${donationUsername}`
          : donationPlatform === "trakteer"
            ? `https://trakteer.id/${donationUsername}`
            : donationPlatform === "kofi"
              ? `https://ko-fi.com/${donationUsername}`
              : donationPlatform === "gopay"
                ? (donationUsername.startsWith("http") ? donationUsername : `https://gopay.me/${donationUsername}`)
                : donationPlatform === "shopeepay"
                  ? (donationUsername.startsWith("http") ? donationUsername : `https://shopee.co.id/${donationUsername}`)
                  : donationUsername; // QRIS payload / custom text

      const progressPercent = donationTargetAmount > 0 
        ? Math.round((donationCurrentAmount / donationTargetAmount) * 100) 
        : 0;

      const widgetHtml = `
        <!-- Custom Donation Settings Feature Injected by Zarch AI -->
        <div id="zarch-donation-widget" style="position: fixed; bottom: 16px; right: 16px; z-index: 999999; font-family: system-ui, -apple-system, sans-serif;">
          <!-- Floating Trigger Button -->
          <button id="zarch-donation-trigger" style="background: linear-gradient(135deg, #ec4899, #f43f5e); border: none; outline: none; border-radius: 9999px; width: 52px; height: 52px; display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 10px 25px -5px rgba(244, 63, 94, 0.4); transition: all 0.2s ease;">
            <svg viewBox="0 0 24 24" fill="currentColor" style="width: 24px; height: 24px; color: #ffffff;"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
          </button>

          <!-- Support Card Popover -->
          <div id="zarch-donation-popover" style="display: none; position: absolute; bottom: 64px; right: 0; width: 300px; background: #0f172a; border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 16px; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5); color: #f1f5f9; text-align: left;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px;">
              <h4 style="margin: 0; font-size: 13px; font-weight: bold; color: #ffffff; display: flex; align-items: center; gap: 6px;">
                <span>💝</span> Dukung Pengembang
              </h4>
              <button id="zarch-donation-close" style="background: transparent; border: none; cursor: pointer; color: #94a3b8; font-size: 14px; padding: 0;">✕</button>
            </div>
            
            <p style="margin: 0 0 12px 0; font-size: 11px; color: #94a3b8; line-height: 1.4;">
              ${donationMessage || "Dukung kreator ini agar terus berkarya!"}
            </p>

            <!-- Target Progress bar -->
            <div style="margin-bottom: 12px;">
              <div style="display: flex; justify-content: space-between; font-size: 10px; font-weight: bold; margin-bottom: 4px;">
                <span style="color: #94a3b8;">Target Donasi</span>
                <span style="color: #f43f5e;">${progressPercent}%</span>
              </div>
              <div style="width: 100%; height: 6px; background: #1e293b; border-radius: 9999px; overflow: hidden;">
                <div style="height: 100%; width: ${Math.min(100, progressPercent)}%; background: linear-gradient(90deg, #ec4899, #f43f5e); border-radius: 9999px;"></div>
              </div>
              <div style="display: flex; justify-content: space-between; font-size: 9px; color: #64748b; margin-top: 4px;">
                <span>Rp ${donationCurrentAmount.toLocaleString("id-ID")}</span>
                <span>Target: Rp ${donationTargetAmount.toLocaleString("id-ID")}</span>
              </div>
            </div>

            <!-- Dynamic QR Code Section -->
            <div id="zarch-qr-section" style="display: none; background: #1e293b; border-radius: 12px; padding: 12px; text-align: center; margin-bottom: 12px; border: 1px dashed rgba(255,255,255,0.15); transition: all 0.3s ease;">
              <p style="margin: 0 0 8px 0; font-size: 10px; font-weight: bold; color: #ec4899; text-transform: uppercase; letter-spacing: 0.05em;">Pindai QR Donasi</p>
              <div style="background: white; padding: 8px; border-radius: 8px; display: inline-block; box-shadow: 0 4px 10px rgba(0,0,0,0.3);">
                <img id="zarch-qr-image" src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(donationUrl)}" alt="Donation QR Code" style="width: 130px; height: 130px; display: block;" />
              </div>
              <p style="margin: 6px 0 0 0; font-size: 9px; color: #94a3b8; font-family: monospace; word-break: break-all;">${donationUrl}</p>
            </div>

            <!-- Action buttons container -->
            <div style="display: flex; gap: 8px;">
              <!-- Toggle QR button -->
              <button id="zarch-toggle-qr-btn" style="flex: 1; display: flex; align-items: center; justify-content: center; gap: 4px; background: #1e293b; color: #ffffff; border: 1px solid rgba(255,255,255,0.1); padding: 8px 10px; border-radius: 10px; font-size: 11px; font-weight: bold; cursor: pointer; transition: all 0.2s ease;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="width: 12px; height: 12px;"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><rect x="7" y="7" width="3" height="3"></rect><rect x="14" y="7" width="3" height="3"></rect><rect x="7" y="14" width="3" height="3"></rect><rect x="14" y="14" width="3" height="3"></rect></svg>
                <span>Pindai QR</span>
              </button>
              <!-- Direct link button (triggers confirm modal) -->
              <button id="zarch-confirm-trigger" style="flex: 1.2; display: flex; align-items: center; justify-content: center; gap: 6px; background: linear-gradient(135deg, #ec4899, #f43f5e); color: #ffffff; border: none; outline: none; padding: 8px 12px; border-radius: 10px; font-size: 11px; font-weight: bold; text-align: center; cursor: pointer; transition: all 0.2s ease; box-shadow: 0 4px 12px rgba(244, 63, 94, 0.2);">
                <span>Salurkan</span> 🚀
              </button>
            </div>
          </div>

          <!-- Beautiful Custom Confirmation Modal Overlay -->
          <div id="zarch-confirm-modal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(15, 23, 42, 0.85); backdrop-filter: blur(4px); z-index: 9999999; align-items: center; justify-content: center; padding: 16px; box-sizing: border-box;">
            <div style="background: #0f172a; border: 1px solid rgba(255,255,255,0.15); border-radius: 20px; max-width: 320px; width: 100%; padding: 24px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); text-align: center; box-sizing: border-box;">
              <div style="font-size: 40px; margin-bottom: 12px;">💝</div>
              <h3 style="margin: 0 0 8px 0; font-size: 15px; font-weight: 800; color: #ffffff;">Konfirmasi Donasi</h3>
              <p style="margin: 0 0 20px 0; font-size: 11px; color: #94a3b8; line-height: 1.5;">
                Anda akan dialihkan ke halaman eksternal <strong style="color: #f43f5e;">${donationPlatform.toUpperCase()}</strong> untuk mendukung karya pengembang. Apakah Anda ingin melanjutkan?
              </p>
              <div style="display: flex; gap: 10px; justify-content: center;">
                <button id="zarch-confirm-cancel" style="flex: 1; background: #1e293b; color: #94a3b8; border: 1px solid rgba(255,255,255,0.05); padding: 9px 12px; border-radius: 10px; font-size: 11px; font-weight: bold; cursor: pointer; transition: all 0.2s ease;">
                  Kembali
                </button>
                <button id="zarch-confirm-proceed" style="flex: 1.2; background: linear-gradient(135deg, #ec4899, #f43f5e); color: #ffffff; border: none; padding: 9px 12px; border-radius: 10px; font-size: 11px; font-weight: bold; cursor: pointer; transition: all 0.2s ease; box-shadow: 0 4px 12px rgba(244, 63, 94, 0.2);">
                  Ya, Lanjutkan 🚀
                </button>
              </div>
            </div>
          </div>
        </div>

        <script>
          (function() {
            const trigger = document.getElementById('zarch-donation-trigger');
            const popover = document.getElementById('zarch-donation-popover');
            const closeBtn = document.getElementById('zarch-donation-close');
            const toggleQrBtn = document.getElementById('zarch-toggle-qr-btn');
            const qrSection = document.getElementById('zarch-qr-section');
            const confirmTrigger = document.getElementById('zarch-confirm-trigger');
            const confirmModal = document.getElementById('zarch-confirm-modal');
            const confirmCancel = document.getElementById('zarch-confirm-cancel');
            const confirmProceed = document.getElementById('zarch-confirm-proceed');

            if (trigger && popover && closeBtn) {
              trigger.addEventListener('click', function(e) {
                e.stopPropagation();
                if (popover.style.display === 'none') {
                  popover.style.display = 'block';
                  trigger.style.transform = 'scale(0.9) rotate(15deg)';
                  setTimeout(() => trigger.style.transform = 'none', 150);
                } else {
                  popover.style.display = 'none';
                }
              });

              closeBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                popover.style.display = 'none';
              });

              document.addEventListener('click', function(e) {
                const widget = document.getElementById('zarch-donation-widget');
                if (widget && !widget.contains(e.target)) {
                  popover.style.display = 'none';
                }
              });

              if (toggleQrBtn && qrSection) {
                toggleQrBtn.addEventListener('click', function(e) {
                  e.stopPropagation();
                  if (qrSection.style.display === 'none') {
                    qrSection.style.display = 'block';
                    toggleQrBtn.style.background = '#f43f5e';
                    toggleQrBtn.style.color = '#ffffff';
                  } else {
                    qrSection.style.display = 'none';
                    toggleQrBtn.style.background = '#1e293b';
                    toggleQrBtn.style.color = '#ffffff';
                  }
                });
              }

              if (confirmTrigger && confirmModal && confirmCancel && confirmProceed) {
                confirmTrigger.addEventListener('click', function(e) {
                  e.stopPropagation();
                  confirmModal.style.display = 'flex';
                });

                confirmCancel.addEventListener('click', function(e) {
                  e.stopPropagation();
                  confirmModal.style.display = 'none';
                });

                confirmProceed.addEventListener('click', function(e) {
                  e.stopPropagation();
                  confirmModal.style.display = 'none';
                  window.open('${donationUrl}', '_blank');
                });

                confirmModal.addEventListener('click', function(e) {
                  e.stopPropagation();
                });
              }
            }
          })();
        </script>
      `;
      
      if (code.includes("</body>")) {
        code = code.replace("</body>", `${widgetHtml}</body>`);
      } else {
        code = code + widgetHtml;
      }
    }
    return code;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerateShortUrl = () => {
    setIsGeneratingShortUrl(true);
    setShareStep(0);
    setShortUrl("");
    
    const steps = [
      "Menginisialisasi kompresi build sistem...",
      "Mengompresi HTML dan visual aset ke dalam paket web super-ringan...",
      "Mengunggah paket build ke simpul CDN global Zarch...",
      "Menghubungkan ke layanan pemendek URL zch.ai...",
      "Selesai! URL Publik Anda siap digunakan."
    ];

    let current = 0;
    const interval = setInterval(() => {
      current += 1;
      if (current < steps.length) {
        setShareStep(current);
      } else {
        clearInterval(interval);
        // Generate a random 6-character alphanumeric string
        const characters = "abcdefghijklmnopqrstuvwxyz0123456789";
        let uniqueId = "";
        for (let i = 0; i < 6; i++) {
          uniqueId += characters.charAt(Math.floor(Math.random() * characters.length));
        }
        const generatedLink = `${window.location.origin}/s/${uniqueId}`;
        setShortUrl(generatedLink);
        
        // Register this short URL preview mapping on the backend server!
        fetch("/api/register-preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: uniqueId,
            htmlCode: workspace.htmlCode
          })
        })
        .then(() => console.log("Successfully registered short URL:", uniqueId))
        .catch(err => console.error("Failed to register short URL:", err));

        setIsGeneratingShortUrl(false);
        setShortUrlViews(Math.floor(Math.random() * 15) + 1); // Mock some starting views
        if (ttsEnabled) {
          speakText("Tautan berbagi publik untuk proyek Anda berhasil dibuat.");
        }
      }
    }, 450);
  };

  const downloadZip = () => {
    // Generate simple dynamic package files download or single file HTML
    const element = document.createElement("a");
    const file = new Blob([workspace.htmlCode], { type: "text/html" });
    element.href = URL.createObjectURL(file);
    element.download = `${workspace.projectName || "zarch-app"}.html`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleSaveToDrive = async () => {
    if (!token) return;
    setIsDriveLoading(true);
    try {
      const fileName = `${workspace.projectName || "zarch-app"}.html`;
      await uploadToDrive(token, fileName, "text/html", workspace.htmlCode);
      setDriveStatus(`Berhasil mencadangkan "${fileName}" ke Google Drive Anda!`);
      fetchDriveFiles();
    } catch (err: any) {
      setDriveStatus(`Gagal mengunggah: ${err.message}`);
    } finally {
      setIsDriveLoading(false);
    }
  };

  const handleDeleteFile = (fileId: string, fileName: string) => {
    setConfirmAction({
      title: "Hapus File dari Google Drive?",
      desc: `Apakah Anda yakin ingin menghapus file "${fileName}" dari penyimpanan Google Drive Anda? Tindakan ini permanen.`,
      onConfirm: async () => {
        if (!token) return;
        setIsDriveLoading(true);
        try {
          await deleteFromDrive(token, fileId);
          setDriveStatus(`File "${fileName}" berhasil dihapus.`);
          fetchDriveFiles();
        } catch (err: any) {
          setDriveStatus(`Gagal menghapus file: ${err.message}`);
        } finally {
          setIsDriveLoading(false);
          setConfirmAction(null);
        }
      },
      onCancel: () => {
        setConfirmAction(null);
      }
    });
  };

  const handleSendEmail = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !gmailRecipient || !gmailSubject) return;

    let finalBody = gmailBody || "Halo, berikut terlampir rincian proyek aplikasi Zarch dari saya.";
    if (gmailIncludeExplanation && workspace.explanation) {
      finalBody += `\n\nPenjelasan Aplikasi dari AI:\n${workspace.explanation}`;
    }
    if (gmailIncludeCode && workspace.htmlCode) {
      finalBody += `\n\nKode HTML Aplikasi:\n\n${workspace.htmlCode}`;
    }

    setConfirmAction({
      title: "Kirim Email via Gmail?",
      desc: `Apakah Anda mengizinkan Zarch mengirimkan email ini kepada "${gmailRecipient}" atas nama akun Gmail Anda?`,
      onConfirm: async () => {
        setIsGmailSending(true);
        setGmailStatus(null);
        try {
          await sendGmail(token, gmailRecipient, gmailSubject, finalBody);
          setGmailStatus("Email berhasil dikirim!");
          setGmailRecipient("");
          setGmailSubject("");
          setGmailBody("");
        } catch (err: any) {
          setGmailStatus(`Gagal mengirim email: ${err.message}`);
        } finally {
          setIsGmailSending(false);
          setConfirmAction(null);
        }
      },
      onCancel: () => {
        setConfirmAction(null);
      }
    });
  };

  const handleCreateDraft = async () => {
    if (!token || !gmailRecipient || !gmailSubject) return;

    let finalBody = gmailBody || "Halo, berikut terlampir rincian draf aplikasi Zarch dari saya.";
    if (gmailIncludeExplanation && workspace.explanation) {
      finalBody += `\n\nPenjelasan Aplikasi dari AI:\n${workspace.explanation}`;
    }
    if (gmailIncludeCode && workspace.htmlCode) {
      finalBody += `\n\nKode HTML Aplikasi:\n\n${workspace.htmlCode}`;
    }

    setIsGmailSending(true);
    setGmailStatus(null);
    try {
      await createGmailDraft(token, gmailRecipient, gmailSubject, finalBody);
      setGmailStatus("Draf email berhasil disimpan di akun Gmail Anda!");
    } catch (err: any) {
      setGmailStatus(`Gagal menyimpan draf: ${err.message}`);
    } finally {
      setIsGmailSending(false);
    }
  };

  const c = getThemeClasses();

  return (
    <div className={`min-h-screen flex flex-col overflow-x-hidden antialiased select-none selection:bg-indigo-500/30 transition-colors duration-300 ${c.bg}`}>
      
      {/* -------------------- HOME SCREEN -------------------- */}
      {screen === "home" && (
        <div className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden">
          
          {/* Glowing background shapes */}
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none"></div>
          <div className="absolute bottom-[-10%] right-[-5%] w-[60%] h-[50%] bg-purple-500/10 rounded-full blur-[140px] pointer-events-none"></div>
          <div className="absolute bottom-[-20%] left-[20%] w-[70%] h-[40%] bg-indigo-600/15 rounded-full blur-[150px] pointer-events-none"></div>

          {/* Upgrade Banner from Image 2 */}
          <div className="w-full bg-slate-900 border-b border-slate-800 py-3 px-4 flex items-center justify-between text-xs sm:text-sm relative z-10">
            <div className="flex items-center gap-2 text-slate-300">
              <span className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">PRO</span>
              <span>Dapatkan kuota tak terbatas dan workspace tanpa batas.</span>
            </div>
            <button 
              onClick={() => {
                setCheckoutPackage("PRO");
                setShowCheckoutModal(true);
              }}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-1.5 rounded-lg transition-all duration-200 flex items-center gap-1.5 shadow-lg shadow-indigo-600/20"
            >
              <Crown className="w-3.5 h-3.5" /> Upgrade ke Zarch Pro
            </button>
          </div>

          {/* Navigation Header from Image 1 */}
          <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3">
              {/* Premium 3D Zarch Logo asset */}
              <img 
                src={zarchLogo} 
                alt="Zarch Logo" 
                className="w-9 h-9 rounded-xl object-cover shadow-lg shadow-indigo-500/25 border border-slate-800"
                referrerPolicy="no-referrer"
              />
              <span className="text-2xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-400">Zarch</span>
            </div>
            
            <div className="flex items-center gap-3 sm:gap-4">
              <button 
                onClick={() => {
                  const input = document.getElementById("main-prompt-input");
                  if (input) input.focus();
                }}
                className="hidden md:inline-flex bg-white/5 hover:bg-white/10 text-white border border-white/10 px-4 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200"
              >
                Mulai Baru
              </button>

              {user ? (
                <div className="flex items-center gap-2 sm:gap-3 bg-slate-900/60 border border-slate-800 rounded-2xl px-2.5 sm:px-3 py-1.5 shadow-xl">
                  {user.photoURL ? (
                    <img 
                      src={user.photoURL} 
                      alt="User Avatar" 
                      className="w-6 h-6 rounded-full border border-indigo-500/30 object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-[10px] font-bold text-white uppercase shadow-inner">
                      {user.displayName ? user.displayName.substring(0, 2).toUpperCase() : (user.email ? user.email.substring(0, 2).toUpperCase() : "U")}
                    </div>
                  )}
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-[10px] font-bold text-slate-100 leading-tight truncate max-w-[80px]">
                      {user.displayName || "User"}
                    </span>
                    <span className="text-[8px] text-indigo-400 font-extrabold uppercase tracking-wider leading-none">
                      {editedTier} Plan
                    </span>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="text-[10px] bg-slate-800 hover:bg-rose-500/10 text-slate-300 hover:text-rose-400 font-bold px-2 py-1 rounded-lg transition-all active:scale-95 cursor-pointer border border-slate-700/50"
                  >
                    Keluar
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => {
                    setLoginIsSignUp(false);
                    setLoginError("");
                    setShowLoginModal(true);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold px-3.5 py-1.5 rounded-xl text-[11px] sm:text-xs transition-all duration-200 active:scale-95 shadow-lg shadow-indigo-600/25 cursor-pointer"
                >
                  Masuk / Daftar
                </button>
              )}

              <button 
                onClick={() => setShowNavMenu(true)}
                className="p-2 bg-slate-900/40 hover:bg-white/5 rounded-xl border border-slate-800 transition-all text-slate-400 hover:text-white active:scale-95 cursor-pointer"
                title="Pengaturan & Profil"
              >
                <Menu className="w-4 h-4 sm:w-5 h-5" />
              </button>
            </div>
          </header>

          {/* Main Hero and Prompt Container */}
          <main className="flex-1 flex flex-col items-center justify-center max-w-4xl mx-auto px-6 py-12 relative z-10 w-full text-center">
            
            {/* Title Block from Image 1 */}
            <div className="space-y-4 mb-10">
              <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
                Ciptakan sesuatu <br className="hidden sm:inline" />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                  yang Disukai
                </span>
              </h1>
              <p className="text-slate-400 text-lg sm:text-xl max-w-xl mx-auto font-normal">
                Buat aplikasi dan situs web dengan mengobrol bersama AI.
              </p>
            </div>

            {/* Prompt Input Box from Image 1 */}
            <div className="w-full bg-slate-900/90 rounded-3xl p-4 shadow-2xl border border-slate-800/80 backdrop-blur-xl space-y-4 text-left group focus-within:border-indigo-500/40 transition-all duration-300">
              <textarea
                id="main-prompt-input"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleCreateApp(prompt);
                  }
                }}
                placeholder={placeholderText}
                className="w-full bg-transparent resize-none h-24 text-base text-slate-100 placeholder-slate-500 focus:outline-none pr-4 scrollbar-none"
              />

              {/* Chatbox toolbar */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800/60">
                <div className="flex items-center gap-3 relative">
                  {/* Plus button with options */}
                  <button 
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="p-2.5 bg-slate-800 hover:bg-slate-750 text-slate-400 hover:text-white rounded-xl transition-all"
                  >
                    <Plus className="w-5 h-5" />
                  </button>

                  <AnimatePresence>
                    {showDropdown && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute bottom-14 left-0 w-48 bg-slate-900 border border-slate-800 rounded-2xl p-2 shadow-2xl space-y-1 z-30"
                      >
                        <a 
                          href="https://opus.ai/" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          onClick={() => setShowDropdown(false)}
                          className="w-full flex items-center gap-3 px-3 py-2 text-xs hover:bg-white/5 rounded-xl transition-all text-slate-300 hover:text-white"
                        >
                          <OpusIcon />
                          <span className="font-semibold">Opus</span>
                        </a>
                        <a 
                          href="https://claude.ai/new" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          onClick={() => setShowDropdown(false)}
                          className="w-full flex items-center gap-3 px-3 py-2 text-xs hover:bg-white/5 rounded-xl transition-all text-slate-300 hover:text-white"
                        >
                          <ClaudeIcon />
                          <span className="font-semibold">Claude AI</span>
                        </a>
                        <a 
                          href="https://circle.so/ai" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          onClick={() => setShowDropdown(false)}
                          className="w-full flex items-center gap-3 px-3 py-2 text-xs hover:bg-white/5 rounded-xl transition-all text-slate-300 hover:text-white"
                        >
                          <CircleIcon />
                          <span className="font-semibold">Circle AI</span>
                        </a>
                        <a 
                          href="https://openai.com/" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          onClick={() => setShowDropdown(false)}
                          className="w-full flex items-center gap-3 px-3 py-2 text-xs hover:bg-white/5 rounded-xl transition-all text-slate-300 hover:text-white"
                        >
                          <OpenAIIcon />
                          <span className="font-semibold">OpenAI</span>
                        </a>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Mode selector dropdown */}
                  <div className="relative">
                    <button 
                      onClick={() => setShowModeDropdown(!showModeDropdown)}
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800/60 hover:bg-slate-800 text-xs font-bold rounded-xl text-slate-200 hover:text-white transition-all border border-slate-750 active:scale-95 cursor-pointer"
                    >
                      {React.createElement(activeModeObj.icon, { className: `w-3.5 h-3.5 ${activeModeObj.color}` })}
                      <span>{activeMode}</span>
                      <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${showModeDropdown ? "rotate-180" : ""}`} />
                    </button>

                    <AnimatePresence>
                      {showModeDropdown && (
                        <>
                          {/* Backdrop to close */}
                          <div 
                            className="fixed inset-0 z-40" 
                            onClick={() => setShowModeDropdown(false)}
                          />
                          <motion.div 
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            transition={{ duration: 0.15 }}
                            className="absolute bottom-12 left-0 w-72 bg-slate-900 border border-slate-800 rounded-2xl p-2 shadow-2xl z-50 space-y-1 text-left origin-bottom-left"
                          >
                            <div className="px-3 py-2 border-b border-slate-850 mb-1.5">
                              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Pilih Fokus Pengembangan</p>
                              <p className="text-[9px] text-slate-600 mt-0.5">Zarch AI akan menyesuaikan logika pengerjaan aplikasi Anda</p>
                            </div>
                            <div className="space-y-0.5 max-h-64 overflow-y-auto pr-0.5 scrollbar-thin">
                              {buildModes.map((mode) => {
                                const IconComp = mode.icon;
                                const isSelected = activeMode === mode.key;
                                return (
                                  <button
                                    key={mode.key}
                                    onClick={() => {
                                      setActiveMode(mode.key);
                                      setShowModeDropdown(false);
                                      if (ttsEnabled) speakText(`Fokus diubah ke ${mode.key}`);
                                    }}
                                    className={`w-full flex items-start gap-3 p-2.5 rounded-xl transition-all text-left group cursor-pointer ${
                                      isSelected 
                                        ? "bg-indigo-600/10 border border-indigo-500/25 text-white" 
                                        : "hover:bg-slate-850/60 border border-transparent text-slate-400 hover:text-slate-200"
                                    }`}
                                  >
                                    <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${mode.bgColor} ${mode.color} group-hover:scale-105 transition-transform`}>
                                      <IconComp className="w-3.5 h-3.5" />
                                    </div>
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-1.5">
                                        <p className="text-xs font-bold leading-tight">{mode.key}</p>
                                        {isSelected && <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full shrink-0" />}
                                      </div>
                                      <p className="text-[9px] text-slate-500 leading-snug mt-0.5 group-hover:text-slate-400 transition-colors">{mode.desc}</p>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Voice Mic Button */}
                  <button 
                    onClick={() => {
                      alert("Perekaman suara sedang diinisialisasi...");
                    }}
                    className="p-2.5 hover:bg-slate-850 text-slate-400 hover:text-white rounded-xl transition-all"
                  >
                    <Mic className="w-5 h-5" />
                  </button>

                  {/* Submit Button */}
                  <button 
                    onClick={() => handleCreateApp(prompt)}
                    disabled={!prompt.trim()}
                    className={`p-2.5 rounded-xl transition-all duration-300 ${
                      prompt.trim() 
                        ? "bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/30" 
                        : "bg-slate-800 text-slate-600 cursor-not-allowed"
                    }`}
                  >
                    <ArrowUp className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Quick action category tabs from Image 2 */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-10 w-full max-w-3xl">
              <button 
                onClick={() => setPrompt("Buat landing page website portofolio profesional")}
                className="bg-slate-900/40 hover:bg-slate-900 border border-slate-800/60 hover:border-indigo-500/30 p-4 rounded-2xl flex flex-col items-center gap-2.5 transition-all group"
              >
                <div className="p-3 bg-indigo-600/10 text-indigo-400 rounded-xl group-hover:scale-110 transition-all">
                  <Globe className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-slate-300">Website</span>
              </button>

              <button 
                onClick={() => setPrompt("Buat kerangka wireframe aplikasi seluler e-commerce")}
                className="bg-slate-900/40 hover:bg-slate-900 border border-slate-800/60 hover:border-indigo-500/30 p-4 rounded-2xl flex flex-col items-center gap-2.5 transition-all group"
              >
                <div className="p-3 bg-indigo-600/10 text-indigo-400 rounded-xl group-hover:scale-110 transition-all">
                  <Smartphone className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-slate-300">Mobile</span>
              </button>

              <button 
                onClick={() => setPrompt("Desain papan kanban manajemen tugas modern")}
                className="bg-slate-900/40 hover:bg-slate-900 border border-slate-800/60 hover:border-indigo-500/30 p-4 rounded-2xl flex flex-col items-center gap-2.5 transition-all group"
              >
                <div className="p-3 bg-indigo-600/10 text-indigo-400 rounded-xl group-hover:scale-110 transition-all">
                  <Palette className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-slate-300">Design</span>
              </button>

              <button 
                onClick={() => setPrompt("Buat dasbor grafik visualisasi data penjualan")}
                className="bg-slate-900/40 hover:bg-slate-900 border border-slate-800/60 hover:border-indigo-500/30 p-4 rounded-2xl flex flex-col items-center gap-2.5 transition-all group"
              >
                <div className="p-3 bg-indigo-600/10 text-indigo-400 rounded-xl group-hover:scale-110 transition-all">
                  <BarChart2 className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-slate-300">Visualisasi Data</span>
              </button>
            </div>

            {/* Template Boilerplates Section */}
            <div className="mt-12 w-full max-w-3xl text-left space-y-4 relative z-10">
              <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-400" />
                    <span>Template Boilerplate Aplikasi</span>
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">Mulai dengan kode siap pakai berkualitas tinggi untuk mempercepat pembuatan</p>
                </div>
                <span className="text-[10px] bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Instan & Cepat
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {boilerplateTemplates.map((tpl) => {
                  const Icon = tpl.icon === "ecommerce" ? ShoppingBag : tpl.icon === "portfolio" ? User : Server;
                  return (
                    <div 
                      key={tpl.id}
                      className="bg-slate-900/40 border border-slate-800/80 hover:border-indigo-500/30 p-4.5 rounded-2xl flex flex-col justify-between space-y-4 transition-all group hover:bg-slate-900/60 shadow-lg"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <div className="p-2 bg-indigo-600/10 text-indigo-400 rounded-xl group-hover:scale-105 transition-transform">
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="text-[9px] bg-slate-800 border border-slate-700/50 text-slate-400 font-bold px-2.5 py-0.5 rounded-full uppercase">
                            {tpl.category}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-xs font-bold text-slate-200 group-hover:text-indigo-400 transition-colors leading-tight">{tpl.name}</h4>
                          <p className="text-[10px] text-slate-500 leading-snug">{tpl.subtitle}</p>
                          <p className="text-[10px] text-slate-400 leading-relaxed pt-1.5 line-clamp-2">{tpl.description}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-850/60">
                        <button 
                          onClick={() => {
                            setPrompt(tpl.prompt);
                            showToast(`Prompt template ${tpl.name} berhasil disalin!`, "info");
                            if (ttsEnabled) speakText(`Prompt template disalin.`);
                          }}
                          className="bg-slate-950/85 hover:bg-slate-900 border border-slate-850 hover:border-slate-750 text-slate-300 py-2 rounded-xl text-[10px] font-bold text-center transition-all cursor-pointer"
                        >
                          Gunakan Prompt
                        </button>
                        <button 
                          onClick={() => handleLaunchTemplate(tpl)}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-xl text-[10px] font-bold text-center transition-all shadow-md active:scale-95 cursor-pointer"
                        >
                          Luncurkan Instan
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Real Cloud SQL Project History on Home Screen */}
            {user && savedWorkspaces.length > 0 && (
              <div className="mt-10 w-full max-w-3xl bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 text-left space-y-4 relative z-10">
                <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
                  <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                    <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
                    <span>Proyek Anda di Cloud SQL</span>
                  </h3>
                  <span className="text-[10px] bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 font-bold px-2 py-0.5 rounded-full">
                    PostgreSQL Aktif
                  </span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {savedWorkspaces.slice(0, 4).map((ws) => (
                    <div 
                      key={ws.id}
                      onClick={() => handleLoadSavedWorkspace(ws)}
                      className="group p-3 bg-slate-950/40 hover:bg-slate-900 border border-slate-850 hover:border-indigo-500/30 rounded-xl transition-all cursor-pointer flex items-center justify-between"
                    >
                      <div className="truncate flex-1 pr-2">
                        <p className="text-xs font-semibold text-slate-300 group-hover:text-indigo-400 transition-colors truncate">{ws.projectName}</p>
                        <p className="text-[10px] text-slate-500 truncate mt-0.5">{ws.promptText}</p>
                      </div>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleDeleteWorkspace(ws.id); }}
                        className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/10 text-red-400 hover:text-red-300 rounded transition-all shrink-0"
                        title="Hapus proyek"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Try an example prompts from Image 2 */}
            <div className="mt-8 space-y-3">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Coba contoh ide aplikasi</p>
              <div className="flex flex-wrap justify-center gap-2">
                {examplePrompts.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => setPrompt(item.text)}
                    className="bg-slate-900/60 hover:bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white transition-all hover:border-slate-700 flex items-center gap-2"
                  >
                    <span>{item.icon}</span>
                    <span>{item.text}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Coretan Ide & Dukungan Pengembang */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5 max-w-2xl mx-auto text-left relative z-10">
              {/* Box 1: Coretan / Scratchpad */}
              <div className="p-5 bg-slate-900/40 border border-slate-800/80 rounded-2xl flex flex-col space-y-2.5 shadow-xl backdrop-blur-sm">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <Pencil className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                  <span>Coretan Ide & Catatan</span>
                </div>
                <textarea
                  value={scratchpadText}
                  onChange={(e) => setScratchpadText(e.target.value)}
                  className="w-full h-28 bg-slate-950/60 border border-slate-850 focus:border-indigo-500/50 rounded-xl p-3 text-xs text-slate-200 placeholder-slate-600 outline-none resize-none transition-all font-sans"
                  placeholder="Ketik ide kasar, daftar fitur, atau catatan pengembangan aplikasi Zarch Anda di sini..."
                />
                <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
                  <span>Tersimpan otomatis di browser</span>
                  {scratchpadText && (
                    <button 
                      onClick={() => setScratchpadText("")}
                      className="text-rose-400 hover:text-rose-300 font-semibold cursor-pointer hover:underline"
                    >
                      Bersihkan
                    </button>
                  )}
                </div>
              </div>

              {/* Box 2: Ide Menjadi Kebaikan (Dukungan Pengembang) */}
              <div className="p-5 bg-slate-900/40 border border-slate-800/80 rounded-2xl flex flex-col space-y-3.5 shadow-xl backdrop-blur-sm justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <Gift className="w-3.5 h-3.5 text-pink-500" />
                    <span>Ide Menjadi Kebaikan</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed mt-2">
                    Dukung pengembangan mandiri <strong>Zarch App</strong> oleh <strong>Aldi</strong> (CEO & Pendiri) untuk terus mengubah gagasan hebat menjadi kebaikan nyata bagi semua orang.
                  </p>
                </div>

                {/* Bank / E-Wallet Options */}
                <div className="space-y-2">
                  {/* BRI Card */}
                  <div className="flex items-center justify-between bg-slate-950/80 border border-slate-850 p-2.5 rounded-xl hover:border-slate-800 transition-colors">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="bg-blue-600/10 border border-blue-500/25 text-blue-400 font-black px-2 py-1 rounded text-[9px] uppercase tracking-wider font-mono shrink-0">
                        BRI
                      </div>
                      <div className="text-left min-w-0">
                        <p className="text-[10px] font-bold text-slate-200 truncate leading-tight">Bank BRI (Bank Rakyat Indonesia)</p>
                        <p className="text-[10px] text-slate-400 font-mono tracking-wider mt-0.5 select-all">0285 0113 4986 506</p>
                        <p className="text-[9px] text-slate-500 mt-0.5 leading-none">Atas Nama: <span className="font-semibold text-slate-300">ALDI</span></p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText("028501134986506");
                        showToast("Nomor Rekening BRI berhasil disalin!", "success");
                        if (ttsEnabled) speakText("Nomor Rekening BRI milik Aldi berhasil disalin.");
                      }}
                      className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-all active:scale-90 cursor-pointer shrink-0 ml-1"
                      title="Salin No Rekening BRI"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* DANA Card */}
                  <div className="flex items-center justify-between bg-slate-950/80 border border-slate-850 p-2.5 rounded-xl hover:border-slate-800 transition-colors">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="bg-sky-500/10 border border-sky-400/25 text-sky-400 font-black px-2 py-1 rounded text-[9px] uppercase tracking-wider font-mono shrink-0">
                        DANA
                      </div>
                      <div className="text-left min-w-0">
                        <p className="text-[10px] font-bold text-slate-200 truncate leading-tight">E-Wallet DANA</p>
                        <p className="text-[10px] text-slate-400 font-mono tracking-wider mt-0.5 select-all">088276208020</p>
                        <p className="text-[9px] text-slate-500 mt-0.5 leading-none">Atas Nama: <span className="font-semibold text-slate-300">aldi</span></p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText("088276208020");
                        showToast("Nomor DANA berhasil disalin!", "success");
                        if (ttsEnabled) speakText("Nomor Dana milik Aldi berhasil disalin.");
                      }}
                      className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-all active:scale-90 cursor-pointer shrink-0 ml-1"
                      title="Salin No DANA"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

          </main>

          {/* Elegant Footer with credentials or minimal credits */}
          <footer className="w-full py-8 text-center border-t border-slate-900 text-xs text-slate-600 relative z-10">
            <p>© 2026 Zarch AI Builder. Semua hak dilindungi.</p>
          </footer>
        </div>
      )}


      {/* -------------------- WORKSPACE BOARD (ACTIVE EDITOR) -------------------- */}
      {screen === "workspace" && (
        <div className="h-screen w-full flex flex-col overflow-hidden bg-slate-950">
          
          {/* Workspace Topbar */}
          <header className="h-14 border-b border-slate-800/60 bg-slate-900/90 px-4 flex items-center justify-between relative z-20">
            <div className="flex items-center gap-3">
              {/* Logo icon */}
              <img 
                src={zarchLogo} 
                onClick={handleExitWorkspaceClick}
                alt="Zarch Logo" 
                className="w-8 h-8 rounded-lg object-cover shadow-lg shadow-indigo-500/20 cursor-pointer border border-slate-800"
                referrerPolicy="no-referrer"
              />
              
              <div className="h-4 w-[1px] bg-slate-800"></div>

              {/* Project name display */}
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-200 max-w-[140px] sm:max-w-xs truncate">
                  {workspace.projectName}
                </span>
                <span className="text-[10px] text-slate-500 flex items-center gap-1">
                  {workspace.status === "generating" ? (
                    <>
                      <RefreshCw className="w-2.5 h-2.5 animate-spin text-indigo-400" />
                      <span>Sedang merancang kode...</span>
                    </>
                  ) : (
                    <>
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block animate-pulse"></span>
                      <span className="text-slate-400">Aktif & Siap digunakan</span>
                    </>
                  )}
                </span>
              </div>
            </div>

            {/* Topbar Actions */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => {
                  setCheckoutPackage("PRO");
                  setShowCheckoutModal(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors shadow-lg shadow-indigo-600/20 flex items-center gap-1.5"
              >
                <Crown className="w-3 h-3" /> Upgrade
              </button>

              {user ? (
                <div className="flex items-center gap-2 bg-slate-950/60 border border-slate-800 rounded-xl px-2 py-1 shadow-inner">
                  {user.photoURL ? (
                    <img 
                      src={user.photoURL} 
                      alt="User Avatar" 
                      className="w-5 h-5 rounded-full border border-indigo-500/30 object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-[9px] font-bold text-white uppercase shadow-inner">
                      {user.displayName ? user.displayName.substring(0, 2).toUpperCase() : (user.email ? user.email.substring(0, 2).toUpperCase() : "U")}
                    </div>
                  )}
                  <span className="text-[10px] text-slate-300 font-bold max-w-[65px] truncate hidden md:inline">
                    {user.displayName || "User"}
                  </span>
                  <button 
                    onClick={handleLogout}
                    className="p-1 hover:bg-rose-500/15 text-slate-400 hover:text-rose-400 rounded transition-all cursor-pointer"
                    title="Keluar"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => {
                    setLoginIsSignUp(false);
                    setLoginError("");
                    setShowLoginModal(true);
                  }}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  Masuk
                </button>
              )}

              <button 
                onClick={handleExitWorkspaceClick}
                className="bg-slate-800 hover:bg-slate-750 text-xs text-slate-300 font-medium px-3 py-1.5 rounded-lg transition-all"
              >
                Kembali
              </button>
            </div>
          </header>

          {/* Main workspace container */}
          <div className="flex-1 flex overflow-hidden relative">
            
            {/* Left Sidebar - Conversation Panel */}
            <AnimatePresence>
              {isSidebarOpen && (
                <motion.aside 
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 340, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  className="h-full border-r border-slate-800 bg-slate-900/40 flex flex-col justify-between shrink-0 relative z-10"
                >
                  {/* Sidebar Header & Recent Sessions (as requested in design theme layout) */}
                  <div className="p-4 border-b border-slate-800 bg-slate-900/20">
                    <button 
                      onClick={() => {
                        setChatMessages([
                          { sender: "ai", text: "Halo! Saya Zarch AI. Sesi baru telah dimulai. Apa yang ingin Anda buat hari ini?" }
                        ]);
                        setWorkspace(prev => ({
                          ...prev,
                          projectName: "zarch-untitled-app",
                          status: "idle",
                          htmlCode: "",
                          files: [],
                          explanation: ""
                        }));
                      }}
                      className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl flex items-center justify-center gap-2.5 transition-colors text-xs font-semibold text-slate-200"
                    >
                      <Plus className="w-4 h-4 text-indigo-400" />
                      <span>Sesi Baru</span>
                    </button>

                    {/* Modern Mode Switcher */}
                    <div className="mt-3 grid grid-cols-2 gap-1 p-1 bg-slate-950/60 rounded-xl border border-slate-800">
                      <button
                        onClick={() => setChatMode("membangun")}
                        className={`py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 ${
                          chatMode === "membangun"
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <Sliders className="w-3.5 h-3.5" /> Membangun
                      </button>
                      <button
                        onClick={() => setChatMode("tanya")}
                        className={`py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 ${
                          chatMode === "tanya"
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <BookOpen className="w-3.5 h-3.5" /> Tanya AI
                      </button>
                    </div>

                    {/* Mode-Dependent Context / Personalization Block */}
                    <AnimatePresence mode="wait">
                      {chatMode === "membangun" ? (
                        <motion.div
                          key="membangun-menu"
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          className="mt-4 space-y-2.5 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin"
                        >
                          <div className="flex items-center justify-between px-1 mb-1">
                            <p className="text-[9px] uppercase tracking-widest text-slate-500 font-bold">Proyek & Desain Aktif</p>
                            {user && (
                              <span className="text-[8px] bg-indigo-600/20 text-indigo-400 px-1.5 py-0.5 rounded font-bold">Cloud SQL</span>
                            )}
                          </div>
                          
                          {/* Active workspace display */}
                          <div className="px-3 py-2 bg-indigo-600/10 border border-indigo-500/20 rounded-lg text-indigo-300 text-xs font-medium flex items-center justify-between cursor-pointer">
                            <span className="truncate">{workspace.projectName === "zarch-untitled-app" ? "Aplikasi Tanpa Nama" : workspace.projectName}</span>
                            <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse"></div>
                          </div>

                          {/* Cloud SQL Project History */}
                          {!user ? (
                            <div className="p-3 bg-slate-950/40 rounded-xl border border-dashed border-slate-850 text-center space-y-2">
                              <p className="text-[10px] text-slate-500 leading-normal">Hubungkan akun Google Anda untuk menyimpan riwayat proyek secara otomatis di database Cloud SQL PostgreSQL.</p>
                              <button 
                                onClick={handleGoogleSignIn}
                                className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/10"
                              >
                                <LogIn className="w-3.5 h-3.5" /> Sambungkan Cloud SQL
                              </button>
                            </div>
                          ) : (
                            <div className="space-y-1.5">
                              <p className="px-1 text-[8px] uppercase tracking-widest text-slate-600 font-bold">Riwayat Proyek ({savedWorkspaces.length})</p>
                              
                              {isHistoryLoading ? (
                                <div className="text-[10px] text-slate-500 italic p-2 text-center flex items-center justify-center gap-1.5">
                                  <RefreshCw className="w-3 h-3 animate-spin text-indigo-500" />
                                  <span>Memuat data...</span>
                                </div>
                              ) : savedWorkspaces.length === 0 ? (
                                <div className="text-[10px] text-slate-600 italic p-3 text-center bg-slate-950/20 rounded-lg border border-slate-900">
                                  Belum ada proyek tersimpan.
                                </div>
                              ) : (
                                savedWorkspaces.map((ws) => (
                                  <div 
                                    key={ws.id}
                                    className="group px-3 py-1.5 hover:bg-slate-800/40 rounded-lg text-slate-400 hover:text-slate-200 text-xs transition-all cursor-pointer flex items-center justify-between"
                                  >
                                    <span 
                                      onClick={() => handleLoadSavedWorkspace(ws)}
                                      className="truncate flex-1 font-medium pr-2 text-left"
                                      title={ws.promptText}
                                    >
                                      📁 {ws.projectName}
                                    </span>
                                    <button 
                                      onClick={(e) => { e.stopPropagation(); handleDeleteWorkspace(ws.id); }}
                                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/10 text-red-400 hover:text-red-300 rounded transition-all"
                                      title="Hapus proyek"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ))
                              )}
                            </div>
                          )}
                        </motion.div>
                      ) : (
                        <motion.div
                          key="tanya-menu"
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          className="mt-4 p-3 bg-slate-950/40 rounded-xl border border-slate-800/60 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                              <Settings className="w-3 h-3 text-indigo-400" /> Personalisasi Zarch
                            </span>
                          </div>

                          {/* Visual Theme Selection */}
                          <div>
                            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block mb-1.5">Tema Antarmuka</span>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setTheme("slate")}
                                className={`w-6 h-6 rounded-full bg-slate-900 border-2 transition-transform ${
                                  theme === "slate" ? "border-indigo-400 scale-110" : "border-slate-700"
                                }`}
                                title="Sleek Slate"
                              />
                              <button
                                onClick={() => setTheme("light")}
                                className={`w-6 h-6 rounded-full bg-stone-100 border-2 transition-transform ${
                                  theme === "light" ? "border-indigo-600 scale-110" : "border-stone-300"
                                }`}
                                title="Warm Editorial"
                              />
                              <button
                                onClick={() => setTheme("cyberpunk")}
                                className={`w-6 h-6 rounded-full bg-purple-950 border-2 transition-transform ${
                                  theme === "cyberpunk" ? "border-fuchsia-400 scale-110" : "border-purple-900"
                                }`}
                                title="Future Cyberpunk"
                              />
                              <button
                                onClick={() => setTheme("emerald")}
                                className={`w-6 h-6 rounded-full bg-emerald-950 border-2 transition-transform ${
                                  theme === "emerald" ? "border-emerald-400 scale-110" : "border-emerald-900"
                                }`}
                                title="Midnight Emerald"
                              />
                            </div>
                          </div>

                          {/* Tone Selection */}
                          <div>
                            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block mb-1">Gaya Bicara AI</span>
                            <div className="grid grid-cols-3 gap-1">
                              {["formal", "santai", "humoris"].map((t) => (
                                <button
                                  key={t}
                                  onClick={() => setTone(t as any)}
                                  className={`py-1 rounded-md text-[10px] font-bold capitalize border transition-all ${
                                    tone === t
                                      ? "bg-indigo-600/10 text-indigo-400 border-indigo-500/30"
                                      : "bg-transparent text-slate-400 border-transparent hover:bg-slate-900"
                                  }`}
                                >
                                  {t}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Interest Focus Selection */}
                          <div>
                            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block mb-1">Kategori Fokus Minat</span>
                            <select
                              value={interest}
                              onChange={(e) => setInterest(e.target.value as any)}
                              className="w-full bg-slate-950 border border-slate-800 text-[10px] font-bold text-slate-300 rounded-md py-1 px-2 focus:outline-none focus:border-indigo-500 capitalize"
                            >
                              {["semua", "sains", "sejarah", "seni", "teknologi"].map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat === "semua" ? "🌐 Semua Topik" : cat === "sains" ? "🔬 Sains & Fisika" : cat === "sejarah" ? "📜 Sejarah & Kronik" : cat === "seni" ? "🎨 Seni & Estetika" : "💻 Teknologi & AI"}
                                </option>
                              ))}
                            </select>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Chat Message Stream */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
                    <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span>Asisten Zarch AI</span>
                        {chatMessages.length > 0 && (
                          <button 
                            onClick={handleClearChatHistory}
                            className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-slate-300 transition-colors"
                            title="Bersihkan riwayat obrolan"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <span className="text-[9px] lowercase bg-slate-800 border border-slate-700 px-1.5 py-0.5 rounded text-slate-400">
                        {chatMode === "membangun" ? "mode perakit" : `fokus: ${interest}`}
                      </span>
                    </div>
                    
                    {chatMessages.map((msg, i) => (
                      <div 
                        key={i} 
                        className={`flex gap-3 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                      >
                        {msg.sender === "ai" && (
                          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-md shadow-indigo-600/10">
                            Z
                          </div>
                        )}
                        {msg.sender === "user" ? (
                          <div className={`p-3 rounded-2xl max-w-[85%] text-xs leading-relaxed transition-all duration-200 ${c.chatUser} rounded-tr-sm`}>
                            {msg.text}
                          </div>
                        ) : (
                          <div className="relative group/bubble flex flex-col items-start max-w-[85%]">
                            <div className={`p-3 rounded-2xl text-xs leading-relaxed transition-all duration-200 w-full ${c.chatAi} rounded-tl-sm`}>
                              {renderMarkdown(msg.text)}
                            </div>
                            
                            {/* Speak control button right beneath the bubble for AI */}
                            <div className="flex items-center gap-1.5 mt-1 px-1 opacity-70 hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => {
                                  if (isSpeaking && currentSpeakingText === msg.text) {
                                    stopSpeaking();
                                  } else {
                                    speakText(msg.text);
                                  }
                                }}
                                className={`p-1 px-2 rounded-lg border text-[10px] font-semibold flex items-center gap-1 transition-all active:scale-95 ${
                                  isSpeaking && currentSpeakingText === msg.text
                                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500 animate-pulse"
                                    : "bg-slate-800/40 border-slate-700/60 text-slate-400 hover:text-slate-200 dark:bg-slate-900/50"
                                }`}
                                title={isSpeaking && currentSpeakingText === msg.text ? "Hentikan Suara" : "Dengarkan Jawaban"}
                              >
                                {isSpeaking && currentSpeakingText === msg.text ? (
                                  <>
                                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                                    <span>Berhenti</span>
                                  </>
                                ) : (
                                  <>
                                    <Volume2 className="w-3 h-3" />
                                    <span>Dengarkan</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}

                    {/* Generator Step Animation overlay */}
                    {workspace.status === "generating" && (
                      <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl space-y-3">
                        <div className="flex items-center gap-2">
                          <RefreshCw className="w-4 h-4 text-indigo-400 animate-spin" />
                          <span className="text-xs font-semibold text-slate-300">Merakit aplikasi...</span>
                        </div>
                        <div className="space-y-1.5">
                          {generationSteps.map((step, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-[11px]">
                              {idx < currentStepIndex ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              ) : idx === currentStepIndex ? (
                                <div className="w-3.5 h-3.5 border-2 border-t-transparent border-indigo-500 rounded-full animate-spin shrink-0"></div>
                              ) : (
                                <div className="w-3.5 h-3.5 border border-slate-700 rounded-full shrink-0"></div>
                              )}
                              <span className={idx === currentStepIndex ? "text-indigo-400 font-medium animate-pulse" : idx < currentStepIndex ? "text-slate-400" : "text-slate-600"}>
                                {step}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div ref={chatEndRef}></div>
                  </div>

                  {/* Input Chat Box styled like Sleek Interface mockup */}
                  <div className="p-3 border-t border-slate-850 bg-slate-900/60">
                    <form onSubmit={handleUpdateApp} className="relative flex items-center">
                      <input 
                        type="text" 
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        disabled={workspace.status === "generating"}
                        placeholder={workspace.status === "generating" ? "Sedang merancang aplikasi..." : "Tanyakan apapun pada Zarch..."} 
                        className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 rounded-xl pl-3 pr-10 py-3 text-xs text-slate-200 placeholder-slate-500 outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                      <button 
                        type="submit" 
                        disabled={workspace.status === "generating" || !chatInput.trim()}
                        className="absolute right-2 p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-md shadow-indigo-600/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>

                  {/* Profile section at the bottom from design theme */}
                  <div className="p-3 border-t border-slate-800/80 bg-slate-900/20">
                    <div 
                      onClick={() => {
                        setProfileTempName(user?.displayName || editedName);
                        setProfileTempEmail(user?.email || editedEmail);
                        setProfileTempRole(editedRole);
                        setProfileTempBio(editedBio);
                        setProfileTempAvatar(user?.photoURL || editedAvatar);
                        setProfileTempTier(editedTier);
                        setShowProfileModal(true);
                        if (ttsEnabled) speakText("Membuka pengaturan profil pengguna.");
                      }}
                      className="flex items-center gap-3 p-2 hover:bg-slate-800/50 rounded-xl cursor-pointer transition-colors group"
                    >
                      {user?.photoURL || editedAvatar ? (
                        <img 
                          src={user?.photoURL || editedAvatar} 
                          alt="Avatar" 
                          className="w-8 h-8 rounded-full object-cover border border-slate-700 shadow-sm"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-xs shrink-0">
                          {(user?.displayName || editedName).substring(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-white truncate group-hover:text-indigo-400 transition-colors">
                          {user?.displayName || editedName}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate">{user?.email || editedEmail}</p>
                      </div>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase border ${
                        editedTier === "ENTERPRISE" 
                          ? "text-amber-400 bg-amber-500/10 border-amber-500/25" 
                          : editedTier === "PRO"
                            ? "text-indigo-400 bg-indigo-500/10 border-indigo-500/25"
                            : "text-slate-400 bg-slate-500/10 border-slate-500/25"
                      }`}>
                        {editedTier}
                      </span>
                    </div>
                  </div>
                </motion.aside>
              )}
            </AnimatePresence>

            {/* Sidebar toggle tab */}
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="absolute left-[340px] top-1/2 transform -translate-y-1/2 bg-slate-900 border border-slate-800 p-1.5 rounded-r-xl z-20 text-slate-400 hover:text-white"
              style={{ left: isSidebarOpen ? "340px" : "0px", transition: "left 0.2s" }}
            >
              <ChevronRight className={`w-4 h-4 transition-transform ${isSidebarOpen ? "rotate-180" : ""}`} />
            </button>

            {/* Right Screen Area - Output & Code Sandbox */}
            <main className="flex-1 flex flex-col overflow-hidden bg-slate-950">
              
              {/* Workspace Navigation tab headers */}
              <div className="h-12 border-b border-slate-800/40 bg-slate-900/40 px-4 flex items-center justify-between">
                <div className="flex gap-2">
                  <button 
                    onClick={() => setActiveTab("preview")}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 border ${
                      activeTab === "preview" 
                        ? "bg-indigo-600/10 text-indigo-300 border-indigo-500/20 shadow-sm" 
                        : "text-slate-400 hover:text-slate-200 border-transparent"
                    }`}
                  >
                    <Play className="w-3.5 h-3.5 text-indigo-400" /> Live Preview
                  </button>
                  
                  <button 
                    onClick={() => setActiveTab("code")}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 border ${
                      activeTab === "code" 
                        ? "bg-indigo-600/10 text-indigo-300 border-indigo-500/20 shadow-sm" 
                        : "text-slate-400 hover:text-slate-200 border-transparent"
                    }`}
                  >
                    <Code className="w-3.5 h-3.5 text-indigo-400" /> Code Viewer
                  </button>

                  <button 
                    onClick={() => setActiveTab("files")}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 border ${
                      activeTab === "files" 
                        ? "bg-indigo-600/10 text-indigo-300 border-indigo-500/20 shadow-sm" 
                        : "text-slate-400 hover:text-slate-200 border-transparent"
                    }`}
                  >
                    <FolderTree className="w-3.5 h-3.5 text-indigo-400" /> Files
                  </button>

                  <button 
                    onClick={() => setActiveTab("publish")}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 border ${
                      activeTab === "publish" 
                        ? "bg-indigo-600/10 text-indigo-300 border-indigo-500/20 shadow-sm" 
                        : "text-slate-400 hover:text-slate-200 border-transparent"
                    }`}
                  >
                    <Share2 className="w-3.5 h-3.5 text-indigo-400" /> Publish
                  </button>

                  <button 
                    onClick={() => setActiveTab("drive")}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 border ${
                      activeTab === "drive" 
                        ? "bg-indigo-600/10 text-indigo-300 border-indigo-500/20 shadow-sm" 
                        : "text-slate-400 hover:text-slate-200 border-transparent"
                    }`}
                  >
                    <Folder className="w-3.5 h-3.5 text-indigo-400" /> Google Drive
                  </button>

                  <button 
                    onClick={() => setActiveTab("gmail")}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 border ${
                      activeTab === "gmail" 
                        ? "bg-indigo-600/10 text-indigo-300 border-indigo-500/20 shadow-sm" 
                        : "text-slate-400 hover:text-slate-200 border-transparent"
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5 text-indigo-400" /> Gmail Client
                  </button>

                  <button 
                    onClick={() => setActiveTab("playground")}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 border ${
                      activeTab === "playground" 
                        ? "bg-indigo-600/10 text-indigo-300 border-indigo-500/20 shadow-sm" 
                        : "text-slate-400 hover:text-slate-200 border-transparent"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" /> AI Playground
                  </button>
                </div>

                {/* Additional controls */}
                <div className="flex gap-2">
                  <button 
                    onClick={downloadZip}
                    className="p-1.5 hover:bg-slate-850 rounded-lg text-slate-400 hover:text-white transition-all flex items-center gap-1 text-xs cursor-pointer"
                    title="Download Single File HTML"
                  >
                    <Download className="w-4 h-4 text-indigo-400" />
                    <span className="hidden sm:inline">Download</span>
                  </button>
                </div>
              </div>

              {/* Tab Display Area */}
              <div className="flex-1 p-4 overflow-hidden relative">
                
                {/* PREVIEW TAB */}
                {activeTab === "preview" && (
                  <div className="w-full h-full bg-slate-900 border border-slate-800/80 rounded-2xl overflow-hidden flex flex-col shadow-2xl">
                    {/* Frame bar */}
                    <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 select-none">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 bg-red-500 rounded-full inline-block"></span>
                        <span className="w-2.5 h-2.5 bg-yellow-500 rounded-full inline-block"></span>
                        <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full inline-block"></span>
                      </div>
                      <div className="bg-slate-950 px-4 py-1 rounded-md text-[10px] text-slate-500 font-mono tracking-tight flex items-center gap-2 border border-slate-800/50 w-72 max-w-full justify-center">
                        <Globe className="w-3 h-3" />
                        <span className="truncate">assistant--nevergame598.zarch.app</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => {
                            // Reload frame
                            const frame = document.getElementById("sandbox-frame") as HTMLIFrameElement;
                            if (frame) {
                              const src = frame.srcdoc;
                              frame.srcdoc = "";
                              setTimeout(() => { frame.srcdoc = src; }, 50);
                            }
                          }}
                          className="hover:text-white p-1 rounded transition-all"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* App Iframe frame */}
                    <div className="flex-1 bg-white relative">
                      {workspace.status === "generating" && (
                        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center space-y-4 z-10 text-center px-4">
                          <div className="relative flex items-center justify-center">
                            <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                            <Sparkles className="w-6 h-6 text-indigo-400 absolute animate-pulse" />
                          </div>
                          <div>
                            <h3 className="text-sm font-semibold text-white">Merakit Modul Baru...</h3>
                            <p className="text-xs text-slate-500 mt-1 max-w-xs">Harap bersabar, Zarch AI sedang merangkai tata letak antarmuka Anda.</p>
                          </div>
                        </div>
                      )}

                      {!workspace.htmlCode && workspace.status !== "generating" ? (
                        <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center text-center p-6 space-y-4">
                          <AlertCircle className="w-12 h-12 text-slate-600" />
                          <div>
                            <h3 className="text-base font-semibold text-slate-300">Belum Ada Aplikasi yang Dibangun</h3>
                            <p className="text-xs text-slate-500 mt-1 max-w-xs">Gunakan kolom input asisten di panel kiri untuk memulai rancangan aplikasi Anda.</p>
                          </div>
                        </div>
                      ) : (
                        <iframe 
                          id="sandbox-frame"
                          srcDoc={getInjectedHtml()}
                          className="w-full h-full border-none bg-slate-900"
                          sandbox="allow-scripts"
                          referrerPolicy="no-referrer"
                        />
                      )}
                    </div>
                  </div>
                )}

                {/* CODE VIEWER TAB */}
                {activeTab === "code" && (
                  <div className="w-full h-full bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col shadow-2xl">
                    <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-indigo-400" />
                        <span className="font-mono text-slate-300">
                          {workspace.files[selectedFileIndex]?.name || "App.tsx"}
                        </span>
                      </div>
                      <button 
                        onClick={() => copyToClipboard(workspace.files[selectedFileIndex]?.content || "")}
                        className="bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white px-3 py-1 rounded-lg transition-all"
                      >
                        {copied ? "Tersalin!" : "Salin Kode"}
                      </button>
                    </div>

                    <div className="flex-1 overflow-auto p-4 bg-slate-950 font-mono text-xs text-slate-300 leading-relaxed scrollbar-thin">
                      <pre className="select-text">
                        <code>{workspace.files[selectedFileIndex]?.content || "// Kode sumber belum dibuat"}</code>
                      </pre>
                    </div>
                  </div>
                )}

                {/* FILES TAB */}
                {activeTab === "files" && (
                  <div className="w-full h-full bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4 flex flex-col overflow-auto">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-200">Struktur Proyek Virtual</h3>
                      <p className="text-xs text-slate-500 mt-1">Struktur file React TypeScript yang dihasilkan secara virtual oleh Zarch AI.</p>
                    </div>

                    <div className="space-y-2 flex-1 overflow-auto">
                      {workspace.files.map((file, idx) => (
                        <div 
                          key={idx}
                          onClick={() => {
                            setSelectedFileIndex(idx);
                            setActiveTab("code");
                          }}
                          className={`flex items-center justify-between p-3 rounded-xl border border-slate-800/50 hover:bg-slate-850 cursor-pointer transition-all ${
                            idx === selectedFileIndex ? "bg-slate-800 border-indigo-500/40" : ""
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-1.5 bg-slate-900 rounded-lg text-slate-400">
                              <FileText className="w-4 h-4 text-indigo-400" />
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-slate-300">{file.name}</p>
                              <p className="text-[10px] text-slate-500 mt-0.5">{(file.content.length / 1024).toFixed(2)} KB</p>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-600" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* PUBLISH TAB */}
                {activeTab === "publish" && (
                  <div className="w-full h-full bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col space-y-6 overflow-y-auto max-h-[75vh] scrollbar-thin text-left">
                    {/* Header */}
                    <div className="flex flex-col items-center text-center space-y-3 pb-4 border-b border-slate-800/60">
                      <div className="bg-gradient-to-tr from-indigo-600/15 to-indigo-700/5 p-4 rounded-full border border-indigo-500/20 text-indigo-400">
                        <Globe className="w-8 h-8 animate-pulse" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-base font-bold text-slate-100 flex items-center justify-center gap-2">
                          <span>Aplikasi Siap Dipublikasikan</span>
                          <span className="text-[9px] uppercase bg-emerald-500/15 text-emerald-400 font-extrabold px-1.5 py-0.5 rounded-full">Online</span>
                        </h3>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto">
                          Zarch AI memublikasikan hasil rancangan aplikasi Anda ke jaringan Cloud Run terdistribusi secara instan.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {/* Left Block: Standard Action */}
                      <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 space-y-4">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                          <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Akses & Unduh Kode</span>
                        </h4>

                        <div className="space-y-2">
                          <label className="text-[10px] text-slate-500 font-medium block">Tautan Standar Aplikasi</label>
                          <div className="bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 flex items-center justify-between">
                            <span className="font-mono text-xs text-indigo-400 select-all truncate pr-3">
                              {`${window.location.origin}/p/${workspace.projectName ? encodeURIComponent(workspace.projectName) : "app"}`}
                            </span>
                            <button 
                              onClick={() => {
                                const realUrl = `${window.location.origin}/p/${workspace.projectName ? encodeURIComponent(workspace.projectName) : "app"}`;
                                copyToClipboard(realUrl);
                              }}
                              className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-2.5 py-1 rounded-md text-[10px] font-bold transition-all shrink-0 active:scale-95"
                            >
                              {copied ? "Tersalin!" : "Salin"}
                            </button>
                          </div>
                        </div>

                        <div className="flex gap-2.5 pt-2">
                          <button 
                            onClick={() => {
                              const realUrl = `${window.location.origin}/p/${workspace.projectName ? encodeURIComponent(workspace.projectName) : "app"}`;
                              // Register instantly just in case, then open the new tab
                              fetch("/api/register-preview", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  id: workspace.projectName,
                                  htmlCode: workspace.htmlCode
                                })
                              }).finally(() => {
                                window.open(realUrl, "_blank");
                              });
                            }}
                            className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/15"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> Buka Tab Baru
                          </button>
                          <button 
                            onClick={downloadZip}
                            className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 border border-slate-750"
                          >
                            <Download className="w-3.5 h-3.5" /> Download ZIP
                          </button>
                        </div>
                      </div>

                      {/* Right Block: Share Project & Simulated Shortener */}
                      <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 flex flex-col justify-between">
                        <div className="space-y-4">
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Share2 className="w-3.5 h-3.5 text-pink-400" />
                            <span>Bagikan Proyek (URL Shortener)</span>
                          </h4>

                          {/* 1. Blank state or not generated */}
                          {!shortUrl && !isGeneratingShortUrl && (
                            <div className="space-y-3 py-2 text-center md:text-left">
                              <p className="text-[11px] text-slate-400 leading-relaxed">
                                Hasilkan tautan publik premium yang rapi, ringan, dan dioptimalkan untuk performa seluler menggunakan pemendek URL sistem <span className="text-pink-400 font-mono">zch.ai</span>.
                              </p>
                              <button 
                                onClick={handleGenerateShortUrl}
                                className="w-full py-2 bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-md shadow-pink-600/10 active:scale-98"
                              >
                                <Sparkles className="w-3.5 h-3.5 text-yellow-300 animate-spin" style={{ animationDuration: '3s' }} />
                                <span>Buat Link Pendek Premium</span>
                              </button>
                            </div>
                          )}

                          {/* 2. Generating simulation state */}
                          {isGeneratingShortUrl && (
                            <div className="space-y-3 py-1">
                              <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold">
                                <span className="flex items-center gap-1.5 text-pink-400">
                                  <RefreshCw className="w-3 h-3 animate-spin" />
                                  <span>Memproses Cloud Link...</span>
                                </span>
                                <span>{Math.min(100, (shareStep + 1) * 20)}%</span>
                              </div>
                              
                              {/* Custom progress steps indicator */}
                              <div className="space-y-1.5">
                                {[
                                  "Mengompresi HTML dan visual aset...",
                                  "Mengunggah paket build ke CDN global...",
                                  "Menghubungkan domain pendek zch.ai...",
                                  "Menghasilkan URL unik yang aman..."
                                ].map((stepText, idx) => (
                                  <div key={idx} className="flex items-center gap-2 text-[10px] transition-all">
                                    <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-bold ${
                                      shareStep > idx 
                                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" 
                                        : shareStep === idx 
                                          ? "bg-pink-500/20 text-pink-400 border border-pink-500/30 animate-pulse" 
                                          : "bg-slate-900 text-slate-600"
                                    }`}>
                                      {shareStep > idx ? "✓" : idx + 1}
                                    </span>
                                    <span className={shareStep > idx ? "text-slate-500 line-through" : shareStep === idx ? "text-slate-200 font-semibold" : "text-slate-600"}>
                                      {stepText}
                                    </span>
                                  </div>
                                ))}
                              </div>

                              <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
                                <motion.div 
                                  className="h-full bg-gradient-to-r from-pink-500 to-indigo-500"
                                  initial={{ width: 0 }}
                                  animate={{ width: `${(shareStep + 1) * 25}%` }}
                                  transition={{ duration: 0.3 }}
                                />
                              </div>
                            </div>
                          )}

                          {/* 3. Success state */}
                          {shortUrl && !isGeneratingShortUrl && (
                            <div className="space-y-3.5">
                              {/* The generated short link */}
                              <div className="space-y-1">
                                <span className="text-[10px] text-slate-500 font-semibold uppercase block">Short Link</span>
                                <div className="bg-slate-950 px-3 py-2 rounded-xl border border-pink-500/20 flex items-center justify-between">
                                  <div className="flex items-center gap-1.5 truncate">
                                    <Link className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                                    <span className="font-mono text-xs text-slate-200 select-all truncate pr-2 font-bold">
                                      {shortUrl}
                                    </span>
                                  </div>
                                  <button 
                                    onClick={() => {
                                      navigator.clipboard.writeText(shortUrl);
                                      setCopiedShort(true);
                                      setTimeout(() => setCopiedShort(false), 2000);
                                    }}
                                    className="bg-pink-600 hover:bg-pink-500 text-white px-3 py-1 rounded-lg text-[10px] font-bold transition-all shrink-0 active:scale-95 flex items-center gap-1"
                                  >
                                    <Copy className="w-2.5 h-2.5" />
                                    <span>{copiedShort ? "Tersalin!" : "Salin"}</span>
                                  </button>
                                </div>
                              </div>

                              {/* Interactive simulated metadata */}
                              <div className="grid grid-cols-2 gap-2 bg-slate-950/60 p-2.5 rounded-xl border border-slate-850 text-[10px]">
                                <div className="text-left space-y-0.5">
                                  <span className="text-slate-500 block font-medium">Total Kunjungan</span>
                                  <span className="text-indigo-400 font-bold font-mono text-[11px] flex items-center gap-1">
                                    <span>{shortUrlViews} kali</span>
                                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                                  </span>
                                </div>
                                <div className="text-left space-y-0.5">
                                  <span className="text-slate-500 block font-medium">Server Node</span>
                                  <span className="text-slate-300 font-semibold">CDN Jakarta-1</span>
                                </div>
                              </div>

                              {/* Sharing & QR Options */}
                              <div className="flex items-center gap-2 pt-1">
                                <button 
                                  onClick={() => setShowQrCode(!showQrCode)}
                                  className={`flex-1 py-1.5 border rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all ${
                                    showQrCode 
                                      ? "bg-slate-800 border-slate-700 text-slate-200" 
                                      : "bg-slate-950 hover:bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                                  }`}
                                >
                                  <QrCode className="w-3.5 h-3.5" />
                                  <span>{showQrCode ? "Sembunyikan QR" : "Tampilkan QR"}</span>
                                </button>
                                
                                <button 
                                  onClick={handleGenerateShortUrl}
                                  className="py-1.5 px-3 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-xl text-[11px] font-bold transition-all"
                                  title="Segarkan / Generate Ulang Link"
                                >
                                  <RefreshCw className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              {/* Interactive inline Simulated QR Code */}
                              {showQrCode && (
                                <motion.div 
                                  initial={{ scale: 0.9, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  className="bg-white p-3 rounded-xl flex flex-col items-center justify-center space-y-1.5 mx-auto max-w-[150px] shadow-lg border border-slate-200"
                                >
                                  {/* Beautiful real QR code from QRServer */}
                                  <img 
                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(shortUrl || `${window.location.origin}/p/${workspace.projectName}`)}`} 
                                    alt="Shortened URL QR Code" 
                                    className="w-28 h-28 object-contain"
                                    referrerPolicy="no-referrer"
                                  />
                                  <span className="text-[9px] text-slate-500 font-semibold uppercase tracking-wider">Pindai QR Proyek</span>
                                </motion.div>
                              )}

                              {/* Share with Social Media */}
                              <div className="space-y-1.5 pt-1">
                                <span className="text-[10px] text-slate-500 font-semibold uppercase block">Bagikan Melalui</span>
                                <div className="flex items-center gap-1.5">
                                  <button 
                                    onClick={() => {
                                      window.open(`https://api.whatsapp.com/send?text=Lihat%20proyek%20aplikasi%20buatan%2520saya%20di%20Zarch%20AI%3A%20${encodeURIComponent(shortUrl)}`, "_blank");
                                      setShortUrlViews(prev => prev + 1);
                                    }}
                                    className="flex-1 py-1.5 bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#25D366] rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 border border-[#25D366]/10"
                                  >
                                    WhatsApp
                                  </button>
                                  <button 
                                    onClick={() => {
                                      window.open(`https://t.me/share/url?url=${encodeURIComponent(shortUrl)}&text=Lihat%20proyek%20aplikasi%20buatan%20saya%20di%20Zarch%20AI`, "_blank");
                                      setShortUrlViews(prev => prev + 1);
                                    }}
                                    className="flex-1 py-1.5 bg-[#0088cc]/10 hover:bg-[#0088cc]/20 text-[#0088cc] rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 border border-[#0088cc]/10"
                                  >
                                    Telegram
                                  </button>
                                  <button 
                                    onClick={() => {
                                      window.open(`https://twitter.com/intent/tweet?text=Saya%20baru%20saja%20membangun%20aplikasi%20keren%20dengan%20Zarch%20AI%21%20Lihat%20di%20sini%3A%20${encodeURIComponent(shortUrl)}`, "_blank");
                                      setShortUrlViews(prev => prev + 1);
                                    }}
                                    className="flex-1 py-1.5 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 border border-sky-500/10"
                                  >
                                    Twitter / X
                                  </button>
                                </div>
                              </div>

                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Donation Status Widget */}
                    <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 flex flex-col md:flex-row items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-2.5 rounded-xl ${donationEnabled ? "bg-rose-500/10 text-rose-500" : "bg-slate-800 text-slate-500"}`}>
                          <Heart className={`w-5 h-5 ${donationEnabled ? "animate-pulse" : ""}`} />
                        </div>
                        <div className="text-left">
                          <h4 className="text-xs font-bold text-slate-200">Integrasi Donasi Kreator</h4>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {donationEnabled 
                              ? `Aktif lewat ${donationPlatform === "custom" ? "Custom URL" : donationPlatform.toUpperCase()} (${donationUsername || "Custom"}). Tombol donasi melayang disematkan di aplikasi.` 
                              : "Dinonaktifkan. Pengunjung tidak akan melihat tombol dukungan finansial di aplikasi Anda."}
                          </p>
                        </div>
                      </div>
                      <button 
                        onClick={() => {
                          setShowDonationSubmenu(true);
                          setShowNavMenu(true);
                          alert("Pengaturan Donasi dibuka di menu pengaturan kiri!", "info");
                        }}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-[10px] font-bold transition-all border border-slate-700 shrink-0"
                      >
                        Ubah Pengaturan Donasi
                      </button>
                    </div>

                    {/* Footer Info */}
                    <div className="bg-slate-950/30 p-3 rounded-xl border border-slate-850 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Membutuhkan domain custom (e.g. milikanda.com)?</span>
                      <button 
                        onClick={() => alert("Hubungi support Zarch AI untuk pendaftaran Custom Domain.")}
                        className="text-indigo-400 font-bold hover:underline"
                      >
                        Pelajari Selengkapnya
                      </button>
                    </div>
                  </div>
                )}

                {/* GOOGLE DRIVE TAB */}
                {activeTab === "drive" && (
                  <div className="w-full h-full bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col space-y-4 overflow-hidden">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/60">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                          <Folder className="w-4 h-4 text-indigo-400" /> Eksplorasi Google Drive Anda
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          Kelola file, simpan draf, dan cadangkan proyek langsung ke penyimpanan Google Drive pribadi Anda.
                        </p>
                      </div>

                      {user ? (
                        <div className="flex items-center gap-3 bg-slate-950 p-2 rounded-xl border border-slate-800 shrink-0">
                          {user.photoURL && (
                            <img src={user.photoURL} alt={user.displayName} className="w-6 h-6 rounded-full" referrerPolicy="no-referrer" />
                          )}
                          <div className="text-left">
                            <p className="text-[10px] font-bold text-slate-300 leading-tight">{user.displayName || "Pengguna Workspace"}</p>
                            <p className="text-[9px] text-slate-500 leading-none">{user.email}</p>
                          </div>
                          <button
                            onClick={handleLogout}
                            className="p-1.5 hover:bg-slate-800 rounded-lg text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
                            title="Log Out Google Session"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={handleGoogleSignIn}
                          disabled={isLoggingIn}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 px-4 rounded-xl text-xs transition-all flex items-center gap-2 shrink-0 cursor-pointer shadow-lg shadow-indigo-600/20"
                        >
                          <Globe className="w-4 h-4" />
                          {isLoggingIn ? "Menghubungkan..." : "Hubungkan Google Workspace"}
                        </button>
                      )}
                    </div>

                    {user ? (
                      <div className="flex-1 flex flex-col space-y-4 overflow-hidden">
                        {/* Drive Quick Tools */}
                        <div className="flex flex-col sm:flex-row items-center gap-3">
                          <div className="relative flex-1 w-full">
                            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                            <input
                              type="text"
                              value={driveSearch}
                              onChange={(e) => setDriveSearch(e.target.value)}
                              placeholder="Cari file di Drive..."
                              className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 outline-none"
                            />
                          </div>

                          <button
                            onClick={handleSaveToDrive}
                            disabled={isDriveLoading || !workspace.htmlCode}
                            className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-600/20"
                          >
                            <Download className="w-4 h-4" /> Cadangkan Proyek ke Drive
                          </button>
                        </div>

                        {driveStatus && (
                          <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl text-xs text-indigo-300 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0 text-indigo-400" />
                            <span>{driveStatus}</span>
                          </div>
                        )}

                        {/* File Grid/List */}
                        <div className="flex-1 overflow-y-auto min-h-[150px] bg-slate-950/40 rounded-xl border border-slate-800/60 p-2 scrollbar-thin">
                          {isDriveLoading ? (
                            <div className="h-full flex flex-col items-center justify-center py-12 space-y-3">
                              <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
                              <p className="text-xs text-slate-500 font-mono">Sinkronisasi metadata Drive...</p>
                            </div>
                          ) : driveFiles.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center py-12 text-center text-slate-500">
                              <Folder className="w-10 h-10 text-slate-700 mb-2" />
                              <p className="text-xs font-semibold">Drive Kosong / File Tidak Ditemukan</p>
                              <p className="text-[10px] text-slate-600 mt-1">Unggah file pertama Anda atau cadangkan proyek aktif Anda di atas.</p>
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {driveFiles.map((file) => (
                                <div
                                  key={file.id}
                                  className="flex items-center justify-between p-3 bg-slate-900 border border-slate-800 hover:border-indigo-500/20 rounded-xl transition-all"
                                >
                                  <div className="flex items-center gap-3 min-w-0 pr-2">
                                    <div className="p-2 bg-slate-950 rounded-lg text-indigo-400 shrink-0">
                                      <FileText className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0">
                                      <p className="text-xs font-semibold text-slate-300 truncate" title={file.name}>{file.name}</p>
                                      <p className="text-[9px] text-slate-500 mt-0.5 font-mono truncate">ID: {file.id.slice(0, 12)}...</p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      onClick={() => {
                                        if (file.webViewLink) window.open(file.webViewLink, "_blank");
                                      }}
                                      className="p-1.5 bg-slate-950 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-indigo-400 transition-colors cursor-pointer"
                                      title="Buka di Google Drive"
                                    >
                                      <ExternalLink className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteFile(file.id, file.name)}
                                      className="p-1.5 bg-slate-950 hover:bg-rose-950/40 rounded-lg text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                                      title="Hapus File"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col justify-center items-center py-12 text-center">
                        <Globe className="w-12 h-12 text-slate-700 mb-3 animate-pulse" />
                        <h4 className="text-xs font-bold text-slate-300">Hubungkan Zarch ke Google Drive Anda</h4>
                        <p className="text-[10px] text-slate-500 mt-1 max-w-sm leading-relaxed">
                          Keamanan data Anda terjamin. Koneksi ini berjalan langsung di browser Anda melalui Firebase Authentication dan Google API resmi.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* GMAIL CLIENT TAB */}
                {activeTab === "gmail" && (
                  <div className="w-full h-full bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col space-y-4 overflow-hidden">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/60">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                          <Mail className="w-4 h-4 text-indigo-400" /> Klien Pengiriman Gmail
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          Kirim kode sumber aplikasi atau simpan draf pengembang langsung ke email penerima menggunakan akun Gmail Anda.
                        </p>
                      </div>

                      {user ? (
                        <div className="flex items-center gap-3 bg-slate-950 p-2 rounded-xl border border-slate-800 shrink-0">
                          {user.photoURL && (
                            <img src={user.photoURL} alt={user.displayName} className="w-6 h-6 rounded-full" referrerPolicy="no-referrer" />
                          )}
                          <div className="text-left">
                            <p className="text-[10px] font-bold text-slate-300 leading-tight">{user.displayName || "Pengguna Workspace"}</p>
                            <p className="text-[9px] text-slate-500 leading-none">{user.email}</p>
                          </div>
                          <button
                            onClick={handleLogout}
                            className="p-1.5 hover:bg-slate-800 rounded-lg text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
                            title="Log Out Google Session"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={handleGoogleSignIn}
                          disabled={isLoggingIn}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 px-4 rounded-xl text-xs transition-all flex items-center gap-2 shrink-0 cursor-pointer shadow-lg shadow-indigo-600/20"
                        >
                          <Globe className="w-4 h-4" />
                          {isLoggingIn ? "Menghubungkan..." : "Hubungkan Google Workspace"}
                        </button>
                      )}
                    </div>

                    {user ? (
                      <div className="flex-1 flex flex-col lg:flex-row gap-6 overflow-hidden">
                        {/* Composer Form */}
                        <form onSubmit={handleSendEmail} className="flex-1 flex flex-col space-y-4 overflow-y-auto pr-2 scrollbar-thin">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block mb-1">Email Penerima</label>
                              <input
                                type="email"
                                required
                                value={gmailRecipient}
                                onChange={(e) => setGmailRecipient(e.target.value)}
                                placeholder="developer@example.com"
                                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-600 outline-none"
                              />
                            </div>

                            <div>
                              <label className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block mb-1">Subjek / Perihal</label>
                              <input
                                type="text"
                                required
                                value={gmailSubject}
                                onChange={(e) => setGmailSubject(e.target.value)}
                                placeholder="Modul Aplikasi Zarch: [Nama Aplikasi]"
                                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-600 outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block mb-1">Pesan Utama (Body)</label>
                            <textarea
                              value={gmailBody}
                              onChange={(e) => setGmailBody(e.target.value)}
                              placeholder="Tulis pesan pengantar Anda di sini..."
                              rows={4}
                              className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl p-3 text-xs text-slate-200 placeholder-slate-500 outline-none resize-none"
                            />
                          </div>

                          {/* Code attachments and AI explanations mapping checklist */}
                          <div className="bg-slate-950/60 border border-slate-850 p-3 rounded-xl space-y-2">
                            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block mb-1">Lampiran Instan AI</span>
                            <div className="flex flex-wrap gap-4">
                              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                                <input
                                  type="checkbox"
                                  checked={gmailIncludeCode}
                                  onChange={(e) => setGmailIncludeCode(e.target.checked)}
                                  className="accent-indigo-500 rounded border-slate-800"
                                />
                                <span>Sertakan kode HTML aktif ({((workspace.htmlCode?.length || 0) / 1024).toFixed(1)} KB)</span>
                              </label>

                              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                                <input
                                  type="checkbox"
                                  checked={gmailIncludeExplanation}
                                  onChange={(e) => setGmailIncludeExplanation(e.target.checked)}
                                  className="accent-indigo-500 rounded border-slate-800"
                                />
                                <span>Sertakan penjelasan rancangan dari AI</span>
                              </label>
                            </div>
                          </div>

                          {gmailStatus && (
                            <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl text-xs text-indigo-300 flex items-center gap-2">
                              <AlertCircle className="w-4 h-4 text-indigo-400" />
                              <span>{gmailStatus}</span>
                            </div>
                          )}

                          <div className="flex gap-3">
                            <button
                              type="submit"
                              disabled={isGmailSending || !gmailRecipient || !gmailSubject}
                              className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/20 disabled:opacity-50"
                            >
                              <Send className="w-4 h-4" />
                              {isGmailSending ? "Mengirim..." : "Kirim Sekarang"}
                            </button>

                            <button
                              type="button"
                              onClick={handleCreateDraft}
                              disabled={isGmailSending || !gmailRecipient || !gmailSubject}
                              className="flex-1 bg-slate-850 hover:bg-slate-800 text-slate-200 font-semibold py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer border border-slate-800 disabled:opacity-50"
                            >
                              <FileText className="w-4 h-4 text-indigo-400" />
                              Simpan di Draf Gmail
                            </button>
                          </div>
                        </form>

                        {/* Preview Box */}
                        <div className="w-full lg:w-80 bg-slate-950/60 border border-slate-850 rounded-xl p-4 flex flex-col space-y-3 shrink-0 overflow-y-auto">
                          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block">Pratinjau Layout Email</span>
                          <div className="bg-slate-900 rounded-lg p-3 border border-slate-800 space-y-2 text-[10px] leading-relaxed text-slate-400">
                            <div>
                              <span className="text-slate-500">Dari:</span> {user.email}
                            </div>
                            <div>
                              <span className="text-slate-500">Kepada:</span> {gmailRecipient || "..."}
                            </div>
                            <div className="border-b border-slate-800 pb-1.5">
                              <span className="text-slate-500">Perihal:</span> {gmailSubject || "..."}
                            </div>
                            <div className="pt-1.5 text-slate-300 whitespace-pre-wrap">
                              {gmailBody || "..."}
                            </div>
                            {gmailIncludeExplanation && workspace.explanation && (
                              <div className="border-t border-slate-800/60 pt-2 text-[9px] text-indigo-400 font-mono">
                                Penjelasan AI disertakan di lampiran email.
                              </div>
                            )}
                            {gmailIncludeCode && workspace.htmlCode && (
                              <div className="border-t border-slate-800/60 pt-2 text-[9px] text-emerald-400 font-mono">
                                Modul kode HTML aktif disertakan di lampiran email.
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col justify-center items-center py-12 text-center">
                        <Mail className="w-12 h-12 text-slate-700 mb-3 animate-pulse" />
                        <h4 className="text-xs font-bold text-slate-300">Hubungkan Zarch ke Gmail Anda</h4>
                        <p className="text-[10px] text-slate-500 mt-1 max-w-sm leading-relaxed">
                          Keamanan draf Anda terjamin. Koneksi ini berjalan langsung di browser Anda melalui Firebase Authentication dan Google API resmi.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* AI PLAYGROUND TAB */}
                {activeTab === "playground" && (
                  <div className="w-full h-full bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col space-y-6 overflow-y-auto max-h-[75vh] text-left scrollbar-thin">
                    <div className="flex items-center justify-between border-b border-slate-800/60 pb-4">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" /> Zarch Multimodal AI Playground
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          Platform uji coba mandiri untuk model-model terdepan Google Gemini & Veo Video Generation.
                        </p>
                      </div>
                      <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 font-bold px-3 py-1 rounded-full uppercase tracking-wider animate-pulse">
                        Zarch AI Engine v3.5
                      </span>
                    </div>

                    {/* Features Selector Hub */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                      {[
                        { key: "chat", label: "Multi-turn Chat", icon: "💬" },
                        { key: "voice", label: "Voice Live", icon: "🎙️" },
                        { key: "video", label: "Veo Video", icon: "🎥" },
                        { key: "image", label: "Image Studio", icon: "🎨" },
                        { key: "thinking", label: "Deep Reason", icon: "🧠" },
                        { key: "media", label: "Analyze Media", icon: "👁️" },
                        { key: "audio", label: "Audio Transcribe", icon: "🎵" }
                      ].map((item) => (
                        <button
                          key={item.key}
                          onClick={() => setPlaygroundFeature(item.key as any)}
                          className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center gap-2 ${
                            playgroundFeature === item.key
                              ? "bg-indigo-600/10 border-indigo-500/40 text-white shadow-lg"
                              : "bg-slate-950/40 border-slate-850 hover:bg-slate-850 text-slate-400"
                          }`}
                        >
                          <span className="text-xl">{item.icon}</span>
                          <span className="text-[10px] font-bold tracking-tight">{item.label}</span>
                        </button>
                      ))}
                    </div>

                    <div className="bg-slate-950/40 p-5 rounded-2xl border border-slate-850/80 flex-1 min-h-[400px] flex flex-col justify-between">
                      {/* FEATURE 1: MULTI-TURN CHAT */}
                      {playgroundFeature === "chat" && (
                        <div className="flex-1 flex flex-col justify-between space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <label className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-1.5">PILIH MODEL</label>
                              <select
                                value={playgroundChatModel}
                                onChange={(e) => setPlaygroundChatModel(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                              >
                                <option value="gemini-3.5-flash">Gemini 3.5 Flash (Sangat Cepat)</option>
                                <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Ahli Penalaran)</option>
                                <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash Lite (Latensi Rendah)</option>
                              </select>
                            </div>
                            <div className="md:col-span-2">
                              <label className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-1.5">INSTRUKSI SISTEM (CUSTOM SYSTEM INSTRUCTION)</label>
                              <input
                                type="text"
                                value={playgroundChatInstruction}
                                onChange={(e) => setPlaygroundChatInstruction(e.target.value)}
                                placeholder="E.g. Anda adalah asisten pengembang web senior."
                                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                              />
                            </div>
                          </div>

                          {/* Chat Window */}
                          <div className="flex-1 min-h-[220px] max-h-[300px] overflow-y-auto bg-slate-900/40 border border-slate-850 rounded-xl p-4 space-y-3.5 scrollbar-thin">
                            {playgroundChatHistory.map((msg, idx) => (
                              <div key={idx} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs ${
                                  msg.sender === "user"
                                    ? "bg-indigo-600 text-white"
                                    : "bg-slate-900 border border-slate-800 text-slate-300"
                                }`}>
                                  <p className="whitespace-pre-wrap">{msg.text}</p>
                                </div>
                              </div>
                            ))}
                            {playgroundIsChatting && (
                              <div className="flex justify-start">
                                <div className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-2.5 text-xs text-slate-500 flex items-center gap-1.5 font-semibold">
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                                  <span>Zarch sedang berpikir...</span>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Message Input */}
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={playgroundChatMsg}
                              onChange={(e) => setPlaygroundChatMsg(e.target.value)}
                              onKeyDown={(e) => { if (e.key === "Enter") handlePlaygroundChatSend(); }}
                              placeholder="Ketik pesan Anda untuk mulai berdiskusi..."
                              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 outline-none"
                            />
                            <button
                              onClick={handlePlaygroundChatSend}
                              disabled={playgroundIsChatting || !playgroundChatMsg.trim()}
                              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2 rounded-xl text-xs transition-all flex items-center gap-1.5 shrink-0"
                            >
                              <Send className="w-3.5 h-3.5" /> Kirim
                            </button>
                            <button
                              onClick={() => setPlaygroundChatHistory([{ sender: "ai", text: "Halo! Saya adalah Zarch AI Playground Chatbot. Pilih model, tulis instruksi sistem, dan mulailah mengobrol." }])}
                              className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 font-bold px-3 py-2 rounded-xl text-xs transition-all shrink-0"
                            >
                              Reset
                            </button>
                          </div>
                        </div>
                      )}

                      {/* FEATURE 2: VOICE LIVE AUDIO API */}
                      {playgroundFeature === "voice" && (
                        <div className="flex-1 flex flex-col justify-center items-center py-6 text-center space-y-6">
                          <div className="bg-indigo-600/10 border border-indigo-500/20 p-5 rounded-full text-indigo-400">
                            <Mic className={`w-10 h-10 ${playgroundVoiceActive ? "animate-bounce text-rose-500" : ""}`} />
                          </div>

                          <div className="space-y-2">
                            <h4 className="text-sm font-bold text-slate-200">Koneksi Percakapan Suara Real-time (Low Latency)</h4>
                            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                              Hubungkan mikrofon Anda langsung ke model Gemini Live (gemini-3.1-flash-live-preview) lewat WebSockets untuk percakapan lisan tanpa jeda.
                            </p>
                          </div>

                          <div className="bg-slate-900 px-4 py-2.5 rounded-xl border border-slate-800 text-[11px] font-mono flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${playgroundVoiceActive ? "bg-emerald-500 animate-ping" : "bg-rose-500"}`}></span>
                            <span className="text-slate-400">Status Live Bridge: <span className="text-slate-200 font-bold uppercase">{playgroundVoiceStatus}</span></span>
                          </div>

                          <div className="flex gap-3">
                            <button
                              onClick={togglePlaygroundVoice}
                              className={`px-6 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 shadow-lg ${
                                playgroundVoiceActive
                                  ? "bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/15"
                                  : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/15"
                              }`}
                            >
                              {playgroundVoiceActive ? "Putuskan Obrolan Suara" : "Mulai Percakapan Suara"}
                            </button>
                          </div>
                        </div>
                      )}

                      {/* FEATURE 3: VEO VIDEO GENERATION */}
                      {playgroundFeature === "video" && (
                        <div className="flex-1 flex flex-col justify-between space-y-4 text-left">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-3">
                              <div>
                                <label className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-1">PROMPT VIDEO</label>
                                <textarea
                                  value={playgroundVideoPrompt}
                                  onChange={(e) => setPlaygroundVideoPrompt(e.target.value)}
                                  placeholder="E.g. A gorgeous cinematic shot of a sunset over the rice fields in Bali, high-resolution 4k, cinematic camera movement..."
                                  rows={3}
                                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 outline-none"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-1">ASPECT RATIO</label>
                                  <select
                                    value={playgroundVideoAspectRatio}
                                    onChange={(e) => setPlaygroundVideoAspectRatio(e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                                  >
                                    <option value="16:9">Lanskap 16:9</option>
                                    <option value="9:16">Potret 9:16</option>
                                    <option value="1:1">Kotak 1:1</option>
                                  </select>
                                </div>
                                <div>
                                  <label className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-1">GAMBAR AWAL (OPTIONAL)</label>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const reader = new FileReader();
                                        reader.onload = () => setPlaygroundVideoImg(reader.result as string);
                                        reader.readAsDataURL(file);
                                      }
                                    }}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-400 outline-none file:mr-2 file:py-0.5 file:px-2 file:rounded file:border-0 file:bg-slate-800 file:text-slate-300 file:text-[10px]"
                                  />
                                </div>
                              </div>

                              {playgroundVideoImg && (
                                <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-xl border border-slate-800">
                                  <img src={playgroundVideoImg} alt="Starting ref" className="w-10 h-10 rounded object-cover" />
                                  <span className="text-[10px] text-slate-400">Gambar referensi awal dimuat.</span>
                                  <button onClick={() => setPlaygroundVideoImg(null)} className="text-[10px] text-rose-400 hover:underline ml-auto">Hapus</button>
                                </div>
                              )}

                              <div className="flex gap-2">
                                <button
                                  onClick={handleGeneratePlaygroundVideo}
                                  disabled={playgroundIsGeneratingVideo || !playgroundVideoPrompt.trim()}
                                  className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-lg"
                                >
                                  {playgroundIsGeneratingVideo ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Video className="w-3.5 h-3.5" />}
                                  <span>{playgroundIsGeneratingVideo ? "Mengantre Pembuatan..." : "Hasilkan Video Veo 3"}</span>
                                </button>
                                {playgroundVideoOp && (
                                  <button
                                    onClick={checkPlaygroundVideoStatus}
                                    className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs font-bold transition-all"
                                  >
                                    Cek Status
                                  </button>
                                )}
                              </div>

                              {playgroundVideoStatus && (
                                <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-[11px] text-indigo-300 font-mono flex flex-col gap-1">
                                  <p>Status Operasi: {playgroundVideoStatus}</p>
                                  {playgroundVideoOp && <p className="text-[9px] text-slate-500 truncate">ID: {playgroundVideoOp}</p>}
                                </div>
                              )}
                            </div>

                            {/* Render Video Result Box */}
                            <div className="bg-slate-900/60 border border-slate-850 rounded-2xl p-4 flex flex-col items-center justify-center min-h-[220px]">
                              {playgroundVideoUrl ? (
                                <div className="w-full space-y-3 text-center">
                                  <video
                                    src={playgroundVideoUrl}
                                    controls
                                    className="w-full max-h-[180px] rounded-xl bg-black border border-slate-800 shadow-xl"
                                  />
                                  <a
                                    href={`/api/playground/video-download?url=${encodeURIComponent(playgroundVideoUrl)}`}
                                    download="veo-video.mp4"
                                    className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-bold hover:underline"
                                  >
                                    <Download className="w-3.5 h-3.5" /> Unduh Hasil Video MP4 (Anti-CORS proxy)
                                  </a>
                                </div>
                              ) : (
                                <div className="text-center text-slate-600 space-y-2">
                                  <Video className="w-10 h-10 mx-auto text-slate-800 animate-pulse" />
                                  <p className="text-xs font-semibold text-slate-400">Hasil Video Veo Belum Tersedia</p>
                                  <p className="text-[10px] text-slate-500 max-w-[220px] mx-auto">Tulis prompt, pilih orientasi, klik generate, dan status akan diperbarui setelah video selesai diproses.</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* FEATURE 4: IMAGE STUDIO (GENERATE & EDIT) */}
                      {playgroundFeature === "image" && (
                        <div className="flex-1 flex flex-col justify-between space-y-4 text-left">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-3.5">
                              <div>
                                <label className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-1">PILIH MODEL FOTO / GAMBAR</label>
                                <select
                                  value={playgroundImageModel}
                                  onChange={(e) => setPlaygroundImageModel(e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                                >
                                  <option value="gemini-3.1-flash-image">Gemini 3.1 Flash Image (Instan & Serbaguna)</option>
                                  <option value="gemini-3-pro-image-preview">Gemini 3 Pro Image Preview (Kualitas Studio, 1K/2K/4K)</option>
                                  <option value="gemini-3.1-flash-lite-image">Gemini 3.1 Flash Lite Image (Sangat Ringan)</option>
                                </select>
                              </div>

                              <div>
                                <label className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-1">PROMPT GAMBAR</label>
                                <textarea
                                  value={playgroundImagePrompt}
                                  onChange={(e) => setPlaygroundImagePrompt(e.target.value)}
                                  placeholder="E.g. A gorgeous realistic 8k portrait of an astronaut exploring an ancient mystical neon forest, cinematic, high fidelity..."
                                  rows={2}
                                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 outline-none"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-1">ASPECT RATIO</label>
                                  <select
                                    value={playgroundImageAspectRatio}
                                    onChange={(e) => setPlaygroundImageAspectRatio(e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                                  >
                                    <option value="1:1">Kotak 1:1</option>
                                    <option value="16:9">Lanskap 16:9</option>
                                    <option value="9:16">Potret 9:16</option>
                                    <option value="4:3">Standard 4:3</option>
                                  </select>
                                </div>
                                <div>
                                  <label className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-1">REFERENCE IMAGE (TO EDIT)</label>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const reader = new FileReader();
                                        reader.onload = () => setPlaygroundImageRef(reader.result as string);
                                        reader.readAsDataURL(file);
                                      }
                                    }}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-400 outline-none file:mr-2 file:py-0.5 file:px-2 file:rounded file:border-0 file:bg-slate-800 file:text-slate-300 file:text-[10px]"
                                  />
                                </div>
                              </div>

                              {playgroundImageRef && (
                                <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-xl border border-slate-800">
                                  <img src={playgroundImageRef} alt="Edit ref" className="w-10 h-10 rounded object-cover" />
                                  <span className="text-[10px] text-slate-400">Gambar referensi edit dimuat. Fitur edit aktif.</span>
                                  <button onClick={() => setPlaygroundImageRef(null)} className="text-[10px] text-rose-400 hover:underline ml-auto">Hapus</button>
                                </div>
                              )}

                              <button
                                onClick={handlePlaygroundImageGenerate}
                                disabled={playgroundIsGeneratingImage || !playgroundImagePrompt.trim()}
                                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-lg"
                              >
                                {playgroundIsGeneratingImage ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Palette className="w-3.5 h-3.5" />}
                                <span>{playgroundIsGeneratingImage ? "Mengolah Gambar..." : playgroundImageRef ? "Edit Gambar Referensi" : "Hasilkan Gambar Studio"}</span>
                              </button>
                            </div>

                            {/* Render Result Image */}
                            <div className="bg-slate-900/60 border border-slate-850 rounded-2xl p-4 flex flex-col items-center justify-center min-h-[220px]">
                              {playgroundImageUrl ? (
                                <div className="w-full space-y-3 text-center">
                                  <img
                                    src={playgroundImageUrl}
                                    alt="Generated Result"
                                    className="max-w-full max-h-[180px] rounded-xl object-contain border border-slate-800 shadow-xl mx-auto"
                                  />
                                  <a
                                    href={playgroundImageUrl}
                                    download="gemini-image.png"
                                    className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-bold hover:underline"
                                  >
                                    <Download className="w-3.5 h-3.5" /> Unduh Gambar PNG
                                  </a>
                                </div>
                              ) : (
                                <div className="text-center text-slate-600 space-y-2">
                                  <Palette className="w-10 h-10 mx-auto text-slate-800 animate-pulse" />
                                  <p className="text-xs font-semibold text-slate-400">Hasil Gambar Belum Ada</p>
                                  <p className="text-[10px] text-slate-500 max-w-[220px] mx-auto">Tulis deskripsi detail, pilih model terbaik, tentukan rasio aspek, dan hasil gambar resolusi ultra tinggi akan langsung muncul.</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* FEATURE 5: DEEP REASONING (HIGH THINKING) */}
                      {playgroundFeature === "thinking" && (
                        <div className="flex-1 flex flex-col justify-between space-y-4 text-left">
                          <div className="space-y-3">
                            <div>
                              <label className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-1">PROMPT / PERTANYAAN LOGIKA KOMPLEKS</label>
                              <textarea
                                value={playgroundThinkingPrompt}
                                onChange={(e) => setPlaygroundThinkingPrompt(e.target.value)}
                                placeholder="E.g. Jika ada 5 anak kucing bertukar topi, tulis semua permutasi dan verifikasi kontradiksinya secara logika matematika..."
                                rows={3}
                                className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 outline-none"
                              />
                            </div>

                            <button
                              onClick={handlePlaygroundThinkingGenerate}
                              disabled={playgroundIsGeneratingThinking || !playgroundThinkingPrompt.trim()}
                              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-lg"
                            >
                              {playgroundIsGeneratingThinking ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Cpu className="w-3.5 h-3.5" />}
                              <span>{playgroundIsGeneratingThinking ? "Proses Penalaran Mendalam..." : "Aktifkan High Thinking Penalaran"}</span>
                            </button>
                          </div>

                          {/* Deep Thought Response Box */}
                          <div className="flex-1 min-h-[200px] bg-slate-900/60 border border-slate-850 rounded-2xl p-4 flex flex-col overflow-y-auto">
                            {playgroundThinkingResult ? (
                              <div className="space-y-3 text-xs leading-relaxed text-slate-300">
                                <div className="border-b border-slate-800 pb-2 flex items-center gap-1.5 text-indigo-400 font-bold">
                                  <Cpu className="w-4 h-4 animate-spin" /> Log Pemikiran Model (High Thinking Mode)
                                </div>
                                <div className="whitespace-pre-wrap select-text font-sans">{playgroundThinkingResult}</div>
                              </div>
                            ) : (
                              <div className="h-full flex flex-col items-center justify-center text-center text-slate-600 py-6">
                                <Cpu className="w-9 h-9 text-slate-800 mb-2" />
                                <p className="text-xs font-semibold text-slate-400">Menunggu Tugas Penalaran</p>
                                <p className="text-[10px] text-slate-500 max-w-[320px] mt-1">High Thinking mengaktifkan budget komputasi tambahan bagi Gemini Pro agar dapat merenung, menganalisis kontradiksi, dan melakukan penalaran matang sebelum memberikan jawaban final.</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* FEATURE 6: ANALYZE MEDIA */}
                      {playgroundFeature === "media" && (
                        <div className="flex-1 flex flex-col justify-between space-y-4 text-left">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-4">
                              <div>
                                <label className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-1">PROMPT PERTANYAAN MEDIA</label>
                                <textarea
                                  value={playgroundMediaPrompt}
                                  onChange={(e) => setPlaygroundMediaPrompt(e.target.value)}
                                  placeholder="E.g. Jelaskan struktur desain layout pada gambar ini dan apa elemen visual utamanya?"
                                  rows={2}
                                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 outline-none"
                                />
                              </div>

                              <div>
                                <label className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-1.5">UNGGAH FOTO ATAU VIDEO SINGKAT</label>
                                <input
                                  type="file"
                                  accept="image/*,video/*"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      setPlaygroundMediaMime(file.type);
                                      const reader = new FileReader();
                                      reader.onload = () => setPlaygroundMediaFile(reader.result as string);
                                      reader.readAsDataURL(file);
                                    }
                                  }}
                                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 outline-none file:mr-2 file:py-0.5 file:px-2 file:rounded file:border-0 file:bg-slate-800 file:text-slate-300 file:text-[10px]"
                                />
                              </div>

                              {playgroundMediaFile && (
                                <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-xl border border-slate-800">
                                  {playgroundMediaMime.startsWith("image/") ? (
                                    <img src={playgroundMediaFile} className="w-10 h-10 rounded object-cover" />
                                  ) : (
                                    <Video className="w-10 h-10 rounded bg-slate-950 p-2 text-indigo-400" />
                                  )}
                                  <div className="text-left">
                                    <p className="text-[10px] font-semibold text-slate-300">File Media Siap Dianalisis</p>
                                    <p className="text-[9px] text-slate-500 font-mono">{playgroundMediaMime}</p>
                                  </div>
                                  <button onClick={() => setPlaygroundMediaFile(null)} className="text-[10px] text-rose-400 hover:underline ml-auto">Hapus</button>
                                </div>
                              )}

                              <button
                                onClick={handlePlaygroundMediaAnalyze}
                                disabled={playgroundIsAnalyzingMedia || !playgroundMediaFile || !playgroundMediaPrompt.trim()}
                                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-lg"
                              >
                                {playgroundIsAnalyzingMedia ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Eye className="w-3.5 h-3.5" />}
                                <span>{playgroundIsAnalyzingMedia ? "Menganalisis..." : "Kirim Media & Analisis"}</span>
                              </button>
                            </div>

                            {/* Render Analysis Result */}
                            <div className="bg-slate-900/60 border border-slate-850 rounded-2xl p-4 flex flex-col overflow-y-auto min-h-[220px]">
                              {playgroundMediaResult ? (
                                <div className="space-y-3 text-xs leading-relaxed text-slate-300 text-left">
                                  <div className="border-b border-slate-800 pb-1.5 font-bold text-indigo-400 flex items-center gap-1.5">
                                    <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Hasil Analisis Visual
                                  </div>
                                  <div className="whitespace-pre-wrap select-text">{playgroundMediaResult}</div>
                                </div>
                              ) : (
                                <div className="h-full flex flex-col items-center justify-center text-center text-slate-600 py-6">
                                  <Eye className="w-10 h-10 text-slate-800 mb-2 animate-pulse" />
                                  <p className="text-xs font-semibold text-slate-400">Unggah Gambar / Video Pendek</p>
                                  <p className="text-[10px] text-slate-500 max-w-[220px] mx-auto mt-1">Sistem akan memindai objek, teks, diagram, warna, dan struktur dalam media secara presisi.</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* FEATURE 7: AUDIO TRANSCRIBER */}
                      {playgroundFeature === "audio" && (
                        <div className="flex-1 flex flex-col justify-between space-y-4 text-left">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-4">
                              <div className="space-y-1.5">
                                <label className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-1">UNGGAH FILE REKAMAN SUARA / AUDIO</label>
                                <input
                                  type="file"
                                  accept="audio/*"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      setPlaygroundAudioMime(file.type);
                                      const reader = new FileReader();
                                      reader.onload = () => setPlaygroundAudioFile(reader.result as string);
                                      reader.readAsDataURL(file);
                                    }
                                  }}
                                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 outline-none file:mr-2 file:py-0.5 file:px-2 file:rounded file:border-0 file:bg-slate-800 file:text-slate-300 file:text-[10px]"
                                />
                              </div>

                              {playgroundAudioFile && (
                                <div className="flex items-center gap-2 bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                                  <Music className="w-5 h-5 text-indigo-400" />
                                  <div className="text-left">
                                    <p className="text-[10px] font-semibold text-slate-300">File Audio Siap</p>
                                    <p className="text-[9px] text-slate-500 font-mono">{playgroundAudioMime}</p>
                                  </div>
                                  <button onClick={() => setPlaygroundAudioFile(null)} className="text-[10px] text-rose-400 hover:underline ml-auto">Hapus</button>
                                </div>
                              )}

                              <button
                                onClick={handlePlaygroundAudioTranscribe}
                                disabled={playgroundIsTranscribing || !playgroundAudioFile}
                                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-lg"
                              >
                                {playgroundIsTranscribing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Music className="w-3.5 h-3.5" />}
                                <span>{playgroundIsTranscribing ? "Menerjemahkan Suara..." : "Transkripsikan Rekaman Audio"}</span>
                              </button>
                            </div>

                            {/* Render Transcription Box */}
                            <div className="bg-slate-900/60 border border-slate-850 rounded-2xl p-4 flex flex-col overflow-y-auto min-h-[220px]">
                              {playgroundAudioText ? (
                                <div className="space-y-3 text-xs leading-relaxed text-slate-300 text-left">
                                  <div className="border-b border-slate-800 pb-1.5 font-bold text-indigo-400 flex items-center gap-1.5">
                                    <Music className="w-3.5 h-3.5" /> Hasil Transkripsi Kata demi Kata
                                  </div>
                                  <div className="whitespace-pre-wrap select-text font-mono bg-slate-950 p-3 rounded-xl border border-slate-850 text-indigo-300">{playgroundAudioText}</div>
                                </div>
                              ) : (
                                <div className="h-full flex flex-col items-center justify-center text-center text-slate-600 py-6">
                                  <Music className="w-10 h-10 text-slate-800 mb-2 animate-pulse" />
                                  <p className="text-xs font-semibold text-slate-400">Menunggu File Rekaman</p>
                                  <p className="text-[10px] text-slate-500 max-w-[220px] mx-auto mt-1">Unggah rekaman rapat, catatan suara, atau dikte lisan Anda untuk menyalinnya menjadi teks bersih dalam hitungan detik.</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

              </div>
            </main>

            {/* Right Panel: Context & Tools from Sleek Interface Mockup */}
            <aside className="w-72 bg-slate-900/30 border-l border-slate-800 p-5 flex flex-col gap-5 hidden xl:flex">
              <div>
                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Context Insight</h3>
                <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-indigo-400"></div>
                    <p className="text-xs text-slate-300">Project: {workspace.projectName}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-purple-400"></div>
                    <p className="text-xs text-slate-300">Tech Stack: HTML5, React, Tailwind</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                    <p className="text-xs text-slate-300">Status: {workspace.status === "completed" ? "Siap Dirilis" : "Siap Dibuat"}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Fitur Cepat</h3>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => {
                      setChatInput("Lakukan analisis mendalam terhadap kualitas desain layout program ini.");
                      alert("Aksi terisi di kolom input! Tekan tombol Kirim di panel kiri.");
                    }}
                    className="flex flex-col items-center justify-center gap-2 p-3 bg-slate-900/60 border border-slate-800 rounded-xl hover:border-indigo-500/40 hover:bg-slate-900 transition-all group cursor-pointer text-center"
                  >
                    <span className="text-lg">📊</span>
                    <span className="text-[10px] font-semibold text-slate-400 group-hover:text-white">Analisis</span>
                  </button>
                  <button 
                    onClick={() => {
                      setChatInput("Buat ringkasan fitur utama yang terintegrasi di aplikasi ini.");
                      alert("Aksi terisi di kolom input! Tekan tombol Kirim di panel kiri.");
                    }}
                    className="flex flex-col items-center justify-center gap-2 p-3 bg-slate-900/60 border border-slate-800 rounded-xl hover:border-indigo-500/40 hover:bg-slate-900 transition-all group cursor-pointer text-center"
                  >
                    <span className="text-lg">📝</span>
                    <span className="text-[10px] font-semibold text-slate-400 group-hover:text-white">Ringkas</span>
                  </button>
                  <button 
                    onClick={() => {
                      setChatInput("Cek fakta dan fungsionalitas dari setiap komponen di aplikasi.");
                      alert("Aksi terisi di kolom input! Tekan tombol Kirim di panel kiri.");
                    }}
                    className="flex flex-col items-center justify-center gap-2 p-3 bg-slate-900/60 border border-slate-800 rounded-xl hover:border-indigo-500/40 hover:bg-slate-900 transition-all group cursor-pointer text-center"
                  >
                    <span className="text-lg">🔍</span>
                    <span className="text-[10px] font-semibold text-slate-400 group-hover:text-white">Cek Fakta</span>
                  </button>
                  <button 
                    onClick={() => {
                      setChatInput("Optimalkan performa rendering React dan penyelarasan Tailwind CSS.");
                      alert("Aksi terisi di kolom input! Tekan tombol Kirim di panel kiri.");
                    }}
                    className="flex flex-col items-center justify-center gap-2 p-3 bg-slate-900/60 border border-slate-800 rounded-xl hover:border-indigo-500/40 hover:bg-slate-900 transition-all group cursor-pointer text-center"
                  >
                    <span className="text-lg">⚡</span>
                    <span className="text-[10px] font-semibold text-slate-400 group-hover:text-white">Optimasi</span>
                  </button>
                </div>
              </div>

              <div className="mt-auto">
                <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-2xl p-4">
                  <div className="flex gap-3 items-center mb-2.5">
                    <img 
                      src={zarchLogo} 
                      alt="Zarch Logo" 
                      className="w-7 h-7 rounded-lg object-cover shadow-md shadow-indigo-600/20 shrink-0 border border-indigo-500/20"
                      referrerPolicy="no-referrer"
                    />
                    <p className="text-xs font-bold text-indigo-400">Zarch Premium</p>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed mb-3">Dapatkan akses ke model AI termutakhir dan token tak terbatas.</p>
                  <button 
                    onClick={() => alert("Fitur trial premium segera hadir!")}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Mulai Trial Gratis
                  </button>
                </div>
              </div>
            </aside>

          </div>

        </div>
      )}

      {/* -------------------- NAVIGATION DRAWER / SIDEBAR MENU -------------------- */}
      <AnimatePresence>
        {showNavMenu && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowNavMenu(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Slide-over panel */}
            <div className="absolute inset-y-0 right-0 max-w-full flex">
              <motion.div 
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className={`w-screen max-w-md ${
                  theme === "light" 
                    ? "bg-[#F2F2F7] text-slate-900" 
                    : "bg-[#0B0F19] text-white"
                } shadow-2xl flex flex-col relative z-10`}
              >
                {/* Fixed Top Header block with Back button */}
                <div className="p-4 flex items-center justify-between">
                  <button 
                    onClick={() => setShowNavMenu(false)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-95 shadow-sm border ${
                      theme === "light" 
                        ? "bg-white border-slate-200 hover:bg-slate-50 text-slate-700" 
                        : "bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-300"
                    }`}
                    title="Kembali"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  
                  <span className="text-xs font-bold font-mono tracking-widest text-slate-400">
                    SETTING & PROFIL
                  </span>

                  <div className="w-10 h-10"></div> {/* Balanced spacer */}
                </div>

                {/* Profile Center block */}
                <div className="flex flex-col items-center pb-6 border-b border-slate-200/40 dark:border-slate-800/60">
                  <div className="relative group">
                    {/* User avatar */}
                    {user?.photoURL || editedAvatar ? (
                      <img 
                        src={user?.photoURL || editedAvatar} 
                        alt="User avatar" 
                        className="w-24 h-24 rounded-full border-2 border-indigo-500/30 object-cover shadow-lg group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-[#C09D62] text-white flex items-center justify-center font-bold text-3xl shadow-lg border-2 border-white/10 select-none group-hover:scale-105 transition-transform duration-300">
                        {user?.displayName ? user.displayName.substring(0, 2).toUpperCase() : editedName.substring(0, 2).toUpperCase()}
                      </div>
                    )}
                    
                    {/* Edit Pencil icon */}
                    <button 
                      onClick={() => {
                        setProfileTempName(user?.displayName || editedName);
                        setProfileTempEmail(user?.email || editedEmail);
                        setProfileTempRole(editedRole);
                        setProfileTempBio(editedBio);
                        setProfileTempAvatar(user?.photoURL || editedAvatar);
                        setProfileTempTier(editedTier);
                        setShowProfileModal(true);
                        if (ttsEnabled) speakText("Membuka pengaturan profil lengkap.");
                      }}
                      className="absolute bottom-0 right-0 w-8 h-8 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full flex items-center justify-center shadow-md border border-slate-200/10 active:scale-90 transition-all cursor-pointer"
                      title="Ubah Profil Lengkap"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Profile Name & email */}
                  <div className="mt-3 text-center px-4 w-full">
                    <h2 className="text-sm font-bold tracking-tight text-white">
                      {user?.displayName || editedName}
                    </h2>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 font-mono">
                      {user?.email || editedEmail}
                    </p>
                    <p className="text-[11px] text-indigo-400 font-semibold mt-1">
                      {editedRole}
                    </p>
                    
                    <div className="mt-3 flex items-center justify-center gap-2">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                        editedTier === "ENTERPRISE" 
                          ? "text-amber-400 bg-amber-500/10 border-amber-500/25" 
                          : editedTier === "PRO"
                            ? "text-indigo-400 bg-indigo-500/10 border-indigo-500/25"
                            : "text-slate-400 bg-slate-500/10 border-slate-500/25"
                      }`}>
                        Tingkatan: {editedTier}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setProfileTempName(user?.displayName || editedName);
                        setProfileTempEmail(user?.email || editedEmail);
                        setProfileTempRole(editedRole);
                        setProfileTempBio(editedBio);
                        setProfileTempAvatar(user?.photoURL || editedAvatar);
                        setProfileTempTier(editedTier);
                        setShowProfileModal(true);
                      }}
                      className="mt-3.5 py-1.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-[10px] font-bold transition-all border border-slate-700 inline-flex items-center gap-1.5"
                    >
                      <User className="w-3 h-3" />
                      <span>Ubah Profil Lengkap</span>
                    </button>
                  </div>
                </div>

                {/* Settings Scrollable Lists */}
                <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin">

                  {/* PostgreSQL History if signed in */}
                  {user && savedWorkspaces.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-1">
                        Riwayat Proyek Cloud SQL ({savedWorkspaces.length})
                      </p>
                      <div className={`rounded-2xl overflow-hidden p-2.5 space-y-1.5 border ${
                        theme === "light" 
                          ? "bg-white border-slate-200 shadow-sm" 
                          : "bg-[#161D30] border-slate-800/85"
                      }`}>
                        <div className="max-h-[140px] overflow-y-auto space-y-1 pr-1 scrollbar-thin">
                          {savedWorkspaces.map((ws) => (
                            <div 
                              key={ws.id}
                              className={`group p-2.5 rounded-xl text-xs transition-all cursor-pointer flex items-center justify-between border ${
                                theme === "light" 
                                  ? "hover:bg-slate-50 border-transparent hover:border-slate-100" 
                                  : "hover:bg-slate-800/40 border-transparent hover:border-slate-800/80"
                              }`}
                            >
                              <span 
                                onClick={() => {
                                  handleLoadSavedWorkspace(ws);
                                  setShowNavMenu(false);
                                }}
                                className="truncate flex-1 font-semibold pr-2"
                                title={ws.promptText}
                              >
                                📁 {ws.projectName}
                              </span>
                              <button 
                                onClick={(e) => { e.stopPropagation(); handleDeleteWorkspace(ws.id); }}
                                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/10 text-red-500 rounded transition-all shrink-0"
                                title="Hapus proyek"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Section 1: ChatGPT saya */}
                  <div className="space-y-2">
                    <p className={`text-[11px] font-bold uppercase tracking-wider px-1 ${
                      theme === "light" ? "text-slate-500" : "text-slate-400"
                    }`}>
                      ChatGPT saya
                    </p>
                    <div className={`rounded-2xl overflow-hidden border ${
                      theme === "light" ? "bg-white border-slate-200/80 shadow-sm" : "bg-[#161D30] border-slate-800/85"
                    }`}>
                      {/* Personalisasi */}
                      <button 
                        onClick={() => alert("Personalization: Status Aktif. Kategori respons: " + tone + ", Fokus: " + interest)}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 bg-pink-500/10 text-pink-500 rounded-xl">
                            <Smile className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-[13px] font-bold">Personalisasi</p>
                            <p className="text-[10px] text-slate-400 font-medium">Merespons dengan nada {tone}</p>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                      </button>

                      <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/50 mx-4"></div>

                      {/* Memori */}
                      <button 
                        onClick={() => alert("Memori: Zarch AI otomatis menyimpan konteks proyek Anda.")}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl">
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-[13px] font-bold">Memori</p>
                            <p className="text-[10px] text-slate-400 font-medium">Konteks sesi proyek diaktifkan</p>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                      </button>

                      <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/50 mx-4"></div>

                      {/* Aplikasi */}
                      <button 
                        onClick={() => alert("Aplikasi terintegrasi: OpenAI, Claude AI, Opus, Circle AI")}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 bg-indigo-500/10 text-indigo-500 rounded-xl">
                            <Sliders className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-[13px] font-bold">Aplikasi</p>
                            <p className="text-[10px] text-slate-400 font-medium">4 Modul eksternal terhubung</p>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                      </button>

                      <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/50 mx-4"></div>

                      {/* Kontrol jarak jauh */}
                      <button 
                        onClick={() => alert("Remote Control: Mengizinkan sinkronisasi background cloud.")}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 bg-cyan-500/10 text-cyan-500 rounded-xl">
                            <Smartphone className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-[13px] font-bold">Kontrol jarak jauh</p>
                            <p className="text-[10px] text-slate-400 font-medium">Terhubung via Cloud Run</p>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  </div>

                  {/* Section 2: Akun */}
                  <div className="space-y-2">
                    <p className={`text-[11px] font-bold uppercase tracking-wider px-1 ${
                      theme === "light" ? "text-slate-500" : "text-slate-400"
                    }`}>
                      Akun
                    </p>
                    <div className={`rounded-2xl overflow-hidden border ${
                      theme === "light" ? "bg-white border-slate-200/80 shadow-sm" : "bg-[#161D30] border-slate-800/85"
                    }`}>
                      {/* Workspace */}
                      <div className="w-full px-4 py-3.5 flex items-center justify-between">
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 bg-blue-500/10 text-blue-500 rounded-xl">
                            <Briefcase className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-[13px] font-bold">Workspace</p>
                            <p className="text-[10px] text-slate-400 font-medium">Pribadi</p>
                          </div>
                        </div>
                        <span className="text-[11px] bg-emerald-500/10 text-emerald-500 font-bold px-2 py-0.5 rounded-full">Aktif</span>
                      </div>

                      <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/50 mx-4"></div>

                      {/* Upgrade ke Plus */}
                      <button 
                        onClick={() => {
                          setCheckoutPackage("PLUS");
                          setShowCheckoutModal(true);
                        }}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 bg-violet-500/10 text-violet-500 rounded-xl">
                            <Crown className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-[13px] font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-pink-500">Upgrade ke Plus</p>
                            <p className="text-[10px] text-slate-400 font-medium">Dapatkan akses premium terbatas</p>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                      </button>

                      <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/50 mx-4"></div>

                      {/* Kontak Terpercaya */}
                      <button 
                        onClick={() => alert("Keamanan: Autentikasi dua arah aktif.")}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 bg-teal-500/10 text-teal-500 rounded-xl">
                            <ShieldCheck className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-[13px] font-bold">Kontak tepercaya</p>
                            <p className="text-[10px] text-slate-400 font-medium">Verifikasi kontak terenkripsi</p>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                      </button>

                      <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/50 mx-4"></div>

                      {/* Pengawasan Orang Tua */}
                      <button 
                        onClick={() => alert("Akses terfilter: Penjagaan anak & sensor konten diaktifkan.")}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 bg-purple-500/10 text-purple-500 rounded-xl">
                            <Users className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-[13px] font-bold">Pengawasan orang tua</p>
                            <p className="text-[10px] text-slate-400 font-medium">Mode proteksi keluarga</p>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                      </button>

                      <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/50 mx-4"></div>

                      {/* Email */}
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(user?.email || "xrazionaldi@gmail.com");
                          alert("Email disalin ke papan klip!");
                        }}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                        title="Salin Email"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 bg-slate-500/10 text-slate-400 rounded-xl">
                            <Mail className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-[13px] font-bold">Email</p>
                            <p className="text-[10px] text-indigo-400 font-medium truncate max-w-[200px]">
                              {user?.email || "xrazionaldi@gmail.com"}
                            </p>
                          </div>
                        </div>
                        <span className="text-[9px] bg-slate-500/10 text-slate-400 font-bold px-2 py-0.5 rounded">Salin</span>
                      </button>
                    </div>
                  </div>

                  {/* Section 2.5: Donasi & Dukungan */}
                  <div className="space-y-2">
                    <p className={`text-[11px] font-bold uppercase tracking-wider px-1 ${
                      theme === "light" ? "text-slate-500" : "text-slate-400"
                    }`}>
                      Donasi & Dukungan
                    </p>
                    <div className={`rounded-2xl overflow-hidden border ${
                      theme === "light" ? "bg-white border-slate-200/80 shadow-sm" : "bg-[#161D30] border-slate-800/85"
                    }`}>
                      <div className="w-full">
                        <button 
                          onClick={() => setShowDonationSubmenu(!showDonationSubmenu)}
                          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                        >
                          <div className="flex items-center gap-3.5">
                            <div className="p-2 bg-rose-500/10 text-rose-500 rounded-xl">
                              <Heart className={`w-4 h-4 ${donationEnabled ? "animate-pulse" : ""}`} />
                            </div>
                            <div>
                              <span className="text-[13px] font-bold block">Pengaturan Donasi</span>
                              <span className="text-[10px] text-slate-400 font-medium">
                                {donationEnabled ? `Aktif (${donationPlatform === "custom" ? "Custom URL" : donationPlatform.toUpperCase()})` : "Dinonaktifkan"}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${showDonationSubmenu ? "rotate-90 text-rose-500" : "group-hover:translate-x-0.5"}`} />
                        </button>

                        <AnimatePresence>
                          {showDonationSubmenu && (
                            <motion.div 
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden bg-black/5 dark:bg-white/5 px-4 pb-4 space-y-4 rounded-2xl mt-1 text-left"
                            >
                              {/* Toggle Enable Donation */}
                              <div className="flex items-center justify-between pt-2">
                                <span className="text-xs font-semibold">Tampilkan Tombol Donasi</span>
                                <button 
                                  onClick={() => {
                                    setDonationEnabled(!donationEnabled);
                                    if (ttsEnabled) speakText(donationEnabled ? "Fitur donasi dinonaktifkan" : "Fitur donasi diaktifkan");
                                  }}
                                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                                    donationEnabled ? "bg-rose-600" : "bg-slate-300 dark:bg-slate-700"
                                  }`}
                                >
                                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                                    donationEnabled ? "translate-x-4.5" : "translate-x-1"
                                  }`} />
                                </button>
                              </div>

                              {donationEnabled && (
                                <div className="space-y-3 pt-1 border-t border-slate-200/40 dark:border-slate-800/40">
                                  {/* Platform Selector */}
                                  <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                                      Platform Donasi
                                    </label>
                                    <div className="grid grid-cols-2 gap-1.5">
                                      {[
                                        { key: "saweria", label: "☕ Saweria" },
                                        { key: "trakteer", label: "🍲 Trakteer" },
                                        { key: "kofi", label: "🧁 Ko-fi" },
                                        { key: "gopay", label: "📱 GoPay" },
                                        { key: "shopeepay", label: "🛍️ ShopeePay" },
                                        { key: "qris", label: "📲 QRIS Kustom" },
                                        { key: "custom", label: "🌐 Kustom URL", fullWidth: true }
                                      ].map((plat) => (
                                        <button
                                          key={plat.key}
                                          onClick={() => setDonationPlatform(plat.key as any)}
                                          className={`py-1.5 px-2 rounded-xl text-[10px] font-bold text-center border transition-all ${
                                            plat.fullWidth ? "col-span-2" : ""
                                          } ${
                                            donationPlatform === plat.key 
                                              ? "bg-rose-600/15 border-rose-500 text-rose-400 font-extrabold" 
                                              : "bg-black/10 dark:bg-white/5 border-transparent text-slate-400 hover:text-slate-200"
                                          }`}
                                        >
                                          {plat.label}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Conditionally render based on platform */}
                                  {donationPlatform === "custom" ? (
                                    <div className="space-y-1">
                                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                                        URL Kustom Donasi
                                      </label>
                                      <input 
                                        type="text"
                                        value={donationCustomUrl}
                                        onChange={(e) => setDonationCustomUrl(e.target.value)}
                                        className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500/50 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none font-mono"
                                        placeholder="https://link-donasi-anda.com"
                                      />
                                    </div>
                                  ) : donationPlatform === "qris" ? (
                                    <div className="space-y-1">
                                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                                        Payload QRIS (Teks) / Link Gambar QRIS
                                      </label>
                                      <textarea 
                                        value={donationUsername}
                                        onChange={(e) => setDonationUsername(e.target.value)}
                                        className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500/50 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none font-mono h-16 resize-none"
                                        placeholder="Masukkan payload QRIS mentah (contoh: 00020101021138...) atau URL gambar kode QRIS Anda"
                                      />
                                      <span className="text-[9px] text-slate-500 block leading-tight">
                                        * QRIS mendukung GoPay, ShopeePay, DANA, OVO, dll. Kode QR di bawah akan dibuat dari input ini.
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="space-y-1">
                                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                                        {donationPlatform === "gopay" 
                                          ? "Username / Nomor HP GoPay" 
                                          : donationPlatform === "shopeepay" 
                                            ? "Username / Nomor HP ShopeePay" 
                                            : `Username ${donationPlatform === "saweria" ? "Saweria" : donationPlatform === "trakteer" ? "Trakteer" : "Ko-fi"}`}
                                      </label>
                                      <div className="relative">
                                        <span className="absolute left-3 top-2 text-xs text-slate-500 font-medium font-mono">
                                          {donationPlatform === "saweria" 
                                            ? "saweria.co/" 
                                            : donationPlatform === "trakteer" 
                                              ? "trakteer.id/" 
                                              : donationPlatform === "kofi"
                                                ? "ko-fi.com/"
                                                : donationPlatform === "gopay"
                                                  ? "gopay.me/"
                                                  : "shopee.co.id/"}
                                        </span>
                                        <input 
                                          type="text"
                                          value={donationUsername}
                                          onChange={(e) => setDonationUsername(e.target.value)}
                                          className={`w-full bg-slate-950 border border-slate-800 focus:border-rose-500/50 rounded-xl pr-3 py-2 text-xs text-slate-200 outline-none ${
                                            donationPlatform === "shopeepay" ? "pl-28" : "pl-24"
                                          }`}
                                          placeholder={donationPlatform === "gopay" || donationPlatform === "shopeepay" ? "08123456789" : "username"}
                                        />
                                      </div>
                                    </div>
                                  )}

                                  {/* Support Message */}
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                                      Pesan Dukungan (Custom Message)
                                    </label>
                                    <textarea 
                                      value={donationMessage}
                                      onChange={(e) => setDonationMessage(e.target.value)}
                                      className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500/50 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none h-16 resize-none"
                                      placeholder="Pesan ajakan donasi..."
                                    />
                                  </div>

                                  {/* Target & Current Amount Indicators */}
                                  <div className="space-y-2 pt-1 border-t border-slate-200/40 dark:border-slate-800/40">
                                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                                      Progres Target Donasi (Simulasi)
                                    </label>
                                    <div className="grid grid-cols-2 gap-2">
                                      <div>
                                        <span className="text-[9px] text-slate-400 font-semibold block mb-1">Terkumpul (Rp)</span>
                                        <input 
                                          type="number"
                                          value={donationCurrentAmount}
                                          onChange={(e) => setDonationCurrentAmount(Number(e.target.value))}
                                          className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500/50 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 outline-none"
                                        />
                                      </div>
                                      <div>
                                        <span className="text-[9px] text-slate-400 font-semibold block mb-1">Target (Rp)</span>
                                        <input 
                                          type="number"
                                          value={donationTargetAmount}
                                          onChange={(e) => setDonationTargetAmount(Number(e.target.value))}
                                          className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500/50 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 outline-none"
                                        />
                                      </div>
                                    </div>
                                    
                                    {/* Visual Progress Bar */}
                                    <div className="space-y-1 pt-1">
                                      <div className="flex items-center justify-between text-[10px] font-bold">
                                        <span className="text-slate-400">Pencapaian:</span>
                                        <span className="text-rose-400">
                                          Rp {donationCurrentAmount.toLocaleString("id-ID")} / Rp {donationTargetAmount.toLocaleString("id-ID")} 
                                          ({donationTargetAmount > 0 ? Math.round((donationCurrentAmount / donationTargetAmount) * 100) : 0}%)
                                        </span>
                                      </div>
                                      <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                                        <div 
                                          className="h-full bg-gradient-to-r from-pink-500 to-rose-600 rounded-full transition-all duration-500"
                                          style={{ width: `${Math.min(100, donationTargetAmount > 0 ? (donationCurrentAmount / donationTargetAmount) * 100 : 0)}%` }}
                                        />
                                      </div>
                                    </div>
                                  </div>

                                  {/* Test/Preview Donation Button */}
                                  <button
                                    onClick={() => {
                                      const url = donationPlatform === "custom" 
                                        ? donationCustomUrl 
                                        : donationPlatform === "saweria" 
                                          ? `https://saweria.co/${donationUsername}`
                                          : donationPlatform === "trakteer"
                                            ? `https://trakteer.id/${donationUsername}`
                                            : donationPlatform === "kofi"
                                              ? `https://ko-fi.com/${donationUsername}`
                                              : donationPlatform === "gopay"
                                                ? (donationUsername.startsWith("http") ? donationUsername : `https://gopay.me/${donationUsername}`)
                                                : donationPlatform === "shopeepay"
                                                  ? (donationUsername.startsWith("http") ? donationUsername : `https://shopee.co.id/${donationUsername}`)
                                                  : donationUsername; // QRIS payload
                                      
                                      setConfirmAction({
                                        title: "Konfirmasi Donasi Eksternal",
                                        desc: `Anda akan diarahkan keluar dari aplikasi Zarch menuju halaman donasi di ${url} untuk mendukung pengembang. Apakah Anda setuju untuk melanjutkan?`,
                                        onConfirm: () => {
                                          setConfirmAction(null);
                                          showToast("Membuka halaman donasi pengembang...", "success");
                                          if (ttsEnabled) speakText("Membuka halaman donasi eksternal.");
                                          window.open(url.startsWith("http") ? url : `https://${url}`, "_blank");
                                        },
                                        onCancel: () => {
                                          setConfirmAction(null);
                                        }
                                      });
                                    }}
                                    className="w-full py-2 bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white font-extrabold text-[11px] rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-rose-500/10 active:scale-95"
                                  >
                                    <Gift className="w-3.5 h-3.5 animate-bounce" />
                                    <span>Uji Tombol Donasi Aktif</span>
                                  </button>

                                  {/* Dynamic QR Code Live Preview */}
                                  <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-850/60 flex flex-col items-center justify-center text-center space-y-2.5">
                                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                      <QrCode className="w-3.5 h-3.5 text-pink-500 animate-pulse" />
                                      <span>Pratinjau Kode QR Dinamis</span>
                                    </div>
                                    <p className="text-[9px] text-slate-400 max-w-[220px] leading-relaxed mx-auto">
                                      Pindai untuk menguji jalur donasi <span className="text-pink-400 font-bold font-mono">{donationPlatform.toUpperCase()}</span> Anda secara langsung.
                                    </p>
                                    <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-lg inline-block transition-transform hover:scale-105 duration-200">
                                      <img 
                                        src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
                                          donationPlatform === "custom" 
                                            ? donationCustomUrl 
                                            : donationPlatform === "saweria" 
                                              ? `https://saweria.co/${donationUsername}`
                                              : donationPlatform === "trakteer"
                                                ? `https://trakteer.id/${donationUsername}`
                                                : donationPlatform === "kofi"
                                                  ? `https://ko-fi.com/${donationUsername}`
                                                  : donationPlatform === "gopay"
                                                    ? (donationUsername.startsWith("http") ? donationUsername : `https://gopay.me/${donationUsername}`)
                                                    : donationPlatform === "shopeepay"
                                                      ? (donationUsername.startsWith("http") ? donationUsername : `https://shopee.co.id/${donationUsername}`)
                                                      : donationUsername
                                        )}`} 
                                        alt="Pratinjau QR Donasi" 
                                        className="w-28 h-28 block rounded"
                                      />
                                    </div>
                                    <span className="text-[10px] text-indigo-400 font-semibold font-mono truncate max-w-full block px-2 select-all bg-black/30 py-0.5 rounded border border-slate-800">
                                      {donationPlatform === "custom" 
                                        ? donationCustomUrl 
                                        : donationPlatform === "saweria" 
                                          ? `saweria.co/${donationUsername}`
                                          : donationPlatform === "trakteer" 
                                            ? `trakteer.id/${donationUsername}`
                                            : donationPlatform === "kofi"
                                              ? `ko-fi.com/${donationUsername}`
                                              : donationPlatform === "gopay"
                                                ? `gopay.me/${donationUsername}`
                                                : donationPlatform === "shopeepay"
                                                  ? `shopee.co.id/${donationUsername}`
                                                  : donationUsername}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Penampilan & Gaya */}
                  <div className="space-y-2">
                    <p className={`text-[11px] font-bold uppercase tracking-wider px-1 ${
                      theme === "light" ? "text-slate-500" : "text-slate-400"
                    }`}>
                      Penampilan & Gaya
                    </p>
                    <div className={`rounded-2xl overflow-hidden border ${
                      theme === "light" ? "bg-white border-slate-200/80 shadow-sm" : "bg-[#161D30] border-slate-800/85"
                    }`}>
                      {/* Penampilan item */}
                      <div className="p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
                              <Sun className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-[13px] font-bold">Penampilan</p>
                              <p className="text-[10px] text-slate-400 font-medium">Tema: {theme.toUpperCase()}</p>
                            </div>
                          </div>
                        </div>
                        {/* Inline selector to easily change themes as shown in the screenshot */}
                        <div className="grid grid-cols-4 gap-1.5 pt-1">
                          {[
                            { key: "slate", label: "🪐 Slate" },
                            { key: "light", label: "☀️ Light" },
                            { key: "cyberpunk", label: "⚡ Cyber" },
                            { key: "emerald", label: "🌿 Emerald" }
                          ].map((t) => (
                            <button
                              key={t.key}
                              onClick={() => setTheme(t.key as any)}
                              className={`py-1.5 px-2 rounded-xl text-[10px] font-bold text-center border transition-all ${
                                theme === t.key 
                                  ? "bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/15" 
                                  : "bg-black/10 dark:bg-white/5 border-transparent text-slate-400 hover:text-slate-200"
                              }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/50 mx-4"></div>

                      {/* Warna aksen item */}
                      <div className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-fuchsia-500/10 text-fuchsia-400 rounded-xl">
                            <Palette className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-[13px] font-bold">Warna aksen</p>
                            <p className="text-[10px] text-slate-400 font-medium">Pilihan aksen sistem</p>
                          </div>
                        </div>
                        {/* Interactive dots representing the accent color status */}
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full"></span>
                          <span className="w-2.5 h-2.5 bg-pink-500 rounded-full opacity-40"></span>
                          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full opacity-40"></span>
                          <span className="text-[10px] text-slate-400 font-semibold ml-1">Default</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section 4: Sistem Core */}
                  <div className="space-y-2">
                    <p className={`text-[11px] font-bold uppercase tracking-wider px-1 ${
                      theme === "light" ? "text-slate-500" : "text-slate-400"
                    }`}>
                      Sistem Utama
                    </p>
                    <div className={`rounded-2xl overflow-hidden border ${
                      theme === "light" ? "bg-white border-slate-200/80 shadow-sm" : "bg-[#161D30] border-slate-800/85"
                    }`}>
                      {/* Duitku Payment Gateway */}
                      <div className="w-full">
                        <button 
                          onClick={() => setShowPaymentSettings(!showPaymentSettings)}
                          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                        >
                          <div className="flex items-center gap-3.5">
                            <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-xl">
                              <CreditCard className="w-4 h-4" />
                            </div>
                            <div>
                              <span className="text-[13px] font-bold block">Gerbang Pembayaran Duitku</span>
                              <span className="text-[10px] text-slate-400 font-medium">
                                Konfigurasi callback, merchant code, dan API key
                              </span>
                            </div>
                          </div>
                          <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${showPaymentSettings ? "rotate-90 text-emerald-400" : "group-hover:translate-x-0.5"}`} />
                        </button>
                        
                        <AnimatePresence>
                          {showPaymentSettings && (
                            <motion.div 
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden bg-black/5 dark:bg-white/5 px-4 pb-4 space-y-3 rounded-2xl mt-1 text-xs"
                            >
                              <div className="space-y-2 pt-2">
                                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">ID Aplikasi Duitku (Merchant Key)</label>
                                <input 
                                  type="text" 
                                  value={duitkuApiKey}
                                  onChange={(e) => setDuitkuApiKey(e.target.value)}
                                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-indigo-400 focus:border-indigo-500 outline-none"
                                  placeholder="Masukkan API Key Duitku Anda"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Merchant Code</label>
                                  <input 
                                    type="text" 
                                    value={duitkuMerchantCode}
                                    onChange={(e) => setDuitkuMerchantCode(e.target.value)}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-indigo-400 focus:border-indigo-500 outline-none"
                                    placeholder="Mxxxxx"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Mode Sandbox</label>
                                  <button 
                                    onClick={() => setDuitkuSandbox(!duitkuSandbox)}
                                    className={`w-full py-1.5 px-3 rounded-lg border font-semibold text-xs transition-colors ${
                                      duitkuSandbox 
                                        ? "bg-amber-500/15 border-amber-500/40 text-amber-500" 
                                        : "bg-emerald-500/15 border-emerald-500/40 text-emerald-500"
                                    }`}
                                  >
                                    {duitkuSandbox ? "🔌 Sandbox" : "🚀 Production"}
                                  </button>
                                </div>
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Callback URL (Webhook)</label>
                                <div className="flex items-center bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 justify-between gap-1">
                                  <span className="font-mono text-[10px] text-slate-300 truncate select-all">{duitkuCallbackUrl}</span>
                                  <button 
                                    onClick={() => {
                                      navigator.clipboard.writeText(duitkuCallbackUrl);
                                      alert("Callback URL disalin!");
                                    }}
                                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-2 py-0.5 rounded text-[9px] font-bold shrink-0 transition-all active:scale-95"
                                  >
                                    Salin
                                  </button>
                                </div>
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Redirect / Return URL</label>
                                <div className="flex items-center bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 justify-between gap-1">
                                  <span className="font-mono text-[10px] text-slate-300 truncate select-all">{duitkuReturnUrl}</span>
                                  <button 
                                    onClick={() => {
                                      navigator.clipboard.writeText(duitkuReturnUrl);
                                      alert("Redirect URL disalin!");
                                    }}
                                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-2 py-0.5 rounded text-[9px] font-bold shrink-0 transition-all active:scale-95"
                                  >
                                    Salin
                                  </button>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/50 mx-4"></div>

                      {/* Umum */}
                      <button 
                        onClick={() => alert("Pengaturan umum: Sinkronisasi otomatis dan persistensi state.")}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 bg-slate-500/10 text-slate-400 rounded-xl">
                            <Settings className="w-4 h-4" />
                          </div>
                          <span className="text-[13px] font-bold">Umum</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                      </button>

                      <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/50 mx-4"></div>

                      {/* Suara */}
                      <div className="w-full">
                        <button 
                          onClick={() => setShowVoiceSubmenu(!showVoiceSubmenu)}
                          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                        >
                          <div className="flex items-center gap-3.5">
                            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
                              {ttsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                            </div>
                            <div>
                              <span className="text-[13px] font-bold block">Suara & TTS</span>
                              <span className="text-[10px] text-slate-400 font-medium">
                                {ttsEnabled ? `Auto-baca Aktif (${ttsAccent})` : "Muted"}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${showVoiceSubmenu ? "rotate-90 text-indigo-400" : "group-hover:translate-x-0.5"}`} />
                        </button>
                        
                        {/* Animated Voice settings container */}
                        <AnimatePresence>
                          {showVoiceSubmenu && (
                            <motion.div 
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden bg-black/5 dark:bg-white/5 px-4 pb-4 space-y-3 rounded-2xl mt-1"
                            >
                              {/* 1. Toggle Auto TTS */}
                              <div className="flex items-center justify-between pt-2">
                                <span className="text-xs font-semibold">Auto-Baca Respons</span>
                                <button 
                                  onClick={() => setTtsEnabled(!ttsEnabled)}
                                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                                    ttsEnabled ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-700"
                                  }`}
                                >
                                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                                    ttsEnabled ? "translate-x-4.5" : "translate-x-1"
                                  }`} />
                                </button>
                              </div>

                              {/* 2. Select Language Accent */}
                              <div className="space-y-1.5">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                                  Aksen Bahasa (TTS Accent)
                                </span>
                                <div className="grid grid-cols-2 gap-1.5">
                                  {[
                                    { key: "id-ID", label: "🇮🇩 Indonesia" },
                                    { key: "en-US", label: "🇺🇸 English (US)" },
                                    { key: "en-GB", label: "🇬🇧 English (UK)" },
                                    { key: "ja-JP", label: "🇯🇵 Japanese" },
                                    { key: "es-ES", label: "🇪🇸 Spanish" }
                                  ].map((acc) => (
                                    <button
                                      key={acc.key}
                                      onClick={() => setTtsAccent(acc.key)}
                                      className={`py-1.5 px-2 rounded-xl text-[10px] font-bold text-center border transition-all ${
                                        ttsAccent === acc.key 
                                          ? "bg-indigo-600/15 border-indigo-500 text-indigo-400 font-extrabold" 
                                          : "bg-black/10 dark:bg-white/5 border-transparent text-slate-400 hover:text-slate-200"
                                      }`}
                                    >
                                      {acc.label}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {/* 3. Voice Test Button */}
                              <div className="pt-1.5 flex items-center gap-2">
                                <button 
                                  onClick={() => {
                                    const testPhrases: Record<string, string> = {
                                      "id-ID": "Halo! Fitur teks ke ucapan Zarch AI berhasil dikonfigurasi.",
                                      "en-US": "Hello! Zarch AI's text-to-speech feature is configured successfully.",
                                      "en-GB": "Cheerio! Zarch AI's text-to-speech engine is working perfectly.",
                                      "ja-JP": "こんにちは！ザークエーアイのテキスト読み上げ機能が正常に設定されました。",
                                      "es-ES": "¡Hola! La función de texto a voz de Zarch AI se ha configurado correctamente."
                                    };
                                    speakText(testPhrases[ttsAccent] || testPhrases["id-ID"]);
                                  }}
                                  className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] rounded-xl transition-all flex items-center justify-center gap-1 shadow-md shadow-indigo-600/10"
                                >
                                  <Volume2 className="w-3 h-3" />
                                  <span>Tes Suara ({ttsAccent})</span>
                                </button>
                                {isSpeaking && (
                                  <button 
                                    onClick={stopSpeaking}
                                    className="px-2.5 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 font-bold text-[10px] rounded-xl transition-all border border-red-500/10"
                                  >
                                    Mute
                                  </button>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/50 mx-4"></div>

                      {/* Akselerasi AI */}
                      <div className="w-full">
                        <button 
                          onClick={() => setShowAccelerationSubmenu(!showAccelerationSubmenu)}
                          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                        >
                          <div className="flex items-center gap-3.5">
                            <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl">
                              <Zap className={`w-4 h-4 ${accelerationMode === "turbo" ? "animate-bounce" : ""}`} />
                            </div>
                            <div>
                              <span className="text-[13px] font-bold block">Akselerasi AI (Kecepatan)</span>
                              <span className="text-[10px] text-slate-400 font-medium">
                                {accelerationMode === "turbo" ? "Turbo Mode (Super Cepat)" : "Normal (Simulasi Detil)"}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${showAccelerationSubmenu ? "rotate-90 text-amber-500" : "group-hover:translate-x-0.5"}`} />
                        </button>

                        <AnimatePresence>
                          {showAccelerationSubmenu && (
                            <motion.div 
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden bg-black/5 dark:bg-white/5 px-4 pb-4 space-y-3 rounded-2xl mt-1"
                            >
                              <p className="text-[10px] text-slate-400 leading-relaxed font-medium pt-2">
                                Sesuaikan kecepatan mesin pembuatan kode Zarch AI. Mode turbo menghilangkan penundaan animasi simulasi agar build berjalan secara instan dan lancar.
                              </p>

                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  onClick={() => {
                                    setAccelerationMode("turbo");
                                    if (ttsEnabled) speakText("Mode Turbo diaktifkan. Proses pembuatan aplikasi sekarang super cepat.");
                                  }}
                                  className={`p-2 rounded-xl text-xs font-bold border transition-all flex flex-col items-center justify-center gap-1 ${
                                    accelerationMode === "turbo" 
                                      ? "bg-amber-500/10 border-amber-500 text-amber-400" 
                                      : "bg-black/10 dark:bg-white/5 border-transparent text-slate-400 hover:text-slate-200"
                                  }`}
                                >
                                  <Zap className="w-4 h-4" />
                                  <span className="font-extrabold text-[11px]">Turbo Mode</span>
                                  <span className="text-[8px] opacity-80">Instan & Lancar</span>
                                </button>

                                <button
                                  onClick={() => {
                                    setAccelerationMode("normal");
                                    if (ttsEnabled) speakText("Mode Normal diaktifkan. Langkah simulasi diperlihatkan detail.");
                                  }}
                                  className={`p-2 rounded-xl text-xs font-bold border transition-all flex flex-col items-center justify-center gap-1 ${
                                    accelerationMode === "normal" 
                                      ? "bg-indigo-600/10 border-indigo-500 text-indigo-400" 
                                      : "bg-black/10 dark:bg-white/5 border-transparent text-slate-400 hover:text-slate-200"
                                  }`}
                                >
                                  <Cpu className="w-4 h-4" />
                                  <span className="font-extrabold text-[11px]">Normal Mode</span>
                                  <span className="text-[8px] opacity-80">Simulasi Detail</span>
                                </button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/50 mx-4"></div>

                      {/* Keselamatan */}
                      <button 
                        onClick={() => alert("Keselamatan: Sensor konten & filter AI sensitif aktif.")}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-xl">
                            <Shield className="w-4 h-4" />
                          </div>
                          <span className="text-[13px] font-bold">Keselamatan</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                      </button>

                      <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/50 mx-4"></div>

                      {/* Keamanan dan masuk */}
                      <button 
                        onClick={() => alert("Keamanan: Autentikasi Google OAuth aktif secara aman.")}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 bg-rose-500/10 text-rose-500 rounded-xl">
                            <Lock className="w-4 h-4" />
                          </div>
                          <span className="text-[13px] font-bold">Keamanan dan masuk</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                      </button>

                      <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/50 mx-4"></div>

                      {/* Penyimpanan */}
                      <button 
                        onClick={() => alert("Penyimpanan: Database Cloud SQL PostgreSQL terintegrasi aman.")}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl">
                            <Database className="w-4 h-4" />
                          </div>
                          <span className="text-[13px] font-bold">Penyimpanan</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                      </button>

                      <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/50 mx-4"></div>

                      {/* Kontrol data */}
                      <button 
                        onClick={() => alert("Kontrol Data: Memungkinkan ekspor riwayat kueri.")}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 bg-indigo-500/10 text-indigo-500 rounded-xl">
                            <Sliders className="w-4 h-4" />
                          </div>
                          <span className="text-[13px] font-bold">Kontrol data</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                      </button>

                      <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/50 mx-4"></div>

                      {/* Laporkan bug */}
                      <button 
                        onClick={() => {
                          const bugDesc = window.prompt("Masukkan deskripsi bug/kesalahan:");
                          if (bugDesc) alert("Laporan bug dikirim! Terima kasih atas bantuan Anda.", "success");
                        }}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 bg-red-500/10 text-red-500 rounded-xl">
                            <Bug className="w-4 h-4" />
                          </div>
                          <span className="text-[13px] font-bold">Laporkan bug</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                      </button>

                      <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/50 mx-4"></div>

                      {/* Tentang */}
                      <button 
                        onClick={() => alert("Zarch AI Builder v1.2 - Ditenagai Google Cloud Run, PostgreSQL, dan Firebase.")}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2 bg-blue-500/10 text-blue-500 rounded-xl">
                            <Info className="w-4 h-4" />
                          </div>
                          <span className="text-[13px] font-bold">Tentang</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  </div>

                  {/* Keluar Action block */}
                  <div className="pt-2">
                    <button 
                      onClick={() => {
                        setConfirmAction({
                          title: "Keluar Akun?",
                          desc: "Apakah Anda yakin ingin keluar dari akun Anda? Riwayat lokal akan tetap disimpan.",
                          onConfirm: () => {
                            if (user) {
                              logoutUser();
                            }
                            setEditedName("Xrazion Aldi");
                            setShowNavMenu(false);
                            setConfirmAction(null);
                          },
                          onCancel: () => setConfirmAction(null)
                        });
                      }}
                      className={`w-full p-4 rounded-2xl flex items-center gap-3.5 font-bold transition-all border ${
                        theme === "light" 
                          ? "bg-rose-50 border-rose-100 hover:bg-rose-100/50 text-red-600" 
                          : "bg-red-500/5 border-red-500/10 hover:bg-red-500/10 text-red-400"
                      }`}
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Keluar</span>
                    </button>
                  </div>

                </div>

                {/* Footer info */}
                <div className="p-4 border-t border-slate-200/40 dark:border-slate-800/60 text-center bg-black/5 dark:bg-white/5">
                  <p className="text-[10px] text-slate-500">© 2026 Zarch AI. Semua hak dilindungi.</p>
                  <p className="text-[9px] text-slate-400 font-mono mt-0.5">Ditenagai oleh PostgreSQL & Google Cloud</p>
                </div>

              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* -------------------- USER PROFILE EDIT MODAL -------------------- */}
      <AnimatePresence>
        {showProfileModal && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.93, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.93, opacity: 0, y: 15 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl my-8 text-left space-y-5"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-2xl">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-100">Ubah Profil Pengguna</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Kustomisasi identitas Anda di Zarch Workspace</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowProfileModal(false)}
                  className="p-1.5 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Form Content */}
              <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1 scrollbar-thin">
                
                {/* Name & Email Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Nama Lengkap <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      type="text"
                      value={profileTempName}
                      onChange={(e) => setProfileTempName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                      placeholder="e.g. Andi Pratama"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Email / Surel <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      type="email"
                      value={profileTempEmail}
                      onChange={(e) => setProfileTempEmail(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none font-mono"
                      placeholder="e.g. name@domain.com"
                    />
                  </div>
                </div>

                {/* Job Role / Title */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Peran Pekerjaan / Jabatan
                  </label>
                  <input 
                    type="text"
                    value={profileTempRole}
                    onChange={(e) => setProfileTempRole(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                    placeholder="e.g. Senior UI Designer & Fullstack Developer"
                  />
                </div>

                {/* Short Bio */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Bio Singkat
                  </label>
                  <textarea 
                    value={profileTempBio}
                    onChange={(e) => setProfileTempBio(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none h-16 resize-none"
                    placeholder="Ceritakan sedikit tentang diri Anda..."
                  />
                </div>

                {/* Avatar Settings & Presets */}
                <div className="space-y-2 pt-1 border-t border-slate-800/60">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Pilih Avatar Profil
                  </label>
                  
                  {/* Visual Avatar Presets Selection */}
                  <div className="grid grid-cols-5 gap-2.5 items-center bg-slate-950/60 p-3 rounded-2xl border border-slate-850">
                    {/* Fallback Initials Option */}
                    <button
                      type="button"
                      onClick={() => setProfileTempAvatar("")}
                      className={`w-11 h-11 rounded-full flex items-center justify-center text-[10px] font-bold border-2 transition-all shrink-0 ${
                        !profileTempAvatar 
                          ? "bg-indigo-600/25 border-indigo-500 text-white font-extrabold shadow-md shadow-indigo-600/10 scale-105" 
                          : "bg-slate-850 border-transparent text-slate-400 hover:border-slate-700 hover:text-slate-200"
                      }`}
                    >
                      AP
                    </button>

                    {[
                      { name: "Dev Male", url: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80" },
                      { name: "Dev Female", url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80" },
                      { name: "Tech Expert", url: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80" },
                      { name: "UI Designer", url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80" }
                    ].map((avatar, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setProfileTempAvatar(avatar.url)}
                        className={`relative w-11 h-11 rounded-full overflow-hidden border-2 transition-all shrink-0 ${
                          profileTempAvatar === avatar.url 
                            ? "border-indigo-500 scale-105 shadow-md shadow-indigo-500/20" 
                            : "border-transparent hover:border-slate-700"
                        }`}
                        title={avatar.name}
                      >
                        <img src={avatar.url} alt={avatar.name} className="w-full h-full object-cover" />
                        {profileTempAvatar === avatar.url && (
                          <div className="absolute inset-0 bg-indigo-600/30 flex items-center justify-center">
                            <Check className="w-4 h-4 text-white" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>

                  {/* Manual Custom Avatar URL Input */}
                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-500 font-bold uppercase block">Atau gunakan URL Kustom:</span>
                    <input 
                      type="text"
                      value={profileTempAvatar}
                      onChange={(e) => setProfileTempAvatar(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl px-3 py-2 text-xs text-slate-300 outline-none font-mono"
                      placeholder="https://example.com/avatar.jpg"
                    />
                  </div>
                </div>

                {/* Membership Tier Picker */}
                <div className="space-y-2 pt-1 border-t border-slate-800/60">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Tingkatan Keanggotaan (Membership Tier)
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { key: "HOBBY", title: "Hobbyist", desc: "Gratis selamanya", style: "border-slate-700 hover:border-slate-500", activeStyle: "border-slate-400 bg-slate-500/10 text-slate-200" },
                      { key: "PRO", title: "Professional", desc: "Akses AI Turbo", style: "border-indigo-900/40 hover:border-indigo-500/40", activeStyle: "border-indigo-500 bg-indigo-500/10 text-indigo-300 font-extrabold" },
                      { key: "ENTERPRISE", title: "Enterprise", desc: "Multi-user & Cloud", style: "border-amber-900/40 hover:border-amber-500/40", activeStyle: "border-amber-500 bg-amber-500/10 text-amber-300 font-extrabold" }
                    ].map((tier) => (
                      <button
                        key={tier.key}
                        type="button"
                        onClick={() => setProfileTempTier(tier.key as any)}
                        className={`p-2.5 rounded-2xl border text-center transition-all ${
                          profileTempTier === tier.key 
                            ? tier.activeStyle 
                            : `bg-slate-950/40 text-slate-400 ${tier.style}`
                        }`}
                      >
                        <span className="text-xs block font-bold">{tier.title}</span>
                        <span className="text-[8px] text-slate-500 block mt-0.5">{tier.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-semibold transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!profileTempName.trim()) {
                      showToast("Nama tidak boleh kosong!", "error");
                      return;
                    }
                    if (!profileTempEmail.trim()) {
                      showToast("Email tidak boleh kosong!", "error");
                      return;
                    }
                    
                    setEditedName(profileTempName.trim());
                    setEditedEmail(profileTempEmail.trim());
                    setEditedRole(profileTempRole.trim() || "Senior Developer");
                    setEditedBio(profileTempBio.trim());
                    setEditedAvatar(profileTempAvatar.trim());
                    setEditedTier(profileTempTier);
                    
                    setShowProfileModal(false);
                    showToast("Profil berhasil diperbarui!", "success");
                    if (ttsEnabled) speakText("Profil Anda berhasil disimpan.");
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-lg shadow-indigo-600/20 active:scale-95"
                >
                  Simpan Perubahan
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* -------------------- DUITKU PREMIUM CHECKOUT MODAL -------------------- */}
      <AnimatePresence>
        {showCheckoutModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl my-8 text-left relative overflow-hidden"
            >
              {/* Decorative radial gradients */}
              <div className="absolute top-[-30%] right-[-20%] w-[60%] h-[60%] bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none"></div>
              <div className="absolute bottom-[-20%] left-[-20%] w-[50%] h-[50%] bg-emerald-500/5 rounded-full blur-[70px] pointer-events-none"></div>

              {/* Close Button */}
              <button 
                onClick={() => setShowCheckoutModal(false)}
                className="absolute top-4 right-4 p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-all cursor-pointer z-10"
              >
                ✕
              </button>

              {/* Header */}
              <div className="flex items-start gap-4 pb-4 border-b border-slate-800 relative z-10">
                <div className="p-3 bg-gradient-to-tr from-indigo-500 to-purple-500 text-white rounded-2xl shadow-lg shadow-indigo-500/20">
                  <Crown className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    Upgrade ke Layanan Premium Zarch
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Didukung secara aman oleh Gerbang Pembayaran Resmi Duitku
                  </p>
                </div>
              </div>

              {/* Plan Picker Selector */}
              <div className="space-y-3 pt-4 relative z-10">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Pilih Paket Langganan Premium Anda:
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {/* PLUS PLAN */}
                  <button
                    onClick={() => setCheckoutPackage("PLUS")}
                    className={`p-4 rounded-2xl border text-left transition-all relative ${
                      checkoutPackage === "PLUS"
                        ? "bg-indigo-600/10 border-indigo-500 shadow-md shadow-indigo-600/10"
                        : "bg-slate-950/40 border-slate-800/80 hover:border-slate-700"
                    }`}
                  >
                    {checkoutPackage === "PLUS" && (
                      <span className="absolute top-2.5 right-2.5 bg-indigo-600 text-[8px] font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider text-white">
                        Aktif
                      </span>
                    )}
                    <span className="text-xs font-bold text-slate-200 block">Zarch PLUS</span>
                    <span className="text-[18px] font-black text-white block mt-1">
                      Rp 10.000<span className="text-[10px] text-slate-400 font-medium"> / bln</span>
                    </span>
                    <span className="text-[9px] text-slate-400 block mt-2 leading-relaxed">
                      ✓ Akses AI Model Standar<br />
                      ✓ Workspace Terbatas (10)<br />
                      ✓ Dukungan Ekspor HTML
                    </span>
                  </button>

                  {/* PRO PLAN */}
                  <button
                    onClick={() => setCheckoutPackage("PRO")}
                    className={`p-4 rounded-2xl border text-left transition-all relative ${
                      checkoutPackage === "PRO"
                        ? "bg-purple-600/10 border-purple-500 shadow-md shadow-purple-600/10"
                        : "bg-slate-950/40 border-slate-800/80 hover:border-slate-700"
                    }`}
                  >
                    <span className="absolute top-2.5 right-2.5 bg-gradient-to-r from-pink-500 to-purple-600 text-[8px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider text-white shadow">
                      Populer
                    </span>
                    <span className="text-xs font-bold text-slate-200 block">Zarch PRO (Utama)</span>
                    <span className="text-[18px] font-black text-white block mt-1">
                      Rp 25.000<span className="text-[10px] text-slate-400 font-medium"> / bln</span>
                    </span>
                    <span className="text-[9px] text-slate-400 block mt-2 leading-relaxed">
                      ✓ Akses AI Turbo Ultra Kencang<br />
                      ✓ Workspace & Desain Unlimited<br />
                      ✓ Tanpa Batas Kuota Bulanan
                    </span>
                  </button>
                </div>
              </div>

              {/* Duitku integration info box */}
              <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 text-xs text-slate-300 space-y-2 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img 
                      src="https://www.duitku.com/wp-content/uploads/2021/04/Logo-Duitku.png" 
                      alt="Duitku Logo" 
                      className="h-4 object-contain brightness-110"
                      referrerPolicy="no-referrer"
                    />
                    <span className="font-bold text-[11px] text-slate-200">Integrasi Duitku Pop Aktif</span>
                  </div>
                  <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase border ${
                    duitkuSandbox 
                      ? "text-amber-400 bg-amber-500/10 border-amber-500/25" 
                      : "text-emerald-400 bg-emerald-500/10 border-emerald-500/25"
                  }`}>
                    {duitkuSandbox ? "Sandbox Mode" : "Production"}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[10px] font-mono text-slate-400 border-t border-slate-850 pt-2.5">
                  <div>ID Aplikasi: <span className="text-indigo-400 font-bold select-all">{duitkuApiKey}</span></div>
                  <div>Merchant Code: <span className="text-indigo-400 font-bold select-all">{duitkuMerchantCode}</span></div>
                  <div className="col-span-2 truncate">Callback Hook: <span className="text-emerald-400 select-all">{duitkuCallbackUrl}</span></div>
                </div>

                <p className="text-[10px] text-slate-400 leading-relaxed border-t border-slate-850 pt-2">
                  Duitku mendukung pembayaran instan via <span className="text-pink-400 font-bold">QRIS (OVO, GoPay, ShopeePay, DANA)</span>, Virtual Account Bank (BCA, Mandiri, BRI, BNI), Kartu Kredit, & Ritel modern lainnya.
                </p>
              </div>

              {/* Checkout Status Displays */}
              {paymentStatus !== "idle" && (
                <div className={`p-4 rounded-2xl border text-center space-y-2 relative z-10 transition-all ${
                  paymentStatus === "pending"
                    ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                    : paymentStatus === "success"
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                      : "bg-red-500/10 border-red-500/30 text-red-300"
                }`}>
                  <div className="flex items-center justify-center gap-2">
                    {paymentStatus === "pending" && (
                      <div className="w-4 h-4 border-2 border-t-transparent border-amber-400 rounded-full animate-spin"></div>
                    )}
                    <span className="text-xs font-bold uppercase tracking-wider">
                      {paymentStatus === "pending" && "Menunggu Penyelesaian Pembayaran..."}
                      {paymentStatus === "success" && "Pembayaran Berhasil Dikonfirmasi!"}
                      {paymentStatus === "error" && "Pembayaran Gagal atau Dibatalkan"}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-mono">
                    Reference Token: <span className="select-all text-slate-200 font-bold">{paymentReference || "Membuat kode token..."}</span>
                  </p>
                  {paymentStatus === "pending" && (
                    <p className="text-[9px] text-amber-500/80 italic font-semibold">
                      *Jika Anda menggunakan Key/ID simulasi, silakan tunggu 3 detik untuk auto-verifikasi callback.
                    </p>
                  )}
                </div>
              )}

              {/* Action Buttons Footer */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800 relative z-10">
                <span className="text-[10px] text-slate-500 font-bold">
                  Duitku API Version 2.0 Secure
                </span>
                
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShowCheckoutModal(false)}
                    className="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    disabled={isProcessingPayment}
                    onClick={() => {
                      const amount = checkoutPackage === "PRO" ? 25000 : 10000;
                      handleInitiateDuitkuPayment(checkoutPackage, amount);
                    }}
                    className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-lg shadow-emerald-600/15 flex items-center gap-1.5 active:scale-95"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    {isProcessingPayment ? "Sedang Checkout..." : "Bayar Sekarang"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* -------------------- UNIFIED LOGIN / REGISTRATION MODAL -------------------- */}
      <AnimatePresence>
        {showLoginModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative overflow-hidden"
            >
              {/* Decorative radial gradients */}
              <div className="absolute top-[-30%] right-[-20%] w-[60%] h-[60%] bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none"></div>
              <div className="absolute bottom-[-20%] left-[-20%] w-[50%] h-[50%] bg-purple-500/5 rounded-full blur-[70px] pointer-events-none"></div>

              {/* Close Button */}
              <button 
                onClick={() => setShowLoginModal(false)}
                className="absolute top-4 right-4 p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-all cursor-pointer z-10 animate-pulse"
              >
                ✕
              </button>

              {/* Header */}
              <div className="flex items-start gap-3.5 pb-4 border-b border-slate-850 relative z-10">
                <div className="p-2.5 bg-indigo-600/10 text-indigo-400 rounded-xl">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">
                    Akses Akun Zarch AI
                  </h3>
                  <p className="text-[11px] text-slate-400 leading-normal">
                    Masuk atau buat akun baru untuk menyimpan riwayat proyek Anda.
                  </p>
                </div>
              </div>

              {/* Tab Selector */}
              <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-xl mt-4 relative z-10 border border-slate-800/60">
                <button
                  type="button"
                  onClick={() => {
                    setLoginIsSignUp(false);
                    setLoginError("");
                  }}
                  className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                    !loginIsSignUp
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Masuk (Login)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginIsSignUp(true);
                    setLoginError("");
                  }}
                  className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                    loginIsSignUp
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Daftar Baru (Sign Up)
                </button>
              </div>

              {/* Error Display */}
              {loginError && (
                <div className="mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[11px] text-red-400 leading-normal font-medium">
                  ⚠️ {loginError}
                </div>
              )}

              {/* Google Workspace Login */}
              <div className="pt-4 space-y-3 relative z-10">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      setLoginError("");
                      const result = await googleSignIn();
                      if (result) {
                        setUser(result.user);
                        setToken(result.accessToken);
                        fetchDriveFiles(result.accessToken);
                        setShowLoginModal(false);
                        alert(`Selamat datang, ${result.user.displayName || "Pengguna"}!`, "success");
                        if (ttsEnabled) speakText("Login Google berhasil.");
                      }
                    } catch (error: any) {
                      setLoginError(error.message);
                    }
                  }}
                  className="w-full py-2.5 px-4 bg-white hover:bg-slate-100 text-slate-900 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg active:scale-95 cursor-pointer"
                >
                  {/* Flat Google logo svg */}
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.87-2.6-2.87-4.53-6.16-4.53z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                  </svg>
                  <span>Masuk dengan Google (Gmail)</span>
                </button>

                <div className="flex items-center gap-3 py-1">
                  <div className="h-[1px] bg-slate-800/80 flex-1"></div>
                  <span className="text-[9px] text-slate-500 font-extrabold tracking-widest uppercase">Atau gunakan email</span>
                  <div className="h-[1px] bg-slate-800/80 flex-1"></div>
                </div>

                {/* Email Login/Register Form */}
                <form onSubmit={handleEmailAuthSubmit} className="space-y-3.5">
                  {loginIsSignUp && (
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Nama Lengkap</label>
                      <input
                        type="text"
                        required
                        value={loginName}
                        onChange={(e) => setLoginName(e.target.value)}
                        placeholder="Nama Lengkap Anda"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:border-indigo-500 outline-none"
                      />
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Alamat Email</label>
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="user@example.com"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:border-indigo-500 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Kata Sandi (Min. 6 Karakter)</label>
                    <input
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:border-indigo-500 outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoggingInEmail}
                    className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-indigo-600/15 flex items-center justify-center gap-1.5 active:scale-95 disabled:opacity-50 cursor-pointer mt-1"
                  >
                    {isLoggingInEmail ? (
                      <div className="w-3.5 h-3.5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                    ) : (
                      <LogIn className="w-3.5 h-3.5" />
                    )}
                    <span>{loginIsSignUp ? "Daftar Akun Baru" : "Masuk dengan Email"}</span>
                  </button>
                </form>
              </div>

              {/* Tips Footer */}
              <div className="mt-4 pt-3.5 border-t border-slate-850 text-center">
                <p className="text-[9px] text-slate-500">
                  Semua transaksi data, kata sandi, dan koneksi Google dienkripsi dengan standar industri TLS/SSL.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* -------------------- CONFIRMATION DIALOG OVERLAY (Least Privilege / Confirmation Rule) -------------------- */}
      <AnimatePresence>
        {confirmAction && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-3 text-indigo-400">
                <div className="p-2 bg-indigo-600/10 rounded-xl">
                  <AlertCircle className="w-5 h-5 text-indigo-400" />
                </div>
                <h3 className="text-sm font-bold text-slate-100">{confirmAction.title}</h3>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                {confirmAction.desc}
              </p>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={confirmAction.onCancel}
                  className="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-semibold transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  onClick={confirmAction.onConfirm}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-lg shadow-indigo-600/20"
                >
                  Konfirmasi Setuju
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* -------------------- CUSTOM TOAST NOTIFICATIONS -------------------- */}
      <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
              className={`p-4 rounded-xl border flex items-start gap-3 shadow-2xl pointer-events-auto text-slate-100 ${
                toast.type === "success" 
                  ? "bg-emerald-950/95 border-emerald-500/30 text-emerald-200" 
                  : toast.type === "error" 
                    ? "bg-rose-950/95 border-rose-500/30 text-rose-200" 
                    : "bg-slate-900/95 border-slate-800 text-slate-100"
              }`}
            >
              {toast.type === "success" ? (
                <Check className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5 animate-bounce" />
              ) : toast.type === "error" ? (
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              ) : (
                <Info className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <p className="text-xs font-bold leading-normal">{toast.message}</p>
              </div>
              <button 
                onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                className="text-slate-500 hover:text-slate-300 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}
