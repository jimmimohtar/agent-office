import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, Plus, Trash2, ShieldAlert, CheckCircle, Volume2, VolumeX, MessageSquare, Terminal, Eye, Code, Wrench, Sparkles, Settings, ArrowRight } from 'lucide-react';

// 6 Diverse Characters metadata matching user prompt
const CHARACTERS = [
  { id: 'dev', name: 'Dev Scout', color: 'bg-blue-500', hair: 'brown', wear: 'Blue Jacket' },
  { id: 'scribe', name: 'Scribe', color: 'bg-zinc-800', hair: 'wavy brown', wear: 'Black Dress' },
  { id: 'reach', name: 'Reach Ops', color: 'bg-orange-500', hair: 'afro black', wear: 'Orange Shirt' },
  { id: 'design', name: 'Designer', color: 'bg-red-500', hair: 'wavy black', wear: 'Red Shirt' },
  { id: 'research', name: 'Researcher', color: 'bg-emerald-600', hair: 'white', wear: 'White Shirt' },
  { id: 'coordinator', name: 'Coordinator', color: 'bg-purple-600', hair: 'messy brown', wear: 'White Shirt' }
];

const FURNITURE_TYPES = [
  { type: 'desk', label: 'Meja Kerja', icon: '💻', color: 'bg-slate-700' },
  { type: 'chair', label: 'Kursi Gaming', icon: '💺', color: 'bg-teal-700' },
  { type: 'plant', label: 'Tanaman Hias', icon: '🪴', color: 'bg-emerald-800' },
  { type: 'sofa', label: 'Sofa Santai', icon: '🛋️', color: 'bg-amber-800' },
  { type: 'rug', label: 'Karpet Bulu', icon: '🟥', color: 'bg-rose-950/60' },
  { type: 'wall', label: 'Tembok Pembatas', icon: '🧱', color: 'bg-slate-500' }
];

export default function App() {
  const [agents, setAgents] = useState([
    { id: 1, name: 'Scout Agent', charId: 'dev', status: 'idle', task: 'Monitoring dashboard', x: 2, y: 3, speech: '' },
    { id: 2, name: 'Scribe Writer', charId: 'scribe', status: 'idle', task: 'Menulis dokumentasi API', x: 6, y: 4, speech: '' }
  ]);
  
  const [furniture, setFurniture] = useState([
    { id: 1, type: 'desk', x: 3, y: 3 },
    { id: 2, type: 'chair', x: 2, y: 3 },
    { id: 3, type: 'plant', x: 0, y: 0 },
    { id: 4, type: 'desk', x: 5, y: 4 },
    { id: 5, type: 'chair', x: 6, y: 4 },
    { id: 6, type: 'sofa', x: 8, y: 1 }
  ]);

  const [gridSize] = useState({ cols: 12, rows: 8 });
  const [selectedTool, setSelectedTool] = useState('select'); // select, delete, desk, chair, etc.
  const [activeAgent, setActiveAgent] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [logs, setLogs] = useState([
    { time: '14:50', text: 'System: Office initialized.' },
    { time: '14:51', text: 'Scout Agent spawned at desk 1.' }
  ]);
  const [inputText, setInputText] = useState('');
  const [permissionRequest, setPermissionRequest] = useState(null);

  // Play audio chime
  const playChime = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime + 0.15); // A5
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.4);
    } catch (e) {
      console.log('Audio error:', e);
    }
  };

  // Add Log entry
  const addLog = (text) => {
    const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs(prev => [...prev, { time, text }]);
  };

  // Grid Cell Click
  const handleCellClick = (x, y) => {
    if (selectedTool === 'select') {
      // Find agent at cell
      const clickedAgent = agents.find(a => a.x === x && a.y === y);
      if (clickedAgent) {
        setActiveAgent(clickedAgent);
      }
      return;
    }

    if (selectedTool === 'delete') {
      // Remove furniture at cell
      setFurniture(prev => prev.filter(f => !(f.x === x && f.y === y)));
      return;
    }

    // Add/overwrite furniture at cell
    const newFurniture = { id: Date.now(), type: selectedTool, x, y };
    setFurniture(prev => [...prev.filter(f => !(f.x === x && f.y === y)), newFurniture]);
    addLog(`Furniture: Menempatkan ${selectedTool} di koordinat (${x}, ${y})`);
  };

  // Action Simulator (Spawning sub-agents or running task)
  const triggerSimulation = (action) => {
    if (action === 'run_task') {
      setAgents(prev => prev.map(a => {
        if (a.charId === 'dev') {
          return { ...a, status: 'running', task: 'Executing python script...', speech: 'Sedang memproses perintah script...' };
        }
        return a;
      }));
      addLog('Scout Agent: Status berubah menjadi RUNNING (terminal command)');
      
      // Stop after 4s
      setTimeout(() => {
        setAgents(prev => prev.map(a => {
          if (a.charId === 'dev') {
            return { ...a, status: 'idle', task: 'Idle - Menunggu perintah', speech: 'Tugas selesai!' };
          }
          return a;
        }));
        playChime();
        addLog('Scout Agent: Sukses menyelesaikan script.');
      }, 4000);
    }

    if (action === 'spawn_sub') {
      // Spawn Sub-Agent
      const newSub = {
        id: Date.now(),
        name: 'Research Sub-Agent',
        charId: 'research',
        status: 'writing',
        task: 'Scraping web data',
        x: 4,
        y: 5,
        speech: 'Membantu Scout mencari data...'
      };
      setAgents(prev => [...prev, newSub]);
      addLog('System: Sub-Agent "Research" berhasil di-spawn oleh Scout Agent.');
      playChime();
    }

    if (action === 'request_perm') {
      const clickedAgent = agents[0];
      setAgents(prev => prev.map((a, i) => i === 0 ? { ...a, speech: '⚠️ Butuh izin eksekusi!' } : a));
      setPermissionRequest({
        id: Date.now(),
        agentName: clickedAgent.name,
        command: 'rm -rf /tmp/cache_old && git push origin main',
        reason: 'Pembersihan aset usang'
      });
      addLog('Scout Agent: Meminta persetujuan eksekusi perintah.');
    }
  };

  // Chat/Assign Command Submit
  const handleSendCommand = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    addLog(`User: "${inputText}"`);
    
    // Simple response rule
    setTimeout(() => {
      setAgents(prev => prev.map(a => {
        if (a.charId === 'dev') {
          return { ...a, speech: `Siap! Saya akan kerjakan: "${inputText}"`, status: 'writing' };
        }
        return a;
      }));
      addLog('Scout Agent: Mulai memproses instruksi user.');
    }, 1000);

    setInputText('');
  };

  // Accept Permission
  const resolvePermission = (approve) => {
    if (approve) {
      addLog('System: Izin disetujui oleh user.');
      setAgents(prev => prev.map((a, i) => i === 0 ? { ...a, speech: 'Perintah dijalankan!', status: 'running' } : a));
      setTimeout(() => {
        setAgents(prev => prev.map((a, i) => i === 0 ? { ...a, speech: 'Selesai!', status: 'idle' } : a));
        playChime();
      }, 3000);
    } else {
      addLog('System: Izin ditolak oleh user.');
      setAgents(prev => prev.map((a, i) => i === 0 ? { ...a, speech: 'Dibatalkan.', status: 'idle' } : a));
    }
    setPermissionRequest(null);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 font-sans">
      
      {/* Sidebar - Control Panel */}
      <div className="w-80 border-r border-slate-800 bg-slate-900/60 p-4 flex flex-col justify-between select-none">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-extrabold tracking-wider text-teal-400 flex items-center gap-2">
              <Sparkles className="h-5 w-5" /> AGENT OFFICE
            </h1>
            <button 
              onClick={() => setSoundEnabled(!soundEnabled)} 
              className={`p-2 rounded-xl transition ${soundEnabled ? 'bg-teal-500/20 text-teal-400' : 'bg-slate-800 text-slate-500'}`}
              title="Toggle Sound"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>

          {/* Tools Editor */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Office Editor Tools</label>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => setSelectedTool('select')}
                className={`py-2 px-3 rounded-xl border text-sm font-medium flex items-center gap-2 transition ${selectedTool === 'select' ? 'border-teal-500 bg-teal-500/10 text-teal-400' : 'border-slate-800 bg-slate-950/40 text-slate-300 hover:bg-slate-800/40'}`}
              >
                <Eye className="h-4 w-4" /> Select / Inspect
              </button>
              <button 
                onClick={() => setSelectedTool('delete')}
                className={`py-2 px-3 rounded-xl border text-sm font-medium flex items-center gap-2 transition ${selectedTool === 'delete' ? 'border-red-500 bg-red-500/10 text-red-400' : 'border-slate-800 bg-slate-950/40 text-slate-300 hover:bg-slate-800/40'}`}
              >
                <Trash2 className="h-4 w-4" /> Hapus Item
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
              {FURNITURE_TYPES.map(f => (
                <button
                  key={f.type}
                  onClick={() => setSelectedTool(f.type)}
                  className={`py-2 px-3 rounded-xl border text-sm text-left flex items-center gap-2 transition ${selectedTool === f.type ? 'border-teal-500 bg-teal-500/10 text-teal-400' : 'border-slate-800 bg-slate-950/40 text-slate-300 hover:bg-slate-800/40'}`}
                >
                  <span>{f.icon}</span> {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Action Simulator */}
          <div className="space-y-2 pt-4 border-t border-slate-800">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Simulate Agent Event</label>
            <button 
              onClick={() => triggerSimulation('run_task')} 
              className="w-full py-2 px-3 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-sm font-medium flex items-center justify-between transition"
            >
              <span>Jalankan Perintah (Script)</span>
              <Play className="h-4 w-4" />
            </button>
            <button 
              onClick={() => triggerSimulation('spawn_sub')} 
              className="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium flex items-center justify-between transition"
            >
              <span>Spawn Sub-Agent (Web Search)</span>
              <Plus className="h-4 w-4" />
            </button>
            <button 
              onClick={() => triggerSimulation('request_perm')} 
              className="w-full py-2 px-3 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-sm font-medium flex items-center justify-between transition"
            >
              <span>Minta Izin Eksekusi (YOLO)</span>
              <ShieldAlert className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Selected Agent Inspector */}
        <div className="border-t border-slate-800 pt-4">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Agent Inspector</label>
          {activeAgent ? (
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-200">{activeAgent.name}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${activeAgent.status === 'running' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                  {activeAgent.status}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed"><strong className="text-slate-300">Tugas:</strong> {activeAgent.task}</p>
              <p className="text-xs text-slate-400"><strong className="text-slate-300">Posisi:</strong> Grid ({activeAgent.x}, {activeAgent.y})</p>
            </div>
          ) : (
            <div className="text-center py-4 bg-slate-950/30 rounded-xl border border-dashed border-slate-800 text-xs text-slate-500">
              Klik salah satu karakter agen di layar untuk memantau status kerjanya secara langsung.
            </div>
          )}
        </div>
      </div>

      {/* Main Workspace (Grid Map) */}
      <div className="flex-1 flex flex-col relative">
        
        {/* Permission Modal */}
        {permissionRequest && (
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50 bg-slate-900 border-2 border-amber-500/80 p-5 rounded-2xl shadow-2xl max-w-md w-full animate-bounce space-y-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="h-6 w-6 text-amber-500 shrink-0" />
              <div>
                <h4 className="font-bold text-slate-100">{permissionRequest.agentName} Butuh Izin Eksekusi</h4>
                <p className="text-xs text-slate-400 mt-1">Agen ingin menjalankan perintah berbahaya secara mandiri:</p>
              </div>
            </div>
            <div className="bg-black/40 p-3 rounded-xl border border-slate-800 font-mono text-xs text-red-400 break-all">
              {permissionRequest.command}
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => resolvePermission(true)} 
                className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-semibold transition"
              >
                Persetujuan (Setuju)
              </button>
              <button 
                onClick={() => resolvePermission(false)} 
                className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-semibold transition"
              >
                Tolak (Gagalkan)
              </button>
            </div>
          </div>
        )}

        {/* Office Grid Render */}
        <div className="flex-1 overflow-auto p-8 flex items-center justify-center grid-bg relative">
          <div 
            className="grid bg-slate-900/90 rounded-2xl border border-slate-800/80 shadow-2xl relative"
            style={{
              gridTemplateColumns: `repeat(${gridSize.cols}, 64px)`,
              gridTemplateRows: `repeat(${gridSize.rows}, 64px)`
            }}
          >
            {/* Draw Grid Cells */}
            {Array.from({ length: gridSize.rows }).map((_, r) => (
              Array.from({ length: gridSize.cols }).map((_, c) => {
                // Find furniture and agent in this coordinate
                const furn = furniture.find(f => f.x === c && f.y === r);
                const agent = agents.find(a => a.x === c && a.y === r);
                
                return (
                  <div
                    key={`${r}-${c}`}
                    onClick={() => handleCellClick(c, r)}
                    className="border border-slate-800/20 relative group flex items-center justify-center cursor-pointer hover:bg-slate-800/20 transition-all"
                    style={{ width: 64, height: 64 }}
                  >
                    {/* Furniture visual */}
                    {furn && (
                      <div className={`absolute inset-1.5 rounded-lg flex items-center justify-center text-2xl shadow-sm ${FURNITURE_TYPES.find(t => t.type === furn.type)?.color || 'bg-slate-700'}`}>
                        {FURNITURE_TYPES.find(t => t.type === furn.type)?.icon}
                      </div>
                    )}

                    {/* Agent / Sub-Agent Visual Character */}
                    {agent && (
                      <div className="absolute z-10 flex flex-col items-center justify-center">
                        {/* Speech Bubble */}
                        {agent.speech && (
                          <div className="absolute bottom-16 bg-teal-500 border border-teal-300 text-slate-950 font-semibold px-2 py-1 rounded-xl text-[10px] whitespace-nowrap shadow-md animate-pulse">
                            {agent.speech}
                          </div>
                        )}
                        {/* Visual Sprite Avatar representation */}
                        <div className={`w-8 h-8 rounded-full border-2 border-white flex items-center justify-center font-bold text-xs shadow-md transition-all duration-300 ${CHARACTERS.find(ch => ch.id === agent.charId)?.color || 'bg-slate-400'} ${agent.status === 'running' ? 'animate-bounce border-amber-400 scale-110' : ''}`}>
                          {agent.charId.substring(0, 2).toUpperCase()}
                        </div>
                        {/* Status ring */}
                        <span className={`w-2.5 h-2.5 rounded-full absolute bottom-0 right-0 border border-slate-900 ${agent.status === 'running' ? 'bg-amber-400' : 'bg-emerald-500'}`}></span>
                      </div>
                    )}

                    {/* Coordinates Hover Hint */}
                    <span className="absolute bottom-0 right-0 text-[8px] text-slate-700 opacity-0 group-hover:opacity-100 pointer-events-none select-none">
                      {c},{r}
                    </span>
                  </div>
                );
              })
            ))}
          </div>
        </div>

        {/* Console / Terminal Log & User Chat */}
        <div className="h-64 border-t border-slate-800 bg-slate-950 flex flex-col">
          <div className="flex border-b border-slate-900 text-xs font-semibold text-slate-400">
            <div className="px-4 py-2 border-r border-slate-900 bg-slate-900/60 text-slate-200 flex items-center gap-1.5">
              <Terminal className="h-3.5 w-3.5 text-teal-400" /> Console Logs
            </div>
            <div className="px-4 py-2 flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5 text-indigo-400" /> Interactive Chat
            </div>
          </div>
          
          <div className="flex-1 flex overflow-hidden">
            {/* Terminal log panel */}
            <div className="flex-1 p-3 font-mono text-xs text-slate-400 overflow-y-auto space-y-1 bg-black/40">
              {logs.map((l, i) => (
                <div key={i} className="flex gap-2">
                  <span className="text-slate-600 select-none">[{l.time}]</span>
                  <span className={l.text.includes('User:') ? 'text-indigo-300' : l.text.includes('System:') ? 'text-slate-400' : l.text.includes('⚠️') ? 'text-amber-400' : 'text-teal-400'}>{l.text}</span>
                </div>
              ))}
            </div>

            {/* Prompt input assign panel */}
            <div className="w-96 border-l border-slate-900 p-4 flex flex-col justify-between bg-slate-900/40">
              <form onSubmit={handleSendCommand} className="flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Assign Task to Agent</label>
                  <p className="text-[10px] text-slate-500 leading-normal">Kirim instruksi. Agen terpilih akan mulai mengetik/menjalankan kode secara otomatis.</p>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Contoh: 'Tulis script pembersihan cache'..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500 pr-10"
                  />
                  <button type="submit" className="absolute right-1.5 top-1.5 p-1 bg-teal-600 hover:bg-teal-500 rounded-lg text-white transition">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
      
    </div>
  );
}