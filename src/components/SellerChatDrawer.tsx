import React, { useEffect, useRef, useState } from 'react';
import { BadgeCheck, Ban, Flag, Minus, Send, X } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR } from '../utils/formatCurrency';
import { ProductImage } from './ProductImage';

export const SellerChatDrawer: React.FC = () => {
  const {
    user,
    chatThreads,
    activeChatProductId,
    refreshConversation,
    closeChat,
    sendChatMessage,
    toggleBlockSeller,
    reportSellerChat,
  } = useMarketplace();

  const [input, setInput] = useState('');
  const [minimised, setMinimised] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const thread = chatThreads.find((t) => t.productId === activeChatProductId);

  useEffect(() => {
    setMinimised(false);
  }, [activeChatProductId]);

  useEffect(() => {
    if (!thread?.id) return;
    const interval = setInterval(() => {
      refreshConversation(thread.id!);
    }, 4000);
    return () => clearInterval(interval);
  }, [thread?.id, refreshConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [thread?.messages.length, minimised]);

  if (!thread) return null;

  const isSellerViewing = Boolean(user && thread.sellerId === user.id);
  const peerName = isSellerViewing ? thread.buyerName || 'Campus Buyer' : thread.sellerName;
  const peerSubtitle = isSellerViewing
    ? 'Interested Buyer • Atharva University'
    : `${thread.sellerDegree} • ${thread.sellerCollege}`;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || thread.blocked) return;
    sendChatMessage(thread.productId, input);
    setInput('');
  };

  if (minimised) {
    return (
      <div className="fixed bottom-4 right-4 z-50 w-[300px] bg-[#3D281D] text-[#FAF6F0] rounded-xl shadow-xl px-4 py-3 flex items-center justify-between border border-[#5E4333]">
        <button
          type="button"
          onClick={() => setMinimised(false)}
          className="text-left flex-1 truncate cursor-pointer"
        >
          <p className="text-xs font-bold truncate">Chat with {peerName}</p>
          <p className="text-[10.5px] opacity-80 truncate">{thread.productName}</p>
        </button>
        <button
          type="button"
          onClick={closeChat}
          aria-label="Close chat"
          className="ml-2 p-1 hover:bg-white/10 rounded cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-label={`Chat with ${peerName}`}
      className="fixed inset-0 sm:inset-auto sm:right-5 sm:bottom-5 sm:w-[390px] sm:h-[540px] z-50 bg-[#FDFBF7] sm:rounded-2xl border border-[#E6DDD0] shadow-2xl flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="bg-[#3D281D] text-[#FAF6F0] px-4 py-3 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-full bg-[#F2EBE0] text-[#3D281D] font-serif-editorial font-bold flex items-center justify-center shrink-0">
            {peerName.charAt(0)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <p className="text-sm font-bold truncate">{peerName}</p>
              {!isSellerViewing && thread.sellerVerified && (
                <BadgeCheck className="w-3.5 h-3.5 text-[#EFE7DC] shrink-0" />
              )}
            </div>
            <p className="text-[11px] text-[#E6DDD0] truncate">
              {peerSubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => reportSellerChat(thread.productId)}
            title="Report conversation"
            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => toggleBlockSeller(thread.productId)}
            title={thread.blocked ? 'Unblock seller' : 'Block seller'}
            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <Ban className={`w-3.5 h-3.5 ${thread.blocked ? 'text-[#F3ECE1]' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setMinimised(true)}
            title="Minimise"
            className="hidden sm:inline-flex p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={closeChat}
            title="Close chat"
            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Product Context Bar */}
      <div className="bg-[#F5EFE6] border-b border-[#E6DDD0] px-4 py-2.5 flex items-center gap-3 shrink-0">
        <div className="w-11 h-9 rounded-md overflow-hidden bg-[#EAE2D6] shrink-0">
          <ProductImage
            src={thread.productImage}
            alt={thread.productName}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-[#3D281D] truncate">{thread.productName}</p>
          <p className="text-[11px] font-semibold text-[#5E4D42]">{formatINR(thread.productPrice)}</p>
        </div>
      </div>

      {/* Messaging Notice */}
      <div className="bg-[#F2EBE0]/60 px-3 py-1.5 text-[10.5px] text-[#3D281D] text-center border-b border-[#DFD4C5]">
        Campus Kart messaging — conversation history is saved to your account.
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF6F0]">
        {thread.messages.length === 0 ? (
          <p className="text-center text-xs text-[#7C6B5F] py-6">
            Start the conversation by asking about condition, accessories, or campus pickup.
          </p>
        ) : (
          thread.messages.map((msg) => {
            const isOwnMessage = msg.senderId
              ? msg.senderId === user?.id
              : msg.sender === 'buyer';
            const parsedDate = new Date(msg.timestamp);
            const displayTime = Number.isNaN(parsedDate.getTime())
              ? msg.timestamp
              : parsedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[82%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed ${
                    isOwnMessage
                      ? 'bg-[#3D281D] text-[#FAF6F0] rounded-br-xs'
                      : 'bg-[#FDFBF7] border border-[#E6DDD0] text-[#3D281D] rounded-bl-xs'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[10px] text-[#9A8A7E] mt-1 px-1">{displayTime}</span>
              </div>
            );
          })
        )}
        {thread.blocked && (
          <p className="text-center text-xs text-[#B93838] bg-[#F3ECE1] py-2 rounded-lg">
            You blocked this seller. Unblock to resume messaging.
          </p>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSend}
        className="p-3 bg-[#FDFBF7] border-t border-[#E6DDD0] flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          disabled={Boolean(thread.blocked)}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={thread.blocked ? 'Seller blocked' : 'Ask about condition or pickup...'}
          className="flex-1 h-10 px-3.5 rounded-xl bg-[#FAF6F0] border border-[#E2D7C7] text-xs text-[#3D281D] focus:outline-none focus:border-[#3D281D]"
        />
        <button
          type="submit"
          disabled={Boolean(thread.blocked) || !input.trim()}
          aria-label="Send message"
          className="w-10 h-10 rounded-xl bg-[#3D281D] text-[#FAF6F0] flex items-center justify-center hover:bg-[#2A1A12] disabled:opacity-50 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
