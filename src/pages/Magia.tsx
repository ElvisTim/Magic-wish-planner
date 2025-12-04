import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Send, Sparkles, User, Smile, X, Reply } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt?: number;
  status?: "sent" | "delivered";
  replyToId?: string;
}

const updateDelivered = (list: Message[], id: string): Message[] =>
  list.map((m) => (m.id === id ? { ...m, status: "delivered" as const } : m));

const avatarFromName = (name: string) => {
  const n = (name || "").trim().toLowerCase();
  let h = 0;
  for (let i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) | 0;
  const idx = Math.abs(h) % 4;
  const files = ["/child1.jfif", "/child2.jfif", "/child3.jfif", "/child4.jfif"] as const;
  return files[idx];
};

const Magia = () => {
  const [searchParams] = useSearchParams();
  const childId = searchParams.get("child");
  const characterParam = (searchParams.get("character") as "santa" | "reyes" | null);
  const [character, setCharacter] = useState<"santa" | "reyes">(characterParam || "santa");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [replyDraftId, setReplyDraftId] = useState<string | null>(null);
  const [childName, setChildName] = useState<string>("");
  const [childrenList, setChildrenList] = useState<Array<{ id: string; display_name: string }>>([]);
  const navigate = useNavigate();
  const { toast } = useToast();
  const listRef = useRef<HTMLDivElement | null>(null);

  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [bounceKey, setBounceKey] = useState(0);

  useEffect(() => {
    if (!childId) {
      const stored = localStorage.getItem("guest_children");
      let guestChildren = stored ? JSON.parse(stored) : [];
      if (!Array.isArray(guestChildren)) guestChildren = [];
      if (guestChildren.length === 0) {
        const newChild = { id: `guest-${Date.now()}`, display_name: "Invitado", age: null, interests: "" };
        guestChildren = [newChild];
        localStorage.setItem("guest_children", JSON.stringify(guestChildren));
      }
      if (guestChildren.length > 1) {
        navigate("/magia/select", { replace: true });
      } else {
        navigate(`/magia/choose?child=${guestChildren[0].id}`, { replace: true });
      }
      return;
    }
    if (!characterParam) {
      navigate(`/magia/choose?child=${childId}`, { replace: true });
      return;
    }
    (async () => { await supabase.auth.getUser(); })();
  }, [childId, characterParam, navigate]);

  useEffect(() => {
    if (!childId) return;
    const stored = localStorage.getItem("guest_children");
    let loaded: Array<{ id: string; display_name: string }> = [];
    if (stored) {
      try { loaded = JSON.parse(stored); } catch {}
      setChildrenList(loaded);
      const found = loaded.find((k) => k.id === childId);
      if (found) setChildName(found.display_name);
    }
    (async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data: family } = await supabase.from("families").select("id").eq("email", user.email).single();
        if (!family) return;
        const { data: kids } = await supabase.from("children").select("id, display_name").eq("family_id", family.id);
        if (kids) {
          setChildrenList(kids);
          const f = kids.find((k) => k.id === childId);
          if (f) setChildName(f.display_name);
        }
      } catch {}
    })();
  }, [childId]);

  const scrollToBottom = () => { if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight; };
  useEffect(() => { scrollToBottom(); }, [messages.length, isTyping]);

  const formatTime = (ts: number) => new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const formatDay = (ts: number) => new Date(ts).toLocaleDateString();

  const grouped = useMemo(() => {
    const items: Array<{ type: "day" | "msg" | "typing"; key: string; msg?: Message }> = [];
    let currentDay: string | null = null;
    messages.forEach((m, idx) => {
      const ts = m.createdAt || Date.now();
      const day = formatDay(ts);
      if (day !== currentDay) { currentDay = day; items.push({ type: "day", key: `day-${day}-${idx}` }); }
      items.push({ type: "msg", key: `msg-${m.id}`, msg: m });
    });
    if (isTyping) items.push({ type: "typing", key: "typing" });
    return items;
  }, [messages, isTyping]);

  const characterAvatar = character === "santa" ? "/santa1.jfif" : "/magi.jpg";
  const characterName = character === "santa" ? "Papá Noel" : "Reyes Magos";

  const handleMouseMove: React.MouseEventHandler<HTMLDivElement> = (e) => {
    const { innerWidth, innerHeight } = window;
    const dx = (e.clientX - innerWidth / 2) / innerWidth;
    const dy = (e.clientY - innerHeight / 2) / innerHeight;
    const max = 6;
    setParallax({ x: dx * max, y: dy * max });
  };

  // Keep character in sync with URL param so decorative/icon updates correctly
  useEffect(() => {
    if (characterParam && characterParam !== character) {
      setCharacter(characterParam);
    }
  }, [characterParam]);

  useEffect(() => {
    // trigger bounce when child or character changes
    setBounceKey((k) => k + 1);
  }, [childId, character]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const replyToId = replyDraftId || undefined;
    setReplyDraftId(null);
    const userMessage: Message = { id: `m-${Date.now()}-u`, role: "user", content: input.trim(), createdAt: Date.now(), status: "sent", replyToId };
    setInput("");
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      setIsTyping(true);
      if (!user) {
        await new Promise((r) => setTimeout(r, 600));
        const wishPatterns = [/quiero/i, /me gustar[ií]a/i, /deseo/i, /para navidad/i, /para reyes/i];
        const hasWish = wishPatterns.some((p) => p.test(userMessage.content));
        const assistantMessage: Message = { id: `m-${Date.now()}-a`, role: "assistant", content: character === "santa" ? "🎅 ¡Qué ilusión! He apuntado tu idea en la lista mágica. ¿Tienes otra?" : "👑 ¡Perfecto! Lo apuntamos para los Reyes. ¿Alguna otra idea?", createdAt: Date.now(), replyToId };
        setMessages((prev) => updateDelivered(prev, userMessage.id).concat(assistantMessage));
        if (hasWish && childId) {
          const stored = localStorage.getItem("guest_wishlist");
          const list = stored ? JSON.parse(stored) : [];
          const newItem = { id: `gw-${Date.now()}`, child_id: childId, raw_text: userMessage.content, status: "pending", notes_parent: null, family_id: "guest", created_at: new Date().toISOString() };
          const updated = [newItem, ...list];
          localStorage.setItem("guest_wishlist", JSON.stringify(updated));
          toast({ title: "✨ Deseo apuntado", description: "Añadido a tu lista (modo invitado)" });
        }
        return;
      }
      const { data, error } = await supabase.functions.invoke("magic-chat", { body: { message: userMessage.content, character, childId, replyToId } });
      if (error) throw error;
      await new Promise((r) => setTimeout(r, 400));
      const assistantMessage: Message = { id: `m-${Date.now()}-a`, role: "assistant", content: data.response, createdAt: Date.now(), replyToId };
      setMessages((prev) => updateDelivered(prev, userMessage.id).concat(assistantMessage));
      if (data.wishlistCreated) toast({ title: "✨ Deseo apuntado", description: "Lo he añadido a tu lista mágica" });
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      setMessages((prev) => prev.slice(0, -1));
    } finally { setIsTyping(false); setLoading(false); }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } };
  const replyToMessage = (id: string) => setReplyDraftId(id);
  const cancelReply = () => setReplyDraftId(null);
  const findMessage = (id?: string) => messages.find((m) => m.id === id);

  return (
    <div
      className="min-h-screen force-cursor-auto bg-no-repeat bg-cover bg-center"
      style={{ backgroundImage: "url('/chatting-background.jpg')" }}
      onMouseMove={handleMouseMove}
    >
      {/* Decorative overlays (md+ only) */}
      <div className="hidden md:block fixed top-6 left-6 z-0 pointer-events-none select-none" style={{ left: "calc(1.5rem + 150px)" }}>
        <img
          src={characterAvatar}
          alt={characterName}
          className={`w-[18vw] max-w-[220px] h-auto rounded-full shadow-xl mix-blend-multiply ring-2 balloon-bounce-3 ${
            character === "santa" ? "ring-red-300/50" : "ring-blue-300/50"
          }`}
          style={{ transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)` }}
          key={`char-${bounceKey}`}
          key={`char-${character}-${bounceKey}`}
        />
      </div>
      <div className="hidden md:block fixed bottom-6 right-6 z-0 pointer-events-none select-none" style={{ right: "calc(1.5rem + 150px)" }}>
        <img
          src={avatarFromName(childName)}
          alt={childName || "Niño"}
          className="w-[18vw] max-w-[220px] h-auto rounded-full shadow-xl mix-blend-multiply ring-2 ring-amber-300/50 balloon-bounce-3"
          style={{ transform: `translate3d(${-parallax.x}px, ${-parallax.y}px, 0)` }}
          key={`child-${childId}-${bounceKey}`}
        />
      </div>

      <div className="container max-w-[870px] mx-auto h-screen md:h-[92vh] p-0 md:py-6 md:-mb-2 md:px-0 flex flex-col relative z-10">
        {/* Header */}
        <div className="px-3 py-2 border-b rounded-t-xl bg-white/70 backdrop-blur-md border-white/20 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(`/magia/choose?child=${childId || ""}`)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <Avatar className="shadow-md ring-1 ring-white/50">
            <AvatarImage src={characterAvatar} />
            <AvatarFallback>{character === "santa" ? "🎅" : "👑"}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="font-semibold truncate">{characterName}</div>
            <div className="text-xs text-muted-foreground">{isTyping ? "escribiendo…" : "en línea"} • {childName || "Niño"}</div>
          </div>
        </div>

        {/* Welcome Message */}
        <div className="px-3 py-2 bg-white/70 backdrop-blur-md border-b border-white/20 flex items-center gap-3">
          <div className="w-9 h-9"></div>
          <div className="text-sm text-muted-foreground">
            ¡Hola! Escribe tu primer mensaje para empezar a hablar
          </div>
        </div>

        {/* Messages */}
        <div ref={listRef} className="flex-1 overflow-y-auto px-3 py-3" style={{ backgroundColor: '#ffffff69' }}>
          {grouped.map((item) => {
            if (item.type === "day") { const label = new Date().toLocaleDateString(); return (<div key={item.key} className="flex justify-center my-3"><span className="text-[11px] px-2 py-1 rounded-full bg-white/70 backdrop-blur-md border border-white/30 text-muted-foreground">{label}</span></div>); }
            if (item.type === "typing") { return (
              <div key={item.key} className="flex items-end gap-2 mb-1.5">
                <Avatar className="w-6 h-6"><AvatarImage src={characterAvatar} /><AvatarFallback>{character === "santa" ? "🎅" : "👑"}</AvatarFallback></Avatar>
                <div className="bg-white/75 backdrop-blur-md rounded-2xl px-3 py-2 text-sm shadow ring-1 ring-white/30"><div className="flex gap-1"><span className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-bounce" /><span className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-bounce" style={{animationDelay:"120ms"}} /><span className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-bounce" style={{animationDelay:"240ms"}} /></div></div>
              </div>); }
            const m = item.msg!; const ts = m.createdAt || Date.now(); const isUser = m.role === "user"; const replyTo = messages.find((mm) => mm.id === m.replyToId);
            return (
              <div key={item.key} className={`flex ${isUser?"justify-end":"justify-start"} mb-1.5 items-end gap-2`}>
                {!isUser && (
                  <Avatar className={`w-7 h-7 shrink-0 shadow-lg ring-2 ${character === "santa" ? "ring-red-300/80" : "ring-blue-300/80"} ring-offset-2 ring-offset-white bg-white p-[1px]`}>
                    <AvatarImage src={characterAvatar} />
                    <AvatarFallback>{character === "santa" ? "🎅" : "👑"}</AvatarFallback>
                  </Avatar>
                )}
                <div className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm shadow relative ring-1 ${isUser?"bg-primary/90 text-primary-foreground rounded-br-sm ring-white/20":"bg-white/80 backdrop-blur-sm rounded-bl-sm ring-white/40"}`}>
                  {replyTo && (<div className={`text-[11px] mb-1 px-2 py-1 rounded ${isUser?"bg-black/10":"bg-white/70"}`}><span className="opacity-80">Respuesta a: </span><span className="italic opacity-80 truncate inline-block max-w-[14rem]">{replyTo.content}</span></div>)}
                  <div className="whitespace-pre-wrap break-words">{m.content}</div>
                  <div className={`mt-1 text-[10px] opacity-70 flex items-center gap-1 ${isUser?"text-primary-foreground":"text-muted-foreground"}`}>
                    {new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}{isUser && (<span className="ml-1">{m.status === "delivered" ? "✓✓" : "✓"}</span>)}
                  </div>
                  <button type="button" className={`absolute -bottom-4 ${isUser?"left-0":"right-0"} text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1`} onClick={() => setReplyDraftId(m.id)}>
                    <Reply className="w-3 h-3" /> Responder
                  </button>
                </div>
                {isUser && (
                  <Avatar className="w-7 h-7 shrink-0 shadow-lg ring-2 ring-amber-300/80 ring-offset-2 ring-offset-white bg-white p-[1px]">
                    <AvatarImage src={avatarFromName(childName)} />
                    <AvatarFallback>🙂</AvatarFallback>
                  </Avatar>
                )}
              </div>
            );
          })}
        </div>

        {/* Composer */}
        <div className="border-t rounded-b-xl bg-white/70 backdrop-blur-md border-white/20 px-3 py-2 flex flex-col gap-2">
          {replyDraftId && (<div className="flex items-center justify-between bg-white/70 backdrop-blur-md rounded-lg px-3 py-2 text-xs border border-white/30"><div className="truncate">Respondiendo a: <span className="italic opacity-80">{messages.find((m)=>m.id===replyDraftId)?.content}</span></div><Button variant="ghost" size="icon" onClick={()=>setReplyDraftId(null)}><X className="w-4 h-4" /></Button></div>)}
          <div className="flex items-end gap-2">
            <Button variant="ghost" size="icon" className="mb-1"><Smile className="w-5 h-5" /></Button>
            <Textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKeyDown} placeholder="Mensaje" className="min-h-[42px] max-h-[120px] resize-none bg-white/80 backdrop-blur-sm" />
            <Button onClick={sendMessage} disabled={loading || !input.trim()} size="icon" className="mb-1"><Send className="w-5 h-5" /></Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Magia;