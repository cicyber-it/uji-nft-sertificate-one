/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Search, Award, ShieldCheck, Cpu, Database, Mail, ExternalLink, Sparkles, 
  HelpCircle, RefreshCw, Layers, PlusCircle, User, Calendar, Tag, ShieldAlert,
  ChevronRight, Terminal, Info, Globe, FileBadge, CheckCircle, Diamond, ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { NFTCertificate } from "./types";
import QRVerifier from "./components/QRVerifier";

import cincinEmasMuda from "./assets/images/cincin_emas_default_1780296035139.png";
import cincinEmasTua from "./assets/images/cincin_emas_tua_1780296768710.png";
import cincinWhiteGold from "./assets/images/cincin_white_gold_1780296785537.png";
import cincinRoseGold from "./assets/images/cincin_rose_gold_1780296801244.png";

import antingEmasMuda from "./assets/images/anting_emas_muda_1780296834831.png";
import antingEmasTua from "./assets/images/anting_emas_tua_1780296816911.png";
import antingWhiteGold from "./assets/images/anting_white_gold_1780296059792.png";
import antingRoseGold from "./assets/images/anting_rose_gold_1780296850960.png";

import kalungEmasMuda from "./assets/images/kalung_emas_muda_1780296874975.png";
import kalungEmasTua from "./assets/images/kalung_emas_tua_1780296082399.png";
import kalungWhiteGold from "./assets/images/kalung_white_gold_1780296892626.png";
import kalungRoseGold from "./assets/images/kalung_rose_gold_1780296906818.png";

import gelangEmasMuda from "./assets/images/gelang_emas_muda_1780296938649.png";
import gelangEmasTua from "./assets/images/gelang_emas_tua_1780296922888.png";
import gelangWhiteGold from "./assets/images/gelang_white_gold_1780296955794.png";
import gelangRoseGold from "./assets/images/gelang_rose_gold_1780296099249.png";

// IPFS resolver helper so standard IPFS hashes and placeholder URLs render spectacular real imagery instead of blank icons
const resolveIpfsUrl = (url: string, certTitle?: string) => {
  if (!url) return cincinEmasMuda;
  
  const titleLower = certTitle?.toLowerCase() || "";
  
  if (url.includes("QmDummyImageHashSertifikatEmas") || url.startsWith("ipfs://")) {
    const isWhite = titleLower.includes("white") || titleLower.includes("platina") || titleLower.includes("silver");
    const isRose = titleLower.includes("rose") || titleLower.includes("pink");
    const isTua = titleLower.includes("tua") || titleLower.includes("24k") || titleLower.includes("murni");
    
    if (titleLower.includes("cincin")) {
      if (isWhite) return cincinWhiteGold;
      if (isRose) return cincinRoseGold;
      if (isTua) return cincinEmasTua;
      return cincinEmasMuda;
    } else if (titleLower.includes("anting")) {
      if (isWhite) return antingWhiteGold;
      if (isRose) return antingRoseGold;
      if (isTua) return antingEmasTua;
      return antingEmasMuda;
    } else if (titleLower.includes("kalung")) {
      if (isWhite) return kalungWhiteGold;
      if (isRose) return kalungRoseGold;
      if (isTua) return kalungEmasTua;
      return kalungEmasMuda;
    } else if (titleLower.includes("gelang")) {
      if (isWhite) return gelangWhiteGold;
      if (isRose) return gelangRoseGold;
      if (isTua) return gelangEmasTua;
      return gelangEmasMuda;
    }
    return cincinEmasMuda;
  }
  return url;
};

// Dynamic helper to retrieve high-resolution studio photo for each custom category and product selected
const getJewelryImage = (category: string, product: string): string => {
  const prod = product.toLowerCase();
  const cat = category.toLowerCase();
  
  const isWhite = cat.includes("white") || cat.includes("platina");
  const isRose = cat.includes("rose") || cat.includes("pink");
  const isTua = cat.includes("tua") || cat.includes("heavy") || cat.includes("murni") || cat.includes("24k");

  if (prod.includes("cincin")) {
    if (isWhite) return cincinWhiteGold;
    if (isRose) return cincinRoseGold;
    if (isTua) return cincinEmasTua;
    return cincinEmasMuda;
  }
  
  if (prod.includes("anting")) {
    if (isWhite) return antingWhiteGold;
    if (isRose) return antingRoseGold;
    if (isTua) return antingEmasTua;
    return antingEmasMuda;
  }
  
  if (prod.includes("kalung")) {
    if (isWhite) return kalungWhiteGold;
    if (isRose) return kalungRoseGold;
    if (isTua) return kalungEmasTua;
    return kalungEmasMuda;
  }
  
  if (prod.includes("gelang")) {
    if (isWhite) return gelangWhiteGold;
    if (isRose) return gelangRoseGold;
    if (isTua) return gelangEmasTua;
    return gelangEmasMuda;
  }
  
  return cincinEmasMuda;
};

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [certificates, setCertificates] = useState<NFTCertificate[]>([]);
  const [selectedCert, setSelectedCert] = useState<NFTCertificate | null>(null);
  const [activeTab, setActiveTab] = useState<"auditor" | "galeri">("galeri"); // Default to visual gallery showcase!
  
  const [configStatus, setConfigStatus] = useState({
    pinataConfigured: false,
    emailJsConfigured: false,
    contractAddress: "0xAeca18e20eC4ddd8BE011fBB4799efe95e85515c",
    geminiConfigured: false
  });

  const [verifyingTokenId, setVerifyingTokenId] = useState<string | null>(null);
  const [onChainValidationResult, setOnChainValidationResult] = useState<any>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // States for the interactive default product showcase
  const [activeCategory, setActiveCategory] = useState("Emas Muda");
  const [activeProduct, setActiveProduct] = useState("Cincin");

  const categoriesList = ["Emas Tua", "Emas Muda", "White Gold", "Rose Gold"];
  const productsList = ["Kalung", "Anting", "Gelang", "Cincin"];

  const galleryShowcaseRef = useRef<HTMLDivElement>(null);
  const certDetailsRef = useRef<HTMLDivElement>(null);

  // Scroll to gallery display frame when category or product selection changes
  useEffect(() => {
    if (activeTab === "galeri") {
      galleryShowcaseRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [activeCategory, activeProduct, activeTab]);

  // Scroll to certificate details when a certificate is selected inside auditor tab
  useEffect(() => {
    if (activeTab === "auditor" && selectedCert) {
      certDetailsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [selectedCert, activeTab]);

  // Load backend configurations and initial certificates
  useEffect(() => {
    fetchConfigStatus();
    
    // Check URL query parameters for 'verifyId' to auto-focus and load certificates
    const urlParams = new URL(window.location.href).searchParams;
    const verifyId = urlParams.get("verifyId");
    
    const initialLoad = async () => {
      setLoading(true);
      setHasSearched(true);
      try {
        const response = await fetch(`/api/certificates/search?q=`);
        const data = await response.json();
        if (data.success) {
          if (verifyId) {
            const matched = data.results.find((c: any) => c.tokenId === verifyId);
            if (matched) {
              setCertificates([matched]);
              setSelectedCert(matched);
              setActiveTab("auditor");
            } else {
              setCertificates(data.results);
              if (data.results.length > 0) {
                setSelectedCert(data.results[0]);
              }
            }
          } else {
            setCertificates(data.results);
            if (data.results.length > 0) {
              setSelectedCert(data.results[0]);
            }
          }
        }
      } catch (err) {
        console.error("Failed to query initial certificates API:", err);
      } finally {
        setLoading(false);
      }
    };
    
    initialLoad();
  }, []);

  const fetchConfigStatus = async () => {
    try {
      const response = await fetch("/api/config-status");
      const data = await response.json();
      setConfigStatus(data);
    } catch (err) {
      console.warn("Failed to retrieve configuration status from backend. Falling back to default configs.");
    }
  };

  const handleBlockchainSync = async () => {
    setIsSyncing(true);
    try {
      const response = await fetch("/api/certificates/sync", { method: "POST" });
      const data = await response.json();
      if (data.success) {
        setCertificates(data.results);
        if (data.results.length > 0) {
          setSelectedCert(data.results[0]);
        }
      } else {
        alert("Gagal melakukan sinkronisasi dengan smartcontract: " + (data.error || "Unknown"));
      }
    } catch (err: any) {
      console.error("Failed to sync on demand:", err);
      alert("Error sinkronisasi: " + err.message);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSearch = async (queryStr: string) => {
    setLoading(true);
    setHasSearched(true);
    await new Promise((res) => setTimeout(res, 600));

    try {
      const response = await fetch(`/api/certificates/search?q=${encodeURIComponent(queryStr)}`);
      const data = await response.json();
      if (data.success) {
        setCertificates(data.results);
        if (data.results.length > 0) {
          setSelectedCert(data.results[0]);
        } else {
          setSelectedCert(null);
        }
      }
    } catch (err) {
      console.error("Failed to query certificates API:", err);
    } finally {
      setLoading(false);
    }
  };

  const triggerOnChainVerification = async (cert: NFTCertificate) => {
    setVerifyingTokenId(cert.tokenId);
    setOnChainValidationResult(null);

    await new Promise((res) => setTimeout(res, 1000));

    try {
      const response = await fetch("/api/certificates/verify-blockchain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tokenId: cert.tokenId,
          contractAddress: configStatus.contractAddress
        })
      });

      const data = await response.json();
      if (data.success) {
        setOnChainValidationResult(data);
      } else {
        setOnChainValidationResult({ isValid: false, error: "Verification failed" });
      }
    } catch (err: any) {
      setOnChainValidationResult({ isValid: false, error: err.message });
    } finally {
      setVerifyingTokenId(null);
    }
  };

  const handleVerifyToken = async (tokenId: string) => {
    setLoading(true);
    try {
      // Find the certificate with specified tokenId
      const response = await fetch(`/api/certificates/search?q=${encodeURIComponent(tokenId)}`);
      const data = await response.json();
      if (data.success && data.results.length > 0) {
        const match = data.results.find((c: any) => c.tokenId === tokenId);
        if (match) {
          setCertificates([match]);
          setSelectedCert(match);
        } else {
          setCertificates([data.results[0]]);
          setSelectedCert(data.results[0]);
        }
      } else {
        alert(`Sertifikat kepemilikan Logam Mulia dengan Token ID #${tokenId} tidak ditemukan.`);
      }
    } catch (err) {
      console.error("Error verifying token ID:", err);
    } finally {
      setLoading(false);
    }
  };

  const getPresetSearches = () => {
    if (certificates.length === 0) {
      return [{ label: "Token #2", query: "2" }];
    }
    return certificates.slice(0, 3).map((cert) => ({
      label: cert.recipientName.length > 15 ? `Token #${cert.tokenId}` : cert.recipientName,
      query: cert.tokenId
    }));
  };

  return (
    <div className="min-h-screen bg-white text-[#000000] selection:bg-[#7AE2CF]/30 selection:text-[#000000] font-sans relative overflow-hidden pb-12">
      
      {/* Radiant Tropical Modern Backlights with Glow Accents */}
      <div className="absolute top-[-10%] left-[-10%] w-[55%] h-[55%] bg-[#FDEB9E]/20 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#7AE2CF]/15 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-[30%] right-[10%] w-[35%] h-[35%] bg-[#077A7D]/5 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        
        {/* Luxury Top Header Bar in Light Theme */}
        <header className="flex flex-col md:flex-row justify-between items-center border-b border-[#077A7D]/10 pb-6 mb-10 gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center overflow-hidden shadow-md shadow-[#077A7D]/15 ring-2 ring-[#077A7D]/10">
              <img 
                src="https://ik.imagekit.io/0aqwhtubzo/New%20Folder/Untitled%20design%20(1).png" 
                alt="Arca Golden's Generation Logo" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif italic text-sm tracking-widest text-[#077A7D] uppercase font-semibold">ARCA GOLDEN'S</span>
                <h1 className="text-xl font-bold text-[#077A7D] tracking-wider font-sans uppercase">
                  GENERATION
                </h1>
                <span className="text-[9px] bg-[#FDEB9E]/50 text-[#077A7D] px-2 py-0.5 rounded border border-[#FDEB9E] font-mono font-bold">
                  On-Chain Verified
                </span>
              </div>
              <p className="text-xs text-[#077A7D]/70 mt-0.5">Sistem Pengesahan & Verifikasi Kredensial Logam Mulia NFT Terdesentralisasi</p>
            </div>
          </div>

          {/* Quick Config Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleBlockchainSync}
              disabled={isSyncing}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] rounded-lg border font-mono transition cursor-pointer font-bold ${isSyncing ? "bg-stone-50 border-stone-200 text-stone-400" : "bg-[#7AE2CF] border-[#7AE2CF]/30 hover:brightness-105 text-[#077A7D] shadow-sm shadow-[#7AE2CF]/10"}`}
            >
              <RefreshCw className={`w-3 h-3 ${isSyncing ? "animate-spin" : ""}`} />
              {isSyncing ? "SYNCING..." : "SYNC SMART CONTRACT"}
            </button>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#077A7D]/10 text-[11px] text-[#077A7D] font-mono shadow-xs">
              <Globe className="w-3.5 h-3.5 text-[#7AE2CF]" />
              IPFS: PINATA GATEWAY
            </div>
          </div>
        </header>

        {/* Hero Presentation */}
        <section className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#077A7D]/15 text-[#077A7D] text-[10px] font-mono mb-5 shadow-sm">
            <Cpu className="w-3.5 h-3.5 text-[#7AE2CF]" />
            CONTRACT SECURE ADDRESS: <span className="text-[#077A7D] font-semibold">{configStatus.contractAddress}</span>
          </div>
          
          <h2 className="text-3xl font-light sm:text-5xl mb-4 font-serif tracking-tight text-[#000000] leading-tight select-none">
            Keberlanjutan & Integritas <span className="font-serif italic text-[#077A7D] font-normal border-b-2 border-[#7AE2CF]/50 pb-1">Sertifikasi Produk</span> Logam Mulia Fisik Anda
          </h2>
          <p className="text-sm text-[#000000]/75 max-w-xl mx-auto mb-8 leading-relaxed font-sans">
            Menyatukan kebenaran fisik aset berharga Anda dengan sistem NFT ERC-721 berdaulat yang divalidasi langsung melalui node RPC Ethereum dan media enkripsi IPFS.
          </p>

          {/* Tab Switcher */}
          <div className="inline-flex p-1 bg-slate-100/50 border border-slate-200 rounded-xl mb-6 shadow-xs">
            <button
               onClick={() => setActiveTab("galeri")}
               className={`px-5 py-2.5 rounded-lg text-xs font-bold transition-all duration-300 flex items-center gap-2 cursor-pointer ${activeTab === "galeri" ? "bg-[#077A7D] text-white shadow-md shadow-[#077A7D]/20" : "text-[#077A7D]/70 hover:text-[#077A7D] hover:bg-[#7AE2CF]/10"}`}
            >
              <Diamond className="w-3.5 h-3.5 text-[#7AE2CF]" />
              Koleksi Default Produk
            </button>
            <button
               onClick={() => {
                 setActiveTab("auditor");
                 if (certificates.length === 0) handleSearch(""); 
               }}
               className={`px-5 py-2.5 rounded-lg text-xs font-bold transition-all duration-300 flex items-center gap-2 cursor-pointer ${activeTab === "auditor" ? "bg-[#077A7D] text-white shadow-md shadow-[#077A7D]/20" : "text-[#077A7D]/70 hover:text-[#077A7D] hover:bg-[#7AE2CF]/10"}`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#7AE2CF]" />
              Audit & Verifikasi NFT ({certificates.length})
            </button>
          </div>
        </section>

        {/* Content Tabs Area */}
        <AnimatePresence mode="wait">
          {activeTab === "galeri" ? (
            
            /* ==================== SCREEN 1: LUXURY VISUAL SELECTOR (GALERI) ==================== */
            <motion.div 
              key="galeri"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-5xl mx-auto"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
                
                {/* Left side: Customize Selection Controls (5 columns) */}
                <div className="md:col-span-5 flex flex-col justify-between bg-white border border-[#077A7D]/10 rounded-2xl p-6 shadow-sm relative">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-[#077A7D] uppercase tracking-widest font-mono mb-4">
                      <Diamond className="w-4 h-4 text-[#7AE2CF]" />
                      Visualizer Preset Produk
                    </div>
                    
                    <h3 className="text-xl font-bold text-[#000000] font-serif mb-2">Desainer Default Gambar</h3>
                    <p className="text-xs text-[#000000]/75 leading-relaxed mb-6 font-sans">
                      Ubah kombinasi kategori logam dan jenis perhiasan di bawah ini untuk melihat pratinjau studio yang disematkan sebagai default media produk pada metadata sistem.
                    </p>

                    {/* Category Selector */}
                    <div className="space-y-3 mb-6">
                      <label className="text-[10px] font-mono font-bold text-[#077A7D]/60 uppercase tracking-widest block font-sans">Kategori Logam Mulia</label>
                      <div className="grid grid-cols-2 gap-2">
                        {categoriesList.map((cat) => {
                          const isSelected = activeCategory === cat;
                          return (
                            <button
                              key={cat}
                              onClick={() => setActiveCategory(cat)}
                              className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                                isSelected 
                                  ? "bg-[#077A7D] border-[#077A7D] text-[#7AE2CF] shadow-xs" 
                                  : "bg-stone-50/50 border-stone-200 text-stone-600 hover:border-[#7AE2CF] hover:text-[#077A7D]"
                              }`}
                            >
                              {cat}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Product Type Selector */}
                    <div className="space-y-3 mb-6">
                      <label className="text-[10px] font-mono font-bold text-[#077A7D]/60 uppercase tracking-widest block font-sans">Jenis Perhiasan</label>
                      <div className="grid grid-cols-2 gap-2">
                        {productsList.map((prod) => {
                          const isSelected = activeProduct === prod;
                          return (
                            <button
                              key={prod}
                              onClick={() => setActiveProduct(prod)}
                              className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                                isSelected 
                                  ? "bg-[#077A7D] border-[#077A7D] text-[#7AE2CF] shadow-xs" 
                                  : "bg-stone-50/50 border-stone-200 text-stone-600 hover:border-[#7AE2CF] hover:text-[#077A7D]"
                              }`}
                            >
                              {prod}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 mt-4">
                    <p className="text-xs text-[#077A7D]/60 leading-relaxed italic font-sans">
                      "Komposisi bersih, minimalis, diletakkan artistik di atas marmer putih dengan pencahayaan studio yang lembut."
                    </p>
                    <button
                      onClick={() => {
                        setActiveTab("auditor");
                        setSearchQuery(activeCategory);
                        handleSearch(activeCategory);
                      }}
                      className="mt-4 flex items-center justify-center gap-1.5 w-full py-2.5 rounded-lg bg-[#FDEB9E]/50 border border-[#FDEB9E] text-[#077A7D] hover:bg-[#7AE2CF] hover:border-[#7AE2CF] hover:text-[#077A7D] text-xs font-bold transition cursor-pointer"
                    >
                      <span>Cari NFT Terkait Kategori Ini</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#077A7D]" />
                    </button>
                  </div>
                </div>

                {/* Right side: Studio Photo Viewer frame (7 columns) */}
                <div ref={galleryShowcaseRef} className="md:col-span-7 bg-white border border-[#077A7D]/10 rounded-2xl p-6 flex flex-col justify-between shadow-sm relative overflow-hidden group">
                  
                  {/* Fine Engraving Line Borders inside card */}
                  <div className="absolute inset-4 border border-[#7AE2CF]/10 pointer-events-none rounded-xl" />

                  <div className="relative">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <span className="text-[9px] font-mono bg-[#FDEB9E]/50 border border-[#FDEB9E] text-[#077A7D] px-2 py-0.5 rounded tracking-wider uppercase font-bold">Default Showcase Mode</span>
                        <h4 className="text-sm font-bold text-[#077A7D] font-serif mt-1">Sertifikat Default Aset</h4>
                      </div>
                      <div className="w-2 h-2 rounded-full bg-[#7AE2CF] animate-pulse" />
                    </div>

                    {/* Luxurious Premium Frame */}
                    <div className="relative rounded-xl overflow-hidden aspect-[4/3] bg-stone-50 border border-slate-100 mb-4 shadow-sm">
                      <img 
                        src={getJewelryImage(activeCategory, activeProduct)}
                        alt={`Milik Anda: ${activeCategory} - ${activeProduct}`}
                        className="w-full h-full object-cover opacity-90 transition-transform duration-700 ease-out group-hover:scale-102"
                        referrerPolicy="no-referrer"
                      />
                      
                      {/* Luxurious soft light backdrop overlays */}
                      <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-[#077A7D]/20 to-transparent pointer-events-none" />

                      {/* Required Indonesia label format as requested */}
                      <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-md border border-[#077A7D]/10 rounded-lg px-4 py-2.5 flex items-center justify-between text-center overflow-hidden font-sans">
                        <span className="text-[#077A7D] text-[11px] font-sans tracking-wide text-center block w-full">
                          Milik Anda: <span className="text-[#077A7D] font-bold">{activeCategory}</span> - <span className="text-[#077A7D] font-bold">{activeProduct}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#FDEB9E]/30 border border-[#FDEB9E]/50 p-4 rounded-xl">
                    <h5 className="text-xs font-bold text-[#000000] mb-1 flex items-center gap-1.5 font-serif">
                      <FileBadge className="w-4 h-4 text-[#7AE2CF]" />
                      Detail Representasi Default Produk
                    </h5>
                    <p className="text-[11px] text-[#000000]/85 leading-relaxed font-sans mt-1">
                      Sertifikat perhiasan model ini merepresentasikan produk <span className="text-black font-bold">{activeProduct}</span> dengan warna fisik serta kandungan karat standar <span className="text-black font-semibold">{activeCategory}</span>. Aset default ini telah teruji secara geometris untuk disimpan ke sistem IPFS.
                    </p>
                  </div>

                </div>
              </div>
            </motion.div>
          ) : (
            
            /* ==================== SCREEN 2: METADATA & CRYPTO AUDITOR (DECENTRACERT) ==================== */
            <motion.div 
              key="auditor"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              
              {/* Search Core Panels */}
              <div className="bg-white border border-[#077A7D]/10 p-6 rounded-2xl shadow-sm max-w-4xl mx-auto mb-6">
                <p className="text-xs text-[#077A7D] font-mono tracking-wider mb-2 font-bold uppercase select-none">Pencarian Database Terdistribusi</p>
                <div className="relative flex items-center md:flex-row flex-col gap-3">
                  <div className="relative w-full">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Search className="w-4 h-4 text-[#077A7D]/40" />
                    </div>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSearch(searchQuery)}
                      placeholder="Cari Alamat Wallet (0x...) atau Token ID Sertifikat..."
                      className="w-full pl-11 pr-4 py-3 bg-slate-50/50 border border-[#077A7D]/10 rounded-xl text-xs text-[#077A7D] placeholder-[#077A7D]/40 focus:outline-none focus:border-[#7AE2CF] focus:ring-1 focus:ring-[#7AE2CF]/20 font-mono"
                    />
                  </div>
                  <button
                    onClick={() => handleSearch(searchQuery)}
                    disabled={loading}
                    className="w-full md:w-auto px-6 py-3 rounded-xl bg-[#7AE2CF] hover:brightness-[1.05] font-bold text-xs text-[#077A7D] transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap min-w-[140px] shadow-xs shadow-[#7AE2CF]/10"
                  >
                    {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                    Cari Sertifikat
                  </button>
                </div>

                {/* Preset shortcuts */}
                <div className="flex flex-wrap items-center gap-2 mt-4 text-[10px] text-[#077A7D]/80 font-mono">
                  <span>Pencarian Cepat:</span>
                  {getPresetSearches().map((preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSearchQuery(preset.query);
                        handleSearch(preset.query);
                      }}
                      className="px-2.5 py-1 bg-slate-50 border border-slate-200 hover:border-[#7AE2CF] hover:text-[#077A7D] text-[#077A7D] rounded transition cursor-pointer font-bold"
                    >
                      {preset.label}
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      handleSearch("");
                    }}
                    className="px-2.5 py-1 bg-[#FDEB9E]/50 border border-[#FDEB9E] text-[#077A7D] hover:bg-[#7AE2CF] hover:text-[#077A7D] rounded transition cursor-pointer font-bold"
                  >
                    Reset Filter
                  </button>
                </div>
              </div>

              {/* Main Blockchain Browser Layout split columns */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Find List Panel (4 columns) */}
                <div className="lg:col-span-4 space-y-4">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-[10px] font-bold text-[#077A7D]/75 font-mono uppercase tracking-wider flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-[#7AE2CF]" />
                      Hasil Pencarian ({certificates.length})
                    </h3>
                  </div>

                  {loading ? (
                    <div className="space-y-3">
                      {[1, 2].map((i) => (
                        <div key={i} className="bg-white border border-[#077A7D]/10 rounded-xl p-4 animate-pulse space-y-3">
                          <div className="h-16 bg-stone-50 rounded-lg"></div>
                          <div className="h-4 bg-stone-100 rounded w-2/3"></div>
                          <div className="h-3 bg-stone-100 rounded w-1/3"></div>
                        </div>
                      ))}
                    </div>
                  ) : certificates.length === 0 ? (
                    <div className="p-8 text-center bg-white border border-[#077A7D]/10 rounded-2xl shadow-sm">
                      <ShieldAlert className="w-8 h-8 text-[#077A7D]/30 mx-auto mb-2" />
                      <p className="text-xs font-bold text-[#077A7D]">Sertifikat Tidak Ditemukan</p>
                      <p className="text-[10px] text-[#077A7D]/60 mt-1 font-sans">Gunakan tab Koleksi Default Produk untuk melihat preset standard gambar Anda.</p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[550px] overflow-y-auto pr-1">
                      {certificates.map((cert) => {
                        const isActive = selectedCert?.tokenId === cert.tokenId;
                        return (
                          <button
                            key={cert.tokenId}
                            onClick={() => {
                              setSelectedCert(cert);
                              setOnChainValidationResult(null); 
                            }}
                            className={`w-full text-left p-3 rounded-xl border transition flex items-center gap-3 cursor-pointer ${
                              isActive 
                                ? "bg-[#7AE2CF]/15 border-[#7AE2CF] ring-1 ring-[#7AE2CF]/10 shadow-sm text-[#077A7D]" 
                                : "bg-white border-[#077A7D]/10 hover:bg-[#7AE2CF]/5 hover:border-[#7AE2CF]/30 text-[#077A7D]"
                            }`}
                          >
                            <img 
                              src={resolveIpfsUrl(cert.ipfsImageUrl, cert.title)} 
                              alt={cert.title} 
                              className="w-14 h-14 object-cover rounded-lg border border-[#077A7D]/10 shrink-0"
                              referrerPolicy="no-referrer"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span className="text-[9px] font-mono text-black font-bold font-sans">ID: #{cert.tokenId}</span>
                                <span className="text-[8px] bg-[#FDEB9E]/50 text-black px-1.5 py-0.2 rounded border border-[#FDEB9E] flex items-center font-bold font-sans">
                                  ✓ SECURE
                                </span>
                              </div>
                              <h4 className="text-xs font-bold text-black truncate mt-0.5 font-serif">{cert.title}</h4>
                              <p className="text-[9px] text-neutral-800 truncate mt-0.5 font-mono">Owner: {cert.recipientName}</p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-[#077A7D]/50 shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Focus Showcase Detail + AI Agent Auditor (8 columns combined) */}
                <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-12 gap-6">
                  
                  {/* Left part: Certificate Details (7 columns) */}
                  <div ref={certDetailsRef} className="md:col-span-7 space-y-4">
                    {selectedCert ? (
                      <div className="bg-white border border-[#077A7D]/10 rounded-2xl overflow-hidden shadow-sm">
                        
                        {/* Interactive Image Frame */}
                        <div className="relative h-44 bg-slate-50 overflow-hidden group border-b border-[#077A7D]/10">
                           <img 
                            src={resolveIpfsUrl(selectedCert.ipfsImageUrl, selectedCert.title)} 
                            alt={selectedCert.title} 
                            className="w-full h-full object-cover transition duration-500 group-hover:scale-102"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent pointer-events-none" />
                          <div className="absolute top-3 right-3 px-2 py-0.5 bg-black/60 text-[9px] text-[#FDEB9E] rounded-full font-mono font-bold">
                            CID: {selectedCert.ipfsHash?.slice(0, 8)}...
                          </div>
                          <div className="absolute bottom-3 left-3">
                            <span className="text-[9px] bg-[#7AE2CF] text-[#077A7D] px-2 py-0.5 rounded border border-[#7AE2CF]/25 font-mono font-bold uppercase tracking-wider font-sans">
                              {selectedCert.blockchainNetwork}
                            </span>
                            <h3 className="text-sm font-bold text-white mt-1.5 font-serif">{selectedCert.title}</h3>
                          </div>
                        </div>

                        {/* Specs Details List */}
                        <div className="p-4 space-y-4 font-sans">
                           <div className="grid grid-cols-2 gap-3">
                            <div className="bg-slate-50/50 border border-slate-100 p-2.5 rounded-lg">
                              <span className="text-[9px] text-[#077A7D]/70 uppercase font-mono tracking-wider block font-bold">Pemilik Hak</span>
                              <span className="text-black text-xs font-bold font-mono mt-1 block truncate">
                                {selectedCert.recipientName}
                              </span>
                            </div>
                            <div className="bg-slate-50/50 border border-slate-100 p-2.5 rounded-lg">
                              <span className="text-[9px] text-[#077A7D]/70 uppercase font-mono tracking-wider block font-bold">Organisasi Penerbit</span>
                              <span className="text-black text-xs font-bold mt-1 block truncate font-serif font-sans">
                                {selectedCert.issuer}
                              </span>
                            </div>
                          </div>

                          {/* Description box */}
                          <div className="bg-stone-50/40 border border-slate-100 p-3 rounded-lg text-xs leading-relaxed text-black/80">
                            <span className="text-[9px] text-[#077A7D]/70 uppercase font-mono tracking-wider block mb-1 font-bold">Pernyataan Bukti Kredensial</span>
                            {selectedCert.description}
                          </div>

                          {/* Trait attributes (dynamic mapping) */}
                          {selectedCert.attributes && selectedCert.attributes.length > 0 && (
                            <div>
                              <span className="text-[9px] text-[#077A7D]/70 uppercase font-mono tracking-wider block mb-1.5 font-bold">Karakteristik Produk (ERC-721 Metadata)</span>
                              <div className="grid grid-cols-2 gap-1.5">
                                {selectedCert.attributes.map((attr, i) => (
                                  <div key={i} className="flex justify-between items-center px-2 py-1 bg-[#FDEB9E]/15 border border-[#FDEB9E]/35 rounded text-[10px] font-mono">
                                    <span className="text-neutral-500 font-sans">{attr.trait_type}:</span>
                                    <span className="text-black font-bold">{attr.value}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Block logs */}
                          <div className="bg-[#077A7D]/5 border border-[#077A7D]/15 p-3 rounded-xl font-mono text-[9px] text-[#077A7D]/85 space-y-1 block">
                            <div className="flex justify-between">
                              <span>Token ID:</span>
                              <span className="text-[#077A7D] font-bold">#{selectedCert.tokenId}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="truncate max-w-[120px]">IPFS IMAGE:</span>
                              <span className="text-[#077A7D]/60 truncate max-w-[170px]" title={selectedCert.ipfsImageUrl}>{selectedCert.ipfsImageUrl}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Tx Signature:</span>
                              <span className="text-[#077A7D]/60 truncate max-w-[170px]" title={selectedCert.txHash}>{selectedCert.txHash}</span>
                            </div>
                          </div>

                          {/* Live Verification Trigger Button */}
                          <button
                            onClick={() => triggerOnChainVerification(selectedCert)}
                            disabled={verifyingTokenId !== null}
                            className="w-full py-2.5 rounded-lg bg-[#077A7D] hover:bg-[#055B5D] disabled:opacity-50 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-[#077A7D]/10 shadow-xs font-sans"
                          >
                            {verifyingTokenId !== null ? (
                              <>
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                Memperoleh Status Kepemilikan...
                              </>
                            ) : (
                              <>
                                <Cpu className="w-3.5 h-3.5 text-[#7AE2CF]" />
                                Validasi Live On-Chain (RPC Node)
                              </>
                            )}
                          </button>

                          {/* Live validated state response block */}
                          {onChainValidationResult && (
                            <div className="p-3 bg-[#FDEB9E]/35 border border-[#FDEB9E]/70 rounded-xl space-y-2">
                              <div className="flex items-center gap-2 border-b border-[#FDEB9E]/30 pb-1.5">
                                <CheckCircle className="w-4 h-4 text-[#077A7D]" />
                                <span className="text-[10px] font-bold text-[#077A7D]">Hasil Validasi Log Node RPC Terhubung</span>
                              </div>
                              <div className="font-mono text-[9px] space-y-1 text-[#077A7D]/80">
                                <div className="flex justify-between font-sans">
                                  <span>Pemilik Kontrak:</span>
                                  <span className="text-[#077A7D] font-bold truncate max-w-[140px]" title={onChainValidationResult.ownerAddress}>{onChainValidationResult.ownerAddress}</span>
                                </div>
                                <div className="flex justify-between font-sans">
                                  <span>Smartcontract:</span>
                                  <span className="text-[#077A7D]/70 truncate max-w-[140px]" title={onChainValidationResult.contractAddress}>{onChainValidationResult.contractAddress}</span>
                                </div>
                                <div className="flex justify-between font-sans">
                                  <span>Blok Verifikasi:</span>
                                  <span>#{onChainValidationResult.blockNumber || "Latest"}</span>
                                </div>
                              </div>
                            </div>
                          )}

                        </div>

                      </div>
                    ) : (
                      <div className="bg-white border border-[#077A7D]/10 p-6 rounded-2xl flex flex-col justify-center items-center text-center py-12 shadow-sm">
                        <Award className="w-10 h-10 text-[#077A7D]/20 mb-2" />
                        <h4 className="text-sm font-bold text-[#077A7D] mb-1 font-serif">Tidak ada Sertifikat Terpilih</h4>
                        <p className="text-xs text-[#077A7D]/60 max-w-sm leading-relaxed font-sans">
                          Pilih salah satu perhiasan tervalidasi di daftar pencarian samping untuk melakukan pembedahan metadata blockchain secara mendalam.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Right part: QRVerifier (5 columns) */}
                  <div className="md:col-span-5 h-full">
                    <QRVerifier selectedCert={selectedCert} onVerifyToken={handleVerifyToken} />
                  </div>

                </div>

              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* Luxury Footer */}
      <footer className="mt-24 border-t border-[#077A7D]/10 pt-8 text-center text-[11px] text-[#077A7D]/70 font-mono tracking-wider max-w-7xl mx-auto px-4 z-10 relative">
        <p>© 2026 ARCA GOLDEN'S GENERATION. All Rights Reserved. Platform Perlindungan & Otentikasi Hak Milik Emas Fisik ERC-721.</p>
        <p className="mt-1.5 text-[10px] text-[#077A7D]/50 font-sans">Terintegrasi dengan Gateway Enkripsi IPFS Pinata & Node Jaringan Ethereum RPC Terdistribusi dengan Kemitraan Ekologi Mined Emas Etis.</p>
      </footer>

    </div>
  );
}
