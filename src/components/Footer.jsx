
import { CookingPot } from 'lucide-react'

function Footer({ t }) {
  return (
    <footer className="border-t border-[#7a498c] bg-[#ece8ee] px-5 py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">

        <div className="flex items-center gap-2">
          <CookingPot className="text-[#7a498c]" size={23} />
          <span className="text-xl font-extrabold text-[#7a498c]">
            Tbikha
          </span>
        </div>

        <p className="text-sm text-[#88867C]">
          © 2026 Tbikha 
        </p>

      </div>
    </footer>
  )
}

export default Footer
