'use client'

import { supabase } from '@/lib/supabase/client'

export default function LoginPage() {

  const login = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
    })
  }

  return (
    <div className="flex h-screen items-center justify-center">
      <button
        onClick={login}
        className="bg-black text-white px-4 py-2 rounded"
      >
        Sign In With Google
      </button>
    </div>
  )
}