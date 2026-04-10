import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { Phone } from "lucide-react";
import { isSupabaseConfigured, supabase } from "./lib/supabase";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type CarBrand = {
  name: string;
  logo: string;
};

type CarModel = {
  brand: string;
  model: string;
  image: string;
};

const navItems = ["Home", "About", "Cars", "Contact Us"] as const;
const HERO_VIDEO_URL = "https://ik.imagekit.io/2m2jogiui2/generated_video_0bf4e904-f339-49e3-9755-8c055a105565.mp4";
const TRANSITION_VIDEO_URL = "https://ik.imagekit.io/2m2jogiui2/generated_video_a98ba066-8cce-4e95-81ce-3f1c79f986e3.mp4";
const SCROLL_VIDEO_RENDER_WIDTH = 1920;
const SCROLL_VIDEO_RENDER_HEIGHT = 1080;

const brands: CarBrand[] = [
  { name: "Red Bull", logo: "https://cdn.simpleicons.org/redbull" },
  { name: "Ferrari", logo: "https://cdn.simpleicons.org/ferrari" },
  { name: "Mercedes", logo: "https://upload.wikimedia.org/wikipedia/commons/9/90/Mercedes-Logo.svg" },
  { name: "McLaren", logo: "https://cdn.simpleicons.org/mclaren" },
  { name: "Aston Martin", logo: "https://cdn.simpleicons.org/astonmartin" },
  { name: "Alpine", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Alpine_logo.svg/512px-Alpine_logo.svg.png" },
  { name: "Alfa Romeo", logo: "https://upload.wikimedia.org/wikipedia/commons/d/d2/Alfa_Romeo-Logo.svg" },
  { name: "Jaguar", logo: "https://cdn.simpleicons.org/jaguar" },
  { name: "Lotus", logo: "https://cdn.simpleicons.org/lotuscars" },
  { name: "Lexus", logo: "https://upload.wikimedia.org/wikipedia/commons/3/39/Lexus_logo.svg" },
  { name: "Audi", logo: "https://cdn.simpleicons.org/audi" },
  { name: "BMW", logo: "https://cdn.simpleicons.org/bmw" },
  { name: "Porsche", logo: "https://cdn.simpleicons.org/porsche" },
  { name: "Renault", logo: "https://cdn.simpleicons.org/renault" },
  { name: "Honda", logo: "https://cdn.simpleicons.org/honda" },
  { name: "Ford", logo: "https://cdn.simpleicons.org/ford" },
  { name: "Toyota", logo: "https://cdn.simpleicons.org/toyota" },
  { name: "Nissan", logo: "https://cdn.simpleicons.org/nissan" },
  { name: "Lamborghini", logo: "https://cdn.simpleicons.org/lamborghini" },
  { name: "Maserati", logo: "https://cdn.simpleicons.org/maserati" },
  { name: "Bugatti", logo: "https://cdn.simpleicons.org/bugatti" },
  { name: "Chevrolet", logo: "https://cdn.simpleicons.org/chevrolet" },
];

const cars: CarModel[] = [
  { brand: "Red Bull", model: "RB20", image: "https://loremflickr.com/1600/900/formula1,car?lock=1" },
  { brand: "Ferrari", model: "SF-24", image: "https://loremflickr.com/1600/900/ferrari,racecar?lock=2" },
  { brand: "Mercedes", model: "W15", image: "https://loremflickr.com/1600/900/mercedes,racecar?lock=3" },
  { brand: "McLaren", model: "MCL38", image: "https://loremflickr.com/1600/900/mclaren,car?lock=4" },
  { brand: "Aston Martin", model: "AMR24", image: "https://loremflickr.com/1600/900/astonmartin,racecar?lock=5" },
  { brand: "Alpine", model: "A524", image: "https://loremflickr.com/1600/900/alpine,car?lock=6" },
  { brand: "Alfa Romeo", model: "C43", image: "https://loremflickr.com/1600/900/alfaromeo,car?lock=7" },
  { brand: "Jaguar", model: "I-Type 6", image: "https://loremflickr.com/1600/900/jaguar,car?lock=8" },
  { brand: "Lotus", model: "Eletre", image: "https://loremflickr.com/1600/900/lotus,car?lock=9" },
  { brand: "Lexus", model: "LFA", image: "https://loremflickr.com/1600/900/lexus,car?lock=10" },
  { brand: "Audi", model: "R8 LMS", image: "https://loremflickr.com/1600/900/audi,racecar?lock=11" },
  { brand: "BMW", model: "M Hybrid V8", image: "https://loremflickr.com/1600/900/bmw,racecar?lock=12" },
  { brand: "Porsche", model: "963", image: "https://loremflickr.com/1600/900/porsche,racecar?lock=13" },
  { brand: "Renault", model: "R.S.01", image: "https://loremflickr.com/1600/900/renault,sportscar?lock=14" },
  { brand: "Honda", model: "NSX GT3", image: "https://loremflickr.com/1600/900/honda,racecar?lock=15" },
  { brand: "Ford", model: "GT Mk IV", image: "https://loremflickr.com/1600/900/ford,gt?lock=16" },
  { brand: "Toyota", model: "GR010", image: "https://loremflickr.com/1600/900/toyota,racecar?lock=17" },
  { brand: "Nissan", model: "GT-R Nismo", image: "https://loremflickr.com/1600/900/nissan,gtr?lock=18" },
  { brand: "Lamborghini", model: "SC63", image: "https://loremflickr.com/1600/900/lamborghini,racecar?lock=19" },
  { brand: "Maserati", model: "MC20", image: "https://loremflickr.com/1600/900/maserati,supercar?lock=20" },
  { brand: "Bugatti", model: "Bolide", image: "https://loremflickr.com/1600/900/bugatti,hypercar?lock=21" },
  { brand: "Chevrolet", model: "Corvette Z06 GT3.R", image: "https://loremflickr.com/1600/900/corvette,racecar?lock=22" },
];

export default function App() {
  const transitionVideoWrapRef = useRef<HTMLElement | null>(null);
  const transitionVideoRef = useRef<HTMLVideoElement | null>(null);
  const transitionCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const transitionTargetTimeRef = useRef(0);
  const transitionRafRef = useRef<number | null>(null);
  const transitionSeekPendingRef = useRef(false);
  const transitionQueuedTimeRef = useRef<number | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeSection, setActiveSection] = useState<string>("Home");
  const [search, setSearch] = useState("");
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [showInstallSelector, setShowInstallSelector] = useState(false);
  const [installPlatform, setInstallPlatform] = useState<string | null>(null);
  const [installHint, setInstallHint] = useState("Choisis ton appareil pour installer l'app LUX-R-F1.");
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [transitionScrollVh, setTransitionScrollVh] = useState(220);
  const [dbStatus, setDbStatus] = useState<"idle" | "checking" | "connected" | "missing" | "error">("idle");
  const [dbMessage, setDbMessage] = useState("Configure Supabase to enable cloud sync.");
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [cursorVisible, setCursorVisible] = useState(false);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });

  const { scrollYProgress: transitionProgress } = useScroll({
    target: transitionVideoWrapRef,
    offset: ["start start", "end end"],
  });
  const transitionTextOpacity = useTransform(transitionProgress, [0, 0.14, 0.86, 1], [0, 1, 1, 0]);
  const transitionTextY = useTransform(transitionProgress, [0, 1], [40, -40]);

  useEffect(() => {
    const pointerQuery = window.matchMedia("(pointer: fine)");
    const updatePointerMode = () => {
      const canUseCustomCursor = pointerQuery.matches;
      setIsFinePointer(canUseCustomCursor);
      if (!canUseCustomCursor) setCursorVisible(false);
    };

    updatePointerMode();
    pointerQuery.addEventListener("change", updatePointerMode);

    return () => pointerQuery.removeEventListener("change", updatePointerMode);
  }, []);

  useEffect(() => {
    if (!isFinePointer) return;

    // Keep the cursor effect lightweight and only track on desktop-like pointers.
    const handleMouseMove = (event: MouseEvent) => {
      setCursorVisible(true);
      setCursorPosition({ x: event.clientX, y: event.clientY });
    };

    const handleMouseLeave = () => setCursorVisible(false);

    window.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [isFinePointer]);

  useEffect(() => {
    const observed = ["home", "about", "cars", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const sectionToLabel: Record<string, string> = {
            home: "Home",
            about: "About",
            cars: "Cars",
            contact: "Contact Us",
          };
          const label = sectionToLabel[entry.target.id];
          if (label) setActiveSection(label);
        });
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.01 },
    );

    observed.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(display-mode: standalone)");
    const updateStandalone = () => {
      const iosStandalone = (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
      setIsStandalone(mq.matches || iosStandalone);
    };

    updateStandalone();
    mq.addEventListener("change", updateStandalone);

    return () => mq.removeEventListener("change", updateStandalone);
  }, []);

  useEffect(() => {
    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const onInstalled = () => {
      setInstallHint("Application installee avec succes. Tu peux l'ouvrir depuis ton appareil.");
      setDeferredPrompt(null);
      setIsStandalone(true);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  useEffect(() => {
    const video = heroVideoRef.current;
    const canvas = heroCanvasRef.current;
    if (!video || !canvas) return;

    const context = canvas.getContext("2d", { alpha: false });
    if (!context) return;

    let rafId = 0;

    const resizeCanvas = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    };

    const drawFrame = () => {
      const cw = canvas.width;
      const ch = canvas.height;
      const vw = video.videoWidth;
      const vh = video.videoHeight;

      if (cw > 0 && ch > 0 && vw > 0 && vh > 0) {
        const zoom = 1.1;
        const scale = Math.max(cw / vw, ch / vh) * zoom;
        const sourceW = cw / scale;
        const sourceH = ch / scale;
        const sourceX = (vw - sourceW) / 2;
        const sourceY = (vh - sourceH) / 2;
        context.clearRect(0, 0, cw, ch);
        context.drawImage(video, sourceX, sourceY, sourceW, sourceH, 0, 0, cw, ch);
      }

      rafId = window.requestAnimationFrame(drawFrame);
    };

    const startRendering = () => {
      resizeCanvas();
      void video.play().catch(() => {
        // Autoplay can be blocked on some browsers until user interaction.
      });
      if (!rafId) rafId = window.requestAnimationFrame(drawFrame);
    };

    if (video.readyState >= 2) startRendering();
    video.addEventListener("loadeddata", startRendering);
    window.addEventListener("resize", resizeCanvas);

    return () => {
      video.removeEventListener("loadeddata", startRendering);
      window.removeEventListener("resize", resizeCanvas);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const video = transitionVideoRef.current;
    const canvas = transitionCanvasRef.current;
    if (!video || !canvas) return;

    const context = canvas.getContext("2d", { alpha: false, desynchronized: true });
    if (!context) return;

    video.pause();

    const resizeCanvas = () => {
      // Keep the scroll video render buffer locked to Full HD for consistent 1080p output.
      if (canvas.width !== SCROLL_VIDEO_RENDER_WIDTH || canvas.height !== SCROLL_VIDEO_RENDER_HEIGHT) {
        canvas.width = SCROLL_VIDEO_RENDER_WIDTH;
        canvas.height = SCROLL_VIDEO_RENDER_HEIGHT;
      }
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
    };

    const drawFrame = () => {
      const cw = canvas.width;
      const ch = canvas.height;
      const vw = video.videoWidth;
      const vh = video.videoHeight;

      if (cw <= 0 || ch <= 0 || vw <= 0 || vh <= 0) return;

      const scale = Math.max(cw / vw, ch / vh);
      const sourceW = cw / scale;
      const sourceH = ch / scale;
      const sourceX = (vw - sourceW) / 2;
      const sourceY = (vh - sourceH) / 2;

      try {
        context.clearRect(0, 0, cw, ch);
        context.drawImage(video, sourceX, sourceY, sourceW, sourceH, 0, 0, cw, ch);
      } catch {
        // Ignore draw errors while metadata/frames are still warming up.
      }
    };

    const applyTargetTime = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;

      if (transitionSeekPendingRef.current) {
        transitionQueuedTimeRef.current = transitionTargetTimeRef.current;
        return;
      }

      const target = Math.min(video.duration, Math.max(0, transitionTargetTimeRef.current));
      const current = video.currentTime;
      const frameStep = 1 / 120;

      if (Math.abs(target - current) <= frameStep) {
        drawFrame();
        return;
      }

      transitionSeekPendingRef.current = true;
      if (typeof video.fastSeek === "function" && Math.abs(target - current) > 0.25) {
        video.fastSeek(target);
      } else {
        video.currentTime = target;
      }
    };

    const syncDuration = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      video.pause();
      video.currentTime = 0;
      transitionTargetTimeRef.current = 0;
      transitionSeekPendingRef.current = false;
      transitionQueuedTimeRef.current = null;

      // Give enough scroll distance to make frame scrubbing feel smooth on fast wheels/trackpads.
      const computedHeight = Math.round(Math.min(1200, Math.max(320, video.duration * 120)));
      setTransitionScrollVh(computedHeight);
      resizeCanvas();
      drawFrame();
    };

    const primeDecoder = () => {
      // Prime decode buffers once to reduce hitching on first scrubs.
      const playAttempt = video.play();
      if (playAttempt && typeof playAttempt.then === "function") {
        void playAttempt.then(() => video.pause()).catch(() => {
          // Browsers can block programmatic play without user gesture.
        });
      }
    };

    if (video.readyState >= 1) syncDuration();
    video.addEventListener("loadedmetadata", syncDuration);
    video.addEventListener("loadeddata", primeDecoder);
    const onSeeked = () => {
      transitionSeekPendingRef.current = false;
      drawFrame();

      const queued = transitionQueuedTimeRef.current;
      if (queued === null) return;
      transitionQueuedTimeRef.current = null;
      transitionTargetTimeRef.current = queued;
      applyTargetTime();
    };
    video.addEventListener("seeked", onSeeked);

    const onResize = () => {
      resizeCanvas();
      drawFrame();
    };
    window.addEventListener("resize", onResize);

    const unsubscribe = transitionProgress.on("change", (latestProgress) => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      const clamped = Math.min(1, Math.max(0, latestProgress));
      transitionTargetTimeRef.current = clamped * video.duration;

      if (transitionRafRef.current !== null) return;
      transitionRafRef.current = window.requestAnimationFrame(() => {
        transitionRafRef.current = null;
        applyTargetTime();
      });
    });

    return () => {
      video.removeEventListener("loadedmetadata", syncDuration);
      video.removeEventListener("loadeddata", primeDecoder);
      video.removeEventListener("seeked", onSeeked);
      window.removeEventListener("resize", onResize);
      unsubscribe();
      if (transitionRafRef.current !== null) {
        window.cancelAnimationFrame(transitionRafRef.current);
        transitionRafRef.current = null;
      }
      transitionSeekPendingRef.current = false;
      transitionQueuedTimeRef.current = null;
    };
  }, [transitionProgress]);

  const filteredCars = useMemo(() => {
    const value = search.toLowerCase().trim();
    return cars.filter((car) => {
      const matchesSearch = !value || car.brand.toLowerCase().includes(value) || car.model.toLowerCase().includes(value);
      const matchesBrand = !selectedBrand || car.brand === selectedBrand;
      return matchesSearch && matchesBrand;
    });
  }, [search, selectedBrand]);

  const scrollToSection = (label: (typeof navItems)[number]) => {
    const targetId = label === "Contact Us" ? "contact" : label.toLowerCase();
    const element = document.getElementById(targetId);
    if (!element) return;
    setActiveSection(label);
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleInstallByPlatform = async (platform: "Windows" | "macOS" | "iOS" | "Android") => {
    setInstallPlatform(platform);

    if (isStandalone) {
      setInstallHint("L'application est deja installee sur cet appareil.");
      return;
    }

    if (platform === "iOS") {
      setInstallHint("Sur iPhone/iPad: Safari > Partager > Ajouter a l'ecran d'accueil.");
      return;
    }

    if (platform === "macOS" && !deferredPrompt) {
      setInstallHint("Sur Mac: ouvre ce site dans Chrome/Edge puis clique Installer dans la barre d'adresse.");
      return;
    }

    if (!deferredPrompt) {
      setInstallHint("L'installation auto n'est pas disponible ici. Utilise le menu du navigateur pour installer l'application.");
      return;
    }

    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;

    if (choice.outcome === "accepted") {
      setInstallHint(`Installation lancee pour ${platform}. Verifie ton ecran d'accueil.`);
    } else {
      setInstallHint("Installation annulee. Tu peux recommencer quand tu veux.");
    }

    setDeferredPrompt(null);
  };

  const checkSupabaseConnection = async () => {
    if (!isSupabaseConfigured || !supabase) {
      setDbStatus("missing");
      setDbMessage("Missing VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (or VITE_SUPABASE_PUBLISHABLE_KEY) in .env.local.");
      return;
    }

    setDbStatus("checking");
    setDbMessage("Checking cloud connection...");

    const { error } = await supabase.auth.getSession();
    if (error) {
      setDbStatus("error");
      setDbMessage(`Connection failed: ${error.message}`);
      return;
    }

    setDbStatus("connected");
    setDbMessage("Supabase reachable. Cloud features are ready.");
  };

  return (
    <div className="bg-black text-white">
      {isFinePointer ? (
        <>
          <motion.div
            aria-hidden
            className="pointer-events-none fixed left-0 top-0 z-[70] h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#EE3F2C] shadow-[0_0_16px_rgba(238,63,44,0.9)]"
            animate={{ x: cursorPosition.x, y: cursorPosition.y, opacity: cursorVisible ? 1 : 0 }}
            transition={{ type: "spring", stiffness: 650, damping: 38, mass: 0.2 }}
          />
          <motion.div
            aria-hidden
            className="pointer-events-none fixed left-0 top-0 z-[69] h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#EE3F2C]/70"
            animate={{ x: cursorPosition.x, y: cursorPosition.y, opacity: cursorVisible ? 0.9 : 0, scale: [1, 1.12, 1] }}
            transition={{ x: { type: "spring", stiffness: 300, damping: 28 }, y: { type: "spring", stiffness: 300, damping: 28 }, opacity: { duration: 0.2 }, scale: { duration: 1.25, repeat: Infinity, ease: "easeInOut" } }}
          />
        </>
      ) : null}

      <section id="home" className="relative min-h-screen overflow-hidden px-8 py-8 md:px-16 md:py-10">
        <canvas ref={heroCanvasRef} aria-hidden className="absolute inset-0 h-full w-full select-none" />
        <video
          ref={heroVideoRef}
          className="hero-bg-video pointer-events-none absolute -left-[9999px] h-px w-px opacity-0"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          src={HERO_VIDEO_URL}
        />

        <header className="relative z-20 mx-auto flex w-full max-w-[1280px] items-center justify-between">
          <button
            type="button"
            onClick={() => scrollToSection("Home")}
            className="flex items-center gap-3 transition-opacity duration-300 hover:opacity-80"
          >
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <path d="M4 27L16 8H23L12 27H4Z" fill="white" />
              <path d="M20 27L28 13H33L25 27H20Z" fill="#EE3F2C" />
            </svg>
            <span className="text-2xl font-bold uppercase tracking-tight">
              LUX-<span className="text-[#D4AF37]">R</span>-F1
            </span>
          </button>

          <nav className="hidden items-center gap-7 md:flex">
            {navItems.map((item) => (
              <button
                key={item}
                onClick={() => scrollToSection(item)}
                className="group relative text-sm font-medium uppercase tracking-wide text-white/85"
              >
                {item}
                <span className={`absolute -bottom-1 left-0 h-px bg-white transition-all duration-300 ${activeSection === item ? "w-full" : "w-0 group-hover:w-full"}`} />
              </button>
            ))}
            <button type="button" onClick={() => scrollToSection("Contact Us")} className="clip-button bg-[#EE3F2C] px-4 py-2 text-sm font-semibold uppercase">
              Contact Us
            </button>
          </nav>
        </header>

        <div className="relative z-20 mt-6 flex gap-3 overflow-x-auto pb-1 md:hidden">
          {navItems.map((item) => (
            <button
              key={item}
              onClick={() => scrollToSection(item)}
              className={`whitespace-nowrap border px-4 py-2 text-xs font-medium uppercase tracking-wide transition-colors duration-300 ${
                activeSection === item ? "border-[#EE3F2C] text-white" : "border-white/30 text-white/75"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative z-20 mx-auto mt-20 flex w-full max-w-[1280px] flex-col items-start md:mt-28"
        >
          <h1 className="max-w-4xl text-[42px] font-bold uppercase leading-[0.95] tracking-[-0.04em] md:text-[64px]">
            Ignite the Track. Unleash Pure Speed.
          </h1>
          <p className="mt-4 max-w-xl text-sm text-white/90 md:text-base">
            Built for adrenaline, tuned for velocity, and driven by the relentless Formula 1 spirit to push every second beyond the limit.
          </p>
          <button type="button" onClick={() => scrollToSection("Cars")} className="clip-button mt-7 bg-[#EE3F2C] px-7 py-3 text-sm font-semibold uppercase">
            Get Started
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: "easeOut" }}
          className="liquid-glass relative z-20 mx-auto mt-36 w-full max-w-[1280px] md:absolute md:bottom-12 md:left-16 md:mt-0 md:max-w-[380px]"
        >
          <div className="relative max-w-[380px] p-6">
            <p className="text-xs uppercase tracking-[0.18em] text-white/75">Consultation</p>
            <h2 className="mt-2 text-2xl font-bold uppercase tracking-tight">Book a Free Consultation</h2>
            <p className="mt-2 text-sm text-white/80">Plan your transport strategy with race-weekend execution expertise.</p>
            <button type="button" onClick={() => scrollToSection("Contact Us")} className="clip-button mt-6 inline-flex items-center gap-2 bg-white px-5 py-3 text-xs font-semibold uppercase text-black">
              <Phone size={16} />
              Book a Call
            </button>
          </div>
        </motion.div>
      </section>

      <section id="about" className="px-8 py-14 md:px-16 md:py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-[1280px]"
        >
          <p className="text-xs uppercase tracking-[0.2em] text-[#EE3F2C]">About Lux-R-F1</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-bold uppercase tracking-[-0.03em] md:text-5xl">Logistics built with Formula 1 discipline</h2>
          <p className="mt-4 max-w-2xl text-white/75">
            From sensitive prototypes to high-value transport, our operations mirror pit-lane efficiency: zero waste, zero hesitation, maximum control.
          </p>
        </motion.div>
      </section>

      <section id="cars" className="px-8 pb-16 pt-2 md:px-16 md:pb-20">
        <div className="mx-auto max-w-[1280px]">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#EE3F2C]">Cars</p>
              <h2 className="mt-3 text-3xl font-bold uppercase tracking-[-0.03em] md:text-5xl">More than 20 F1 related brands</h2>
            </div>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search brand or car model"
              className="w-full max-w-xs border border-white/20 bg-transparent px-4 py-3 text-sm text-white outline-none transition-colors duration-300 placeholder:text-white/45 focus:border-[#EE3F2C]"
            />
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
            {brands.map((brand, index) => (
              <motion.button
                key={brand.name}
                type="button"
                onClick={() => setSelectedBrand((current) => (current === brand.name ? null : brand.name))}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: index * 0.02 }}
                whileTap={{ scale: 0.96 }}
                animate={selectedBrand === brand.name ? { scale: [1, 1.04, 1] } : { scale: 1 }}
                className={`flex h-24 flex-col items-center justify-center gap-1 border bg-white p-3 text-left transition-colors duration-300 ${
                  selectedBrand === brand.name ? "border-[#EE3F2C]" : "border-white/20 hover:border-[#EE3F2C]/70"
                }`}
                title={brand.name}
              >
                <img
                  src={brand.logo}
                  alt={`${brand.name} logo`}
                  className="max-h-10 w-auto max-w-full object-contain"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={(event) => {
                    event.currentTarget.src = `https://dummyimage.com/220x90/ffffff/111111.png&text=${encodeURIComponent(brand.name)}`;
                  }}
                />
                <p className="text-[10px] font-semibold uppercase tracking-wide text-black/80">{brand.name}</p>
              </motion.button>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <p className="text-xs uppercase tracking-[0.14em] text-white/70">
              {selectedBrand ? `Showing cars for ${selectedBrand}` : "Showing cars for all brands"}
            </p>
            {selectedBrand ? (
              <button
                type="button"
                onClick={() => setSelectedBrand(null)}
                className="clip-button border border-white/25 px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-white/90 transition-colors duration-300 hover:border-[#EE3F2C]"
              >
                Show All Cars
              </button>
            ) : null}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedBrand ?? "all-brands"}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3"
            >
              {filteredCars.map((car, index) => (
                <motion.article
                  key={`${car.brand}-${car.model}`}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: index * 0.015 }}
                  className="group overflow-hidden border border-white/15"
                >
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={car.image}
                      alt={`${car.brand} ${car.model}`}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <p className="text-sm font-semibold uppercase">{car.model}</p>
                    <p className="text-xs uppercase text-white/60">{car.brand}</p>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </AnimatePresence>

          {filteredCars.length === 0 ? (
            <p className="mt-6 text-sm uppercase tracking-wide text-white/65">No cars found for this filter.</p>
          ) : null}
        </div>
      </section>

      <section id="contact" className="border-t border-white/10 px-8 py-14 md:px-16 md:py-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="mx-auto flex max-w-[1280px] flex-col gap-5 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#EE3F2C]">Contact</p>
            <h2 className="mt-2 text-3xl font-bold uppercase tracking-[-0.03em] md:text-5xl">Start Your Race-Ready Route</h2>
            <p className="mt-3 text-white/75">Contact us to secure your custom logistics workflow.</p>
          </div>
          <button type="button" className="clip-button w-fit bg-[#EE3F2C] px-7 py-3 text-sm font-semibold uppercase">
            Contact Us
          </button>
        </motion.div>
      </section>

      <section
        ref={transitionVideoWrapRef}
        aria-label="Transition video"
        className="relative border-t border-white/10"
        style={{ height: `${transitionScrollVh}vh` }}
      >
        <div className="sticky top-0 h-screen overflow-hidden">
          <canvas ref={transitionCanvasRef} className="absolute inset-0 h-full w-full [transform:translateZ(0)]" />
          <motion.div style={{ opacity: transitionTextOpacity, y: transitionTextY }} className="pointer-events-none absolute inset-0 z-10">
            <div className="mx-auto flex h-full w-full max-w-[1280px] flex-col justify-center px-8 md:px-16">
              <p className="text-xs uppercase tracking-[0.22em] text-[#EE3F2C]">Client Performance</p>
              <h3 className="mt-4 max-w-4xl text-[32px] font-bold uppercase leading-[0.95] tracking-[-0.04em] text-white md:text-[60px]">
                BUILT FOR CLIENTS WHO DEMAND SPEED, CONTROL, AND WINNING DELIVERY.
              </h3>
              <p className="mt-4 max-w-2xl text-sm text-white/90 md:text-base">
                Every shipment is handled with pit-lane precision: rapid dispatch, live visibility, and execution that stays race-ready from start to finish.
              </p>
            </div>
          </motion.div>
          <video
            ref={transitionVideoRef}
            className="pointer-events-none absolute -left-[9999px] top-0 h-px w-px opacity-0"
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            disableRemotePlayback
            controls={false}
            controlsList="nodownload noplaybackrate noremoteplayback nofullscreen"
            onContextMenu={(event) => event.preventDefault()}
            src={TRANSITION_VIDEO_URL}
          />
        </div>
      </section>

      <section className="border-t border-white/10 px-8 py-14 md:px-16 md:py-16">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="mx-auto flex max-w-[1280px] flex-col gap-5 md:flex-row md:items-center md:justify-between"
        >
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#EE3F2C]">Application</p>
            <h3 className="mt-2 text-2xl font-bold uppercase tracking-[-0.03em] md:text-4xl">Telecharger LUX-R-F1 sur ton appareil</h3>
            <p className="mt-3 max-w-2xl text-white/75">Clique pour choisir Windows, macOS, iOS ou Android, puis installe le site en application.</p>
            <p className="mt-3 max-w-2xl text-white/60">
              Cloud: connect Supabase for synced data between devices.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 md:items-end">
            <button
              type="button"
              onClick={() => setShowInstallSelector(true)}
              className="clip-button w-fit bg-[#EE3F2C] px-7 py-3 text-sm font-semibold uppercase"
            >
              Telecharger l'app
            </button>
            <p className="text-[10px] uppercase tracking-[0.12em] text-white/65">
              {isStandalone ? "App deja installee" : deferredPrompt ? "Installation rapide disponible" : "Installation manuelle guidee"}
            </p>
            <button
              type="button"
              onClick={checkSupabaseConnection}
              className="clip-button mt-2 w-fit border border-white/30 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors duration-300 hover:border-[#EE3F2C]"
            >
              Test Supabase
            </button>
            <p
              className={`max-w-xs text-[10px] uppercase tracking-[0.12em] ${
                dbStatus === "connected"
                  ? "text-emerald-300"
                  : dbStatus === "error" || dbStatus === "missing"
                    ? "text-[#ff9c91]"
                    : "text-white/55"
              }`}
            >
              {dbStatus === "checking" ? "Checking..." : dbMessage}
            </p>
          </div>
        </motion.div>
      </section>

      <AnimatePresence>
        {showInstallSelector ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 md:items-center"
            onClick={() => setShowInstallSelector(false)}
          >
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className="liquid-glass relative w-full max-w-xl p-6 md:p-8"
              onClick={(event) => event.stopPropagation()}
            >
              <p className="text-xs uppercase tracking-[0.2em] text-[#EE3F2C]">Choix de l'appareil</p>
              <h4 className="mt-2 text-2xl font-bold uppercase tracking-[-0.03em]">Installer LUX-R-F1</h4>
              <p className="mt-3 text-sm text-white/80">{installHint}</p>
              <p className="mt-2 text-xs uppercase tracking-[0.12em] text-white/65">
                {isStandalone
                  ? "Statut: installee"
                  : deferredPrompt
                    ? "Statut: installation automatique prete"
                    : "Statut: mode manuel selon navigateur"}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3">
                {(["Windows", "macOS", "iOS", "Android"] as const).map((platform) => (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => handleInstallByPlatform(platform)}
                    className={`clip-button border px-4 py-3 text-sm font-semibold uppercase transition-colors duration-300 ${
                      installPlatform === platform
                        ? "border-[#EE3F2C] bg-[#EE3F2C] text-white"
                        : "border-white/25 bg-black/20 text-white hover:border-[#EE3F2C]"
                    }`}
                  >
                    {platform}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowInstallSelector(false)}
                className="mt-5 text-xs font-semibold uppercase tracking-wider text-white/75 hover:text-white"
              >
                Fermer
              </button>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
