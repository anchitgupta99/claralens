import { EVALUATIONS } from "@/lib/data/evaluations";
import { TEXT_EVALUATIONS } from "@/lib/data/text-evals";
import type { Channel, EvaluationRecord, Interaction } from "@/lib/types";

type TextChannel = Exclude<Channel, "voice">;

/**
 * Route an interaction row to its full evaluation record.
 * Non-voice rows resolve to a text evaluation (channel overridden from the row).
 * Ported from the prototype's evalFor().
 */
export function evalFor(row: Interaction): EvaluationRecord {
  if (row.channel && row.channel !== "voice") {
    const base =
      TEXT_EVALUATIONS[`${row.detail}_${row.channel}`] ||
      (row.channel === "email"
        ? TEXT_EVALUATIONS[`${row.detail}_email`]
        : TEXT_EVALUATIONS[`${row.detail}_text`]) ||
      TEXT_EVALUATIONS.support_text;
    return {
      ...base,
      channel: row.channel as TextChannel,
      dur: row.dur || base.dur,
    };
  }
  return EVALUATIONS[row.detail] || EVALUATIONS.collections;
}
