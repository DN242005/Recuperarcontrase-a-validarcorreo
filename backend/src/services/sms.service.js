// Simulación de envío SMS (mock)
export const sendSms = async ({ to, message }) => {
  // Aquí se simula el envío, en producción se integraría con Twilio, Nexmo, etc.
  console.log(`[SMS MOCK] Enviando a ${to}: ${message}`);
  return true;
};

export const buildSmsPinMessage = ({ firstName, pin }) => {
  return `Hola ${firstName}, tu PIN para recuperar tu cuenta es: ${pin}. No lo compartas con nadie.`;
};
