import * as attemptRepo from '../services/login-attempt.repository.js';

export const verifyLockout = async (req, res, next) => {
    const { correo } = req.body; // Asegúrate de que coincida con el nombre del campo en tu login

    const state = await attemptRepo.getLoginAttemptState({ email: correo });

    if (state.isLocked) {
        return res.status(403).json({
            status: "error",
            message: `Cuenta bloqueada temporalmente.`,
            remainingSeconds: state.remainingSeconds, // Esto lo usará el frontend para el contador
            isLocked: true
        });
    }
    next();
};