'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  User, 
  Search, 
  Briefcase, 
  MapPin, 
  Clock, 
  Star, 
  Zap,
  X,
  ChevronRight,
  ScanLine,
  CheckCircle2,
  Loader2,
  Sparkles,
  Upload,
  FileText,
  MessageSquare
} from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';
import { ChatPanel } from '@/components/ChatPanel';

// --- DATA ---
const DC = {
  d1: { p: '#818cf8', g: '#4f46e5', bg: 'rgba(129,140,248,0.12)', glow: 'rgba(129,140,248,0.35)', ring: 'rgba(129,140,248,0.08)' },
  d2: { p: '#34d399', g: '#059669', bg: 'rgba(52,211,153,0.12)', glow: 'rgba(52,211,153,0.35)', ring: 'rgba(52,211,153,0.08)' },
  d3: { p: '#fbbf24', g: '#d97706', bg: 'rgba(251,191,36,0.12)', glow: 'rgba(251,191,36,0.35)', ring: 'rgba(251,191,36,0.08)' },
  d4: { p: '#f472b6', g: '#db2777', bg: 'rgba(244,114,182,0.12)', glow: 'rgba(244,114,182,0.35)', ring: 'rgba(244,114,182,0.08)' },
  d5: { p: '#60a5fa', g: '#2563eb', bg: 'rgba(96,165,250,0.12)', glow: 'rgba(96,165,250,0.35)', ring: 'rgba(96,165,250,0.08)' },
  d6: { p: '#a78bfa', g: '#7c3aed', bg: 'rgba(167,139,250,0.12)', glow: 'rgba(167,139,250,0.35)', ring: 'rgba(167,139,250,0.08)' },
  d7: { p: '#f87171', g: '#dc2626', bg: 'rgba(248,113,113,0.12)', glow: 'rgba(248,113,113,0.35)', ring: 'rgba(248,113,113,0.08)' },
  d8: { p: '#fb923c', g: '#ea580c', bg: 'rgba(251,146,60,0.12)', glow: 'rgba(251,146,60,0.35)', ring: 'rgba(251,146,60,0.08)' }
};

const DP = { d1: { x: 350, y: 255 }, d2: { x: 680, y: 175 }, d3: { x: 200, y: 440 }, d4: { x: 620, y: 420 }, d5: { x: 850, y: 300 }, d6: { x: 450, y: 600 }, d7: { x: 800, y: 600 }, d8: { x: 150, y: 200 } };

const DOMAINS = [
  { id: 'd1', type: 'domain', label: 'Intelligence Artificielle', short: 'IA', emoji: '⬡' },
  { id: 'd2', type: 'domain', label: 'Développement Web & Mobile', short: 'DEV', emoji: '⬡' },
  { id: 'd3', type: 'domain', label: 'Cybersécurité', short: 'SEC', emoji: '⬡' },
  { id: 'd4', type: 'domain', label: 'Marketing Digital', short: 'MKT', emoji: '⬡' },
  { id: 'd5', type: 'domain', label: 'Santé & Médical', short: 'MED', emoji: '⬡' },
  { id: 'd6', type: 'domain', label: 'Finance & Banque', short: 'FIN', emoji: '⬡' },
  { id: 'd7', type: 'domain', label: 'Ingénierie & BTP', short: 'BTP', emoji: '⬡' },
  { id: 'd8', type: 'domain', label: 'Arts & Design', short: 'ART', emoji: '⬡' }
];

const COMPANIES = [
  { id: 'co1', type: 'company', domain: 'd1', name: 'NeuralSoft', sector: 'IA & Machine Learning', size: '50–200 emp.', location: 'Paris', match: 94, logo: 'NS', jobs: [
    { title: 'ML Engineer Senior', type: 'CDI', salary: '65–85k€', skills: ['PyTorch', 'MLOps', 'Python'] },
    { title: 'Data Scientist', type: 'CDI', salary: '55–70k€', skills: ['Scikit-learn', 'SQL', 'Stats'] },
    { title: 'MLOps Engineer', type: 'CDD', salary: '50–65k€', skills: ['Kubernetes', 'Docker', 'CI/CD'] }
  ]},
  { id: 'co2', type: 'company', domain: 'd1', name: 'CogniTech', sector: 'IA Appliquée & Recherche', size: '200–500 emp.', location: 'Lyon', match: 87, logo: 'CT', jobs: [
    { title: 'NLP Research Scientist', type: 'CDI', salary: '70–95k€', skills: ['Transformers', 'PyTorch', 'NLP'] },
    { title: 'Computer Vision Engineer', type: 'CDI', salary: '60–80k€', skills: ['CUDA', 'OpenCV', 'C++'] }
  ]},
  { id: 'co3', type: 'company', domain: 'd1', name: 'DataVortex', sector: 'Analytics & Business Intelligence', size: '10–50 emp.', location: 'Remote', match: 79, logo: 'DV', jobs: [
    { title: 'AI Product Manager', type: 'CDI', salary: '55–75k€', skills: ['Product', 'Data', 'Agile'] }
  ]},
  { id: 'co4', type: 'company', domain: 'd2', name: 'PixelForge', sector: 'Studio Web & Design System', size: '10–50 emp.', location: 'Bordeaux', match: 92, logo: 'PF', jobs: [
    { title: 'Développeur React Senior', type: 'CDI', salary: '50–70k€', skills: ['React', 'TypeScript', 'Design System'] },
    { title: 'Full Stack TypeScript', type: 'CDI', salary: '45–65k€', skills: ['Node.js', 'PostgreSQL', 'Docker'] }
  ]},
  { id: 'co5', type: 'company', domain: 'd2', name: 'CloudNative', sector: 'SaaS & Infrastructure Cloud', size: '50–200 emp.', location: 'Paris', match: 88, logo: 'CN', jobs: [
    { title: 'Backend Engineer Node.js', type: 'CDI', salary: '55–70k€', skills: ['Node.js', 'AWS', 'Microservices'] },
    { title: 'DevOps / SRE', type: 'CDI', salary: '60–80k€', skills: ['Kubernetes', 'Terraform', 'GCP'] },
    { title: 'Mobile Dev Flutter', type: 'Freelance', salary: '500–700€/j', skills: ['Flutter', 'Dart', 'Firebase'] }
  ]},
  { id: 'co6', type: 'company', domain: 'd3', name: 'SecureAxis', sector: 'Cybersécurité Entreprise', size: '200–500 emp.', location: 'Paris', match: 96, logo: 'SA', jobs: [
    { title: 'Pentester Senior (OSCP)', type: 'CDI', salary: '65–90k€', skills: ['Pentest', 'Burp Suite', 'OSCP'] },
    { title: 'Analyste SOC Tier 3', type: 'CDI', salary: '55–75k€', skills: ['SIEM', 'Splunk', 'Forensics'] }
  ]},
  { id: 'co7', type: 'company', domain: 'd3', name: 'CipherGuard', sector: 'DevSecOps & Cloud Security', size: '50–200 emp.', location: 'Remote', match: 83, logo: 'CG', jobs: [
    { title: 'Cloud Security Architect', type: 'CDI', salary: '75–100k€', skills: ['AWS Security', 'Zero Trust', 'IAM'] }
  ]},
  { id: 'co8', type: 'company', domain: 'd4', name: 'GrowthLab', sector: 'Performance Marketing', size: '10–50 emp.', location: 'Paris', match: 91, logo: 'GL', jobs: [
    { title: 'Growth Hacker', type: 'CDI', salary: '40–60k€', skills: ['A/B Testing', 'Analytics', 'Acquisition'] },
    { title: 'SEO / SEA Manager', type: 'CDI', salary: '38–55k€', skills: ['Google Ads', 'Semrush', 'SEO'] }
  ]},
  { id: 'co9', type: 'company', domain: 'd4', name: 'BrandWave', sector: 'Stratégie & Branding', size: '50–200 emp.', location: 'Marseille', match: 85, logo: 'BW', jobs: [
    { title: 'Brand Strategist', type: 'CDI', salary: '45–65k€', skills: ['Branding', 'Copywriting', 'CRM'] },
    { title: 'Social Media Manager', type: 'CDI', salary: '32–45k€', skills: ['Réseaux sociaux', 'Content', 'KPIs'] },
    { title: 'Content Creator B2B', type: 'Freelance', salary: '300–500€/j', skills: ['LinkedIn', 'Vidéo', 'SEO'] }
  ]},
  { id: 'co10', type: 'company', domain: 'd5', name: 'MediCare Plus', sector: 'Santé', size: '500+ emp.', location: 'Lyon', match: 92, logo: 'MC', jobs: [{ title: 'Infirmier(e) Coordinateur', type: 'CDI', salary: '45k - 55k', skills: ['Soins', 'Gestion', 'Empathie'] }] },
  { id: 'co11', type: 'company', domain: 'd6', name: 'Global Invest', sector: 'Finance', size: '1000+ emp.', location: 'Paris', match: 88, logo: 'GI', jobs: [{ title: 'Analyste Financier', type: 'CDI', salary: '60k - 80k', skills: ['Excel', 'Modélisation', 'Marchés'] }] },
  { id: 'co12', type: 'company', domain: 'd7', name: 'BuildTech', sector: 'BTP', size: '200-500 emp.', location: 'Marseille', match: 85, logo: 'BT', jobs: [{ title: 'Chef de Chantier', type: 'CDI', salary: '50k - 65k', skills: ['Génie Civil', 'Management', 'Sécurité'] }] },
  { id: 'co13', type: 'company', domain: 'd8', name: 'Creative Studio', sector: 'Design', size: '10-50 emp.', location: 'Bordeaux', match: 95, logo: 'CS', jobs: [{ title: 'Directeur Artistique', type: 'CDI', salary: '40k - 60k', skills: ['Figma', 'Adobe CC', 'Direction'] }] }
];

const CANDIDATES = [
  { id: 'ca1', type: 'candidate', domains: ['d1', 'd2'], name: 'Sarah Chen', title: 'ML Engineer', skills: ['PyTorch', 'NLP', 'Transformers', 'MLOps', 'Python'], match: 97, exp: '5 ans', location: 'Paris', available: 'Immédiat', initials: 'SC', nfc: true, bio: 'Ingénieure ML spécialisée NLP, ex-Google Brain. Expertise en déploiement de LLMs en production à grande échelle.' },
  { id: 'ca2', type: 'candidate', domains: ['d1'], name: 'Ahmed Bensalem', title: 'Data Scientist', skills: ['Scikit-learn', 'SQL', 'Power BI', 'R', 'Statistics'], match: 89, exp: '3 ans', location: 'Lyon', available: '1 mois', initials: 'AB', bio: 'Data Scientist orienté business, fort en visualisation avancée et modélisation statistique bayésienne.' },
  { id: 'ca3', type: 'candidate', domains: ['d1', 'd7'], name: 'Léa Moreau', title: 'Computer Vision Engineer', skills: ['PyTorch', 'CUDA', 'OpenCV', 'C++', 'ROS'], match: 84, exp: '4 ans', location: 'Grenoble', available: '2 mois', initials: 'LM', bio: 'Spécialiste vision par ordinateur pour systèmes embarqués et robotique. PhD en traitement d\'image.' },
  { id: 'ca4', type: 'candidate', domains: ['d2', 'd3'], name: 'Thomas Dubois', title: 'Full Stack Engineer', skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Docker'], match: 93, exp: '6 ans', location: 'Remote', available: 'Immédiat', initials: 'TD', bio: 'Lead developer full stack passionné par les architectures scalables, le DX et les systèmes haute disponibilité.' },
  { id: 'ca5', type: 'candidate', domains: ['d2', 'd8'], name: 'Nina Petrov', title: 'Frontend Engineer', skills: ['React', 'Vue.js', 'Figma', 'CSS Animation', 'Web3'], match: 88, exp: '4 ans', location: 'Paris', available: '3 semaines', initials: 'NP', bio: 'Frontend engineer créative, expert en animation avancée, design systems et interfaces de haute qualité.' },
  { id: 'ca6', type: 'candidate', domains: ['d2'], name: 'Karim Mansour', title: 'Mobile Developer', skills: ['Flutter', 'React Native', 'Swift', 'Firebase', 'Kotlin'], match: 82, exp: '3 ans', location: 'Casablanca', available: '1 mois', initials: 'KM', bio: 'Développeur mobile cross-platform. 3 apps publiées sur les stores avec 100k+ téléchargements cumulés.' },
  { id: 'ca7', type: 'candidate', domains: ['d3'], name: 'Marie Lacroix', title: 'Pentester Senior', skills: ['Metasploit', 'Burp Suite', 'OSCP', 'Python', 'Kali Linux'], match: 96, exp: '7 ans', location: 'Paris', available: 'Immédiat', initials: 'ML', bio: 'Pentester certifiée OSCP/CRTE, habilitée SECRET. Spécialiste Red Team et simulation d\'APT avancées.' },
  { id: 'ca8', type: 'candidate', domains: ['d3', 'd1'], name: 'Rayan Bouali', title: 'SOC Analyst Tier 3', skills: ['SIEM', 'Splunk', 'MITRE ATT&CK', 'Incident Response', 'Forensics'], match: 91, exp: '4 ans', location: 'Toulouse', available: '2 mois', initials: 'RB', bio: 'Analyste SOC expert en threat hunting et réponse à incident sur environnements industriels critiques.' },
  { id: 'ca9', type: 'candidate', domains: ['d4', 'd6'], name: 'Clara Fontaine', title: 'Growth & Performance', skills: ['Google Ads', 'Meta Ads', 'Analytics', 'A/B Testing', 'CRO'], match: 94, exp: '5 ans', location: 'Paris', available: 'Immédiat', initials: 'CF', bio: 'Growth marketer data-driven, spécialiste acquisition payante. ROAS moyen de 4.2x sur le portefeuille géré.' },
  { id: 'ca10', type: 'candidate', domains: ['d4', 'd2'], name: 'Julien Mercier', title: 'SEO Strategist', skills: ['SEO Technique', 'Content Strategy', 'Semrush', 'Python', 'Data Viz'], match: 87, exp: '4 ans', location: 'Nantes', available: '1 mois', initials: 'JM', bio: 'Expert SEO technique & éditorial. Maîtrise du scraping Python pour automatiser les audits de masse.' },
  { id: 'ca11', type: 'candidate', domains: ['d5'], name: 'Dr. Sophie L.', title: 'Médecin Généraliste', skills: ['Diagnostic', 'Pédiatrie', 'Télémédecine'], match: 94, exp: '10 ans', location: 'Lyon', available: '1 mois', initials: 'SL', nfc: false, bio: 'Médecin expérimentée passionnée par la télémédecine.' },
  { id: 'ca12', type: 'candidate', domains: ['d6', 'd1'], name: 'Marc D.', title: 'Trader Quantitatif', skills: ['Python', 'Mathématiques', 'Trading'], match: 89, exp: '5 ans', location: 'Londres', available: 'Immédiat', initials: 'MD', nfc: false, bio: 'Spécialiste des algorithmes de trading haute fréquence.' },
  { id: 'ca13', type: 'candidate', domains: ['d7'], name: 'Lucie B.', title: 'Ingénieur Structure', skills: ['AutoCAD', 'Béton Armé', 'Calculs'], match: 82, exp: '3 ans', location: 'Nantes', available: '2 mois', initials: 'LB', nfc: false, bio: 'Experte en calculs de structures complexes.' },
  { id: 'ca14', type: 'candidate', domains: ['d8', 'd4'], name: 'Thomas V.', title: 'Directeur Artistique', skills: ['Stratégie', 'Branding', 'Management'], match: 97, exp: '8 ans', location: 'Paris', available: 'Immédiat', initials: 'TV', nfc: false, bio: 'Créateur de stratégies de marque innovantes.' }
];

// --- TYPES ---
type Persona = 'talent' | 'recruiter';
type Entity = typeof COMPANIES[0] | typeof CANDIDATES[0];

import { signInWithGoogle, logOut, auth, db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, setDoc, serverTimestamp, collection, onSnapshot } from 'firebase/firestore';

export default function MadiliumGraph() {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  // Data state
  const [companies, setCompanies] = useState<typeof COMPANIES>(COMPANIES);
  const [candidates, setCandidates] = useState<typeof CANDIDATES>(CANDIDATES);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isAuthReady || !currentUser) return;

    const unsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
      const newCompanies: typeof COMPANIES = [...COMPANIES];
      const newCandidates: typeof CANDIDATES = [...CANDIDATES];

      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.role === 'company') {
          // Avoid duplicates if already in local state during session
          if (!newCompanies.find(c => c.id === data.uid)) {
            newCompanies.push({
              id: data.uid,
              type: 'company',
              domain: data.domain || 'd1',
              name: data.name || 'Entreprise',
              sector: data.sector || 'Secteur',
              size: data.size || '10-50 emp.',
              location: data.location || 'Paris',
              match: 85, // Default for now
              logo: data.logo || data.name?.substring(0, 2).toUpperCase() || 'EN',
              jobs: []
            });
          }
        } else if (data.role === 'talent') {
          if (!newCandidates.find(c => c.id === data.uid)) {
            newCandidates.push({
              id: data.uid,
              type: 'candidate',
              domains: data.domains || ['d1'],
              name: data.name || 'Talent',
              title: 'Professionnel',
              skills: data.skills || [],
              match: 85, // Default
              exp: 'Junior',
              location: data.location || 'Remote',
              available: 'Immédiat',
              initials: data.initials || data.name?.substring(0, 2).toUpperCase() || 'TA',
              nfc: false,
              bio: data.bio || ''
            });
          }
        }
      });

      setCompanies(newCompanies);
      setCandidates(newCandidates);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
    });

    return () => unsubscribe();
  }, [isAuthReady]);

  const svgRef = useRef<SVGSVGElement>(null);
  const gRef = useRef<SVGGElement>(null);
  
  const [persona, setPersona] = useState<Persona>('talent');
  const [expandedDomains, setExpandedDomains] = useState<Set<string>>(new Set());
  const [sideDomain, setSideDomain] = useState<string | null>(null);
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);
  const [chatTarget, setChatTarget] = useState<Entity | null>(null);
  const [nfcStep, setNfcStep] = useState<0 | 1 | 2>(0);
  const [nfcTarget, setNfcTarget] = useState<typeof CANDIDATES[0] | null>(null);
  const [transform, setTransform] = useState({ x: 80, y: 50, k: 0.9 });

  const [isSignupOpen, setIsSignupOpen] = useState(false);
  const [signupStep, setSignupStep] = useState<number>(1);
  const [signupType, setSignupType] = useState<'talent' | 'company' | null>(null);
  const [signupForm, setSignupForm] = useState({
    name: '', domains: ['d1'], role: '', bio: '', skills: [] as string[], location: '', aiPrompt: '', cvFile: null as { data: string, mimeType: string } | null
  });
  const [isGenerating, setIsGenerating] = useState(false);

  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  // Initialize D3 Zoom
  useEffect(() => {
    if (!svgRef.current || !gRef.current) return;
    
    const svg = d3.select(svgRef.current);
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 4])
      .on('zoom', (event) => {
        setTransform({ x: event.transform.x, y: event.transform.y, k: event.transform.k });
      });

    svg.call(zoom);
    
    // Set initial transform
    svg.call(zoom.transform, d3.zoomIdentity.translate(80, 50).scale(0.9));
  }, []);

  // Compute Nodes and Edges
  const { nodes, edges } = useMemo(() => {
    const nodesList: any[] = [];
    const edgesList: any[] = [];

    DOMAINS.forEach(d => {
      const pos = DP[d.id as keyof typeof DP];
      const col = DC[d.id as keyof typeof DC];
      const isExpanded = expandedDomains.has(d.id);
      
      nodesList.push({ ...d, x: pos.x, y: pos.y, r: 56, col, isExpanded });

      if (isExpanded) {
        const children = [
          ...companies.filter(c => c.domain === d.id),
          ...candidates.filter(c => c.domains[0] === d.id)
        ];
        
        children.forEach((child, i) => {
          const angle = (i / children.length) * 2 * Math.PI - Math.PI / 2;
          const r = 165;
          const cx = pos.x + Math.cos(angle) * r;
          const cy = pos.y + Math.sin(angle) * r;
          const isNfc = nfcTarget?.id === child.id;
          
          nodesList.push({ 
            ...child, 
            x: cx, 
            y: cy, 
            r: child.type === 'company' ? 34 : 29, 
            col, 
            isNfc 
          });
          
          edgesList.push({ 
            id: `${d.id}-${child.id}`,
            x1: pos.x, 
            y1: pos.y, 
            x2: cx, 
            y2: cy, 
            color: col.p, 
            isNfc 
          });
        });
      }
    });

    return { nodes: nodesList, edges: edgesList };
  }, [expandedDomains, nfcTarget, companies, candidates]);

  // Cross-domain links
  const crossLinks = useMemo(() => {
    const links: { from: string, to: string, w: number }[] = [
      { from: 'ca1', to: 'co4', w: 0.4 },
      { from: 'ca4', to: 'co1', w: 0.3 },
      { from: 'ca7', to: 'co2', w: 0.25 }
    ];
    
    // Add links for candidates to their secondary domains
    candidates.forEach(c => {
      if (c.domains.length > 1) {
        c.domains.slice(1).forEach(secondaryDomain => {
          links.push({ from: c.id, to: secondaryDomain, w: 0.2 });
        });
      }
    });
    
    return links;
  }, [candidates]);

  const handleDomainClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedDomains(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        if (sideDomain === id) setSideDomain(null);
      } else {
        next.add(id);
        setSideDomain(id);
      }
      return next;
    });
  };

  const triggerNFC = () => {
    if (nfcStep !== 0) return;
    setNfcStep(1);
    
    setTimeout(() => {
      const target = candidates.find(c => c.nfc)!;
      setNfcTarget(target);
      setExpandedDomains(prev => new Set(prev).add(target.domains[0]));
      setSideDomain(target.domains[0]);
      setNfcStep(2);
      
      setTimeout(() => {
        setSelectedEntity(target);
        setNfcStep(0);
      }, 800);
    }, 2200);
  };

  const getOpacity = (node: any) => {
    if (node.type === 'domain') return 1;
    if (expandedDomains.size === 0) return 1;
    const primary = persona === 'talent' ? 'company' : 'candidate';
    return node.type === primary ? 1 : 0.4;
  };

  const panelItems = useMemo(() => {
    if (!sideDomain) return [];
    if (persona === 'talent') {
      return companies.filter(c => c.domain === sideDomain).sort((a, b) => b.match - a.match);
    }
    return candidates.filter(c => c.domains.includes(sideDomain)).sort((a, b) => b.match - a.match);
  }, [sideDomain, persona, companies, candidates]);

  const generateCV = async () => {
    if (!signupForm.aiPrompt && !signupForm.cvFile) return;
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY as string });
      
      const parts: any[] = [];
      if (signupForm.cvFile) {
        parts.push({ inlineData: signupForm.cvFile });
      }
      
      const domainLabels = signupForm.domains.map(id => DOMAINS.find(d => d.id === id)?.label).join(', ');
      parts.push({ text: `Génère un profil professionnel court et une liste de 5 compétences clés pour ce profil/marché : ${signupForm.aiPrompt}. Les domaines sont ${domainLabels}.` });

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              bio: { type: Type.STRING, description: "Une bio professionnelle courte (2 phrases max)" },
              skills: { type: Type.ARRAY, items: { type: Type.STRING }, description: "5 compétences techniques ou soft skills" }
            },
            required: ["bio", "skills"]
          }
        }
      });
      
      if (response.text) {
        const data = JSON.parse(response.text);
        setSignupForm(prev => ({ ...prev, bio: data.bio, skills: data.skills }));
      }
    } catch (error) {
      console.error("Erreur de génération:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSignupSubmit = async () => {
    try {
      if (signupType === 'talent') {
        const baseMatch = Math.floor(Math.random() * 10) + 80;
        const domainBonus = signupForm.domains.length > 1 ? 5 : 0;
        const skillBonus = Math.min(signupForm.skills.length, 5);
        const match = Math.min(baseMatch + domainBonus + skillBonus, 99);

        const newCandidate = {
          id: currentUser ? currentUser.uid : `ca${candidates.length + 1}`,
          type: 'candidate' as const,
          domains: signupForm.domains,
          name: signupForm.name || 'Nouveau Talent',
          title: signupForm.role || 'Professionnel',
          skills: signupForm.skills.length > 0 ? signupForm.skills : ['Adaptabilité'],
          match: match,
          exp: 'Junior',
          location: signupForm.location || 'Remote',
          available: 'Immédiat',
          initials: (signupForm.name || 'N T').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase(),
          nfc: false,
          bio: signupForm.bio || 'Profil généré via inscription.'
        };
        
        if (currentUser) {
          await setDoc(doc(db, 'users', currentUser.uid), {
            uid: currentUser.uid,
            role: 'talent',
            email: currentUser.email || '',
            name: newCandidate.name,
            domains: newCandidate.domains,
            skills: newCandidate.skills,
            bio: newCandidate.bio,
            location: newCandidate.location,
            initials: newCandidate.initials,
            createdAt: serverTimestamp()
          });
        }
        setCandidates(prev => [...prev, newCandidate]);
      } else {
        const newCompany = {
          id: currentUser ? currentUser.uid : `co${companies.length + 1}`,
          type: 'company' as const,
          domain: signupForm.domains[0],
          name: signupForm.name || 'Nouvelle Entreprise',
          sector: signupForm.role || 'Secteur',
          size: '10-50 emp.',
          location: signupForm.location || 'Paris',
          match: Math.floor(Math.random() * 20) + 80,
          logo: (signupForm.name || 'N E').substring(0, 2).toUpperCase(),
          jobs: []
        };
        
        if (currentUser) {
          await setDoc(doc(db, 'users', currentUser.uid), {
            uid: currentUser.uid,
            role: 'company',
            email: currentUser.email || '',
            name: newCompany.name,
            domain: newCompany.domain,
            sector: newCompany.sector,
            size: newCompany.size,
            location: newCompany.location,
            logo: newCompany.logo,
            createdAt: serverTimestamp()
          });
        }
        setCompanies(prev => [...prev, newCompany]);
      }
      
      setIsSignupOpen(false);
      setSignupStep(1);
      setSignupType(null);
      const mainDomain = signupForm.domains[0];
      setSignupForm({ name: '', domains: ['d1'], role: '', bio: '', skills: [], location: '', aiPrompt: '', cvFile: null });
      setExpandedDomains(prev => new Set(prev).add(mainDomain));
      setSideDomain(mainDomain);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'users');
    }
  };

  const [touchStart, setTouchStart] = useState<{x: number, y: number} | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart) return;
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    
    const dx = touchEndX - touchStart.x;
    const dy = touchEndY - touchStart.y;
    
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 75 && signupStep === 2) {
        setSignupStep(1);
      }
    } else {
      if (dy > 100) {
        setIsSignupOpen(false);
      }
    }
    setTouchStart(null);
  };

  return (
    <div className="flex flex-col w-full h-screen bg-[#07090f] text-slate-200 overflow-hidden font-sans">
      {/* HEADER */}
      <header className="flex items-center justify-between px-5 py-3 border-b border-white/5 bg-[#07090f]/95 z-10 shrink-0">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-400 to-pink-400 flex items-center justify-center font-bold text-white text-sm">
              M
            </div>
            <span className="font-syne font-bold text-slate-100 text-lg tracking-tight">Madilium</span>
            <span className="font-mono text-[10px] text-slate-400 bg-slate-800/50 px-2 py-0.5 rounded-full tracking-wider">GNN v2.4</span>
          </div>
          
          <div className="hidden md:flex gap-6 ml-4">
            {[
              { l: 'Talents', v: candidates.length, c: 'text-indigo-400' },
              { l: 'Entreprises', v: companies.length, c: 'text-emerald-400' },
              { l: 'Domaines', v: DOMAINS.length, c: 'text-amber-400' }
            ].map(s => (
              <div key={s.l} className="text-center">
                <div className={`font-mono text-base font-medium ${s.c}`}>{s.v}</div>
                <div className="text-[9px] text-slate-500 tracking-widest uppercase mt-0.5">{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-lg p-1">
            <span className="text-[10px] text-slate-500 font-mono tracking-widest px-2">ACTEUR</span>
            <button
              onClick={() => setPersona('talent')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                persona === 'talent' 
                  ? 'bg-gradient-to-br from-indigo-600 to-violet-700 text-white shadow-lg' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <User size={14} /> Talent
            </button>
            <button
              onClick={() => setPersona('recruiter')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                persona === 'recruiter' 
                  ? 'bg-gradient-to-br from-teal-600 to-cyan-700 text-white shadow-lg' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Building2 size={14} /> Entreprise
            </button>
          </div>

          {currentUser ? (
            <button
              onClick={logOut}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-xs font-bold font-mono tracking-wide hover:bg-red-500/20 transition-all text-red-400"
            >
              DÉCONNEXION
            </button>
          ) : (
            <button
              onClick={signInWithGoogle}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-xs font-bold font-mono tracking-wide hover:bg-indigo-500/20 transition-all text-indigo-400"
            >
              SE CONNECTER
            </button>
          )}

          <button
            onClick={() => setIsSignupOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-xs font-bold font-mono tracking-wide hover:bg-white/10 transition-all text-slate-200"
          >
            S&apos;INSCRIRE
          </button>
          <button
            onClick={triggerNFC}
            disabled={nfcStep > 0}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-bold font-mono tracking-wide transition-all ${
              nfcStep === 0 ? 'border-indigo-400/40 bg-indigo-400/10 text-indigo-400 hover:bg-indigo-400/20' :
              nfcStep === 1 ? 'border-indigo-400/60 bg-indigo-400/20 text-indigo-300 animate-pulse cursor-wait' :
              'border-emerald-400/40 bg-emerald-400/10 text-emerald-400'
            }`}
          >
            {nfcStep === 0 && <><ScanLine size={14} /> SCAN NFC</>}
            {nfcStep === 1 && <><Loader2 size={14} className="animate-spin" /> LECTURE...</>}
            {nfcStep === 2 && <><CheckCircle2 size={14} /> IDENTIFIÉ</>}
          </button>
        </div>
      </header>

      {/* MAIN AREA */}
      <div className="flex-1 flex relative overflow-hidden">
        {/* SVG GRAPH */}
        <div className="flex-1 relative overflow-hidden bg-[#07090f]">
          <svg 
            ref={svgRef} 
            className="w-full h-full cursor-grab active:cursor-grabbing block"
            onClick={() => setSideDomain(null)}
          >
            <defs>
              <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
                <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
              </pattern>
              
              <filter id="glowSm" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="4" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              
              <filter id="glowLg" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="10" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {DOMAINS.map(d => {
                const col = DC[d.id as keyof typeof DC];
                return (
                  <radialGradient key={`rg-${d.id}`} id={`rg-${d.id}`} cx="50%" cy="35%" r="65%">
                    <stop offset="0%" stopColor={col.p} stopOpacity="0.35" />
                    <stop offset="100%" stopColor={col.g} stopOpacity="0.06" />
                  </radialGradient>
                );
              })}
            </defs>

            <rect width="10000" height="10000" x="-5000" y="-5000" fill="url(#grid)" />

            <g ref={gRef} transform={`translate(${transform.x},${transform.y}) scale(${transform.k})`}>
              
              {/* Cross Links */}
              {crossLinks.map((link, i) => {
                const src = nodes.find(n => n.id === link.from);
                const tgt = nodes.find(n => n.id === link.to);
                if (!src || !tgt) return null;
                return (
                  <line 
                    key={`cross-${i}`}
                    x1={src.x} y1={src.y} x2={tgt.x} y2={tgt.y}
                    stroke="rgba(255,255,255,0.07)" strokeWidth="1" strokeDasharray="3 8"
                  />
                );
              })}

              {/* Edges */}
              <AnimatePresence>
                {edges.map(e => (
                  <motion.line
                    key={e.id}
                    initial={{ opacity: 0, pathLength: 0 }}
                    animate={{ opacity: e.isNfc ? 0.9 : 0.6, pathLength: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2}
                    stroke={e.isNfc ? e.color : 'rgba(255,255,255,0.15)'}
                    strokeWidth={e.isNfc ? 2 : 1}
                    strokeDasharray={e.isNfc ? 'none' : '4 6'}
                  />
                ))}
              </AnimatePresence>

              {/* Nodes */}
              {nodes.map(node => {
                const opacity = getOpacity(node);
                const isPrimary = node.type === 'domain' ? true : (node.type === 'company' ? persona === 'talent' : persona === 'recruiter');
                
                return (
                  <motion.g
                    key={node.id}
                    initial={node.type !== 'domain' ? { opacity: 0, scale: 0 } : false}
                    animate={{ opacity, scale: hoveredNodeId === node.id ? 1.1 : 1 }}
                    exit={{ opacity: 0, scale: 0 }}
                    transition={{ duration: 0.4, type: 'spring', bounce: 0.2 }}
                    style={{ cursor: 'pointer', transformOrigin: `${node.x}px ${node.y}px` }}
                    onMouseEnter={() => setHoveredNodeId(node.id)}
                    onMouseLeave={() => setHoveredNodeId(null)}
                    onClick={(e: any) => {
                      if (node.type === 'domain') handleDomainClick(node.id, e);
                      else {
                        e.stopPropagation();
                        setSelectedEntity(node);
                      }
                    }}
                  >
                    {node.type === 'domain' && (
                      <>
                        {node.isExpanded && (
                          <motion.circle 
                            initial={{ r: node.r }}
                            animate={{ r: node.r + 22 }}
                            cx={node.x} cy={node.y} 
                            fill={node.col.ring} stroke={node.col.p} strokeWidth="0.5" strokeOpacity="0.4" 
                          />
                        )}
                        <circle cx={node.x} cy={node.y} r={node.r + 10} fill={node.col.bg} filter={node.isExpanded || hoveredNodeId === node.id ? 'url(#glowSm)' : 'none'} />
                        <circle cx={node.x} cy={node.y} r={node.r} fill={`url(#rg-${node.id})`} stroke={node.col.p} strokeWidth={node.isExpanded ? 2 : 1.5} strokeOpacity={node.isExpanded ? 1 : 0.55} />
                        <text x={node.x} y={node.y} textAnchor="middle" dominantBaseline="middle" fill={node.col.p} fontSize="13" fontWeight="700" fontFamily="monospace" letterSpacing="1.5">
                          {node.short}
                        </text>
                        <text x={node.x} y={node.y + node.r + 18} textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="10">
                          {node.label}
                        </text>
                        <text x={node.x} y={node.y + node.r + 8} textAnchor="middle" fill={node.col.p} fontSize="8" fillOpacity="0.7">
                          {node.isExpanded ? '▲ réduire' : '▼ explorer'}
                        </text>
                      </>
                    )}

                    {node.type === 'company' && (
                      <>
                        {(node.isNfc || hoveredNodeId === node.id) && <circle cx={node.x} cy={node.y} r={node.r + 14} fill={node.col.glow} filter="url(#glowLg)" />}
                        <circle cx={node.x} cy={node.y} r={node.r} fill="rgba(10,14,24,0.97)" stroke={isPrimary ? node.col.p : 'rgba(255,255,255,0.12)'} strokeWidth={isPrimary ? 2 : 1} />
                        <g transform={`translate(${node.x - 10}, ${node.y - 10})`}>
                          <Building2 size={20} color={isPrimary ? node.col.p : '#475569'} strokeWidth={1.5} />
                        </g>
                        <text x={node.x} y={node.y + node.r + 13} textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="9">
                          {node.name}
                        </text>
                      </>
                    )}

                    {node.type === 'candidate' && (
                      <>
                        {(node.isNfc || hoveredNodeId === node.id) && <circle cx={node.x} cy={node.y} r={node.r + 14} fill={node.col.glow} filter="url(#glowLg)" />}
                        <circle cx={node.x} cy={node.y} r={node.r} fill={node.isNfc ? 'rgba(129,140,248,0.15)' : 'rgba(10,14,24,0.97)'} stroke={isPrimary ? node.col.p : (node.isNfc ? '#818cf8' : 'rgba(255,255,255,0.1)')} strokeWidth={isPrimary || node.isNfc ? 2 : 1} strokeDasharray={node.isNfc ? '5 3' : 'none'} />
                        <g transform={`translate(${node.x - 9}, ${node.y - 9})`}>
                          <User size={18} color={isPrimary ? node.col.p : (node.isNfc ? '#a5b4fc' : '#475569')} strokeWidth={1.5} />
                        </g>
                        <text x={node.x} y={node.y + node.r + 13} textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="9">
                          {node.name}
                        </text>
                      </>
                    )}
                  </motion.g>
                );
              })}
            </g>
          </svg>

          {/* Hint Overlay */}
          <AnimatePresence>
            {expandedDomains.size === 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-[#0a0e18]/85 border border-white/10 rounded-xl px-5 py-2.5 text-slate-400 text-xs pointer-events-none whitespace-nowrap backdrop-blur-md shadow-2xl"
              >
                <span className="text-slate-500">Cliquez sur un domaine</span> pour explorer ses connexions GNN &nbsp;·&nbsp; Scroll = zoom &nbsp;·&nbsp; Drag = navigation
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* SIDE PANEL */}
        <AnimatePresence>
          {sideDomain && (
            <motion.div 
              initial={{ x: 340 }}
              animate={{ x: 0 }}
              exit={{ x: 340 }}
              transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
              className="w-[340px] shrink-0 bg-[#0a101e] border-l border-white/5 flex flex-col z-20 shadow-2xl"
            >
              {(() => {
                const domain = DOMAINS.find(d => d.id === sideDomain)!;
                const col = DC[sideDomain as keyof typeof DC];
                const isCompView = persona === 'talent';
                
                return (
                  <>
                    <div className="p-5 pb-4 border-b border-white/5 bg-[#0a101e]">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: col.p }} />
                          <span className="font-syne font-bold text-slate-100 text-sm">{isCompView ? 'Entreprises' : 'Talents'}</span>
                        </div>
                        <button onClick={() => setSideDomain(null)} className="text-slate-500 hover:text-slate-300 transition-colors">
                          <X size={18} />
                        </button>
                      </div>
                      <div className="text-xs text-slate-500">{domain.label}</div>
                      <div className="flex items-center gap-1.5 mt-3 text-[10px] font-mono" style={{ color: col.p }}>
                        <Zap size={12} /> Classés par matching GNN
                      </div>
                    </div>

                    <div className="p-3 flex flex-col gap-2.5 overflow-y-auto flex-1 custom-scrollbar">
                      {panelItems.map((item, idx) => (
                        <div 
                          key={item.id}
                          onClick={() => setSelectedEntity(item as Entity)}
                          className="group bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-white/10 rounded-xl p-3.5 cursor-pointer transition-all relative overflow-hidden"
                        >
                          {idx < 3 && (
                            <div className="absolute top-0 left-0 w-[3px] h-full" style={{ backgroundColor: col.p, opacity: [1, 0.55, 0.35][idx] }} />
                          )}
                          
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-lg flex items-center justify-center font-mono text-[10px] font-bold shrink-0" style={{ backgroundColor: col.bg, border: `1px solid ${col.p}30`, color: col.p }}>
                                {'logo' in item ? item.logo : item.initials}
                              </div>
                              <div>
                                <div className="font-semibold text-slate-200 text-xs">{item.name}</div>
                                <div className="text-slate-500 text-[10px] mt-0.5 line-clamp-1">{'sector' in item ? item.sector : item.title}</div>
                              </div>
                            </div>
                            <span className={`font-mono text-[10px] font-medium px-2 py-0.5 rounded shrink-0 ${item.match >= 90 ? 'text-emerald-400 bg-emerald-400/10' : item.match >= 80 ? 'text-amber-400 bg-amber-400/10' : 'text-slate-400 bg-slate-400/10'}`}>
                              {item.match}%
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1 mt-2.5">
                            {('jobs' in item ? item.jobs.slice(0, 2).map(j => j.title) : item.skills.slice(0, 3)).map((t, i) => (
                              <span key={i} className="text-[9px] px-1.5 py-0.5 rounded" style={{ 
                                backgroundColor: item.type === 'company' ? 'rgba(255,255,255,0.05)' : col.bg,
                                color: item.type === 'company' ? '#94a3b8' : col.p,
                                border: `1px solid ${item.type === 'company' ? 'rgba(255,255,255,0.06)' : col.p + '25'}`
                              }}>
                                {t}
                              </span>
                            ))}
                          </div>

                          <div className="flex items-center justify-between mt-2.5">
                            <span className="text-[10px] text-slate-500 flex items-center gap-1">
                              <MapPin size={10} /> {item.location} {('available' in item && item.available) ? `· ${item.available}` : ''}
                            </span>
                            <ChevronRight size={14} className="text-slate-500 group-hover:text-slate-300 transition-colors" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                );
              })()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* DETAIL MODAL */}
      <AnimatePresence>
        {selectedEntity && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-5"
            onClick={() => setSelectedEntity(null)}
          >
            <motion.div 
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ type: 'spring', bounce: 0.3, duration: 0.5 }}
              className="w-full max-w-[500px] max-h-[85vh] bg-[#0d1525] border border-white/10 rounded-2xl overflow-hidden flex flex-col shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              {(() => {
                const item = selectedEntity as any;
                const domainId = item.domain || (item.domains && item.domains[0]);
                const col = DC[domainId as keyof typeof DC] || DC.d1;
                
                return (
                  <>
                    {/* Modal Header */}
                    <div className="p-5 border-b border-white/5 flex items-start justify-between" style={{ backgroundColor: col.bg }}>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center font-mono text-sm font-bold shrink-0" style={{ backgroundColor: col.bg, border: `1px solid ${col.p}40`, color: col.p }}>
                          {'logo' in item ? item.logo : item.initials}
                        </div>
                        <div>
                          <div className="font-syne font-bold text-slate-100 text-lg">{item.name}</div>
                          <div className="text-slate-400 text-xs mt-0.5">
                            {'sector' in item ? item.sector : item.title}
                            {'size' in item ? ` · ${item.size}` : 'exp' in item ? ` · ${item.exp} d'exp.` : ''}
                          </div>
                          <div className="flex gap-2 mt-2">
                            <span className={`font-mono text-[10px] font-medium px-2 py-0.5 rounded ${item.match >= 90 ? 'text-emerald-400 bg-emerald-400/10' : 'text-amber-400 bg-amber-400/10'}`}>
                              GNN {item.match}%
                            </span>
                            {'available' in item && item.available && (
                              <span className="font-mono text-[10px] text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded">
                                {item.available}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <button onClick={() => setSelectedEntity(null)} className="bg-white/5 hover:bg-white/10 text-slate-400 p-1.5 rounded-lg transition-colors">
                        <X size={18} />
                      </button>
                    </div>

                    {/* Modal Body */}
                    <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
                      {'bio' in item && item.bio && (
                        <p className="text-slate-400 text-sm leading-relaxed mb-5">
                          {item.bio}
                        </p>
                      )}

                      {item.type === 'company' ? (
                        <>
                          <div className="flex items-center gap-2 mb-4">
                            <Briefcase size={16} className="text-slate-300" />
                            <span className="font-syne font-bold text-slate-200 text-sm">Offres d&apos;emploi ({(item as any).jobs.length})</span>
                          </div>
                          <div className="space-y-2.5">
                            {(item as any).jobs.map((job: any, i: number) => (
                              <div key={i} className="bg-white/[0.03] border border-white/5 rounded-xl p-4">
                                <div className="flex items-center justify-between">
                                  <div className="font-semibold text-slate-200 text-sm">{job.title}</div>
                                  <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 font-mono">{job.type}</span>
                                </div>
                                <div className="mt-1.5 font-mono text-xs text-emerald-400">{job.salary}</div>
                                <div className="flex flex-wrap gap-1.5 mt-3">
                                  {job.skills.map((s: string, j: number) => (
                                    <span key={j} className="text-[10px] px-2 py-0.5 rounded" style={{ backgroundColor: col.bg, color: col.p, border: `1px solid ${col.p}28` }}>
                                      {s}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center gap-2 mb-3">
                            <Star size={16} className="text-slate-300" />
                            <span className="font-syne font-bold text-slate-200 text-sm">Domaines & Compétences</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5 mb-3">
                            {item.domains.map((dId: string) => {
                              const d = DOMAINS.find(d => d.id === dId);
                              if (!d) return null;
                              return (
                                <span key={dId} className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-slate-300 border border-white/10">
                                  {d.emoji} {d.label}
                                </span>
                              );
                            })}
                          </div>
                          <div className="flex flex-wrap gap-1.5 mb-5">
                            {(item as any).skills.map((s: string, i: number) => (
                              <span key={i} className="text-xs px-2.5 py-1 rounded-md font-mono" style={{ backgroundColor: col.bg, color: col.p, border: `1px solid ${col.p}28` }}>
                                {s}
                              </span>
                            ))}
                          </div>

                          <div className="grid grid-cols-3 gap-3 mb-5">
                            {[
                              { label: 'Localisation', v: (item as any).location, icon: MapPin },
                              { label: 'Expérience', v: (item as any).exp, icon: Clock },
                              { label: 'Disponibilité', v: (item as any).available, icon: User }
                            ].map((info, i) => (
                              <div key={i} className="bg-white/[0.03] border border-white/5 rounded-lg p-3">
                                <div className="text-[9px] text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                                  <info.icon size={10} /> {info.label}
                                </div>
                                <div className="text-slate-200 text-xs font-medium">{info.v || '–'}</div>
                              </div>
                            ))}
                          </div>

                          <div className="bg-indigo-500/5 border border-indigo-500/15 rounded-xl p-4">
                            <div className="flex items-center gap-1.5 mb-2.5 font-mono text-xs text-indigo-400 font-medium">
                              <Zap size={14} /> SCORE GNN — MATCHING SÉMANTIQUE
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${item.match}%` }}
                                  transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                                  className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-full" 
                                />
                              </div>
                              <span className="font-mono text-base font-bold text-indigo-400">{item.match}%</span>
                            </div>
                            <div className="text-[11px] text-slate-500 mt-2.5 leading-relaxed">
                              Analyse sémantique des compétences, embeddings de graphe et similarité cosinus inter-domaines.
                            </div>
                          </div>
                        </>
                      )}

                      {/* Actions */}
                      <div className="flex gap-3 mt-6">
                        <button 
                          className="flex-1 py-2.5 rounded-lg text-white text-xs font-semibold flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
                          style={{ background: `linear-gradient(135deg, ${col.g}, ${col.p})` }}
                        >
                          {item.type === 'company' ? <><Briefcase size={14} /> Voir toutes les offres</> : <><User size={14} /> Profil Madilium</>}
                        </button>
                        {currentUser && currentUser.uid !== item.id && (
                          <button 
                            onClick={() => {
                              setChatTarget(item);
                              setSelectedEntity(null);
                            }}
                            className="px-4 py-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium hover:bg-indigo-500/20 transition-colors flex items-center gap-2"
                          >
                            <MessageSquare size={14} /> Contacter
                          </button>
                        )}
                        <button className="px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-slate-400 text-xs font-medium hover:bg-white/10 transition-colors">
                          ↗ vCard NFC
                        </button>
                      </div>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CHAT PANEL */}
      <AnimatePresence>
        {chatTarget && currentUser && (
          <ChatPanel 
            currentUser={currentUser} 
            targetUser={chatTarget} 
            onClose={() => setChatTarget(null)} 
          />
        )}
      </AnimatePresence>

      {/* NFC OVERLAY */}
      <AnimatePresence>
        {nfcStep === 1 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center gap-6 backdrop-blur-sm"
          >
            <motion.div 
              animate={{ scale: [1, 1.2, 1], opacity: [0.8, 0.4, 0.8] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              className="w-24 h-24 rounded-full bg-indigo-500/10 border-2 border-indigo-400 flex items-center justify-center text-4xl text-indigo-400"
            >
              ⬡
            </motion.div>
            <div className="font-syne font-bold text-slate-100 text-xl tracking-tight">Lecture de la carte NFC...</div>
            <div className="font-mono text-xs text-indigo-400/60 tracking-[0.2em]">MADILIUM NFC v2 · EN COURS</div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* SIGNUP MODAL */}
      <AnimatePresence>
        {isSignupOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-5"
            onClick={() => setIsSignupOpen(false)}
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-md bg-[#0d1525] border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col"
              onClick={e => e.stopPropagation()}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div className="p-5 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                <h2 className="font-syne font-bold text-lg text-slate-100">
                  {signupStep === 1 ? 'Rejoindre Madilium' : signupType === 'talent' ? 'Profil Talent' : 'Profil Entreprise'}
                </h2>
                <button onClick={() => setIsSignupOpen(false)} className="text-slate-500 hover:text-slate-300">
                  <X size={18} />
                </button>
              </div>

              <div className="p-6">
                {signupStep === 1 && (
                  <div className="flex flex-col gap-4">
                    <button 
                      onClick={() => { setSignupType('talent'); setSignupStep(2); }}
                      className="flex items-center gap-4 p-4 rounded-xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 transition-colors text-left"
                    >
                      <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                        <User size={20} />
                      </div>
                      <div>
                        <div className="font-bold text-slate-200">Je suis un Talent</div>
                        <div className="text-xs text-slate-400 mt-1">Je cherche des opportunités et veux créer mon graphe de compétences.</div>
                      </div>
                    </button>
                    
                    <button 
                      onClick={() => { setSignupType('company'); setSignupStep(2); }}
                      className="flex items-center gap-4 p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 transition-colors text-left"
                    >
                      <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                        <Building2 size={20} />
                      </div>
                      <div>
                        <div className="font-bold text-slate-200">Je suis une Entreprise</div>
                        <div className="text-xs text-slate-400 mt-1">Je recrute et souhaite visualiser les talents de mon secteur.</div>
                      </div>
                    </button>
                  </div>
                )}

                {signupStep === 2 && (
                  <div className="flex flex-col gap-4">
                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1.5">Nom {signupType === 'company' ? "de l'entreprise" : "complet"}</label>
                      <input 
                        type="text" 
                        value={signupForm.name}
                        onChange={e => setSignupForm(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                        placeholder={signupType === 'company' ? "Ex: TechCorp" : "Ex: Jean Dupont"}
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1.5">Domaine{signupType === 'talent' ? 's' : ' principal'}</label>
                      {signupType === 'talent' ? (
                        <div className="flex flex-wrap gap-2">
                          {DOMAINS.map(d => (
                            <button
                              key={d.id}
                              onClick={() => {
                                setSignupForm(prev => {
                                  const domains = prev.domains.includes(d.id) 
                                    ? prev.domains.filter(id => id !== d.id)
                                    : [...prev.domains, d.id];
                                  return { ...prev, domains: domains.length ? domains : ['d1'] };
                                });
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${signupForm.domains.includes(d.id) ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}
                            >
                              {d.emoji} {d.label}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <select 
                          value={signupForm.domains[0]}
                          onChange={e => setSignupForm(prev => ({ ...prev, domains: [e.target.value] }))}
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 appearance-none"
                        >
                          {DOMAINS.map(d => (
                            <option key={d.id} value={d.id} className="bg-[#0d1525]">{d.emoji} {d.label}</option>
                          ))}
                        </select>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1.5">{signupType === 'company' ? "Secteur d'activité" : "Rôle cible"}</label>
                      <input 
                        type="text" 
                        value={signupForm.role}
                        onChange={e => setSignupForm(prev => ({ ...prev, role: e.target.value }))}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                        placeholder={signupType === 'company' ? "Ex: Fintech" : "Ex: Frontend Developer"}
                      />
                    </div>

                    {signupType === 'talent' && (
                      <div className="mt-2 p-4 rounded-xl border border-indigo-500/20 bg-indigo-500/5">
                        <div className="flex items-center gap-2 mb-3 text-indigo-400 font-syne font-bold text-sm">
                          <Sparkles size={16} /> Assistant CV IA
                        </div>
                        <p className="text-xs text-slate-400 mb-3">
                          Décrivez votre profil idéal ou collez votre CV actuel. L&apos;IA extraira vos compétences et générera une bio optimisée pour le graphe.
                        </p>
                        <textarea 
                          value={signupForm.aiPrompt}
                          onChange={e => setSignupForm(prev => ({ ...prev, aiPrompt: e.target.value }))}
                          className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 min-h-[60px] mb-3"
                          placeholder="Ex: Je suis un dev React avec 3 ans d'XP, passionné par le Web3..."
                        />
                        <div className="flex gap-2">
                          <button 
                            onClick={generateCV}
                            disabled={isGenerating || !signupForm.aiPrompt}
                            className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-medium py-2 rounded-lg transition-colors"
                          >
                            {isGenerating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                            Générer avec l&apos;IA
                          </button>
                          <label className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-xs font-medium px-3 rounded-lg transition-colors cursor-pointer">
                            <Upload size={14} />
                            <input 
                              type="file" 
                              accept=".txt,.md,.pdf" 
                              className="hidden" 
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  if (file.type === 'application/pdf') {
                                    const reader = new FileReader();
                                    reader.onload = (e) => {
                                      const base64 = (e.target?.result as string).split(',')[1];
                                      setSignupForm(prev => ({ ...prev, cvFile: { data: base64, mimeType: 'application/pdf' }, aiPrompt: 'CV PDF chargé. Prêt pour l\'extraction.' }));
                                    };
                                    reader.readAsDataURL(file);
                                  } else {
                                    const reader = new FileReader();
                                    reader.onload = (e) => {
                                      const text = e.target?.result as string;
                                      setSignupForm(prev => ({ ...prev, aiPrompt: text, cvFile: null }));
                                    };
                                    reader.readAsText(file);
                                  }
                                }
                              }}
                            />
                          </label>
                        </div>

                        {signupForm.skills.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-white/10">
                            <div className="text-xs font-mono text-emerald-400 mb-2 flex items-center gap-1.5"><CheckCircle2 size={12}/> Profil généré</div>
                            <div className="text-xs text-slate-300 mb-2 line-clamp-2">{signupForm.bio}</div>
                            <div className="flex flex-wrap gap-1.5">
                              {signupForm.skills.map((s, i) => (
                                <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-slate-300 border border-white/10">{s}</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <button 
                      onClick={handleSignupSubmit}
                      className="w-full mt-4 py-2.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-bold shadow-lg hover:shadow-indigo-500/25 transition-all"
                    >
                      Créer mon nœud dans le graphe
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.1);
          border-radius: 2px;
        }
      `}} />
    </div>
  );
}
