/**
 * Production receipt authority.
 *
 * The Studio may create a plan, but only a physical worker may create a
 * production receipt. This module validates the minimum evidence contract
 * before a worker receipt can be accepted by a future execution adapter.
 */

export type ArtifactEvidence = {
  name: string;
  path: string;
  sha256: string;
  byteLength: number;
  exists: boolean;
};

export type WorkerReceipt = {
  operationId: string;
  status: "COMPLETE" | "FAILED";
  worker: string;
  artifacts: ArtifactEvidence[];
  startedAt: string;
  completedAt: string;
};

export type ReceiptDecision =
  | { accepted: true; receipt: WorkerReceipt }
  | { accepted: false; reasons: string[] };

const SHA256 = /^[a-f0-9]{64}$/i;

export function validateWorkerReceipt(
  receipt: Partial<WorkerReceipt> | null | undefined,
): ReceiptDecision {
  const reasons: string[] = [];

  if (!receipt) reasons.push("receipt_missing");
  if (!receipt?.operationId) reasons.push("operation_id_missing");
  if (!receipt?.worker) reasons.push("worker_identity_missing");
  if (receipt?.status !== "COMPLETE" && receipt?.status !== "FAILED") {
    reasons.push("invalid_status");
  }

  if (!receipt?.startedAt) reasons.push("started_at_missing");
  if (!receipt?.completedAt) reasons.push("completed_at_missing");

  if (!Array.isArray(receipt?.artifacts)) {
    reasons.push("artifacts_missing");
  } else {
    receipt.artifacts.forEach((artifact, index) => {
      if (!artifact.name) reasons.push(`artifact_${index}_name_missing`);
      if (!artifact.path) reasons.push(`artifact_${index}_path_missing`);
      if (!SHA256.test(artifact.sha256 || "")) {
        reasons.push(`artifact_${index}_sha256_invalid`);
      }
      if (!Number.isInteger(artifact.byteLength) || artifact.byteLength < 0) {
        reasons.push(`artifact_${index}_byte_length_invalid`);
      }
      if (artifact.exists !== true) reasons.push(`artifact_${index}_existence_unverified`);
    });
  }

  return reasons.length
    ? { accepted: false, reasons }
    : { accepted: true, receipt: receipt as WorkerReceipt };
}
