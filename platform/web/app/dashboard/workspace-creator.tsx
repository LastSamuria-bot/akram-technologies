"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function WorkspaceCreator() {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  function updateName(value: string) {
    setName(value);
    setSlug(value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const supabase = createClient();
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) throw new Error("Please sign in again.");

      const { data: workspace, error: workspaceError } = await supabase
        .from("workspaces")
        .insert({ name: name.trim(), slug, created_by: userData.user.id })
        .select("id")
        .single();

      if (workspaceError) throw workspaceError;

      const { error: memberError } = await supabase.from("workspace_members").insert({
        workspace_id: workspace.id,
        user_id: userData.user.id,
        role: "owner",
      });

      if (memberError) {
        // Keep the created workspace visible to its creator; report membership setup failure.
        throw new Error("Workspace created, but owner membership could not be added. Contact support before retrying.");
      }

      const products = ["akramsite_ai", "akramshield_ai", "akrambook_ai"].map((product_key) => ({
        workspace_id: workspace.id,
        product_key,
        enabled: false,
      }));
      const { error: productsError } = await supabase.from("product_modules").insert(products);
      if (productsError) throw new Error("Workspace created, but product setup needs support.");

      setMessage("Workspace created successfully.");
      router.refresh();
      setName("");
      setSlug("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not create workspace.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel">
      <h2>Create your first workspace</h2>
      <p className="muted">A workspace is a private area for one business or customer account.</p>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Workspace name
          <input required minLength={2} maxLength={120} value={name} onChange={(event) => updateName(event.target.value)} placeholder="Example: My Business" />
        </label>
        <label>
          Workspace address (URL name)
          <input required pattern="[a-z0-9]+([a-z0-9-]*[a-z0-9])?" value={slug} onChange={(event) => setSlug(event.target.value.toLowerCase())} />
        </label>
        <button className="button" type="submit" disabled={busy}>{busy ? "Creating…" : "Create workspace"}</button>
      </form>
      {message && <p className="notice" role="status">{message}</p>}
    </section>
  );
}
