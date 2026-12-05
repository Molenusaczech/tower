"use server";

import { createAdminClient } from "@/lib/supabase/server";

function parseId(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isSafeInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === "string" && /^\d+$/.test(value.trim())) {
    const parsed = Number(value.trim());
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

export async function submitBrick(
  etchingValue: unknown,
  towerIdValue: unknown,
  usernameValue: unknown,
) {
  const isObject = etchingValue !== null && typeof etchingValue === "object" &&
    !Array.isArray(etchingValue);
  if (!isObject) return { error: "The etching data must be an object." };

  const etchingData = etchingValue as Record<string, unknown>;
  const mineId = parseId(etchingData.mineId);
  if (mineId === null) return { error: "The etching is missing a valid mineId." };

  const towerId = parseId(towerIdValue);
  if (towerId === null) return { error: "The tower ID is invalid." };

  const createdBy = typeof usernameValue === "string" && usernameValue.trim()
    ? usernameValue.trim().slice(0, 100)
    : "Anonymous";
  const etching = { ...etchingData, mineId };
  const supabase = createAdminClient();
  const { error } = await supabase.from("bricks").insert({
    data: etching,
    mine_id: mineId,
    tower_id: towerId,
    created_by: createdBy,
  });

  if (error) return { error: error.message };
  return { success: true };
}

export async function getMine(id: string) {
  const supabase = await createAdminClient();
  const { data, error } = await supabase
    .from("mines")
    .select()
    .eq("id", id)
    .maybeSingle();

  return { data, error: error?.message ?? null };
}
