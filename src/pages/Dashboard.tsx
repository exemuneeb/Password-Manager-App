import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../interagation/supabase/client";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useToast } from "../hooks/use-toast";
import { Shield, Plus, Search, LogOut, Lock } from "lucide-react";
import { PasswordCard } from "../components/PasswordCard";
import { AddPasswordDialog } from "../components/AddPasswordDialog";
import { Session } from "@supabase/supabase-js";

interface Password {
  id: string;
  service_name: string;
  username: string;
  encrypted_password: string;
}

const Dashboard = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [passwords, setPasswords] = useState<Password[]>([]);
  const [filteredPasswords, setFilteredPasswords] = useState<Password[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Check authentication
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (!session) {
        navigate("/auth");
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (!session) {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (session) {
      fetchPasswords();
    }
  }, [session]);

  useEffect(() => {
    const filtered = passwords.filter(
      (pwd) =>
        pwd.service_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pwd.username.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredPasswords(filtered);
  }, [searchQuery, passwords]);

  const fetchPasswords = async () => {
    try {
      const { data, error } = await supabase
        .from("passwords")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setPasswords(data || []);
      setFilteredPasswords(data || []);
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

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from("passwords").delete().eq("id", id);
      if (error) throw error;

      toast({
        title: "Deleted",
        description: "Password removed from vault",
      });
      fetchPasswords();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  if (!session) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/30 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Shield className="h-8 w-8 text-primary" />
              <Lock className="h-4 w-4 text-accent absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              VaultGuard
            </h1>
          </div>
          <Button
            variant="ghost"
            onClick={handleSignOut}
            className="text-muted-foreground hover:text-foreground"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2">Your Vault</h2>
              <p className="text-muted-foreground">
                {passwords.length} password{passwords.length !== 1 ? "s" : ""} stored securely
              </p>
            </div>
            <Button
              onClick={() => setDialogOpen(true)}
              className="bg-gradient-to-r from-primary to-accent hover:opacity-90"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Password
            </Button>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by service or username..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-card border-border"
            />
          </div>

          {loading ? (
            <div className="text-center py-12 text-muted-foreground">
              Loading your vault...
            </div>
          ) : filteredPasswords.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              {searchQuery
                ? "No passwords found matching your search"
                : "No passwords stored yet. Add your first one!"}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredPasswords.map((pwd) => (
                <PasswordCard
                  key={pwd.id}
                  id={pwd.id}
                  serviceName={pwd.service_name}
                  username={pwd.username}
                  encryptedPassword={pwd.encrypted_password}
                  userPassword={session.user.email || ""}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <AddPasswordDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={fetchPasswords}
        userPassword={session.user.email || ""}
      />
    </div>
  );
};

export default Dashboard;
