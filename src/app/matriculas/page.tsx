import { CheckoutExperience } from "@/features/checkout/checkout-experience";
import { veliFontClassName } from "@/shared/ui/veli-fonts";
import journey from "@/shared/styles/veli-journey.module.css";
import "./landing.css";

export const metadata = {
  title: "Matrículas | Veli",
  description:
    "Aprenda inglês ou francês com aulas gravadas e encontros semanais ao vivo. Escolha seu horário.",
};

export default function Matriculas() {
  return (
    <main
      id="conteudo"
      className={`${journey.theme} ${veliFontClassName} bg-background`}
    >
      <CheckoutExperience mode="page" landing />
    </main>
  );
}
