import { Inspector } from "@/components/inspector";
import { chain, vaultAddress } from "@/web/chain";
import { verifiedReceipts } from "@/web/settlement-receipts";
import deployment from "@/evidence/xlayer-deployment-verified.json";

export const metadata = { title: "Settlement inspector" };

export default function InspectPage() {
  const known = chain.id === deployment.chainId && vaultAddress === deployment.contracts.vault.address
    ? Object.fromEntries(Object.values(verifiedReceipts).map(({ orderId, vault }) => [orderId, vault]))
    : undefined;
  return <Inspector knownHistory={known} />;
}
