import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Sparkles, Plus, Trash2 } from "lucide-react";

interface Child {
  display_name: string;
  age: number | "";
  interests: string;
}

const Onboarding = () => {
  const [isAdult, setIsAdult] = useState(false);
  const [children, setChildren] = useState<Child[]>([
    { display_name: "", age: "", interests: "" },
  ]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/auth");
    }
  };

  const addChild = () => {
    setChildren([...children, { display_name: "", age: "", interests: "" }]);
  };

  const removeChild = (index: number) => {
    if (children.length > 1) {
      setChildren(children.filter((_, i) => i !== index));
    }
  };

  const updateChild = (index: number, field: keyof Child, value: string | number) => {
    const updated = [...children];
    updated[index] = { ...updated[index], [field]: value };
    setChildren(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdult) {
      toast({
        title: "Confirmación requerida",
        description: "Debes confirmar que eres adulto/tutor",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No autenticado");

      // Create family entry
      const { data: family, error: familyError } = await supabase
        .from("families")
        .insert({ email: user.email, plan_active: true })
        .select()
        .single();

      if (familyError) throw familyError;

      // Add children
      const childrenData = children
        .filter((child) => child.display_name.trim())
        .map((child) => ({
          family_id: family.id,
          display_name: child.display_name,
          age: child.age || null,
          interests: child.interests,
        }));

      const { error: childrenError } = await supabase
        .from("children")
        .insert(childrenData);

      if (childrenError) throw childrenError;

      toast({ title: "¡Familia configurada!" });
      navigate("/panel");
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
    <div className="min-h-screen bg-gradient-to-b from-red-50 via-white to-red-50 p-4">
      <div className="container max-w-2xl mx-auto py-8">
        <Card>
          <CardHeader className="text-center">
            <Sparkles className="w-12 h-12 text-primary mx-auto mb-4" />
            <CardTitle className="text-2xl">Configuración Familiar</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Adult Confirmation */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="adult"
                  checked={isAdult}
                  onCheckedChange={(checked) => setIsAdult(checked as boolean)}
                />
                <Label htmlFor="adult" className="cursor-pointer">
                  Confirmo que soy adulto/tutor
                </Label>
              </div>

              {/* Children Section */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold text-lg">Mis Hijos</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addChild}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Añadir Hijo
                  </Button>
                </div>

                {children.map((child, index) => (
                  <Card key={index} className="p-4">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <h4 className="font-medium">Hijo {index + 1}</h4>
                        {children.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeChild(index)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                      <div className="grid gap-3">
                        <div>
                          <Label>Nombre</Label>
                          <Input
                            value={child.display_name}
                            onChange={(e) =>
                              updateChild(index, "display_name", e.target.value)
                            }
                            required
                            placeholder="Nombre del niño/a"
                          />
                        </div>
                        <div>
                          <Label>Edad</Label>
                          <Input
                            type="number"
                            value={child.age}
                            onChange={(e) =>
                              updateChild(index, "age", parseInt(e.target.value) || "")
                            }
                            placeholder="Edad"
                            min={1}
                            max={18}
                          />
                        </div>
                        <div>
                          <Label>Intereses</Label>
                          <Input
                            value={child.interests}
                            onChange={(e) =>
                              updateChild(index, "interests", e.target.value)
                            }
                            placeholder="Juguetes, deportes, etc."
                          />
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Guardando..." : "Continuar al Panel"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Onboarding;