/**
 * @fileoverview Auth Config API Route
 *
 * Exposes non-sensitive auth configuration to the client, so the login page
 * knows whether the signup link should be shown.
 *
 * @module app/api/auth/config
 */

import { NextResponse } from "next/server";

const SIGNUP_ENABLED = ["true", "1", "yes"].includes(
  String(process.env.SIGNUP ?? "")
    .trim()
    .toLowerCase(),
);

export async function GET() {
  return NextResponse.json({ signup: SIGNUP_ENABLED });
}
