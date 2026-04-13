import { SignIn } from '@clerk/nextjs'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <a href="/" className="font-display text-2xl font-bold gradient-text">PromptVault</a>
          <p className="text-sm text-[#9d9bc4] mt-2">Sign in to access the AI asset library</p>
        </div>
        <SignIn
          forceRedirectUrl="/library"
          signUpUrl="/signup"
          appearance={{
            elements: {
              rootBox: 'w-full',
              card: 'bg-[#16162a] border border-[#2a2848] rounded-2xl shadow-none',
              headerTitle: 'text-[#f0eeff]',
              headerSubtitle: 'text-[#9d9bc4]',
              formFieldLabel: 'text-[#9d9bc4]',
              formFieldInput: 'bg-[#1a1a26] border-[#2a2848] text-[#f0eeff] rounded-lg',
              formButtonPrimary: 'bg-[#7c6aff] hover:bg-[#6d5bfc] rounded-lg',
              footerActionLink: 'text-[#7c6aff]',
              dividerLine: 'bg-[#2a2848]',
              dividerText: 'text-[#5a5880]',
              socialButtonsBlockButton: 'border-[#2a2848] text-[#9d9bc4] hover:bg-[#1a1a26] rounded-lg',
            },
          }}
        />
      </div>
    </div>
  )
}
