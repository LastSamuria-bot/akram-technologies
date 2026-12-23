import Link from "next/link";

const products = [
  {
    name: "AkramSite AI",
    description: "The first product planned: create, edit and publish business websites.",
    status: "First MVP",
  },
  {
    name: "AkramShield AI",
    description: "A future security product. Its exact feature scope will be reviewed before development.",
    status: "Planned",
  },
  {
    name: "AkramBook AI",
    description: "A future booking and appointment management product.",
    status: "Planned",
  },
];

export default function HomePage() {
  return (
    <main className="shell">
      <p className="eyebrow">AKRAM TECHNOLOGIES</p>
      <h1>One platform.<br />Three products.</h1>
      <p className="lead">
        A shared, secure workspace for the next generation of Akram products.
        We are building the foundation first and launching one product at a time.
      </p>

      <section className="cards" aria-label="Products">
        {products.map((product) => (
          <article className="card" key={product.name}>
            <p className="eyebrow">{product.status}</p>
            <h2>{product.name}</h2>
            <p className="muted">{product.description}</p>
          </article>
        ))}
      </section>

      <div className="actions">
        <Link className="button" href="/login">Sign in / Create account</Link>
        <a className="button secondary" href="https://github.com/LastSamuria-bot/akram-technologies/tree/phase-1-foundation/platform">
          Platform documentation
        </a>
      </div>
      <p className="muted">Early development foundation — not a production SaaS yet.</p>
    </main>
  );
}
