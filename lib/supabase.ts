import { createClient, SupabaseClient } from "@supabase/supabase-js"

let _client: SupabaseClient | null = null

function getClient(): SupabaseClient {
  if (!_client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !key) throw new Error("Supabase environment variables are not set. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your .env.local file.")
    _client = createClient(url, key)
  }
  return _client
}

export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    return getClient()[prop as keyof SupabaseClient]
  },
})

export async function uploadScreenshot(file: File, folder: string): Promise<string | null> {
  const ext = file.name.split(".").pop()
  const filename = `${folder}/${Date.now()}.${ext}`
  const { error } = await getClient().storage.from("screenshots").upload(filename, file)
  if (error) return null
  const { data } = getClient().storage.from("screenshots").getPublicUrl(filename)
  return data.publicUrl
}
