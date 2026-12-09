"use client";

import { useEffect } from "react";
import { ErrorView } from "@/components/error-view";
import { Button, ButtonLink } from "@/components/ui/button";
import { site } from "@/content/site";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorView
      code="500"
      title="Un imprévu technique, désolé."
      text={
        <>
          La page n&apos;a pas pu s&apos;afficher. Vous pouvez réessayer ; si le problème continue, écrivez-moi à{" "}
          <a href={`mailto:${site.contact.email}`} className="font-semibold text-primary underline underline-offset-4">
            {site.contact.email}
          </a>
          .
        </>
      }
      actions={
        <>
          <Button size="lg" onClick={() => retry()}>
            Réessayer
          </Button>
          <ButtonLink href="/" variant="secondary" size="lg">
            Retour à l&apos;accueil
          </ButtonLink>
        </>
      }
    />
  );
}
