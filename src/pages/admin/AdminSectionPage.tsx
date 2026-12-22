interface AdminSectionPageProps {
  title: string
  description: string
}

export default function AdminSectionPage({ title, description }: AdminSectionPageProps) {
  return (
    <section>
      <p className="text-[10px] tracking-[2px] text-[#8b8984] uppercase">Admin</p>
      <h1 className="mt-2 font-serif text-[28px] leading-tight text-[#111]">{title}</h1>
      <p className="mt-3 max-w-md text-[13px] leading-relaxed text-[#6b6862]">{description}</p>
    </section>
  )
}
