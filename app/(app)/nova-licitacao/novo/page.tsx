import { Suspense } from "react";
import { NewBiddingNew } from "@/components/new-bidding-new";

export default function NovaLicitacaoNovoPage() {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-slate-600">Carregando formulário...</p>
      }
    >
      <NewBiddingNew />
    </Suspense>
  );
}
