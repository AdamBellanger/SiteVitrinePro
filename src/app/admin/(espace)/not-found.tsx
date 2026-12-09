import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-h2">Introuvable</h1>
      <p className="mt-2 text-ink-muted">Ce devis ou ce message n&apos;existe pas, ou a été supprimé.</p>
      <Link href="/admin" className="mt-6 inline-flex min-h-tap items-center font-semibold text-primary underline underline-offset-4">
        Retour aux devis
      </Link>
    </div>
  );
}
