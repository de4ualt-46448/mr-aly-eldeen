/**
 * supabase/functions/issue-certificate/index.ts
 *
 * Server-side certificate issuance with an audit trail.
 *
 * Called by the frontend (authenticated) via Supabase Edge Functions.
 * Uses the service_role key (set automatically inside Edge Functions) so it
 * can write `certificates` and `audit_log` rows that are otherwise protected
 * by RLS. The service_role key never goes to the frontend.
 *
 * Environment variables (provided automatically by Supabase Edge Functions):
 *   SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *
 * Request: POST, application/json, Authorization: Bearer <access_token>
 *   { student_id: string, title: string, course: string, grade: string }
 *
 * Authorization:
 *   - admin   : may issue a certificate to any student
 *   - teacher : may issue only to a student enrolled in one of their classes
 *   - everyone else: 403
 *
 * Response (201): { certificate: { id, student_id, title, course, grade, issued_at } }
 */

import { serve } from "https://deno.land/std@0.223.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.120.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return json({ error: "method not allowed" }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return json({ error: "server not configured" }, 500);
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return json({ error: "not authenticated" }, 401);
  }

  // Verify the caller from their Supabase Auth session token.
  // The service_role client validates any valid user JWT.
  const userClient = createClient(supabaseUrl, serviceRoleKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: authData, error: authError } = await userClient.auth.getUser();
  if (authError || !authData?.user) {
    return json({ error: "not authenticated" }, 401);
  }

  const callerId = authData.user.id;
  const callerRole = (authData.user.user_metadata?.role as string | undefined) ?? "student";
  if (callerRole !== "admin" && callerRole !== "teacher") {
    return json({ error: "forbidden: admins and teachers only" }, 403);
  }

  let body: {
    student_id?: string;
    title?: string;
    course?: string;
    grade?: string;
  };
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid request body" }, 400);
  }

  const { student_id, title, course, grade } = body;
  if (!student_id || !title || !course || !grade) {
    return json({ error: "student_id, title, course and grade are required" }, 400);
  }

  const serviceClient = createClient(supabaseUrl, serviceRoleKey);

  // The student must exist.
  const { data: student, error: studentError } = await serviceClient
    .from("profiles")
    .select("id, role")
    .eq("id", student_id)
    .single();
  if (studentError || !student) {
    return json({ error: "student not found" }, 404);
  }

  // Teachers may only issue certificates to students enrolled in their classes.
  if (callerRole === "teacher") {
    const { data: ownedClasses } = await serviceClient
      .from("classes")
      .select("id")
      .eq("teacher_id", callerId);
    const classIds = (ownedClasses ?? []).map((c) => c.id);

    const { data: enrollment } = await serviceClient
      .from("enrollments")
      .select("id")
      .eq("student_id", student_id)
      .in("class_id", classIds)
      .maybeSingle();

    if (!enrollment) {
      return json({ error: "forbidden: student is not in your classes" }, 403);
    }
  }

  const { data: certificate, error: insertError } = await serviceClient
    .from("certificates")
    .insert({
      student_id,
      title,
      course,
      grade,
    })
    .select("id, student_id, title, course, grade, issued_at")
    .single();

  if (insertError || !certificate) {
    return json({ error: insertError?.message ?? "could not issue certificate" }, 400);
  }

  // Audit trail: the edge function writes on behalf of the authenticated caller.
  await serviceClient.from("audit_log").insert({
    actor_id: callerId,
    action: "certificate_issued",
    target_type: "certificates",
    target_id: certificate.id,
    metadata: { student_id, course, grade, issued_by_role: callerRole },
  });

  return json({ certificate }, 201);
});
