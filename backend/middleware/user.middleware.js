const jwt = require("jsonwebtoken");
const User = require("../models/users.model");

const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];

      // Vérification du token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log("Token décodé:", decoded);

      // Récupération de l'utilisateur
      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return res.status(401).json({ message: "Utilisateur non trouvé" });
      }

      next();
    } else {
      return res.status(401).json({ message: "Token manquant ou invalide" });
    }
  } catch (error) {
    console.error("Erreur middleware protect:", error);
    return res.status(401).json({ message: "Token invalide", error: error.message });
  }
};

module.exports = protect;
