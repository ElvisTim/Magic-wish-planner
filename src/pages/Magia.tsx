import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Send, Sparkles } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const Magia = () => {
  const [searchParams] = useSearchParams();
  const childId = searchParams.get("child");
  const [character, setCharacter] = useState<"santa" | "reyes">("santa");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!childId) {
      navigate("/panel");
      return;
    }
    checkAuth();
  }, [childId]);

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/auth");
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("magic-chat", {
        body: {
          message: userMessage,
          character,
          childId,
        },
      });

      if (error) throw error;

      const assistantMessage = data.response;
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: assistantMessage },
      ]);

      // If wishlist item was created, show confirmation
      if (data.wishlistCreated) {
        toast({
          title: "✨ Deseo apuntado",
          description: "Lo he añadido a tu lista mágica",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
      setMessages((prev) => prev.slice(0, -1)); // Remove user message on error
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-50 via-white to-red-50">
      <div className="container max-w-2xl mx-auto p-4 py-8">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" onClick={() => navigate("/panel")}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <Select value={character} onValueChange={(v) => setCharacter(v as any)}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="santa">🎅 Papá Noel</SelectItem>
              <SelectItem value="reyes">👑 Reyes Magos</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card className="p-6 mb-4 bg-gradient-to-r from-primary/10 to-secondary/10">
          <div className="flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-primary" />
            <div>
              <h2 className="text-xl font-bold">
                {character === "santa" ? "Papá Noel" : "Los Reyes Magos"}
              </h2>
              <p className="text-sm text-muted-foreground">
                Cuéntame qué te gustaría para Navidad
              </p>
            </div>
          </div>
        </Card>

        <div className="space-y-4 mb-4 max-h-96 overflow-y-auto">
          {messages.length === 0 && (
            <Card className="p-6 text-center text-muted-foreground">
              ¡Hola! Escribe tu primer mensaje para empezar a hablar 🎄
            </Card>
          )}
          {messages.map((msg, idx) => (
            <Card
              key={idx}
              className={`p-4 ${
                msg.role === "user"
                  ? "ml-auto bg-primary text-primary-foreground max-w-[80%]"
                  : "mr-auto bg-card max-w-[80%]"
              }`}
            >
              <p className="text-sm">{msg.content}</p>
            </Card>
          ))}
        </div>

        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Escribe tu mensaje..."
            disabled={loading}
          />
          <Button onClick={sendMessage} disabled={loading || !input.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Magia;