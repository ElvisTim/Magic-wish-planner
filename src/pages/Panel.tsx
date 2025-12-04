import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Gift, LogOut, MessageSquare } from "lucide-react";
import AnimatedCursor from "@/components/AnimatedCursor";

interface Child {
  id: string;
  display_name: string;
  age: number;
  interests: string;
}

interface WishlistItem {
  id: string;
  child_id: string;
  raw_text: string;
  status: string;
  notes_parent: string | null;
}

const Panel = () => {
  const [children, setChildren] = useState<Child[]>([]);
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [isGuest, setIsGuest] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        // Guest mode: load from localStorage
        const stored = localStorage.getItem("guest_children");
        const storedWishlist = localStorage.getItem("guest_wishlist");
        const guestChildren: Child[] = stored ? JSON.parse(stored) : [];
        const guestWishlist: WishlistItem[] = storedWishlist ? JSON.parse(storedWishlist) : [];
        setChildren(guestChildren);
        setWishlistItems(guestWishlist);
        setIsGuest(true);
        setLoading(false);
        return;
      }

      const { data: familyData } = await supabase
        .from("families")
        .select("id")
        .eq("email", user.email)
        .single();

      if (!familyData) {
        // Testing mode: fallback to guest data if available instead of redirecting
        const stored = localStorage.getItem("guest_children");
        const storedWishlist = localStorage.getItem("guest_wishlist");
        const guestChildren: Child[] = stored ? JSON.parse(stored) : [];
        const guestWishlist: WishlistItem[] = storedWishlist ? JSON.parse(storedWishlist) : [];
        setChildren(guestChildren);
        setWishlistItems(guestWishlist);
        setIsGuest(true);
        setLoading(false);
        return;
      }

      const { data: childrenData } = await supabase
        .from("children")
        .select("*")
        .eq("family_id", familyData.id);

      const { data: wishlistData } = await supabase
        .from("wishlist_items")
        .select("*")
        .eq("family_id", familyData.id)
        .order("created_at", { ascending: false });

      setChildren(childrenData || []);
      setWishlistItems(wishlistData || []);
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

  const updateItemStatus = async (itemId: string, status: string) => {
    try {
      if (isGuest) {
        setWishlistItems((items) => {
          const updated = items.map((item) => item.id === itemId ? { ...item, status } : item);
          localStorage.setItem("guest_wishlist", JSON.stringify(updated));
          return updated;
        });
        toast({ title: "Estado actualizado" });
        return;
      }
      const { error } = await supabase
        .from("wishlist_items")
        .update({ status })
        .eq("id", itemId);

      if (error) throw error;

      setWishlistItems((items) =>
        items.map((item) =>
          item.id === itemId ? { ...item, status } : item
        )
      );

      toast({ title: "Estado actualizado" });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const updateItemNote = async (itemId: string, notes_parent: string) => {
    try {
      if (isGuest) {
        setWishlistItems((items) => {
          const updated = items.map((item) => item.id === itemId ? { ...item, notes_parent } : item);
          localStorage.setItem("guest_wishlist", JSON.stringify(updated));
          return updated;
        });
        return;
      }
      const { error } = await supabase
        .from("wishlist_items")
        .update({ notes_parent })
        .eq("id", itemId);

      if (error) throw error;

      setWishlistItems((items) =>
        items.map((item) =>
          item.id === itemId ? { ...item, notes_parent } : item
        )
      );
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-red-50 via-white to-red-50 flex items-center justify-center">
        <p>Cargando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-50 via-white to-red-50 relative">
      <AnimatedCursor />
      <div className="container mx-auto p-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-primary">Panel Familiar</h1>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Cerrar Sesión
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {children.map((child) => (
            <Card key={child.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gift className="w-5 h-5 text-primary" />
                  {child.display_name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {wishlistItems
                    .filter((item) => item.child_id === child.id)
                    .map((item) => (
                      <Card key={item.id} className="p-4">
                        <div className="flex items-start gap-3">
                          <Checkbox
                            checked={item.status === "purchased"}
                            onCheckedChange={(checked) =>
                              updateItemStatus(
                                item.id,
                                checked ? "purchased" : "pending"
                              )
                            }
                          />
                          <div className="flex-1">
                            <p className={item.status === "purchased" ? "line-through text-muted-foreground" : ""}>
                              {item.raw_text}
                            </p>
                            <Textarea
                              placeholder="Notas privadas..."
                              value={item.notes_parent || ""}
                              onChange={(e) =>
                                updateItemNote(item.id, e.target.value)
                              }
                              className="mt-2"
                              rows={2}
                            />
                          </div>
                        </div>
                      </Card>
                    ))}
                  {wishlistItems.filter((item) => item.child_id === child.id)
                    .length === 0 && (
                    <p className="text-muted-foreground text-center py-4">
                      Aún no hay deseos
                    </p>
                  )}
                </div>
                <Button
                  className="w-full mt-4"
                  variant="outline"
                  onClick={() => navigate(`/magia?child=${child.id}`)}
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Chat Mágico
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="bg-muted/50">
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground text-center">
              🔒 Tus datos están protegidos. Esta información es privada y solo la ves tú.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Panel;