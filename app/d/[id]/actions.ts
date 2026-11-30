"use server";

import { createAdminClient, createClient } from "@/lib/supabase/server";

export async function getMine(id: string) {
  const supabase = await createAdminClient();
  const { data, error } = await supabase
    .from("mines")
    .select()
    .eq("id", id)
    .maybeSingle();

  console.log(data, error)

  return { data, error: error?.message ?? null };
}
