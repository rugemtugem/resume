// Número do WhatsApp do site num lugar só. Trocou de número, troca aqui e o site todo acompanha.
export const WHATSAPP_NUMERO = "5511986514401";

/** Link do WhatsApp com a mensagem já escrita. */
export function linkWhatsApp(mensagem?: string): string {
    const base = `https://wa.me/${WHATSAPP_NUMERO}`;
    return mensagem ? `${base}?text=${encodeURIComponent(mensagem)}` : base;
}
