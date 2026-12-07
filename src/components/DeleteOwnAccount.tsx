import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function DeleteOwnAccount() {
  const { user, isAdmin, loading } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  if (!user || isAdmin || loading) return null;

  const deleteAccount = async () => {
    if (deleting || confirmation !== "DELETE") return;
    setDeleting(true);
    setError("");
    try {
      const { error: deletionError } = await supabase.rpc("delete_own_account", { _confirmation: confirmation });
      if (deletionError) throw deletionError;
    } catch {
      setError("Your account could not be deleted. Please try again or contact support.");
      setDeleting(false);
      return;
    }
    // Deletion is committed. Even an already-revoked session must be cleared.
    await queryClient.cancelQueries();
    queryClient.clear();
    try {
      await supabase.auth.signOut({ scope: "local" });
      localStorage.removeItem(`referral-answered:${user.id}`);
    } finally {
      toast.success("Your account has been deleted");
      window.location.assign("/login");
    }
  };

  return (
    <>
      <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive" onClick={() => { setConfirmation(""); setError(""); setOpen(true); }}>
        <Trash2 className="h-4 w-4" /> Delete my account
      </Button>
      <AlertDialog open={open} onOpenChange={(next) => { if (!deleting) setOpen(next); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete your account permanently?</AlertDialogTitle>
            <AlertDialogDescription>
              Your profile, points, tickets and reward history will be removed. This cannot be undone. Your pharmacy and its invoices will not be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-2">
            <Label htmlFor="delete-account-confirmation">Type DELETE to confirm</Label>
            <Input id="delete-account-confirmation" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} disabled={deleting} autoComplete="off" />
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </div>
          <AlertDialogFooter>
            <Button variant="outline" disabled={deleting} onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="destructive" disabled={deleting || confirmation !== "DELETE"} onClick={deleteAccount}>
              {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              {deleting ? "Deleting…" : "Permanently delete account"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}