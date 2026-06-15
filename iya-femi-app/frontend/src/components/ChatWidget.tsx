'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send } from 'lucide-react';
import { api, getSessionId } from '@/utils/api';
import { connectSocket } from '@/utils/socket';

interface ChatMessage {
  _id: string;
  content: string;
  sender: string;
  senderName: string;
  createdAt: string;
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const sessionId = getSessionId();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      api.chat.getMessages(sessionId).then((res) => {
        if (res.data) setMessages(res.data);
      });

      const socket = connectSocket();
      socket.emit('joinChat', sessionId);
      socket.on('newMessage', (msg: ChatMessage) => {
        setMessages((prev) => [...prev, msg]);
      });

      return () => {
        socket.off('newMessage');
      };
    }
  }, [open, sessionId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    setLoading(true);
    try {
      await api.chat.send({
        sessionId,
        content: input.trim(),
        sender: 'customer',
        senderName: 'Guest',
      });
      setInput('');
    } catch {
      /* toast handled elsewhere */
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-40 p-4 rounded-full gradient-primary text-white shadow-lg shadow-primary/40"
      >
        {open ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-40 w-80 sm:w-96 glass-card rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            style={{ maxHeight: '480px' }}
          >
            <div className="gradient-primary p-4 text-white">
              <h3 className="font-bold">Iya-Femi Support</h3>
              <p className="text-xs opacity-80">We typically reply within minutes</p>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[200px] max-h-[300px]">
              {messages.length === 0 && (
                <p className="text-center text-muted text-sm py-8">
                  Hi! 👋 How can we help you today?
                </p>
              )}
              {messages.map((msg) => (
                <div
                  key={msg._id}
                  className={`flex ${msg.sender === 'customer' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm ${
                      msg.sender === 'customer'
                        ? 'gradient-primary text-white rounded-br-sm'
                        : msg.sender === 'system'
                        ? 'bg-accent/20 text-foreground rounded-bl-sm'
                        : 'glass rounded-bl-sm'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            <div className="p-3 border-t border-white/10 flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type a message..."
                className="flex-1 px-3 py-2 rounded-xl glass text-sm bg-transparent outline-none focus:ring-2 focus:ring-primary/30"
              />
              <button
                onClick={sendMessage}
                disabled={loading}
                className="p-2 rounded-xl gradient-primary text-white disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
