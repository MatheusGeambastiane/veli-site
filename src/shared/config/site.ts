export const siteConfig = {
  name: "Veli",
  description: "Escola de idiomas online com foco em conversação e flexibilidade.",
  locale: "pt-BR",
  contact: {
    phone: "(71) 98197-9199",
    phoneHref: "tel:+5571981979199",
    // O perfil Business está registrado com oito dígitos locais no WhatsApp.
    whatsappHref: "https://wa.me/557181979199",
  },
  navigation: [
    { href: "/cursos", label: "Cursos" },
    { href: "/metodologia", label: "Metodologia" },
    { href: "/para-empresas", label: "Para Empresas" },
  ],
  secondaryNavigation: [
    { href: "/blog", label: "Blog" },
    { href: "/teste-de-nivel", label: "Teste de Nível" },
    { href: "/checkout", label: "Matricular-se" },
  ],
  footerGroups: [
    {
      title: "Idiomas",
      links: ["Inglês", "Francês"],
    },
    {
      title: "Sobre a Veli",
      links: ["Nossa Metodologia", "Professores", "Para Empresas", "Trabalhe Conosco"],
    },
    {
      title: "Recursos",
      links: ["Blog", "Teste de Nível", ],
    },
    {
      title: "Suporte",
      links: ["Central de Ajuda", "Fale Conosco", "Termos de Uso", "Privacidade"],
    },
  ],
};
