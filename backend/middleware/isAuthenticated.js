import jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';

const isAuthenticated = async (req, res, next) => {
  try {
    
    // 1. Get token from cookie
    let token = req.cookies.token;
    
    // Or from Authorization header (for mobile/Postman)
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    // 2. If no token → reject
    if (!token) {
      return res.status(401).json({ error: 'Non authentifié. Veuillez vous connecter.' });
    }

    // 3. Verify token
    const decoded = jwt.verify(token, process.env.SECRET_KEY);

    // 4. Find user in DB with all necessary fields
    const user = await userModel.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({ error: 'Utilisateur non trouvé.' });
    }

    // 5. Attach user and token to request
    req.user = user;
    req.token = token;

    next(); // continue to controller
  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Token invalide.' });
    }
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expiré. Veuillez vous reconnecter.' });
    }
    return res.status(401).json({ error: 'Erreur d\'authentification.' });
  }
};

export default isAuthenticated;