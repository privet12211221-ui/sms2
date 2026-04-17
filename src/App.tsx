/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  Home, 
  Menu as MenuIcon,
  Wifi,
  Battery
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  id: string;
  phoneNumber: string;
  message: string;
  status: 'pending' | 'sent' | 'delivered' | 'failed';
  createdAt: string;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const gatewayUrl = `https://${window.location.hostname}`;

  const fetchData = async () => {
    if (!isRunning) return;
    try {
      const res = await fetch('/api/messages');
      const data = await res.json();
      setMessages(data);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 4000);
    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isRunning) {
      interval = setInterval(() => {
        setSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const resetTimer = () => {
    setSeconds(0);
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return [hours, minutes, secs]
      .map(v => v < 10 ? "0" + v : v)
      .filter((v, i) => v !== "00" || i > 0)
      .join(":");
  };

  const getStatusText = (status: Message['status']) => {
    switch (status) {
      case 'pending': return 'on goin';
      case 'sent':
      case 'delivered': return 'send';
      case 'failed': return 'fail';
      default: return status;
    }
  };

  const getStatusClass = (status: Message['status']) => {
    switch (status) {
      case 'pending': return 'status-label-ongoing';
      case 'sent':
      case 'delivered': return 'status-label-send';
      case 'failed': return 'status-label-fail';
      default: return '';
    }
  };

   return (
    <div className="app-container">
      <div className="phone-shell screen-flicker">
        {/* Top Header / Terminal ID */}
        <div className="h-8 flex items-center justify-between px-6 border-b border-[#00FF41]/20 bg-[#001200]">
           <span className="text-[10px] opacity-60 uppercase font-bold tracking-widest">
            {isRunning ? 'GATEWAY: RUNNING' : 'GATEWAY: IDLE'}
           </span>
           {isRunning && <div className="police-light" />}
        </div>

        <div className="flex-1 p-4 flex flex-col gap-4 overflow-hidden">
          {/* Gateway URL Box / Terminal Input */}
          <div className="space-y-2 mt-2">
            <div className="sketch-box group focus-within:border-[#00FF41]">
              <div className="flex items-center gap-2">
                <span className="text-[#00FF41] opacity-50 font-mono italic">$</span>
                <input 
                  type="text"
                  defaultValue={gatewayUrl}
                  placeholder="ENTER_CMD_OR_GATEWAY_OVERRIDE..."
                  className="bg-transparent border-none outline-none font-mono text-xs text-[#00FF41]/80 w-full placeholder:opacity-30"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
               <button 
                onClick={() => {
                  setIsRunning(true);
                  resetTimer();
                }}
                disabled={isRunning}
                className={`hacker-btn btn-start ${isRunning ? 'opacity-30 cursor-not-allowed' : ''}`}
               >
                 START
               </button>
               <button 
                onClick={() => setIsRunning(false)}
                disabled={!isRunning}
                className={`hacker-btn btn-stop ${!isRunning ? 'opacity-30 cursor-not-allowed' : ''}`}
               >
                 STOP
               </button>
               <button 
                onClick={() => {
                  const testMsg: Message = {
                    id: Math.random().toString(36).substr(2, 9),
                    phoneNumber: "+7 (XXX) XXX-XX-XX",
                    message: "PROTOCOL_VERIFIED: CHANNEL_ESTABLISHED",
                    status: 'sent',
                    createdAt: new Date().toISOString()
                  };
                  setMessages(prev => [testMsg, ...prev]);
                }}
                className="hacker-btn border-[#00FF41]/20 text-[#00FF41]/40 hover:text-[#00FF41] hover:border-[#00FF41] text-[9px]"
               >
                 TEST_SEND
               </button>
            </div>
          </div>

          {/* Sended Section */}
          <div className="flex flex-col flex-1 min-h-0 pt-2">
            <h2 className="text-lg font-bold mb-2 font-mono uppercase tracking-[0.2em] border-l-4 border-[#00FF41] pl-3 bg-[#000000]">
              Transmission_Logs
            </h2>
            
            <div className="sketch-box flex-1 min-h-0 overflow-y-auto bg-[#000500] border-[#00FF41]/20">
              <div className="divide-y divide-[#00FF41]/10">
                <AnimatePresence initial={false}>
                  {messages.map((msg) => (
                    <motion.div 
                      key={msg.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex flex-col group cursor-pointer border-[#00FF41]/0 border-l-2 transition-all hover:border-[#00FF41]/40 ${expandedId === msg.id ? 'bg-[#001000] border-l-[#00FF41]' : ''}`}
                      onClick={() => toggleExpand(msg.id)}
                    >
                      <div className="py-3 px-2 flex justify-between items-center">
                        <div className="flex flex-col">
                          <span className="font-mono text-sm font-bold text-[#00FF41] group-hover:underline">
                            {`> ${msg.phoneNumber}`}
                          </span>
                          <span className="text-[9px] opacity-40 uppercase font-mono mt-0.5">
                            {new Date(msg.createdAt).toISOString().split('T')[1].split('.')[0]} [UTC]
                          </span>
                        </div>
                        <span className={`text-sm font-bold uppercase tracking-widest ${getStatusClass(msg.status)}`}>
                          {`[${getStatusText(msg.status)}]`}
                        </span>
                      </div>

                      <AnimatePresence>
                        {expandedId === msg.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="px-4 pb-4 overflow-hidden"
                          >
                            <div className="border-t border-[#00FF41]/10 pt-2 flex flex-col gap-1">
                               <span className="text-[9px] text-[#00FF41] opacity-50 uppercase font-bold">DATA_PACKET:</span>
                               <p className="font-mono text-xs text-[#00FF41] leading-relaxed break-words bg-black/40 p-2 border border-[#00FF41]/10">
                                 {msg.message}
                               </p>
                               <div className="flex justify-between items-center mt-1 text-[8px] opacity-30 italic">
                                  <span>PKT_ID: {msg.id.substring(0,8)}</span>
                                  <span>LEN: {msg.message.length} B</span>
                               </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </AnimatePresence>
                
                {messages.length === 0 && (
                  <div className="h-full flex items-center justify-center opacity-30 text-xs animate-pulse">
                    READY_FOR_INCOMING_DATA...
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* System Status Footer (Fake HUD) */}
          <div className="grid grid-cols-3 gap-2 py-2 border-t border-[#00FF41]/10 h-[50px] flex-shrink-0 items-center">
             <div className="flex flex-col">
                <span className="text-[7px] opacity-40 uppercase">Port</span>
                <span className="text-[10px]">3000/TCP</span>
             </div>
             <div className="flex flex-col items-center">
                <span className="text-[7px] opacity-40 uppercase">Runtime</span>
                <span className="text-xs font-bold text-[#00FF41]">{formatTime(seconds)}</span>
             </div>
             <div className="flex flex-col items-end">
                <span className="text-[7px] opacity-40 uppercase">Enc</span>
                <span className="text-[10px]">AES-256</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
