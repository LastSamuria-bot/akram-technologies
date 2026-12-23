import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import WorkspaceCreator from "./workspace-creator";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();

  if (claimsError || !claimsData?.claims) redirect("/login");

  const userId = claimsData.claims.sub;
  const { data: memberships, error } = await supabase
    .from("workspace_members")
    .select("role, workspaces(id, name, slug)")
    .eq("user_id", userId);

  if (error) {
    return (
      <main className="shell">
        <p className="eyebrow">AKRAM TECHNOLOGIES</p>
        <h1>Dashboard</h1>
        <p className="notice">We could not load your workspaces. Please refresh or contact support.</p>
        <Link href="/">Back to home</Link>
      </main>
    );
  }

  return (
    <main className="shell">
      <p className="eyebrow">AKRAM TECHNOLOGIES · SECURE WORKSPACE</p>
      <h1>Your dashboard</h1>
      <p className="lead">Your account is signed in. Your products will appear inside your workspaces.</p>

      {memberships && memberships.length > 0 ? (
        <section className="cards" aria-label="Your workspaces">
          {memberships.map((membership, index) => {
            const workspace = Array.isArray(membership.workspaces) ? membership.workspaces[0] : membership.workspaces;
            if (!workspace) return null;
            return (
              <article className="card" key={workspace.id ?? index}>
                <p className="eyebrow">{membership.role}</p>
                <h2>{workspace.name}</h2>
                <p className="muted">Workspace URL name: {workspace.slug}</p>
                <p className="muted">AkramSite AI · AkramShield AI · AkramBook AI</p>
              </article>
            );
          })}
        </section>
      ) : (
        <WorkspaceCreator />
      )}

      <form action="/auth/signout" method="post">
        <button className="button secondary" type="submit">Sign out</button>
      </form>
    </main>
  );
}
