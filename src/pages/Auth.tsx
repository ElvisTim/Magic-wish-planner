import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Sparkles } from "lucide-react";
import AnimatedCursor from "@/components/AnimatedCursor";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        toast({ title: "¡Bienvenido de vuelta!" });
        navigate("/panel");
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/onboarding`,
          },
        });
        if (error) throw error;
        // For testing: immediately sign in to skip email verification flow
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) {
          // Non-blocking: continue to onboarding even if sign-in fails
        }
        toast({ 
          title: "¡Cuenta creada!", 
          description: "Redirigiendo al panel de configuración..." 
        });
        navigate("/onboarding");
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-50 via-white to-red-50">
      <AnimatedCursor />
      <Card className="w-full max-w-none h-screen rounded-none border-0 shadow-none overflow-hidden">
        {/* Mobile banner image */}
        <div className="md:hidden">
          <img
            src="/login.jpg"
            alt="Navidad - Bienvenida"
            className="w-full h-56 object-cover"
          />
        </div>
        <div className="grid md:grid-cols-2 h-full">
          {/* Image panel (festival themed) */}
          <div className="hidden md:block relative">
            <img
              src="/login.jpg"
              alt="Navidad - Bienvenida"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          </div>

          {/* Auth form panel */}
          <div className="flex items-center justify-center p-6 h-full">
            <div className="w-full max-w-2xl">
              <CardHeader className="text-center p-0 mb-6">
                <div className="flex justify-center mb-4">
                  <Sparkles className="w-12 h-12 text-primary" />
                </div>
                <CardTitle className="text-3xl">ReagNoel y CartaMagos</CardTitle>
                <CardDescription className="text-base">
                  {isLogin ? "Inicia sesión en tu cuenta" : "Crea tu cuenta familiar"}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <form onSubmit={handleAuth} className="space-y-6">
                  <div className="space-y-3">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="tu@email.com"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="password">Contraseña</Label>
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="••••••••"
                      minLength={6}
                    />
                  </div>
                  <Button type="submit" className="w-full h-12 text-base" disabled={loading}>
                    {loading ? "Procesando..." : isLogin ? "Iniciar Sesión" : "Crear Cuenta"}
                  </Button>
                </form>
                <div className="mt-6 text-center">
                  <Button
                    variant="link"
                    onClick={() => setIsLogin(!isLogin)}
                    className="text-sm"
                  >
                    {isLogin
                      ? "¿No tienes cuenta? Regístrate"
                      : "¿Ya tienes cuenta? Inicia sesión"}
                  </Button>
                </div>
              </CardContent>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Auth;