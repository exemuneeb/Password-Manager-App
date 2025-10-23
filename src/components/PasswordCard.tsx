import { useState } from "react";
import { Card } from "./ui/Card";
import { Button } from "../components/ui/button";
import { Eye, EyeOff, Trash2, Copy } from "lucide-react";
import { useToast } from "../hooks/use-toast";
import { decryptPassword } from "../lib/ecryption";

interface PasswordCardProps {
  id: string;
  serviceName: string;
  username: string;
  encryptedPassword: string;
  userPassword: string;
  onDelete: (id: string) => void;
}

export const PasswordCard = ({
  id,
  serviceName,
  username,
  encryptedPassword,
  userPassword,
  onDelete,
}: PasswordCardProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const [decrypted, setDecrypted] = useState<string>("");
  const { toast } = useToast();

  const handleTogglePassword = async () => {
    if (!showPassword && !decrypted) {
      const password = await decryptPassword(encryptedPassword, userPassword);
      setDecrypted(password);
    }
    setShowPassword(!showPassword);
  };

  const handleCopy = async () => {
    if (!decrypted) {
      const password = await decryptPassword(encryptedPassword, userPassword);
      setDecrypted(password);
      await navigator.clipboard.writeText(password);
    } else {
      await navigator.clipboard.writeText(decrypted);
    }
    toast({
      title: "Copied!",
      description: "Password copied to clipboard",
    });
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-card to-secondary/50 border-border hover:border-primary/50 transition-all duration-300 hover:shadow-glow">
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1 flex-1">
            <h3 className="text-lg font-semibold text-foreground">
              {serviceName}
            </h3>
            <p className="text-sm text-muted-foreground">{username}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(id)}
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1 bg-secondary/50 rounded-md px-3 py-2 font-mono text-sm">
            {showPassword ? decrypted : "••••••••••••"}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleTogglePassword}
            className="hover:bg-secondary"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleCopy}
            className="hover:bg-secondary"
          >
            <Copy className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
};
